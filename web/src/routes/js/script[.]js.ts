import { env } from "cloudflare:workers";
import { createFileRoute } from "@tanstack/react-router";

// Plausible's per-site script (https://plausible.io/js/pa-....js) for
// Surfacr's own Plausible site. Without PLAUSIBLE_SCRIPT_URL the worker serves
// a no-op stub, so no visit is counted anywhere.
function plausibleScriptUrl() {
  const value: unknown = Reflect.get(env, "PLAUSIBLE_SCRIPT_URL");
  return typeof value === "string" && value.startsWith("https://plausible.io/")
    ? value
    : null;
}

export const Route = createFileRoute("/js/script.js")({
  server: {
    handlers: {
      GET: async () => {
        const scriptUrl = plausibleScriptUrl();
        if (!scriptUrl) return buildFallbackScriptResponse();
        try {
          const upstreamResponse = await fetch(scriptUrl);

          if (!upstreamResponse.ok) {
            return buildFallbackScriptResponse();
          }

          const headers = new Headers(upstreamResponse.headers);
          headers.set("cache-control", "public, max-age=86400, immutable");

          return new Response(upstreamResponse.body, {
            status: upstreamResponse.status,
            headers,
          });
        } catch {
          return buildFallbackScriptResponse();
        }
      },
    },
  },
});

function buildFallbackScriptResponse() {
  return new Response(
    "window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)};",
    {
      status: 200,
      headers: {
        "content-type": "application/javascript; charset=utf-8",
        "cache-control": "public, max-age=300",
      },
    },
  );
}
