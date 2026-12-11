import { useState } from "react";
import type { Access, CrawlerInfo } from "@/lib/ai-crawlers";
import { FIELD_CLASS, SubmitButton, ToolForm } from "@/lib/free-tools/form";
import { useToolRun } from "@/lib/free-tools/use-tool-run";

type Result = {
  domain: string;
  robots: {
    state: "found" | "missing" | "server-error" | "unreadable";
    status: number;
    url: string;
  };
  llmsTxt: boolean;
  crawlers: Array<CrawlerInfo & { access: Access }>;
};

const ACCESS_LABEL: Record<Access, string> = {
  allowed: "Allowed",
  partial: "Allowed, some paths blocked",
  blocked: "Blocked",
};

const ACCESS_TONE: Record<Access, string> = {
  allowed: "bg-emerald-500",
  partial: "bg-amber-400",
  blocked: "bg-red-500",
};

const ROBOTS_NOTE: Record<Result["robots"]["state"], string> = {
  found: "",
  missing:
    "No robots.txt found, so every crawler that follows the standard may crawl the whole site.",
  "server-error":
    "robots.txt returned a server error. Crawlers that follow the standard treat that as the whole site being off limits until it's fixed.",
  unreadable:
    "We couldn't read robots.txt (it redirected somewhere we don't follow). Crawlers may treat the site as off limits.",
};

export function AiCrawlerCheckTool() {
  const [domain, setDomain] = useState("");
  const { status, errorMessage, result, run } = useToolRun<Result>(
    "ai-crawler-check",
    "/api/ai-crawler-check",
  );

  const blockedSearch = result?.crawlers.filter(
    (crawler) =>
      crawler.access === "blocked" && /search/i.test(crawler.purpose),
  );

  return (
    <div>
      <ToolForm
        onSubmit={run}
        input={{ domain }}
        status={status}
        errorMessage={errorMessage}
        cacheDuration="a few minutes"
      >
        <label htmlFor="crawler-domain" className="sr-only">
          Your domain
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="crawler-domain"
            type="text"
            required
            spellCheck={false}
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="example.com"
            disabled={status === "loading"}
            className={FIELD_CLASS}
          />
          <SubmitButton status={status} idleLabel="Check AI access" />
        </div>
      </ToolForm>

      {status === "done" && result ? (
        <div className="mt-6 space-y-4">
          {ROBOTS_NOTE[result.robots.state] ? (
            <p className="rounded-lg border border-[var(--color-border-subtle)] bg-white p-4 text-sm text-neutral-700">
              {ROBOTS_NOTE[result.robots.state]}
            </p>
          ) : null}
          {blockedSearch && blockedSearch.length > 0 ? (
            <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-neutral-800">
              {result.domain} blocks{" "}
              {blockedSearch.map((crawler) => crawler.token).join(", ")}. Those
              bots feed AI search answers, so your pages can't be cited there
              until robots.txt allows them.
            </p>
          ) : null}
          <div className="overflow-x-auto rounded-xl border border-[var(--color-border-subtle)] bg-white">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border-subtle)] text-xs text-[var(--color-brand-muted)]">
                  <th className="px-4 py-3 font-medium">Crawler</th>
                  <th className="px-4 py-3 font-medium">Used for</th>
                  <th className="px-4 py-3 font-medium">Homepage access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-subtle)]">
                {result.crawlers.map((crawler) => (
                  <tr key={crawler.token}>
                    <td className="px-4 py-3 align-top">
                      <span className="font-mono text-neutral-950">
                        {crawler.token}
                      </span>
                      <span className="block text-xs text-neutral-500">
                        {crawler.owner}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top text-neutral-700">
                      {crawler.purpose}
                      {crawler.userTriggered ? (
                        <span className="block text-xs text-neutral-500">
                          May ignore robots.txt because a user asked for the
                          page.
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span className="inline-flex items-center gap-2 text-neutral-950">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${ACCESS_TONE[crawler.access]}`}
                        />
                        {ACCESS_LABEL[crawler.access]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-neutral-700">
            llms.txt:{" "}
            <strong className="text-neutral-950">
              {result.llmsTxt ? "found" : "not found"}
            </strong>
            . It's an optional, proposed format, and none of the crawlers above
            require it.
          </p>
        </div>
      ) : null}
    </div>
  );
}
