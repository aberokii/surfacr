import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { accessFor, AI_CRAWLERS, parseRobots } from "@/lib/ai-crawlers";
import {
  guardToolRequest,
  jsonResponse,
  normalizeDomain,
  readToolBody,
} from "@/lib/free-tools/server";

// Reads a site's robots.txt and llms.txt. No paid calls, so no budget: the
// shared per-visitor rate limit and Turnstile are the only guards.
const TOOL = "ai-crawler-check";
const MAX_BYTES = 512 * 1024;
const MAX_REDIRECTS = 3;

const requestSchema = z.object({
  domain: z.string().trim().min(1).max(300),
  turnstileToken: z.string().max(4096).optional(),
});

/** Public hostnames only: no IP literals, the last label must be a TLD. */
function publicHost(host: string) {
  const domain = normalizeDomain(host);
  if (!domain) return null;
  const tld = domain.split(".").pop() ?? "";
  return /^[a-z]{2,63}$|^xn--[a-z0-9-]+$/.test(tld) ? domain : null;
}

type Fetched = { status: number; text: string | null; finalUrl: string };

/** GET over https, following up to 3 redirects to other public https hosts. */
async function fetchText(startUrl: string): Promise<Fetched> {
  let url = startUrl;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const response = await fetch(url, {
      redirect: "manual",
      headers: {
        "user-agent": "SurfacrCrawlerCheck/1.0",
        accept: "text/plain",
      },
      signal: AbortSignal.timeout(6_000),
    });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      await response.body?.cancel();
      if (!location)
        return { status: response.status, text: null, finalUrl: url };
      const next = new URL(location, url);
      if (next.protocol !== "https:" || !publicHost(next.hostname))
        return { status: response.status, text: null, finalUrl: url };
      url = next.href;
      continue;
    }
    if (!response.ok) {
      await response.body?.cancel();
      return { status: response.status, text: null, finalUrl: url };
    }
    return {
      status: response.status,
      text: await readCapped(response),
      finalUrl: url,
    };
  }
  return { status: 310, text: null, finalUrl: url };
}

async function readCapped(response: Response) {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (size < MAX_BYTES) {
    const { value, done } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.byteLength;
  }
  await reader.cancel();
  const bytes = new Uint8Array(Math.min(size, MAX_BYTES));
  let offset = 0;
  for (const chunk of chunks) {
    const slice = chunk.subarray(0, bytes.length - offset);
    bytes.set(slice, offset);
    offset += slice.length;
    if (offset >= bytes.length) break;
  }
  return new TextDecoder().decode(bytes);
}

export const Route = createFileRoute("/api/ai-crawler-check")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = await readToolBody(request);
        if (body instanceof Response) return body;
        const parsed = requestSchema.safeParse(body);
        if (!parsed.success)
          return jsonResponse({ error: "Enter a domain" }, 400);
        const domain = publicHost(parsed.data.domain);
        if (!domain)
          return jsonResponse(
            { error: "Enter a valid domain, like example.com" },
            400,
          );

        const refused = await guardToolRequest({
          tool: TOOL,
          request,
          turnstileToken: parsed.data.turnstileToken,
        });
        if (refused) return refused;

        let robots: Fetched;
        let llms: Fetched | null = null;
        try {
          [robots, llms] = await Promise.all([
            fetchText(`https://${domain}/robots.txt`),
            fetchText(`https://${domain}/llms.txt`).catch(() => null),
          ]);
        } catch {
          return jsonResponse(
            { error: `Couldn't reach ${domain} over HTTPS.` },
            502,
          );
        }

        // RFC 9309: a missing robots.txt (4xx) means everything is allowed;
        // a server error means crawlers treat the whole site as off limits.
        const robotsState =
          robots.text !== null
            ? "found"
            : robots.status >= 500
              ? "server-error"
              : robots.status >= 400
                ? "missing"
                : "unreadable";
        const groups = robots.text ? parseRobots(robots.text) : [];
        const crawlers = AI_CRAWLERS.map((crawler) => ({
          ...crawler,
          access:
            robotsState === "server-error" || robotsState === "unreadable"
              ? ("blocked" as const)
              : accessFor(groups, crawler.token),
        }));

        return jsonResponse({
          domain,
          robots: {
            state: robotsState,
            status: robots.status,
            url: robots.finalUrl,
          },
          llmsTxt: Boolean(
            llms?.text && !/<html/i.test(llms.text.slice(0, 500)),
          ),
          crawlers,
        });
      },
    },
  },
});
