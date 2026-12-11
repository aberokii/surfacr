export const SURFACR_GITHUB_FORMATS = ["md", "mdx", "html"] as const;
export type SurfacrGithubFormat = (typeof SURFACR_GITHUB_FORMATS)[number];

export const SURFACR_PUBLISH_MODES = ["draft", "publish"] as const;

export const SURFACR_OPPORTUNITY_KINDS = ["keyword", "prompt"] as const;
export type SurfacrOpportunityKind = (typeof SURFACR_OPPORTUNITY_KINDS)[number];
export const SURFACR_OPPORTUNITY_STATUSES = [
  "suggested",
  "approved",
  "dismissed",
  "drafted",
  "published",
] as const;
export type SurfacrOpportunityStatus =
  (typeof SURFACR_OPPORTUNITY_STATUSES)[number];

export const SURFACR_PAGE_TEMPLATES = [
  "answer",
  "comparison",
  "alternatives",
  "best_for",
  "how_to",
] as const;
export type SurfacrPageTemplate = (typeof SURFACR_PAGE_TEMPLATES)[number];

export const SURFACR_PAGE_STATUSES = [
  "draft",
  "approved",
  "published",
  "failed",
] as const;
export type SurfacrPageStatus = (typeof SURFACR_PAGE_STATUSES)[number];

export const MAX_SEEDS = 3;
export const WEEKLY_CAP_MAX = 5;
/** Autopilot only writes for an unapproved opportunity this good. */
export const AUTOPILOT_MIN_SCORE = 50;

/** Lowercase, trimmed, single-spaced, without a trailing question mark. */
export function normalizeQuery(text: string) {
  return text
    .normalize("NFKC")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .replace(/\s*\?+$/, "");
}

// Bring your own key: the buyer's OpenRouter key pays for every model call.
// A model id that OpenRouter retires must never stop autopilot, so the
// buyer's choice is tried first and these fallbacks after it, in order. The
// "~...-latest" ids are OpenRouter's moving aliases (live on 2026-12-11, see
// docs/maintainers/surfacr/06-offer.md), and "openrouter/auto" is
// OpenRouter's own router; both outlive any single model.
export const SURFACR_WRITER_MODELS = [
  "~google/gemini-flash-latest",
  "~openai/gpt-mini-latest",
  "openrouter/auto",
] as const;
// Models that answer like an AI assistant and return the URLs they cite.
// Perplexity searches natively; the others get OpenRouter's web plugin.
export const SURFACR_ANSWER_MODELS = [
  "perplexity/sonar",
  "~google/gemini-flash-latest",
  "~openai/gpt-mini-latest",
] as const;

/** Sites (connected projects) one lifetime license covers on hosted Surfacr. */
export const SURFACR_SITES_PER_LICENSE = 3;
/** Autopilot runs at most once a day per project. */
export const AUTOPILOT_INTERVAL_HOURS = 24;
/** Consecutive failed runs before autopilot pauses itself. */
export const AUTOPILOT_MAX_FAILURES = 4;
/** Times autopilot retries a page its destination refused. */
export const AUTOPILOT_MAX_PUBLISH_ATTEMPTS = 3;
/** Days between re-checks of a published page's target query. */
export const RECHECK_INTERVAL_DAYS = 30;
/** Autopilot refills the queue below this many writable opportunities... */
export const AUTOPILOT_MIN_QUEUE = 3;
/** ...and at most this often. */
export const OPPORTUNITY_REFRESH_DAYS = 7;

// Estimated cost per unit of work on the buyer's own keys, in USD. These are
// estimates from OpenRouter and DataForSEO list prices on 2026-12-11 (06-offer
// has the working): low end with the default models, high end with a premium
// writer model and a retried draft. Shown as a range and labelled estimates.
const COST_PER_DRAFT = { low: 0.08, high: 0.3 };
const COST_PER_REFRESH = { low: 0.1, high: 0.3 };
const COST_PER_RECHECK = { low: 0.006, high: 0.02 };
const DATAFORSEO_PER_DRAFT = 0.002;
const DATAFORSEO_PER_REFRESH = 0.05;
const WEEKS_PER_MONTH = 52 / 12;
const toCents = (usd: number) => Math.round(usd * 100) / 100;

/**
 * The buyer's estimated monthly API spend for their autopilot settings:
 * weekly pages written, one queue refresh a month (two at the high end), and
 * one AI answer re-check a month per published page.
 */
export function estimateMonthlyApiCost(input: {
  weeklyPageCap: number;
  publishedPages: number;
  hasDataforseo: boolean;
}) {
  const drafts = input.weeklyPageCap * WEEKS_PER_MONTH;
  const dataforseo = input.hasDataforseo
    ? drafts * DATAFORSEO_PER_DRAFT + DATAFORSEO_PER_REFRESH
    : 0;
  return {
    lowUsd: toCents(
      drafts * COST_PER_DRAFT.low +
        COST_PER_REFRESH.low +
        input.publishedPages * COST_PER_RECHECK.low +
        dataforseo,
    ),
    highUsd: toCents(
      drafts * COST_PER_DRAFT.high +
        2 * COST_PER_REFRESH.high +
        input.publishedPages * COST_PER_RECHECK.high +
        dataforseo * 2,
    ),
  };
}
