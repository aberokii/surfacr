import {
  createOpenRouter,
  type LanguageModelV3,
} from "@openrouter/ai-sdk-provider";
import { APICallError, generateText, RetryError } from "ai";
import { z } from "zod";
import {
  aiBrandNames,
  aiMentionSpans,
  ownedAiDomain,
} from "@/server/features/ai-visibility/services/aiVisibilityMatching";
import { SURFACR_ANSWER_MODELS } from "@/shared/surfacr";
import { SurfacrKeyProblem } from "./keyProblem";

// The buyer's own OpenRouter key pays for every model call Surfacr makes for
// them, through OpenRouter's OpenAI-compatible chat API. The deployment's
// OPENROUTER_API_KEY and usage credits are never used here.

const VERIFY_TIMEOUT_MS = 15_000;
const ANSWER_TIMEOUT_MS = 60_000;

/** The buyer's choice first, then the stable fallbacks, without repeats. */
export function modelsToTry(
  preferred: string | null,
  defaults: readonly string[],
) {
  return [...new Set(preferred ? [preferred, ...defaults] : defaults)];
}

function statusOf(error: unknown): number | undefined {
  const cause = RetryError.isInstance(error) ? error.lastError : error;
  return APICallError.isInstance(cause) ? cause.statusCode : undefined;
}

/**
 * Runs `call` with each model in turn until one succeeds, so a retired or
 * overloaded model id never stops autopilot. A rejected key or an empty
 * balance stops at once: every model would fail the same way.
 */
export async function withModelFallback<T>(
  apiKey: string,
  models: string[],
  call: (model: LanguageModelV3) => Promise<T>,
  options: { webSearch?: boolean } = {},
): Promise<T> {
  const openrouter = createOpenRouter({
    apiKey,
    headers: { "X-Title": "Surfacr" },
  });
  let lastError: unknown = new Error("No model to try");
  for (const id of models) {
    // Perplexity models search on their own; any other model gets
    // OpenRouter's web plugin when the call needs live sources.
    const web = options.webSearch && !id.startsWith("perplexity/");
    try {
      return await call(
        openrouter(id, {
          usage: { include: true },
          ...(web ? { plugins: [{ id: "web" as const, max_results: 5 }] } : {}),
        }),
      );
    } catch (error) {
      const status = statusOf(error);
      if (status === 401 || status === 403)
        throw new SurfacrKeyProblem(
          "OpenRouter rejected your API key. It may have been revoked. Add a new key in Surfacr settings.",
        );
      if (status === 402)
        throw new SurfacrKeyProblem(
          "Your OpenRouter balance is empty. Add credit at openrouter.ai and autopilot carries on.",
        );
      console.warn(`[surfacr] model ${id} failed (${status ?? "no status"})`);
      lastError = error;
    }
  }
  throw lastError;
}

/** A free call that fails with 401 for a wrong or revoked key. */
export async function verifyOpenRouterKey(apiKey: string) {
  let response: Response;
  try {
    response = await fetch("https://openrouter.ai/api/v1/key", {
      headers: { authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
    });
  } catch {
    throw new SurfacrKeyProblem("OpenRouter did not answer. Try again.");
  }
  if (response.status === 401 || response.status === 403)
    throw new SurfacrKeyProblem(
      "OpenRouter rejected this key. Copy it again from openrouter.ai/keys.",
    );
  if (!response.ok)
    throw new SurfacrKeyProblem(
      `OpenRouter could not check the key (${response.status}). Try again.`,
    );
}

const ANSWER_SYSTEM =
  "Answer the user's question the way a helpful AI assistant would, recommending specific products, services or resources where that fits. Search the web and cite your sources.";

const sourceUrlSchema = z.url();

/**
 * Asks a web-search model the question, like a buyer asking ChatGPT or
 * Perplexity, and reports whether the answer cites the site, names the
 * brand, or cites a competitor. One call, a cent or less on the default model.
 */
export async function checkAiAnswer(input: {
  apiKey: string;
  question: string;
  site: { brand: string; domain: string };
  competitorDomains: string[];
}) {
  const result = await withModelFallback(
    input.apiKey,
    [...SURFACR_ANSWER_MODELS],
    (model) =>
      generateText({
        model,
        system: ANSWER_SYSTEM,
        prompt: input.question,
        maxOutputTokens: 1500,
        maxRetries: 1,
        abortSignal: AbortSignal.timeout(ANSWER_TIMEOUT_MS),
      }),
    { webSearch: true },
  );
  const seen = new Set<string>();
  const sources = result.sources.flatMap((source) => {
    if (source.sourceType !== "url" || seen.has(source.url)) return [];
    if (!sourceUrlSchema.safeParse(source.url).success) return [];
    const domain = new URL(source.url).hostname.replace(/^www\./, "");
    seen.add(source.url);
    const own = ownedAiDomain(domain, input.site.domain);
    return [
      {
        url: source.url,
        title: source.title || null,
        domain,
        own,
        competitor:
          !own &&
          input.competitorDomains.some((competitor) =>
            ownedAiDomain(domain, competitor),
          ),
      },
    ];
  });
  const brandNames = aiBrandNames({
    name: input.site.brand,
    domain: input.site.domain,
    own: true,
  });
  return {
    sources: sources.slice(0, 20),
    ownCited: sources.some((source) => source.own),
    brandMentioned: aiMentionSpans(result.text, brandNames).length > 0,
  };
}
