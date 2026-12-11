# 06. Offer and go-to-market plan

Date: 2026-12-11. Method: the `hormozi-offer-architect` skill, full master workflow (market, value equation, value stack, pricing and guarantee, MAGIC name, lead magnet, acquisition plan, hooks), under its realism protocol. Inputs: `01-distribb-teardown.md`, `02-competitor-gap.md`, `03-blue-ocean.md`, `04-idea-validation.md`, `05-build-plan.md`, plus new research for this version (OpenRouter live price list, DataForSEO billing terms, lifetime-deal market and founder reports), cited inline.

Evidence tags: **[VERIFIED]** sourced (here or in 01-05, source named). **[BASE RATE]** industry default from the skill's realism reference. **[ASSUMPTION]** a guess, with how to test it. **[ESTIMATE]** our own arithmetic, shown.

---

## 0. Lifetime deal pivot (overrides everything below that conflicts)

The founder decided: Surfacr is sold **only** as a lifetime deal. **One payment of $99 (EUR 99 in the EU). No subscriptions, no tiers, no upsells.** Product promise: **buy it, plug it in, leave it.** A 5-minute setup, then it runs on autopilot for years without babysitting, at near-zero maintenance and near-zero ongoing cost for us.

What that changes, and the decisions taken:

| Earlier version of this doc                                                     | Now                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Starter $29 / Pro $79 / Studio $199 a month, annual prepay, founding list price | **One price: $99 / EUR 99 once.** Every tier, annual option and list-price increase is removed.                                                                                                                                                                      |
| We pay LLM and SEO-data costs out of the subscription                           | **Bring your own key (BYOK).** The buyer adds an OpenRouter API key (one key pays for writing and for checking AI answers). A DataForSEO key is optional. Our server keys never pay for a buyer's generation.                                                        |
| Weekly re-check of 15-200 prompts                                               | **Monthly** re-check of targeted questions (capped, rotating), so the buyer's API bill stays a few dollars a month.                                                                                                                                                  |
| Review by default, autopilot as a Pro feature                                   | **Autopilot on by default** after setup. Safe defaults: 2 pages a week max, WordPress drafts (one toggle for auto-publish), GitHub PRs (one toggle for auto-merge).                                                                                                  |
| Free first page on our money                                                    | **Removed.** A free page costs us LLM spend with no recurring revenue to recover it. The 30-day refund is the trial. The free scan stays, capped (section 7).                                                                                                        |
| 90-day "proof or refund" on GSC impressions                                     | **Removed.** A one-time product has no recurring fee to cover a long outcome refund, and BYOK means the buyer controls the spend. Replaced with 30-day no-questions refund + a 60-day "it connects or it's free" guarantee + a written shutdown promise (section 5). |
| Scarcity: 100 founding seats at a locked monthly price                          | **Batches of lifetime seats.** Batch 1 = 100 seats. A batch closes when sold out; sales pause until support load from that batch is cleared. Price never changes. Batch-1-only bonus: founder reviews your first opportunity list (section 4).                       |
| Projections in MRR                                                              | Projections in **one-time sales per month**. No recurring base. Read section 9 before getting excited.                                                                                                                                                               |

Why BYOK is the whole thing: a $99 one-time payment cannot fund years of LLM calls. Our own cost per page was estimated at ~$0.50 in 01; at 2 pages a week that is ~$4/month per buyer, or ~$50/year, forever, so the $99 would be gone in two years with every buyer still running. BYOK removes that cost and the abuse vector (nobody can burn our credits through a lifetime account). It also makes "leave it running" honest: the product never has to be throttled to protect our margin.

Build implications belong in `05-build-plan.md` (its Lifetime deal pivot section). The offer depends on these product rules, so they are listed here too:

1. Keys are stored encrypted per account, never sent to the browser, verified on save (a tiny test call).
2. Model is a setting with a default and an ordered fallback list. The default writer is `~google/gemini-flash-latest`, then `~openai/gpt-mini-latest`, then `openrouter/auto`; these moving aliases were live on 2026-12-11 [VERIFIED, https://openrouter.ai/api/v1/models], so a retired model id does not break autopilot. A buyer can pick a premium writer (for example `~anthropic/claude-sonnet-latest`).
3. Every external failure is recorded on the item, retried with backoff on the next cron tick, and shown as a plain status. After repeated failures (revoked key, out of credit, revoked WordPress password), autopilot pauses itself and records why; the reason is shown in the app. No email is sent (not built).
4. Spend control is the **credit limit on the buyer's OpenRouter key**, which OpenRouter enforces; there is no spend cap inside Surfacr (not built). The settings page shows an estimated monthly API cost for the current settings.
5. One license covers **3 connected sites** on hosted Surfacr. Connecting a 4th is refused with a plain message (enforced when a connection is saved).
6. Only stable, versioned APIs: WordPress REST API v2 + Application Passwords, GitHub REST API, HTTPS webhooks with HMAC, OpenRouter's OpenAI-compatible chat API. No scraping of ChatGPT or Google, no headless browser, no WordPress plugin, no script on the buyer's site.

---

## 1. Summary

- **Offer:** Surfacr Lifetime. Connect your site once. Surfacr finds the Google searches and AI-chatbot questions where competitors get named and you don't, writes one sourced page per gap (2 a week max), ships it as a GitHub pull request or WordPress post, and re-checks those questions every month. Nothing installed on your site. Your own OpenRouter key pays the AI bill, typically **~$1-4 a month** at default settings [ESTIMATE, section 5].
- **Price:** **$99 once (EUR 99 incl. VAT in the EU).** Lifetime access, all future updates to the publishers and writer, up to 3 sites per license.
- **Guarantee:** 30-day refund, no questions. Plus 60 days: if Surfacr can't publish to your site and we can't fix it, full refund. Plus the shutdown promise: if Surfacr ever closes, 90 days' notice, full export, and the source code released under MIT so you can self-host.
- **Scarcity (true):** batch 1 is 100 seats; sales pause after each batch until support is caught up. Price stays $99.
- **Lead magnets:** v0 AI crawler access check (no LLM cost, ship first); v1 "Who ChatGPT recommends instead of you" scan (capped, paid by us as marketing).
- **Honest read of the money:** conservative case is ~54 sales in year 1 (~$4.6K net, ~$380/month). Base is ~310 sales (~$26K net, ~$2.2K/month average). There is no recurring revenue, so income stops when sales stop. Kill lines in section 11.

---

## 2. Market (WF1)

Diagnostic triad (assumed from the research; the founder asked not to be asked):

- **Current state:** product or store live, little or no organic traffic, no marketer, no SEO habit. "Built it, zero users" is the repeated story [VERIFIED, 04 Indie Hackers threads].
- **Desired state:** buyers find them on Google and in ChatGPT/Perplexity answers, without the founder becoming an SEO or paying $100/month forever.
- **Obstacle:** they don't know which questions to target, can't write sourced pages fast, can't publish to a repo-based site without dev work, and tried tools that cost $97-299/month, used them two weeks and cancelled [VERIFIED, 02 VOC #1].

**Market:** wealth (more customers for a business). Sub-market: organic and AI-search acquisition for small online businesses.

**Niche ladder:**

- L0 "SEO content tool": $3-5 per article market, red ocean [VERIFIED, 01].
- L1 "AI SEO for SaaS and stores": $49-99/month bundles, red [VERIFIED, 02].
- L2 "Get cited by AI and rank on Google": trackers $29-95/month, self-serve end abandoned by Profound and AthenaHQ [VERIFIED, 02].
- **L3 (our wedge): "Indie and vibe-coded SaaS founders whose site is a GitHub repo on Vercel/Cloudflare/Netlify, who refuse another subscription: research-led pages shipped as a pull request, on autopilot, paid once."** Second channel: WordPress and WooCommerce sites, no plugin.

The lifetime format fits this L3 well. Subscription fatigue is the top complaint in the VOC (02 #1), and "BYOK, ~$10/month" indie clones already exist, which proves some of this buyer prefers paying the raw API bill to paying a markup [VERIFIED, 02, Indie Hackers BYOK tool post]. Lifetime-deal buyers on AppSumo already pay $39-59 for AI auto-blog WordPress plugins [VERIFIED, https://appsumo.com/products/ai-content-writer/ shows $59 lifetime, 60-day refund; aggregator lists WPAutoBlog at $39, unverified: https://zplatform.ai/ai-lifetime-deals/wpautoblog/].

**ICP avatar:** solo or two-person SaaS founder, built with Cursor, Lovable, Bolt or Claude Code, site is Next.js or Astro in a GitHub repo on Vercel. 0-50 paying customers. Has asked "how do I get users" in public. Knows competitors by name. Already has an OpenRouter or OpenAI key (they build with LLMs). Merges bot PRs (Dependabot). Pays with a personal card, hates recurring charges.

Secondary: WooCommerce/WordPress owner with a dead blog, wary of plugins slowing the site. Less likely to have an API key: setup guide must cover "create an OpenRouter key" in 2 minutes.

**Scores:**

| Criterion        | Score            | Evidence                                                                                                                                                                                                                                                                   |
| ---------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Massive pain     | 6                | "Nobody knows I exist" is acute and repeated [VERIFIED, 04]. SEO is felt as slow, not urgent [VERIFIED, 02].                                                                                                                                                               |
| Purchasing power | 7 (was 5)        | $99 once is an impulse buy for anyone who pays $29-99/month tools [VERIFIED, 02 price table]. BYOK cost is a few dollars a month [ESTIMATE, section 5].                                                                                                                    |
| Easy to target   | 7                | Indie Hackers, r/SaaS, r/indiehackers, X, Product Hunt, Lovable/Cursor/Claude Code communities; lifetime-deal communities (AppSumo, LTD groups) as an extra pool [VERIFIED, 02, 04]. Sizes not measured [ASSUMPTION: count weekly "how do I get users" threads in week 1]. |
| Growing market   | 8                | ~1.2M new Lovable projects a week; AI answers on five engines [VERIFIED, 04].                                                                                                                                                                                              |
| **Total**        | **28/40 (good)** | Up from 26 because the one-time price removes the purchasing-power objection. It does not fix pain urgency.                                                                                                                                                                |

**Top 3 underserved gaps:** (1) a set-and-forget writer that doesn't charge rent; (2) research-led publishing into a code repo with zero runtime (only RightBlogger does PRs, no research or tracking) [VERIFIED, 02]; (3) WordPress without a plugin (Distribb, Outrank, SEObot all ship plugins) [VERIFIED, 01, 02].

**Entry wedge:** free scan of your site, then $99 once with a 30-day refund.

---

## 3. Dream outcome and value equation (WF2)

**Dream outcome, buyer's words:**

- SaaS: "I set it up on a Sunday and forgot about it. Six months later people find my product on Google and ChatGPT names it."
- Store: "My store's buying guides show up when shoppers ask 'best X for Y', and I didn't write one of them."

Status line for the homepage: stop being the founder nobody has heard of, without another monthly bill.

**Value equation, lever by lever:**

| Lever                       | What we do                                                                                                                                                                                                                                                                                                       |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dream outcome (up)          | Sell "questions won while you weren't looking", named per page. Google stays half the promise because AI referrals are ~0.3% of web traffic [VERIFIED, 04].                                                                                                                                                      |
| Perceived likelihood (up)   | Show the exact question each page targets and who gets cited today. Our own site is customer zero with a public before/after log. Monthly re-check says "cited / not cited / no change yet" plainly. Honest "when to pick the competitor" sections [VERIFIED, 04]. Shutdown promise answers "lifetime of what?". |
| Time delay (down)           | First opportunity list minutes after connecting; first PR or draft the same day [ASSUMPTION: writer latency 60-150 s per page per 05, plus queue]. Ranking/citation results still take weeks; we say so.                                                                                                         |
| Effort and sacrifice (down) | 5-minute setup: paste URL, paste OpenRouter key, connect GitHub token or WordPress Application Password, pick two toggles. Then nothing. No plugin, no script, no CMS migration, no topic picking, no subscription to remember to cancel.                                                                        |

**Problems -> solutions (trimmed):**

| Problem                           | Flavor              | Solution                                              | Vehicle                                                                         | Cost to us         |
| --------------------------------- | ------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------ |
| Don't know what to write          | not sure it'll work | Find winnable questions without keyword skills        | Software: opportunity finder                                                    | Zero (buyer's key) |
| Don't know if ChatGPT mentions me | not sure            | See who AI recommends instead of you                  | Software: checks via OpenRouter web-search models (Perplexity Sonar, `:online`) | Zero               |
| Writing takes hours               | too slow            | Sourced draft without writing                         | Software: writer + automatic quality check with one rewrite                     | Zero               |
| AI content reads generic          | not sure            | Grounded in your site's facts and cited sources       | Crawl + sources + quality check                                                 | Zero               |
| Fear of a Google penalty          | not sure            | Max 2 pages/week, topic de-dup, sources required      | Product rule                                                                    | Zero               |
| Site is a repo, not a CMS         | too much effort     | Publish without a webhook receiver                    | GitHub PR publisher                                                             | Zero               |
| Plugins slow the site             | costs too much      | WordPress without a plugin                            | REST + Application Password                                                     | Zero               |
| Don't want a bot on production    | not sure            | PRs and drafts by default, one toggle to auto-publish | Product rule                                                                    | Zero               |
| Surprise AI bill                  | costs too much      | OpenRouter key credit limit + cost estimate on screen | Software                                                                        | Zero               |
| Tool breaks while I'm not looking | not sure            | Self-pausing autopilot, reason shown in the app       | Software                                                                        | Zero               |
| "Lifetime" deals die              | not sure            | Shutdown promise: notice, export, MIT source          | Policy                                                                          | Founder commitment |
| Subscription fatigue              | costs too much      | $99 once                                              | Pricing                                                                         | n/a                |

**Cut:** founder calls (except batch-1 plan review, capped), done-for-you social, backlink exchange (spam-policy risk), image generation, 150 languages, weekly tracking (too expensive for the buyer's key), daily anything.

---

## 4. Value stack (WF3)

Anchors are what the buyer pays for the closest alternative, over 3 years (a fair "lifetime" horizon to compare). Not claims that our output equals a freelancer's.

| Component                                                            | What it does                                                                                                                                     | Objection killed                        | Alternative's 3-year cost                              | Source                                                                                                                  |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| **Winnable Questions Finder**                                        | Ranks Google searches and AI prompts where competitors are named and you aren't; refreshes itself when the queue runs low                        | "I don't know what to write"            | Peec AI $95/mo = $3,420                                | [VERIFIED, 02]                                                                                                          |
| **Autopilot Writer** (up to 2 pages/week)                            | Answer-first page per question, sources listed, "when to pick the other option", your site's facts                                               | "AI content is generic"                 | Distribb $97/mo = $3,492; SEObot $49/mo = $1,764       | [VERIFIED, 02]                                                                                                          |
| **Ship-It-Your-Way publishing**                                      | GitHub PR in your repo's frontmatter format (or auto-merge), WordPress draft (or auto-publish), signed webhook, Markdown/HTML download           | "My site is a repo" / "No plugins"      | 2-4 dev hours to build a webhook receiver [ASSUMPTION] | -                                                                                                                       |
| **Monthly Question Check**                                           | Re-asks the targeted questions on web-search-enabled models; shows cited / not cited / no change yet per page                                    | "How do I know it worked?"              | Otterly Lite $29/mo = $1,044                           | [VERIFIED, 02]                                                                                                          |
| **Cost Dial**                                                        | Estimated monthly API cost of your settings; the hard cap is the credit limit on your OpenRouter key                                             | "I'll get a surprise AI bill"           | n/a (risk removal)                                     | -                                                                                                                       |
| **Self-Healing Autopilot**                                           | Retries with backoff, model fallback list, pauses itself after repeated failures and tells you why, once                                         | "It'll break while I'm not looking"     | n/a (risk removal)                                     | -                                                                                                                       |
| **Penalty-Safe Pacing**                                              | Cap of 2 pages/week, topic de-dup, sources required                                                                                              | "Google will punish AI content"         | n/a                                                    | Scaled content abuse policy [VERIFIED, 04]                                                                              |
| **Keep Everything**                                                  | Pages are plain files or WordPress posts; nothing fetches from us at runtime                                                                     | "Lock-in"                               | n/a                                                    | Competitor starters fetch at runtime [VERIFIED, 02]                                                                     |
| **Bonus 1: AI Crawler Access Check**                                 | Tells you if robots.txt or your CDN blocks GPTBot, ClaudeBot, PerplexityBot, Google-Extended; re-runs monthly                                    | "Maybe AI can't see my site"            | Free on our site too; not inflated                     | -                                                                                                                       |
| **Bonus 2: Alternatives Starter Pack (NOT BUILT; do not advertise)** | The first two queued pages are "{you} vs {top competitor}" and "{top competitor} alternatives"                                                   | "Will anything happen early?"           | 2 freelance posts, $500                                | Freelance $250-450/post [VERIFIED reported, 03]; vs/alternatives strongest AI-traffic page type for SaaS [VERIFIED, 04] |
| **Bonus 3: 5-Minute Setup Guides**                                   | One page per platform: OpenRouter key, WordPress Application Password, GitHub fine-grained token, Vercel/Netlify/Cloudflare notes, common errors | "I'm not technical enough"              | n/a                                                    | -                                                                                                                       |
| **Bonus 4: Customer Zero Log**                                       | Our own public before/after: every page on surfacr's site, its question, its result                                                              | "Does it work on a real site?"          | Free                                                   | -                                                                                                                       |
| **Batch-1 bonus: Founder Plan Review**                               | The founder personally reviews your first opportunity list and sends 3 notes (async, within 5 business days)                                     | "Will it pick the right topics for me?" | ~1 hour of a consultant                                | Capped at 100 buyers, ~25 founder hours [ESTIMATE]                                                                      |

**Anchor line for the pricing page:** "A writer plus a tracker costs about $3,500-4,500 over three years [Distribb or Outrank + Otterly, sourced]. Surfacr is $99 once plus your own AI bill, about $36-145 over three years at default settings [ESTIMATE: $1-4/month x 36]." Shown with sources and dated. No fake struck-through price.

**Objection check:**

1. "Lifetime deals die" -> shutdown promise (section 5), pages live on your site, MIT source on closure.
2. "I don't want to manage an API key / bill" -> 2-minute OpenRouter guide, Cost Dial with hard cap, estimated cost on screen.
3. "AI content gets penalized" -> pacing cap, sources, drafts/PRs by default.
4. "I won't let a SaaS touch production" -> PRs and drafts by default; scoped token or Application Password, revocable.
5. "It won't work, AI visibility is off-site" -> we say so up front; Google is half the promise; 30-day refund; monthly check shows the truth.
6. "Will it keep working in 2028?" -> stable APIs only, moving model aliases with fallbacks, self-pausing autopilot.

**Scarcity (true):** lifetime seats sold in batches. Batch 1 = 100 seats. Reason, stated on the page: "We are a small team. We sell lifetime seats in batches so support never gets behind. When a batch sells out, sales pause until we've cleared the questions it brought." The counter reads from the payment provider, not a hard-coded number. Founder commitment: actually pause.

**Urgency (true):** the Founder Plan Review exists for batch 1 only, because it costs founder hours. Batch 1 closes when 100 seats sell. No dates invented, no countdown timer.

Banned on our site: fake timers, invented "spots left", fake struck-through prices, "guaranteed citations", "unlimited" anything we'd have to walk back.

---

## 5. Pricing and guarantee (WF4)

### Price

|                      |                                                                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Surfacr Lifetime** | **$99 once** (US/rest of world). **EUR 99 incl. VAT** in the EU.                                                                                                          |
| Includes             | Up to 3 sites per license, autopilot, all publishers (GitHub, WordPress, webhook, download), monthly question check, all future fixes and improvements to these features. |
| You pay separately   | Your OpenRouter usage (required). DataForSEO (optional).                                                                                                                  |
| Not included         | Nothing is held back behind another plan. There is no other plan.                                                                                                         |

Why $99 and why no tiers: the founder set it. It also sits right for the market: AppSumo AI auto-blog lifetime deals list at $39-59 for plugin-based, volume tools [VERIFIED, AppSumo listing above]; we're above them because of research, repo publishing and the AI-answer check, and far below 3 years of any subscription in the 02 table. The skill's "anchor then step-downs" structure doesn't apply to one price; the anchor is the 3-year subscription comparison above, and there is nothing cheaper to step down to. Do not add payment plans; at $99 they add support and failed-payment handling for no reason.

Why 3 sites: a solo founder with a couple of products is the ICP. Our per-site cost is cron runs and D1 rows (tiny), but support load scales with sites (connection errors are the main support cost, 05 section 7). Someone with 20 client sites is an agency and buys more licenses at the same $99. That is the same product, not a tier; don't promote it.

Payment provider: use a merchant of record (Lemon Squeezy, Paddle or similar) so EU VAT is handled for us. Their published fees are around 5% + $0.50 per sale [ASSUMPTION: check at signup]. Net per sale ~$90 outside the EU, ~EUR 75-80 inside after VAT [ESTIMATE]. Planning figure: **$85 net per sale** after fees, VAT mix and a 5-10% refund rate [ESTIMATE, BASE RATE refund for low-ticket software unknown, measure].

### What the buyer's API bill looks like (shown on the pricing page and in settings)

Prices from OpenRouter's live model list on 2026-12-11 [VERIFIED, https://openrouter.ai/api/v1/models]: `~anthropic/claude-sonnet-latest` $2 / $10 per million input/output tokens; `~google/gemini-flash-latest` $1.50 / $7.50; `perplexity/sonar` $1 / $1 plus $0.005 per request web search; Exa web search via the `:online` suffix $0.007 per request [VERIFIED, https://openrouter.ai/docs/guides/features/web-search].

| Default activity       | Volume                                  | Est. cost       | Working                                                                                                                                                                          |
| ---------------------- | --------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pages written          | 2/week, ~9/month                        | $0.70-1.50      | ~$0.08-0.17/page on the default Gemini Flash: 3 web-search research calls (~$0.025), draft ~20K in / 5K out (~$0.07), one rewrite if the quality check fails (~$0.07) [ESTIMATE] |
| Opportunity refresh    | when the queue runs low, at most weekly | $0.10-0.60      | One refresh a month, two at the high end [ESTIMATE]                                                                                                                              |
| Monthly question check | each live page once a month, one engine | $0.30-1.00      | ~$0.006-0.02 per check; ~50 live pages after six months [ESTIMATE]                                                                                                               |
| **Total**              |                                         | **~$1.10-3.10** | Show as "about $1-4 a month"; a premium writer (Claude Sonnet, ~$0.12-0.30/page) puts the top near $4.20                                                                         |

These are the same per-unit costs as `estimateMonthlyApiCost` in `src/shared/surfacr.ts` (in-app estimate) and `estimateMonthlyCost` in `web/src/lib/surfacr.ts` (pricing calculator). Change all three together.

Shown honestly: "Estimate. Your bill depends on the model you pick. Set a credit limit on your OpenRouter key and your bill can't pass it." Model aliases can move to a newer model at a different price [ASSUMPTION about alias behaviour: verify in OpenRouter docs before launch].

DataForSEO is optional: $50 minimum one-time top-up, pay as you go, balance doesn't expire [VERIFIED, https://dataforseo.com/help-center/minimum-payment, https://dataforseo.com/pricing]. At "a few dollars a month" of planning calls (01) that top-up lasts roughly a year or more [ESTIMATE]. Pitch it as "add it if you want real search volumes; skip it and Surfacr researches with AI web search".

### Our cost per buyer

Hosting on the existing Cloudflare Workers/D1 setup: a few cron runs a week per site, a few hundred rows a month. Well under $0.10 per buyer per month [ESTIMATE; measure after 50 buyers]. Free scan (lead magnet v1) is our real marketing cost: ~$0.05-0.15 per scan [ESTIMATE], capped at 25/day = at most ~$110/month. Support is the real lifetime cost: founder reports say lifetime cohorts can turn negative once support time is counted [VERIFIED anecdote, https://www.indiehackers.com/post/4-years-into-an-appsumo-lifetime-deal-the-unvarnished-math-and-a-question-i-m-stuck-on-4dd2b262ac, https://www.producthunt.com/p/general/sold-340-ltds-at-launch-nearly-killed-the-product-18-months-later]. That is why setup guides, plain statuses and batch caps are part of the offer, not nice-to-haves.

### Guarantee (verbatim copy)

Unconditional short guarantee + a conditional "it works on your site" guarantee + a shutdown promise. No outcome guarantee: rankings and citations take months, and a long outcome refund on a one-time product is an open liability with no recurring fee to cover it.

> **30-day refund, no questions.** Buy it, set it up, watch it write. If you don't want it within 30 days, email us and we refund the full $99. Every page it already published stays yours.
>
> **It connects, or it's free.** If within 60 days Surfacr can't publish to your site (GitHub, WordPress or webhook) and we can't fix it, we refund you in full.
>
> **Lifetime means the life of Surfacr, and here's our promise if that ever ends.** If we ever shut down, you get 90 days' notice, a full export of your pages and data, and we release Surfacr's source code under the MIT license so you can run it yourself. Your pages are already plain files on your own site, so nothing on your site breaks either way.

Rules (billing, not marketing): refund once per buyer; the 60-day guarantee needs the buyer to answer our support email with the error shown. The shutdown promise is a founder commitment; the codebase is a fork of MIT-licensed OpenSEO, so releasing it is legally simple [ASSUMPTION: founder confirms he will honor this before it goes on the page].

---

## 6. Name (WF5)

Product name stays **Surfacr**. Offer names:

1. **"Surfacr Lifetime: Pay Once, Get Found on Google and ChatGPT"** (magnetic + goal + container). **Chosen for the pricing page.**
2. "The Set-and-Forget SEO Writer for SaaS Founders" (avatar + container). Good for launch posts.
3. "Who ChatGPT Recommends Instead of You: Free Scan" (magnetic + goal). **Chosen for the lead magnet.**
4. "The Nothing-to-Install SEO Autopilot for Vercel Sites" (avatar by stack). Landing variant for Next.js founders.
5. "Founding 100" (scarcity). Badge for batch 1, not a name.
6. Rejected: "Get Cited in 90 Days" (reads as a citation guarantee, dishonest).

---

## 7. Lead magnets (WF6)

### v0: AI Crawler Access Check (ship first, no LLM cost)

| Field          | Spec                                                                                                                                                                                                                                                                                                                                |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Narrow problem | "Can ChatGPT, Claude and Perplexity even read my site?" Cloudflare bot rules and default robots.txt sometimes block AI crawlers [ASSUMPTION: count blocks across the first 100 checks; publish the share].                                                                                                                          |
| Type / format  | Awareness. One-field tool at `/tools/ai-crawler-check`: fetch robots.txt and the homepage with each AI user agent, show allowed/blocked per bot and `llms.txt` present or not. No LLM calls. Rate-limited by IP. Same SSRF handling as the WordPress verify step (`normalizeAndValidateStartUrl`, `publicFetch`, manual redirects). |
| Bridge         | "AI can read your site. Does it recommend you? Run the free scan."                                                                                                                                                                                                                                                                  |
| CTA            | One button: "Check who ChatGPT recommends instead of you".                                                                                                                                                                                                                                                                          |

### v1: "Who ChatGPT Recommends Instead of You" scan

| Field                                   | Spec                                                                                                                                                                                                      |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Narrow problem                          | "Is AI recommending my competitor instead of me?" (the emotional question from 03).                                                                                                                       |
| Type / format                           | Trial sample of the finder. URL in; 10 buyer questions, which engines answer, who gets named, whether you do, and 3 questions we think you can win. Email required for all 10.                            |
| Who pays                                | Us, with our key, as marketing. This is the only place our key is used, and it touches no buyer account. Cap 25 scans/day, one per domain per 30 days [ASSUMPTION: raise when cost per scan is measured]. |
| Delivery before the public route exists | Founder runs the finder by hand for people who reply in communities and sends a screenshot. That is the warm-outreach motion.                                                                             |
| Bridge                                  | "These 3 are winnable. Surfacr writes them and keeps going, for $99 once on your own AI key. 30-day refund."                                                                                              |
| Quality check                           | Would they pay $10 for this report? Must be yes; if the questions look generic, fix the generator before promoting.                                                                                       |

---

## 8. Acquisition plan (WF7, Core Four with gates)

A lifetime product has no recurring base, so acquisition never stops. The plan favours channels that compound without founder hours (content, affiliates) over channels that eat them.

### 1. Warm-ish outreach (now)

No warm list [ASSUMPTION]. Closest thing: people who publicly asked for help.

- 15 personalized touches a day, 5 days a week (~300/month), ~90 minutes/day [ESTIMATE].
- Where: Indie Hackers, r/SaaS, r/indiehackers, X replies to "launched, zero users" posts, Lovable/Cursor/Claude Code Discords, Product Hunt launch comments.

```
Opening:  Congrats on shipping [product]. Read your post about [specific thing].
Value:    I asked ChatGPT "[best X for Y]". It names [Competitor A] and [B], not you. [screenshot]
Question: Want the other 9 questions it checked? Free, takes me a few minutes.
(if yes, send scan)
Bridge:   3 of these look winnable. Surfacr writes them and opens PRs on your repo, on autopilot. $99 once, runs on your own OpenRouter key, 30-day refund.
CTA:      Want the link?
```

Follow up 3 times over 7 days. End on a yes/no question.

### 2. Content machine (now, compounding)

- Customer zero: every page in section 10 is written by Surfacr and shipped as a PR to our own repo, with its target question tracked monthly in the public log.
- Cadence: 2 pages/week on our site (same cap as buyers), 1 build-in-public post a week with a real number (including "no change yet"), daily community replies.
- Pillars: (1) what AI recommends in a category and why; (2) SEO in a repo with zero runtime; (3) honest evidence (what doesn't work: FAQ schema, volume); (4) our own results; (5) "pay once" tooling for indie founders.
- Every piece ends with the scan CTA.

### 3. Launch events (one-shot, within the first 60 days)

Product Hunt and Indie Hackers launch posts after the customer-zero log has 4+ weeks of data. Lifetime-deal communities and newsletters as a second wave. **AppSumo: not at launch.** Their listings run 60-day refunds and discounted prices [VERIFIED, AppSumo listing above], and the marketplace takes a revenue share [ASSUMPTION: confirm terms]; at $99 that would leave little per seat and conflicts with the single-price rule. Revisit after batch 2 if organic sales stall.

### 4. Affiliates (after 20 buyers)

30% of $99 (~$30) per sale [ASSUMPTION: test rate], paid by the merchant of record's built-in affiliate feature, so we run no affiliate system. Buyers who got results are the first affiliates. Distribb runs three affiliate tools, so the channel works in this category [VERIFIED, 01].

### 5. Cold outreach (gated)

Gate: 5+ paid buyers from warm-ish outreach and a script with a measured reply rate. Then founders of recent Product Hunt launches with a Next.js/Astro repo, 50 personalized emails a day with a real screenshot. **Locked.**

### 6. Paid ads (gated, probably never)

Gate from the skill is LTV:CAC > 3:1. LTV is ~$85 and never grows, so CAC must stay under ~$28. Search ads for AI SEO terms are crowded [VERIFIED, 04]; that bar is unlikely. Cheapest test if ever unlocked: one indie newsletter sponsorship with a tracked link. **Locked.**

Also free: list the GitHub flow in MCP directories and, when a GitHub App ships, GitHub Marketplace (04 motion 3).

---

## 9. Projections (bottom-up, three scenarios)

All conversion rates are measure-first placeholders. Plan on Conservative.

**Outreach funnel, per month (300 touches):**

| Step                       | Conservative | Base  | Optimistic | Tag                                                                                                                                      |
| -------------------------- | ------------ | ----- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Touch -> accepts free scan | 10%          | 20%   | 30%        | [ASSUMPTION: between cold 1-5% and warm 30-60% BASE RATE, because these people asked for help]                                           |
| Scan -> buys $99           | 5%           | 10%   | 15%        | [ASSUMPTION: one-time with refund converts above subscription trials; BASE RATE new offer close 10-15% applies to calls, not self-serve] |
| **Sales/month**            | **1.5**      | **6** | **13.5**   | [ESTIMATE]                                                                                                                               |

**Inbound from our site** (04's visitor curves, linear month 1 -> 12; check rate as in 04; check -> buy raised because $99 once is easier than a subscription):

| Case         | Visitors m1 -> m12 | Total visitors y1 | Scan rate | Scan -> buy | Sales y1                                |
| ------------ | ------------------ | ----------------- | --------- | ----------- | --------------------------------------- |
| Conservative | 1,000 -> 4,000     | ~30,000           | 3%        | 4%          | ~36                                     |
| Base         | 2,000 -> 8,000     | ~60,000           | 5%        | 8%          | ~240                                    |
| Optimistic   | 4,000 -> 15,000    | ~114,000          | 7%        | 12%         | ~960, **no evidence this is reachable** |

[ESTIMATE: visitors from 04 section 1; rates ASSUMPTION.]

**Year 1:**

| Case         | Outreach sales | Inbound sales | Total   | Net at $85  | Average per month            |
| ------------ | -------------- | ------------- | ------- | ----------- | ---------------------------- |
| Conservative | 18             | 36            | **54**  | **~$4.6K**  | ~$380                        |
| Base         | 72             | 240           | **312** | **~$26.5K** | ~$2.2K                       |
| Optimistic   | 162            | 960           | 1,122   | ~$95K       | unreachable without evidence |

Launch spikes (Product Hunt, lifetime-deal communities) are not in the table: no evidence of size for us. Treat any spike as a bonus.

Reading it honestly:

- Conservative pays for itself (our hosting cost is near zero) but is a side income, not a business: ~$380/month.
- Base just reaches the 04 bar of EUR 2K/month on average, front-loaded in the second half of the year, and drops to zero the month sales stop. There is no MRR to fall back on.
- Batches: base sells ~26/month, so batch 1 (100 seats) closes in about 4 months. Conservative takes ~2 years to fill batch 1, so the scarcity line is true but won't create pressure in that case. Don't fake it.
- What moves the math most: the content machine (inbound is 75% of base sales), affiliates (buyers selling for us), and the scan's quality. Outreach alone caps out at ~6 sales/month for ~30 founder hours.
- Support capacity: at ~300 buyers in year 1 (base), if 1 in 3 opens one connection ticket a year at ~15 minutes each, that's ~25 hours/year [ESTIMATE]. Fine, if the setup guides and error messages are good. If tickets run 3x that, pause sales between batches as promised.

---

## 10. Pages for our own website (`/home/user/surfacr/web`)

Code note for the orchestrator: `web/src/lib/surfacr.ts` still holds the Starter/Pro/Studio plans, `FOUNDING_DEADLINE` and monthly prices, and `/pricing` and the homepage read from it. Replace with a single lifetime offer object: price USD 99 and EUR 99, sites 3, batch size 100, guarantee text from section 5, BYOK cost range "$1-4/month". Remove every $29/$79/$199 mention. The OpenSEO marketing pages (Ahrefs/Semrush alternatives and pricing pages, `what-broke-the-99-dollar-ceiling`) don't serve Surfacr's buyer; hide or replace them.

Every page below follows our method: one target question, direct answer near the top, sources, fair comparison, no invented numbers.

### 10.1 Homepage `/`

- **H1:** Get found on Google and quoted by ChatGPT. Pay once. Nothing to install.
- **Sub:** Surfacr finds the questions where AI and Google name your competitors instead of you, writes a sourced page for each, and ships it as a GitHub pull request or WordPress post, every week, on its own. $99 once. Runs on your own AI key, about $1-4 a month.
- **Primary CTA:** See who ChatGPT recommends instead of you (free scan). **Secondary:** Get lifetime access, $99.
- **How it works (3 steps, "5 minutes, then leave it"):** 1. Paste your URL and your OpenRouter key. 2. Connect GitHub or WordPress. 3. Pick two toggles (PR or auto-merge, draft or publish). Then Surfacr finds questions, writes up to 2 pages a week, and re-checks them monthly.
- **Built for:** SaaS sites in a GitHub repo (Next.js, Astro, Nuxt on Vercel, Cloudflare, Netlify): a Markdown file in a pull request, zero runtime. WordPress and WooCommerce: the built-in REST API, no plugin. Anything else: signed webhook or download.
- **"Leave it" block:** credit limit on your own key, self-pausing autopilot that shows the reason in the app, moving model aliases, no plugin to update.
- **What we don't do:** no subscription, no backlink exchange, no plugin or script, no 30 unreviewed articles a month, no guaranteed citations.
- **Proof block:** Customer Zero log, updated monthly. Until there is data: "started on [date], first results expected in 4-8 weeks."
- **Honesty line:** "AI chatbots send far less traffic than Google today, so every page is built to rank on Google too." Cite the figure from 04.
- **Pricing teaser + guarantee + FAQ:** Why do I need my own key? What will it cost me a month? What does lifetime mean if you shut down? Will AI content get me penalized? Will it break my build? Do you guarantee ChatGPT will cite me? (No, and here's what we do guarantee.)

### 10.2 Pricing `/pricing`

One card: Surfacr Lifetime, $99 once (EUR 99 in the EU, auto-detected, with a toggle). Everything included, listed. Batch counter from the payment provider ("Batch 1: N of 100 seats left"). "What you'll pay to your AI provider" table from section 5 with a simple slider: pages per week (1-2) and model (cheap / default), showing the estimated monthly cost. 3-year comparison with sources and date. Guarantee verbatim. FAQ: BYOK, DataForSEO optional, 3 sites, refunds, shutdown promise, EU VAT.

### 10.3 `/byok` (Why you bring your own key)

Target question: "Why do AI SEO tools ask for your own API key?" Plain explanation: a one-time price can't pay for AI forever; your key means no markup, no credit limits from us, you can cap spend; how to create an OpenRouter key and set a limit; what Surfacr does with it (encrypted, never shown again, used only for your sites).

### 10.4 Comparison / alternative pages

Each has a dated, sourced pricing table, a "choose them if" section, a 3-year cost line, and our target question at the bottom.

1. `/surfacr-vs-distribb`: "Distribb alternative". Distribb wins on volume (30-90 articles), Shopify, social, GBP. We win on no plugin, GitHub PR, one-time price vs $97/month, no link exchange.
2. `/outrank-alternative`: "Outrank alternatives". Outrank wins on languages and volume; we win on review control, repo publishing, price model.
3. `/seobot-alternative`: "SEObot alternative". Credit SEObot's fact-check pass; its Next.js starter fetches at runtime vs our static files; $49/month vs $99 once.
4. `/lifetime-deal-ai-seo-tools`: "best lifetime deal AI SEO tool" (listicle, the most-cited page type [VERIFIED, 04]): Surfacr, the AppSumo auto-blog plugins, BYOK indie tools, with who each is best for and what "lifetime" means for each.

### 10.5 AEO articles (customer zero, written with Surfacr)

| #   | Slug                                                     | Target question                                                          | Why we can win it                                                                                          |
| --- | -------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| 1   | `/blogs/get-your-saas-recommended-by-chatgpt`            | "How do I get ChatGPT to recommend my SaaS?"                             | Core ICP question; our own data; honest about off-site factors (Ahrefs mentions study, 04).                |
| 2   | `/blogs/add-a-blog-to-nextjs-on-vercel-without-a-cms`    | "How to add a blog to a Next.js site on Vercel without a CMS"            | Vibe-coded founders ask it; the answer is Markdown in the repo, our product's model.                       |
| 3   | `/blogs/is-robots-txt-blocking-chatgpt`                  | "Is my site blocking GPTBot / ClaudeBot / PerplexityBot?"                | Pairs with the crawler-check tool; we can publish the block share from our checks.                         |
| 4   | `/blogs/publish-to-wordpress-without-a-plugin`           | "How to post to WordPress via the REST API with an Application Password" | Specific, under-served by plugin vendors.                                                                  |
| 5   | `/blogs/does-faq-schema-help-ai-citations`               | "Does FAQ schema help you get cited by AI?"                              | Honest read of 2026 evidence (04) that vendors avoid.                                                      |
| 6   | `/blogs/what-it-costs-to-run-ai-seo-on-your-own-api-key` | "How much does it cost to write SEO articles with the OpenRouter API?"   | Information gain: our real per-page costs from customer zero, live model prices. Feeds the BYOK objection. |

Plus `/tools/ai-crawler-check` (lead magnet v0), `/scan` (v1, when the public route exists), `/customer-zero` (public log), `/refund-and-lifetime-policy` (the guarantee and shutdown promise as a standalone, linkable page).

---

## 11. Why this might fail, and kill criteria

1. **No recurring revenue.** Every month starts at zero. If inbound content doesn't compound, income dies with the founder's outreach hours. Base case is only ~$2.2K/month on average.
2. **BYOK friction.** Store owners and non-technical builders may not have or want an API key. Each setup step loses buyers [ASSUMPTION: measure scan -> purchase -> key-added -> first PR funnel]. If fewer than 70% of buyers add a working key within 7 days, the setup is the bottleneck.
3. **Lifetime-support debt.** Founder reports show lifetime cohorts going negative once support is counted [VERIFIED anecdotes, section 5]. WordPress security plugins blocking REST and odd repo layouts are the known ticket sources (05 section 7).
4. **Lifetime buyers stop paying attention.** "Leave it" can turn into "forgot it, my key ran out, autopilot paused 8 months ago." Counter (not built yet): an email on pause plus a reminder after 30 days paused. Today the reason is only shown in the app; expect many dormant accounts. That's fine for our cost (near zero), bad for word of mouth.
5. **On-site pages may not move AI citations.** Off-site mentions correlate more with AI visibility [VERIFIED, 04]. Many buyers will see "no change" on AI. Counter: Google as half the promise, honest monthly check.
6. **External API change.** OpenRouter pricing or model aliases change, WordPress changes Application Passwords, GitHub token rules tighten. All are versioned and stable today, but "zero maintenance" is a goal, not a guarantee. Budget a few founder hours a quarter.
7. **Incumbent copy or price drop.** Outrank or Distribb add PR publishing, or an AppSumo tool undercuts at $39. Counter: research + check + honesty, and the shutdown promise competitors don't make.
8. **Spam-policy incident.** One buyer site demoted on auto-publish would be a reputation event [VERIFIED risk, 04]. Counter: cap never raised above 2/week by default; auto-publish is opt-in.

**Kill criteria:**

- **Day 30 after the first outreach day:** fewer than 3 sales from ~300 touches, or a scan someone calls "generic" in 3 of 10 conversations -> stop outreach, fix the scan or the message.
- **Day 60:** of all buyers, fewer than 70% have a working key and a first PR/draft -> stop selling, fix setup.
- **2027-06-30:** fewer than 100 total sales (batch 1 not sold out) -> stop active GTM work, keep the product running as promised, and decide between (a) AppSumo listing for distribution, or (b) re-scoping to Idea 2 from 04.
- **Any time:** refunds above 15% of sales in a month -> pause sales and read every refund reason.

---

## 12. Hooks and headlines (WF8)

| #   | Template   | Hook                                                                                                                | Trigger            |
| --- | ---------- | ------------------------------------------------------------------------------------------------------------------- | ------------------ |
| 1   | Question   | Ask ChatGPT for the best tool in your category. Is your product in the answer?                                      | fear               |
| 2   | Contrast   | Most AI SEO tools charge $99 a month to write 30 posts. Surfacr charges $99 once to write the 2 a week that matter. | greed              |
| 3   | Mistake    | The #1 mistake vibe-coded founders make with SEO: installing a blog CMS. Your repo already is one.                  | curiosity          |
| 4   | Number     | 5 minutes of setup. 0 plugins. 0 subscriptions. A sourced page in your repo every few days.                         | greed (low effort) |
| 5   | Bold claim | We'll tell you what our tool costs to run, to the cent, because you pay it, not us.                                 | belonging / trust  |

**Recommended #1: hook 1** for outreach and the scan (it's the emotional question from 03 and the scan answers it in minutes). **Hook 2** for the pricing page and launch posts: it states the whole offer in one line.

**Headline:** Get your SaaS found on Google and named by ChatGPT, on autopilot, for one $99 payment and nothing installed.

**Email subject (scan result):** "ChatGPT named [Competitor] for '[question]', not you"

---

## 13. Next 7 days

1. Ship `/tools/ai-crawler-check` (no LLM cost) and the `/customer-zero` page.
2. Replace the plan data in `web/src/lib/surfacr.ts` and `/pricing` with the single lifetime offer; delete $29/$79/$199 everywhere.
3. Run Surfacr on our own site with our own OpenRouter key (we are a buyer too); record real cost per page for article 6 and the pricing-page estimate.
4. Write the 5-minute setup guides (OpenRouter key with a spend limit, WordPress Application Password, GitHub fine-grained token).
5. Set up the merchant of record with USD 99 / EUR 99 incl. VAT, a 100-seat batch counter, and the refund policy page.
6. Start outreach: 15 touches a day, log touch, reply, scan, purchase, key-added, first PR in one sheet.
7. Put the kill dates (day 30, day 60, 2027-06-30) in the founder's calendar and get his yes on the shutdown promise before it goes live.

---

## Assumptions made (no founder input requested)

- 3 sites per license; more sites = another $99 license, not promoted.
- Batch size 100; sales pause between batches until support is caught up. Price never changes.
- Batch-1 bonus is a founder review of the first opportunity list (~25 hours total).
- No free first page; the 30-day refund is the trial. Free scan capped at 25/day on our key.
- Monthly (not weekly) checks: each live page's question once a month on one answer engine. No in-app spend cap; the buyer sets a credit limit on the OpenRouter key.
- Merchant of record for VAT; EUR 99 VAT-inclusive; ~$85 net per sale planning figure.
- Shutdown promise (90 days' notice, export, MIT source release) needs the founder's explicit yes.
- No AppSumo at launch; revisit if batch 1 hasn't sold by 2027-06-30.
- The founder can give ~3 hours a day to go-to-market for the first 60 days, then less.
- English only.
