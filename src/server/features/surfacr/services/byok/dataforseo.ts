import { z } from "zod";
import { SurfacrKeyProblem } from "./keyProblem";

// The buyer's own DataForSEO account (optional). Two stable v3 endpoints:
// keyword ideas with volume and difficulty, and the Google top 10. The
// deployment's DataForSEO credentials and usage credits are never used here.
// api.dataforseo.com is a fixed provider host, so it needs no SSRF screening.

export interface DataforseoKey {
  login: string;
  password: string;
}

const TIMEOUT_MS = 30_000;
const API = "https://api.dataforseo.com";

const envelopeSchema = z.object({
  status_code: z.number(),
  status_message: z.string().optional(),
  tasks: z
    .array(
      z.object({
        status_code: z.number(),
        result: z
          .array(z.object({ items: z.array(z.unknown()).nullish() }))
          .nullish(),
      }),
    )
    .nullish(),
});

const ideaSchema = z.object({
  keyword: z.string(),
  keyword_info: z
    .object({ search_volume: z.number().nullish() })
    .nullish()
    .catch(null),
  keyword_properties: z
    .object({ keyword_difficulty: z.number().nullish() })
    .nullish()
    .catch(null),
  search_intent_info: z
    .object({ main_intent: z.string().nullish() })
    .nullish()
    .catch(null),
});

const organicSchema = z.object({
  type: z.string(),
  url: z.string().nullish(),
  title: z.string().nullish(),
  description: z.string().nullish(),
});

async function call(key: DataforseoKey, path: string, body?: unknown) {
  let response: Response;
  try {
    response = await fetch(`${API}${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        authorization: `Basic ${btoa(`${key.login}:${key.password}`)}`,
        "content-type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new Error(`DataForSEO did not answer (${path})`);
  }
  if (response.status === 401 || response.status === 403)
    throw new SurfacrKeyProblem(
      "DataForSEO rejected your login and API password. Check them in Surfacr settings.",
    );
  const parsed = envelopeSchema.safeParse(
    await response.json().catch(() => null),
  );
  if (!parsed.success)
    throw new Error(`DataForSEO answered ${response.status}`);
  const envelope = parsed.data;
  if (envelope.status_code === 40100)
    throw new SurfacrKeyProblem(
      "DataForSEO rejected your login and API password. Check them in Surfacr settings.",
    );
  if (envelope.status_code === 40200 || envelope.status_code === 40210)
    throw new SurfacrKeyProblem(
      "Your DataForSEO balance is empty. Top it up, or remove the DataForSEO key to research with OpenRouter alone.",
    );
  if (envelope.status_code !== 20000)
    throw new Error(`DataForSEO error ${envelope.status_code}`);
  const task = envelope.tasks?.[0];
  // 40102: no results for this query, which is an empty answer, not a failure.
  if (task && task.status_code !== 20000 && task.status_code !== 40102)
    throw new Error(`DataForSEO task error ${task.status_code}`);
  return task?.result?.[0]?.items ?? [];
}

/** Checks the login against a free endpoint. */
export async function verifyDataforseoKey(key: DataforseoKey) {
  await call(key, "/v3/appendix/user_data");
}

/** Keyword ideas for a seed, with volume, difficulty and intent. */
export async function dataforseoKeywordIdeas(
  key: DataforseoKey,
  input: { seed: string; locationCode: number; languageCode: string },
) {
  const items = await call(
    key,
    "/v3/dataforseo_labs/google/keyword_ideas/live",
    [
      {
        keywords: [input.seed],
        location_code: input.locationCode,
        language_code: input.languageCode,
        limit: 100,
      },
    ],
  );
  return items.flatMap((item) => {
    const parsed = ideaSchema.safeParse(item);
    if (!parsed.success) return [];
    return [
      {
        keyword: parsed.data.keyword,
        searchVolume: parsed.data.keyword_info?.search_volume ?? null,
        keywordDifficulty:
          parsed.data.keyword_properties?.keyword_difficulty ?? null,
        intent: parsed.data.search_intent_info?.main_intent ?? null,
      },
    ];
  });
}

/** The Google top 10 organic results for a query. */
export async function dataforseoTopResults(
  key: DataforseoKey,
  input: { query: string; locationCode: number; languageCode: string },
) {
  const items = await call(key, "/v3/serp/google/organic/live/regular", [
    {
      keyword: input.query,
      location_code: input.locationCode,
      language_code: input.languageCode,
      depth: 10,
    },
  ]);
  return items.flatMap((item) => {
    const parsed = organicSchema.safeParse(item);
    if (!parsed.success || parsed.data.type !== "organic" || !parsed.data.url)
      return [];
    return [
      {
        url: parsed.data.url,
        title: parsed.data.title ?? "",
        description: parsed.data.description ?? "",
      },
    ];
  });
}
