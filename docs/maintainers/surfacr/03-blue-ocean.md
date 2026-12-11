# 03. Blue ocean strategy for Surfacr

> **Superseded pricing.** Pricing and monetisation in this doc (monthly tiers, free first page, MRR targets) are superseded by the lifetime deal pivot in `05-build-plan.md` and `06-offer.md` section 0: $99 once, bring your own key.

Date: 2026-12-11. Method: the blue-ocean-strategy skill (strategy canvas, Four Actions / ERRC, Six Paths, three tiers of non-customers, utility -> price -> cost -> adoption sequence, Quick Diagnostic score). Builds on `01-distribb-teardown.md` and `02-competitor-gap.md`; where those docs already verified a price, this doc reuses it and says so.

Evidence labels: **Quoted** = seen on a vendor page or a named study. **Reported** = third-party roundup, often vendor-adjacent; directional only. **Estimate** = our own reasoning, not a sourced number. Prices move often; check vendor pages before using any figure externally.

---

## 1. Summary

- The market splits into four alternatives that each do half the job. Autopilot writers ship volume but cannot show whether a page got the site cited by AI. Visibility trackers show the gap but write nothing. Agencies do both but cost $1,500 to $5,000 a month. DIY with ChatGPT is cheap but stops at a draft in a chat window.
- Autopilot writers have converged on one curve: about 30 articles a month for about $99, many CMS connectors, a backlink exchange, 150+ languages. That is a red ocean, priced at roughly $3 to $5 per article.
- Surfacr's blue ocean: **fewer pages, each one aimed at a specific Google query or AI prompt the site can realistically win, shipped with nothing installed, and measured afterwards per page.** We stop selling articles and start selling "questions won".
- Eliminate: backlink exchange, WordPress plugin / client-side script, social and video repurposing, volume as the headline number. Create: winnable-prompt discovery, GitHub pull-request publishing for vibe-coded sites, a per-page before/after citation report, store-data pages for WooCommerce (phase 2).
- Price corridor: **$29 to $99 a month**, below the autopilot writers' $97 to $99 headline and far below a tracker-plus-writer stack ($124+) or an agency. Target marginal cost under $10 per customer per month (estimate).
- Tagline: **"Get found on Google and quoted by ChatGPT. Nothing to install."**
- Quick Diagnostic score: **8/10** today (on paper). The gap to 10 is proof: the 10x utility claim rests on the closed-loop report, which we have not yet shown working for a real site.

---

## 2. The four alternatives and what they cost

| Alternative group           | Examples                                         | What the buyer gets                                                                                                                       | Typical price                                                                                                                                                                                                           | Evidence                                                                       |
| --------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| A. Autopilot AI writers     | Distribb, Outrank, SEObot, BabyLoveGrowth, Arvow | Keyword plan, ~9-90 articles/mo auto-published to a CMS, AI images, often a backlink exchange; some add an AI-visibility tracker          | Distribb Pro $97/mo for 30 articles (Accelerator $495); Outrank $99/mo for 30; SEObot $49 for 9, $199 for 50; BabyLoveGrowth $59-$99 for 30; Arvow $39-$69                                                              | Quoted (Distribb pricing page, see 01 teardown); Reported (roundups)           |
| B. AI visibility trackers   | Otterly, Peec AI, Profound                       | Daily/weekly checks of tracked prompts in ChatGPT, Perplexity, AI Overviews etc.; share of voice; cited sources. No writing or publishing | Otterly from $29/mo (15 prompts); Peec $95 (50 prompts), $245 (150), $495 (350); Profound now quote-only, reported $499 to $2,000+/mo                                                                                   | Reported (gracker.ai, rework.com, eclincher)                                   |
| C. Agencies and freelancers | SEO/GEO agencies, freelance writers              | Strategy, research, writing, sometimes links and reporting; human judgment                                                                | Small-business SEO retainer $500-$5,000/mo, agency average about $3,200/mo, freelancer about $1,350-$1,400/mo; AEO add-on reported $2,500-$5,000/mo; freelance 1,500-word post about $250-$450; 6-month minimums common | Reported (seo.com, designrush, webfx, rzlt.io, bestwriting.com, peakfreelance) |
| D. DIY with ChatGPT/Claude  | Founder + ChatGPT Plus or Claude Pro             | Drafts on request; the founder does research, picks topics, formats, publishes, and never measures                                        | About $20/mo plus several hours per page (Estimate)                                                                                                                                                                     | Estimate                                                                       |

Market context that shapes the canvas:

- AI chatbots still send a small share of traffic: reported 0.28% to about 1% of total web traffic in 2026, and Google organic drove about 27 times more conversions than all LLMs combined in one study. AI-referred visits convert somewhat better in several reports (e.g. 1.81% vs 1.39% for non-branded organic, Search Engine Land). **Implication: AEO alone is not a product. It must ride on top of Google SEO, which still pays the bills.** (Reported)
- Google's scaled content abuse policy (March 2024) targets mass-produced pages regardless of whether AI or humans wrote them. 2026 updates are reported to have hit high-volume AI sites hard; an Ahrefs study of 331k pages found AI content is not penalised as such, thin content at scale is. **Implication: the "30 articles a month" curve carries real downside risk for the buyer.** (Quoted policy; Reported enforcement figures)

---

## 3. Strategy canvas

Scale 0-10 where 10 = the alternative offers a lot of this factor. For "Price", "Footprint on site", "Setup effort" and "Penalty risk", high is bad for the buyer. Scores are our judgment from the sources above and the 01/02 docs (Estimate).

| Competing factor                                                         | A. Autopilot writers | B. Visibility trackers          | C. Agency / freelancer | D. DIY ChatGPT | **Surfacr**     |
| ------------------------------------------------------------------------ | -------------------- | ------------------------------- | ---------------------- | -------------- | --------------- |
| Price level                                                              | 5                    | 4 (Otterly) to 8 (Profound)     | 10                     | 1              | **3**           |
| Article volume per month                                                 | 9                    | 0                               | 3                      | 2              | **3**           |
| Keyword research depth                                                   | 6                    | 1                               | 7                      | 2              | **6**           |
| Languages / CMS connectors breadth                                       | 9                    | n/a (0)                         | 5                      | 0              | **3**           |
| Backlink exchange / link building                                        | 7                    | 0                               | 6                      | 0              | **0**           |
| Social / video repurposing                                               | 5                    | 0                               | 4                      | 3              | **0**           |
| Dashboard surface area                                                   | 7                    | 8                               | 3                      | 0              | **2**           |
| Human strategy calls                                                     | 4 (founder calls)    | 2                               | 9                      | 0              | **1**           |
| Footprint on customer site (plugin/script)                               | 5                    | 0                               | 3                      | 0              | **0**           |
| Setup effort / time to first result                                      | 3                    | 3                               | 8                      | 6              | **2**           |
| Penalty risk from scaled content                                         | 7                    | 0                               | 3                      | 4              | **2**           |
| AI-prompt opportunity research (which chatbot questions are winnable)    | 2                    | 5 (shows gaps, not winnability) | 4                      | 1              | **9**           |
| Page specificity (grounded in the site's own facts, cited sources)       | 3                    | 0                               | 7                      | 4              | **8**           |
| Publishing to code repos (GitHub PR, zero runtime)                       | 1                    | 0                               | 2                      | 0              | **9**           |
| Store-data pages (WooCommerce products, specs, prices)                   | 1                    | 0                               | 4                      | 1              | **6** (phase 2) |
| Per-page proof: before/after rank and AI citation for the targeted query | 1                    | 3 (site-level only)             | 4                      | 0              | **9**           |

### How to read it

- A and B have mirror-image curves: A is high on output, low on measurement; B is high on measurement, zero on output. The buyer has to buy both and connect them in their head.
- C is high on almost everything including price. D is low on everything including price.
- **Surfacr's curve diverges**: low on the factors the writers compete on (volume, connectors, links, repurposing, dashboards), high on four factors nobody serves well together (winnable-prompt research, specificity, zero-footprint publishing for code sites, per-page proof). The curve is not "a better writer"; it has a different shape. That is the blue-ocean signal.

### Value curve (text plot, Surfacr vs autopilot writers)

```
                         0    2    4    6    8   10
Price level              A:-----|  S:--|
Article volume           A:---------|  S:---|
Connectors/languages     A:---------|  S:---|
Backlink exchange        A:-------|  S:|
Social repurposing       A:-----|  S:|
Dashboard surface        A:-------|  S:--|
Site footprint           A:-----|  S:|
Penalty risk             A:-------|  S:--|
Winnable-prompt research A:--|  S:---------|
Page specificity         A:---|  S:--------|
GitHub PR publishing     A:-|  S:---------|
Store-data pages         A:-|  S:------|
Per-page proof           A:-|  S:---------|
```

The two curves cross: everything A raises, we lower, and the bottom block A barely touches is where we invest.

---

## 4. Four Actions (ERRC grid)

| **Eliminate** (cost down, risk down)                                                                                                      | **Reduce** (cost down)                                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backlink exchange / link networks. Link schemes are a Google spam-policy risk; they also need a network to run.                           | Article volume. Default about 8-12 pages a month per site, capped. Volume is the cost driver and the penalty risk.                                |
| WordPress plugin and any client-side script. Founder constraint; also removes support load and site-speed complaints.                     | Number of AI engines and check frequency. Weekly checks on the engines that matter (ChatGPT, Perplexity, AI Overviews, Gemini), not daily on ten. |
| Social carousels, video, Medium reposting. Not the job the buyer hired us for.                                                            | Dashboard surface. One "what we did and what changed" view, not a tracker UI with forty charts.                                                   |
| Runtime dependency on our servers. Published pages are plain files or WordPress posts; if the customer cancels, everything keeps working. | Languages and connectors at launch. English; WordPress, GitHub PR, JSON/Markdown feed. Nothing else until asked.                                  |
| "Articles per month" as the headline unit.                                                                                                | Human support time. Self-serve onboarding from a URL; no founder calls.                                                                           |

| **Raise** (value up)                                                                                                                                                  | **Create** (new value, new demand)                                                                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Specificity. Every page is grounded in the crawled site (product facts, pricing, features, store data) and cites sources. Uses `project-context` / `websiteResearch`. | Winnable-prompt discovery: which AI questions and Google queries this site can realistically win, scored on relevance, current citation set, and competitor strength. Reuses `ai-search`, `ai-visibility`, `keywords`. |
| Review control. Draft (WordPress) or pull request (GitHub) by default; full autopilot is opt-in.                                                                      | GitHub pull-request publishing for vibe-coded sites: static Markdown/MDX in the repo, zero runtime on Vercel/Cloudflare/Netlify.                                                                                       |
| Safety against scaled-content enforcement: topic de-duplication, quality gate before publish, volume cap.                                                             | Per-page before/after proof: for each page, the exact query and prompts it targets, rank and AI citation status before and after (GSC + prompt re-checks).                                                             |
| Cost transparency: plain price, no credits maths, cancel and keep everything.                                                                                         | Store-data pages for WooCommerce: buying guides, comparisons, category intros built from live product data via the REST API (phase 2, demand unproven).                                                                |
| Speed to first value: paste a URL, see your winnable prompts in minutes, before paying.                                                                               | "Refresh what's slipping": when a page loses a citation or rank, propose an update instead of writing yet another new page.                                                                                            |

**Value-cost check.** The Eliminate/Reduce column removes the most expensive parts of the alternatives: high-volume token spend, a link network, social production, plugin maintenance, human calls, daily multi-engine tracking. The Raise/Create column mostly reuses features already in this fork (crawl, keywords, prompt tracking, citation matching, GSC). Value goes up while cost goes down. That breaks the trade-off; it is not just differentiation.

**Ethical boundary check.** We are not eliminating anything buyers truly depend on for safety. The one cut buyers may miss is volume; we counter it with the per-page proof and the refresh loop, and allow a higher cap on the top tier.

---

## 5. Six Paths (short)

| Path                       | What we see                                                                                                                                                       | What we take                                                                                               |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1. Alternative industries  | Agencies, writers, trackers and ChatGPT all serve "get found by buyers who search or ask AI".                                                                     | Combine the outcome of an agency (research + pages + reporting) with the price of software.                |
| 2. Strategic groups        | Writers (output, cheap) vs trackers (measurement, pricier) vs enterprise GEO platforms (both, $500+).                                                             | Sit between: the loop of the enterprise platforms at a writer's price, by capping prompts and pages.       |
| 3. Chain of buyers         | Writers sell to marketers who want "content". Our buyers are founders and store owners who want customers and have no marketer.                                   | Sell the result (questions won, citations gained), not the activity (articles).                            |
| 4. Complementary offerings | After a page ships, buyers are left alone to check GSC and ask ChatGPT themselves. Before it ships, a code-site founder must turn text into a repo file.          | Own both ends: the PR (before) and the re-measure (after).                                                 |
| 5. Functional vs emotional | The category sells volume and dashboards (functional). Founders feel anxiety: "is AI recommending my competitor instead of me?"                                   | Lead with that question; the free scan answers it in minutes.                                              |
| 6. Time                    | AI answers take a growing share of discovery; Google enforcement against scaled content keeps tightening; vibe-coded sites on Vercel/Cloudflare keep multiplying. | Build for the endpoint: few, specific, cited pages in the site's own repo, measured in both Google and AI. |

---

## 6. Three tiers of non-customers

| Tier              | Who                                                                                                                                                                                                         | Why they do not buy today                                                      | What converts them                                                                                                                                       |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Soon-to-be** | Founders and store owners who tried an autopilot writer or a tracker and cancelled after a few weeks (top complaint in 02's voice-of-customer: "paid $99-$299, never saw results").                         | Paid for activity, saw no proof; or saw a gap report with no way to act on it. | Lower price, fewer but targeted pages, and a monthly per-page proof report.                                                                              |
| **2. Refusing**   | Owners who refuse "AI content" on their site: worried about Google penalties, brand quality, or a plugin slowing a fast store; developers who will not let a SaaS write to their production site.           | Fear of spam-policy hits, plugin bloat, losing control.                        | Draft/PR by default, nothing installed, volume caps, cited and site-specific pages, cancel-and-keep. A PR is something a developer is used to reviewing. |
| **3. Unexplored** | Vibe-coded SaaS founders on Next.js/Astro/Lovable exports hosted on Vercel/Cloudflare/Netlify, and small WooCommerce stores. They never considered SEO tools because the tools assume a CMS and a marketer. | No CMS to connect, no marketer, no idea which queries matter.                  | GitHub PR publishing with zero runtime, and pages built from their own product/store data.                                                               |

**What the three tiers share:** none of them want more content. They want to know which buyer questions they can win, and evidence they won them, with no risk to their site. That shared need is what Surfacr is built around.

---

## 7. Strategic sequence

### 7.1 Buyer utility (where the biggest blocks are)

| Stage of buyer experience | Biggest block today                                               | Surfacr lever                                                               |
| ------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Purchase                  | Card required for a 3-day trial before seeing anything (Distribb) | Risk reduction: free scan of winnable prompts from a URL, before signup     |
| Delivery / setup          | Plugins, CMS connectors that do not fit code sites                | Simplicity: WordPress Application Password or GitHub App; nothing installed |
| Use                       | Choosing topics, reviewing 30 generic articles                    | Productivity: 8-12 targeted pages, each with the query/prompt it aims at    |
| Supplements               | Separate tracker needed to see AI citations                       | Convenience: tracking included for the prompts we targeted                  |
| Maintenance               | Old pages decay, nobody notices                                   | Productivity: refresh proposals when a page slips                           |
| Disposal                  | Cancel and lose integrations, plugin left behind                  | Risk reduction: pages are plain files/posts; nothing to remove              |

Biggest utility leap: **proof per page** (no alternative gives it at this price) and **zero-footprint publishing for code sites** (no alternative gives it with research attached).

### 7.2 Strategic price

Price against all four alternatives, not just the writers:

- DIY floor: about $20/mo plus founder hours.
- Writer cluster: $49 to $99/mo for volume.
- Writer + tracker stack the buyer has to assemble: about $99 + $29 = $128/mo at minimum.
- Freelancer: $250 to $450 for one article; agency $1,500+/mo.

Corridor of the mass of buyers: **$29 to $99/mo**. Recommended structure (final numbers go to the offer step, 04/05 docs):

- Starter about $29/mo: one site, about 4-6 pages/mo, weekly tracking of the prompts we targeted.
- Growth about $59-$79/mo: about 10-12 pages/mo, more prompts, refresh proposals.
- A free scan with no card as the entry point.

This prices above DIY (we do the research, publishing and measuring) and below the writer + tracker stack, which is the alternative that best matches what we deliver.

### 7.3 Target cost (Estimate)

From the 01 teardown: about $0.50 per long article in OpenRouter tokens with a mid-tier model plus one critique pass, and a few dollars a month in DataForSEO calls per customer. For a Growth customer:

| Item                                                             | Estimate per customer per month                                    |
| ---------------------------------------------------------------- | ------------------------------------------------------------------ |
| 12 pages x (research + draft + critique)                         | about $6 at $0.50/page                                             |
| SERP and keyword pulls (cached per topic)                        | about $1-$2                                                        |
| Weekly AI prompt checks (about 25 prompts x 4 engines x 4 weeks) | about $1-$3, depending on DataForSEO LLM endpoint pricing (verify) |
| Hosting (Workers, D1/Postgres, queues)                           | well under $1                                                      |
| **Total**                                                        | **about $9-$12**                                                   |

At $59-$79 that leaves a gross margin above 80% (estimate). The Starter tier needs the page cap and weekly (not daily) checks to stay profitable at $29. These are the cost levers; utility must not be cut to hit them.

### 7.4 Adoption hurdles

| Stakeholder          | Hurdle                                               | Answer                                                                              |
| -------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Customer's developer | Will not let a SaaS write to production              | Pull request only; they merge. Scoped GitHub App permissions.                       |
| WordPress owner      | Security of giving credentials                       | Application Password (revocable, no admin plugin); drafts by default.               |
| Google               | Scaled content abuse                                 | Volume cap, de-duplication, specificity, quality gate.                              |
| AI engines           | Citations are volatile, single checks are noisy      | Report trends over weeks, state uncertainty in the report, never promise citations. |
| Us                   | DataForSEO and LLM costs grow with prompts and pages | Hard caps per tier, caching, weekly cadence.                                        |

---

## 8. Tagline and value proposition

- **Tagline: "Get found on Google and quoted by ChatGPT. Nothing to install."**
- Alternatives considered: "Win the questions your buyers ask AI" (strong, but drops Google); "Fewer pages. More citations." (good secondary line for the pricing page, invites the volume comparison).
- One-sentence value proposition (consistent with 02): for SaaS founders and store owners who want buyers to find them on Google and in AI answers, Surfacr finds the questions you can win, writes cited pages that fit your site, ships them as a WordPress draft or a GitHub pull request with nothing installed, and shows you which pages got you cited.

---

## 9. Quick Diagnostic score: 8/10

| Diagnostic question                | Pass?          | Note                                                                                                                                      |
| ---------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Different curve on the canvas?     | Yes            | Crosses the writers' curve; combines what writers and trackers each do half of.                                                           |
| Eliminating AND creating?          | Yes            | Eliminates links, plugin, repurposing, volume headline; creates winnable-prompt discovery, PR publishing, per-page proof.                 |
| Breaking the value-cost trade-off? | Yes            | Cuts the expensive factors; the new factors reuse existing fork features.                                                                 |
| Converting non-customers?          | Yes, on paper  | Tier 3 (vibe-coded founders, small WooCommerce stores) is the target; size is unproven.                                                   |
| 10x utility leap?                  | Not yet proven | The leap is per-page proof. Until a real site shows "page shipped -> cited in Perplexity/AI Overviews -> clicks in GSC", this is a claim. |

To reach 10/10:

1. Ship the closed loop first (discover -> write -> publish -> re-measure) on our own Surfacr marketing site and publish the before/after report as the first case study.
2. Run the free scan as a public tool to size tier 3 and tier 1 demand (signups by platform: GitHub vs WordPress vs WooCommerce).
3. Keep the canvas honest: if buyers churn over low volume, raise the cap on the top tier rather than re-entering the volume race.

---

## 10. Recommendations for the build

1. Do not compete on articles per month. Sell "questions won", show the target query/prompt on every page.
2. MVP order: free winnable-prompt scan -> page writer grounded in the crawl -> GitHub PR and WordPress draft publishers -> weekly re-measure and per-page report. Skip backlinks, social, images-as-a-feature, extra CMSs.
3. Reuse `projects`/`project-context` (crawl), `keywords`, `ai-search` and `ai-visibility` (prompts, citations), `gsc` (proof), `indexnow` (ping after publish).
4. Enforce caps in billing from day one: pages per month, tracked prompts, weekly check cadence.
5. Pricing corridor $29-$99/mo with a no-card free scan; final packaging in the offer doc.
6. Lead messaging with the emotional question ("is ChatGPT recommending your competitor?") and the lean promise ("nothing to install").

## Assumptions made (no founder input requested)

- AI engines worth tracking at launch: ChatGPT, Perplexity, Google AI Overviews, Gemini. Claude added if DataForSEO coverage is cheap.
- Weekly checks are enough for small sites (reasoning in 02).
- Buyers will accept about 8-12 pages a month if each one shows its target and result. Unvalidated; watch churn reasons.
- Canvas scores are judgment calls from public pages and reviews, not user research.

## Sources

- Distribb pricing: https://distribb.io/pricing (and 01-distribb-teardown.md)
- Autopilot writer prices: https://ryandoser.com/outrank-alternatives/, https://dupple.com/learn/best-ai-blog-writers, https://thatmarketingbuddy.com/best/ai-seo-content-autopilots, https://rightblogger.com/blog/outrank-alternatives
- Tracker prices: https://gracker.ai/blog/ai-visibility-tools-pricing-compared-2026, https://resources.rework.com/tools/aeo-ai-visibility/best-peec-ai-alternatives, https://resources.rework.com/tools/aeo-ai-visibility/best-profound-alternatives, https://www.eclincher.com/articles/profound-alternatives-8-ai-visibility-tools-after-profounds-pricing-change
- Agency and freelancer prices: https://www.seo.com/pricing/, https://www.designrush.com/agency/search-engine-optimization/small-business/pricing, https://www.webfx.com/seo/pricing/how-much-does-seo-cost/, https://www.rzlt.io/blog/what-an-seo-retainer-costs-in-2026, https://bestwriting.com/content-writing-rates, https://peakfreelance.com/blog/freelance-writing-rates/
- Scaled content abuse: https://techcrunch.com/2024/03/05/google-takes-aim-at-seo-optimized-junk-pages-and-spam-with-new-search-update, https://ahrefs.com/blog/google-doesnt-punish-ai-content/, https://gsqi.com/marketing-blog/august-2026-google-spam-update-case-studies/
- AI referral traffic: https://searchengineland.com/chatgpt-vs-non-branded-organic-search-conversions-470321, https://aisearch.similarweb.com/blog/gen-ai-stats/, https://ahrefs.com/blog/ai-chatbot-traffic/, https://martech.org/chatgpt-sends-less-than-1-of-googles-traffic/
