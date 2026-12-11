// Surfacr's offer: one lifetime price, the guarantee, the buyer's estimated
// API cost, and where the app lives. The homepage, /pricing, /byok and the
// policy page all read from here so they can't drift. Numbers come from
// docs/maintainers/surfacr/06-offer.md (section 0 and 5).

// The app's address is not decided yet. Set VITE_SURFACR_APP_URL at build
// time; the fallback is a placeholder domain.
export const APP_URL = (
  import.meta.env.VITE_SURFACR_APP_URL ?? "https://app.surfacr.com"
).replace(/\/+$/, "");
export const SIGNUP_URL = `${APP_URL}/sign-up`;
export const SIGNIN_URL = `${APP_URL}/sign-in`;
export const SUPPORT_EMAIL =
  import.meta.env.VITE_SURFACR_SUPPORT_EMAIL ?? "support@surfacr.com";

// TODO(payments): point VITE_SURFACR_CHECKOUT_URL at the merchant-of-record
// checkout (USD 99 / EUR 99 incl. VAT). Until then the button goes to sign-up.
export const CHECKOUT_URL =
  import.meta.env.VITE_SURFACR_CHECKOUT_URL ?? SIGNUP_URL;

export const LIFETIME = {
  name: "Surfacr Lifetime",
  priceUsd: 99,
  priceEur: 99,
  sites: 3,
  /** Default and maximum pages written a week, per site. */
  weeklyPagesDefault: 2,
  weeklyPagesMax: 5,
  /** Lifetime seats are sold in batches of this size. */
  batchSize: 100,
  /** The estimated monthly API bill at default settings. */
  costRange: "$1-4",
  refundDays: 30,
  connectGuaranteeDays: 60,
} as const;

export const LIFETIME_INCLUDES = [
  `Up to ${LIFETIME.sites} sites`,
  `Autopilot on by default, capped at ${LIFETIME.weeklyPagesDefault} pages a week per site`,
  "Finds Google searches and AI-chatbot questions where competitors are named and you aren't",
  "Sourced pages written in your site's voice, with a quality check before publishing",
  "Publishes as a GitHub pull request (or auto-merge), a WordPress draft (or auto-publish), or a signed webhook to anything else",
  "Re-checks each page's target question every month in AI answers",
  "An estimated monthly API cost for your settings, shown in the app",
  "Self-pausing autopilot: after repeated failures (a revoked key, an empty balance) it stops and tells you why",
  "Future fixes and improvements to all of the above",
];

/**
 * The shutdown promise needs the founder's explicit yes before it is shown
 * (06-offer.md section 5). Flip to true once he has approved it.
 */
export const SHUTDOWN_PROMISE_APPROVED = false;

export const GUARANTEE = [
  {
    title: "30-day refund, no questions.",
    body: `Buy it, set it up, watch it write. If you don't want it within ${LIFETIME.refundDays} days, email us and we refund the full $${LIFETIME.priceUsd}. Every page it already published stays yours.`,
  },
  {
    title: "It connects, or it's free.",
    body: `If within ${LIFETIME.connectGuaranteeDays} days Surfacr can't publish to your site (GitHub, WordPress or webhook) and we can't fix it, we refund you in full.`,
  },
  ...(SHUTDOWN_PROMISE_APPROVED
    ? [
        {
          title: "If Surfacr ever closes.",
          body: "You get 90 days' notice, a full export of your pages and data, and we release Surfacr's source code under the MIT license so you can run it yourself. Your pages are plain files or WordPress posts on your own site, so nothing there breaks either way.",
        },
      ]
    : []),
];

export const GUARANTEE_FINE_PRINT =
  "One refund per buyer. For the connection guarantee, reply to our support email with the error Surfacr shows you. We don't guarantee rankings, traffic or AI citations.";

// ─── The buyer's own API bill ────────────────────────────────────────
// Mirrors estimateMonthlyApiCost in the app (src/shared/surfacr.ts), so the
// site and the in-app estimate agree. Estimates from OpenRouter's live prices
// on 2026-12-11 (06-offer.md section 5). A page is a few web-search research
// calls, one draft and, if the automatic quality check fails, one rewrite.

export const MODEL_TIERS = {
  default: {
    label: "Default model",
    example: "Gemini Flash",
    perPageUsd: [0.08, 0.17],
  },
  premium: {
    label: "Premium model",
    example: "e.g. Claude Sonnet",
    perPageUsd: [0.12, 0.3],
  },
} as const;
export type ModelTier = keyof typeof MODEL_TIERS;

/** Refilling the opportunity queue: once a month, twice at the high end. */
const REFRESH_USD = [0.1, 0.6] as const;
/** One AI-answer check a month per live page, on one answer engine. */
const CHECK_PER_PAGE_USD = [0.006, 0.02] as const;
/** The calculator shows the check cost once six months of pages are live. */
const CHECK_MONTHS = 6;
const WEEKS_PER_MONTH = 52 / 12;

export function estimateMonthlyCost(pagesPerWeek: number, tier: ModelTier) {
  const pages = pagesPerWeek * WEEKS_PER_MONTH;
  const livePages = Math.round(pages * CHECK_MONTHS);
  const [pageLow, pageHigh] = MODEL_TIERS[tier].perPageUsd;
  const checkUsd = [
    livePages * CHECK_PER_PAGE_USD[0],
    livePages * CHECK_PER_PAGE_USD[1],
  ] as const;
  return {
    pages: Math.round(pages),
    livePages,
    writingUsd: [pages * pageLow, pages * pageHigh] as const,
    refreshUsd: REFRESH_USD,
    checkUsd,
    lowUsd: pages * pageLow + REFRESH_USD[0] + checkUsd[0],
    highUsd: pages * pageHigh + REFRESH_USD[1] + checkUsd[1],
  };
}

// ─── 3-year comparison (prices seen 2026-12-11) ──────────────────────

export const PRICES_CHECKED = "2026-12-11";

export const THREE_YEAR_COMPARISON = [
  {
    name: "Distribb Pro",
    what: "30 auto-published articles a month, AI citation scans",
    monthlyUsd: 97,
    source: "https://distribb.io",
  },
  {
    name: "Outrank",
    what: "30 articles a month",
    monthlyUsd: 99,
    source: "https://outrank.so",
  },
  {
    name: "SEObot",
    what: "9 articles a month",
    monthlyUsd: 49,
    source: "https://seobotai.com",
  },
  {
    name: "Otterly.AI Lite",
    what: "AI citation tracking only",
    monthlyUsd: 29,
    source: "https://help.otterly.ai/pricing-of-otterlyai",
  },
] as const;

export function usd(value: number, digits = 2) {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

// ─── FAQ shared by the homepage and /pricing ─────────────────────────

export type FaqItem = { q: string; a: string };

export const CORE_FAQ: FaqItem[] = [
  {
    q: "Why do I need my own API key?",
    a: `A one-time $${LIFETIME.priceUsd} can't pay for years of AI calls. So Surfacr runs on your own OpenRouter key: you pay the AI provider directly, at their price, with no markup from us, and you can cap it. One key covers writing pages and checking AI answers.`,
  },
  {
    q: "What will it cost me a month?",
    a: `About ${LIFETIME.costRange} a month at the default settings, by our estimate from OpenRouter's current prices. A cheaper model brings it down. Set a credit limit on the key in OpenRouter and your bill can never pass it.`,
  },
  {
    q: "Do I need DataForSEO?",
    a: "No. A DataForSEO key is optional and adds real search volumes, keyword difficulty and Google's top 10 to the research. Without it, Surfacr researches with AI web search. DataForSEO has a $50 minimum first payment, and the balance doesn't expire.",
  },
  {
    q: "Will it break my site or my build?",
    a: "Nothing is installed on your site. On GitHub it opens a pull request that adds one Markdown, MDX or HTML file to the content folder you pick, so your host's preview deploy shows the page before you merge. On WordPress it uses the built-in REST API with an Application Password, so there's no plugin to update.",
  },
  {
    q: "Will AI-written pages get me penalized by Google?",
    a: "Google's spam policy targets pages made at scale with little value, whoever writes them. Surfacr writes at most 2 pages a week by default, skips topics you already cover, and lists its sources on every page. Pull requests and drafts are the default, so you can read before anything goes live.",
  },
  {
    q: "Do you guarantee ChatGPT will cite me?",
    a: "No. Nobody can. AI answers lean heavily on mentions of you on other sites, which no on-site page controls. What we do: pick questions you can realistically win, write a page built to answer each one, and tell you every month whether it got cited, so you see the result instead of a promise.",
  },
  {
    q: "What does lifetime mean?",
    a: `You pay $${LIFETIME.priceUsd} once and use Surfacr for as long as it runs, on up to ${LIFETIME.sites} sites, with future fixes and improvements included. There's no renewal and nothing to cancel.`,
  },
];
