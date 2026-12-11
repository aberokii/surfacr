# 04. Idea validation (four-judge panel)

> **Superseded pricing.** Pricing and monetisation in this doc (monthly tiers, free first page, MRR targets) are superseded by the lifetime deal pivot in `05-build-plan.md` and `06-offer.md` section 0: $99 once, bring your own key.

Date: 2026-12-11. Method: the `idea-validator-panel` skill, Build-on mode, with full panel detail. The skill normally replies only in chat. This copy is written to a file because the build workflow needs a record. It builds on `01-distribb-teardown.md` and `02-competitor-gap.md` and does not repeat their competitor research; it adds 10 new searches on risk and demand.

Labels: **[Data]** sourced and cited, **[Estimate]** calculated with the math shown, **[Assumption]** untested, **[Opinion]** judgment. "Measure first" means the rate is unknown and the number shown is only a planning placeholder.

Assumptions made instead of asking the founder (he asked not to be asked):

- Ambition tier: bootstrapped. The skill's default revenue bar applies: €2K/month minimum, €5-7K sweet spot, €10K good.
- Customer conversations so far: zero. So the best possible verdict for any idea here is PASS ON PAPER.
- Founder edge: the OpenSEO fork (keyword data, AI-visibility tracking, site research, GSC, IndexNow already built) and the ability to ship fast with AI coding tools. No existing audience is assumed.
- Channel: our own website (content plus free tools), indie communities (Indie Hackers, r/SaaS, X, Product Hunt), and AI-assistant discoverability.
- Price: $29 Starter / $79 Pro, as recommended in `02-competitor-gap.md`. Blended ARPU planned at **€45/month** [Assumption: about 75% Starter, 25% Pro; €1 ≈ $1 for simplicity].

---

## 1. Verdict on the original idea

**FAIL as stated (lowest judge 5.4, average 6.0).** "An autopilot SEO + AEO writer for SaaS and e-commerce on WordPress and custom sites" is the same product Outrank, Distribb, SEObot, BabyLoveGrowth and about a dozen clones already sell for $49-$99. Defensibility scores 3, which is a hard fail under the panel rules. **The idea is rescued by narrowing it** (section 6): a closed-loop "citation gap" engine that starts with vibe-coded SaaS sites through GitHub pull requests. That version scores CONDITIONAL / PASS ON PAPER.

### Revenue bar check (original broad idea, €45 blended ARPU)

Customers needed: €2K = 45, €5K = 112, €7K = 156, €10K = 223 [Estimate: bar / €45].

12-month funnel. All rates are measure-first placeholders: own-site visitors grow linearly from the month-1 level to the month-12 level; some visitors run a free "AI citation check"; some of those buy; monthly churn.

| Case                                               | Visitors m1 to m12 | Free-check rate | Check to paid | Monthly churn | Customers m12 | MRR m12 |
| -------------------------------------------------- | ------------------ | --------------- | ------------- | ------------- | ------------- | ------- |
| Conservative                                       | 1,000 to 4,000     | 3%              | 4%            | 10%           | 24            | €1.1K   |
| Base                                               | 2,000 to 8,000     | 5%              | 6%            | 8%            | 131           | €5.9K   |
| Optimistic (treat as unreachable without evidence) | 4,000 to 15,000    | 7%              | 8%            | 6%            | 500           | €22.5K  |

[Estimate: simulated month by month: subscribers = previous × (1 − churn) + visitors × check rate × conversion.] The base case passes €2K in month 5 (€1.8K) to month 6 (€2.3K) and €5K in month 11. The conservative case does not reach €2K in 12 months.

- **€2K/month:** reachable on base case, not on conservative. 45 customers. About 6 months on base. Needs a free tool that converts traffic, plus 2-3 comparison or guide pages a week on our own site, plus daily community answers. On conservative it takes more than 12 months.
- **€5-7K/month:** €5K reachable on base in about 11 months (112 customers). €7K (156) is not reachable in 12 months on base. Needs about 8,000 site visitors a month by month 12, which is a measure-first assumption for a new domain in a crowded SERP.
- **€10K/month:** not reachable in 12 months on base (223 customers). To change that: raise ARPU (Pro tier at $79 as the default, or agency plans), or add a second channel such as an affiliate program (Distribb runs three affiliate tools [Data, 01 teardown]).

The broad idea's problem is not the revenue math. It is that nothing stops a visitor from picking Outrank, which has much more brand presence (about $300K MRR reported in April 2026 [Data, Tier 3: https://www.arr.club/signal/outrank-arr-hit-3m-300-300k-mrr-in-15-months-]).

## 2. Frame

- **One sentence:** For SaaS founders and store owners, Surfacr finds the Google keywords and AI-chatbot prompts their site can win, writes cited pages built to be quoted, and publishes them to WordPress or as a GitHub pull request with nothing installed.
- **P&L test:** Makes money (organic and AI-referred signups or sales) and saves time (replaces an SEO freelancer or agency at an estimated $500-$3,000 a month, or 5-10 founder hours a week [Assumption]). The money side is slow: results arrive in 6-12 weeks per competitors' own timelines [Data: Distribb help, see 01].
- **Ambition tier:** Bootstrapped, judged against the €2K / €5-7K / €10K monthly bar.
- **Riskiest assumption:** that pages written by Surfacr get cited by AI engines or rank measurably within about 90 days, often enough that customers can see it in a report before they churn. If that fails, Surfacr is another autoblogger with high churn.

## 3. Pre-flight and research gate

Pre-flight:

- **Dominant solution:** Yes, for the broad idea. Outrank (reported about $300K MRR, 2,500+ sites [Data, Tier 3, arr.club]) and Distribb (about $30.7K MRR, 250 subscriptions [Data, Tier 3, trustmrr.com, see 01]). Semrush, Ahrefs, Writesonic, Surfer and Frase all bundle AI-visibility tracking into existing plans [Data, see 02]. No platform gives away the full write-and-publish loop.
- **Precedent failure:** The self-serve end of AI-visibility tracking is being abandoned, not failing: Profound retired its $99/$399 self-serve plans in Sep 2026 and AthenaHQ removed self-serve in Nov 2026 before Bloomreach acquired it [Data, Tier 3, see 02]. That leaves the low end open but may also mean the low end was not profitable for them. Read as a warning about cost to serve.
- **Instant kill: none, but a hard constraint.** Google's spam policies cover scaled content abuse, judged by purpose and value rather than by AI authorship, enforced algorithmically and by manual action, and since 2026 explicitly applied to AI Overviews and AI Mode [Data, Tier 1: https://developers.google.com/search/docs/essentials/spam-policies; Tier 2-3: https://ppc.land/google-spam-policies-now-officially-cover-ai-overviews-and-ai-mode-in-search]. The August and September 2026 spam updates included scaled content abuse; one observer's sample saw about 1.7% of sites deindexed (single sample, not a Google figure) [Data, Tier 3: https://gsqi.com/marketing-blog/august-2026-google-spam-update-case-studies/]. Ahrefs' 331k-page study finds Google penalizes low-quality content, not AI content as such [Data, Tier 2-3: https://ahrefs.com/blog/google-doesnt-punish-ai-content/]. A product that publishes 30 unreviewed pages a month to a small site walks into this policy.

New demand and risk evidence (this doc):

- **AI referrals are real but small.** AI platforms sent about 0.32% of all website traffic in 2026, against 42.75% from organic search; ChatGPT accounts for about 75% of AI referrals [Data, Tier 3: https://seranking.com/blog/ai-traffic-research-study/]. Ahrefs says Google sends about 190x more traffic than ChatGPT [Data, Tier 2-3: https://ahrefs.com/blog/chatgpt-has-12-percent-of-googles-search-volume/]. So **Google rankings must stay half the promise.** "Get cited by ChatGPT" alone sells a small traffic source.
- **AI visibility follows off-site mentions more than on-site pages.** Ahrefs' 75,000-brand study: branded web mentions correlate 0.664 with AI Overview visibility, backlinks 0.218; Reddit and YouTube mentions correlate about 0.74-0.75 in other vendor studies. All correlational [Data, Tier 2-3: https://ahrefs.com/blog/mention-types-ai-visibility/, https://victorious.com/quarterly-search-report/3q2026/]. Third-party sources drive most brand discovery in AI answers per AirOps [Data, Tier 3: https://www.airops.com/research/the-influence-of-offsite-signals-in-ai-search]. **This caps what any on-site writer can promise.**
- **Formatting tricks are weak evidence.** An Ahrefs study of 1,885 pages that added JSON-LD found no significant citation gain in AI Mode or ChatGPT; Google deprecated FAQ rich results in 2026 [Data, Tier 2-3: https://www.cmswire.com/digital-marketing/does-structured-data-actually-improve-answer-engine-citations/, https://www.searchenginejournal.com/serp-faq-removal-new-data-challenge-schemas-ai-search-value/574993/]. Answer-first structure is widely recommended but not independently proven. Surfacr must not sell "AEO formatting" as the reason pages get cited. Information gain (original data, specific product facts, honest comparisons) and measurement are the defensible claims [Opinion].
- **Which pages get cited.** Listicles are the most-cited page type overall (23.1% of 7,258 citations in one study); vs / alternatives / best-X pages are named as the strongest predictor of AI traffic for SaaS by Siege Media; ChatGPT slightly favors product and feature pages [Data, Tier 3: https://thehoth.com/blog/ai-cites-listicles/, https://www.siegemedia.com/]. Honest alternatives pages that say when to pick the competitor are reported to be cited more [Data, Tier 3: https://www.datadab.com/blog/the-alternatives-page-that-actually-gets-cited-is-the-one-that-says-when-to-choose-your-competitor/].
- **Vibe-coded supply is large; most of it is not a business.** Lovable alone reports about 70M projects and 1.2M new ones a week, about $500-600M ARR, and about 80% non-technical builders [Data, Tier 2: https://techcrunch.com/2026/06/09/lovable-says-it-has-hit-500m-in-annualized-revenue-with-1-million-new-projects-a-week/, https://thenextweb.com/news/lovable-build-economy-500m-arr-vibe-coding]. Indie founders repeatedly report "built it, zero users" and name distribution as the wall [Data, Tier 3: Indie Hackers threads, https://www.indiehackers.com/post/i-spent-4-months-building-a-saas-that-got-0-signups-on-launch-day-heres-what-actually-worked-659a35f9e9]. Reddit is their most recommended channel; SEO is recommended but slow.
- **WooCommerce is large but shrinking.** About 4.0-4.3M live stores, down about 8% year over year in Q2 2026 (StoreLeads, via secondary blogs) [Data, Tier 3: https://barn2.com/blog/woocommerce-stats/, https://redstagfulfillment.com/how-many-woocommerce-stores-are-live/]. ChatGPT shopping picks lean on product feeds (feed-integrated share reported rising to about 62%) and Google Shopping rank (about 83% overlap) [Data, Tier 3: https://www.semrush.com/blog/optimize-for-chatgpt-shopping/, https://searchenginejournal.com/chatgpt-shopping-results-lean-hard-on-product-feeds/589000]. **For stores, blog-style content is a weaker lever for AI visibility than feeds and reviews.**

**Research gate: YELLOW.** Demand is proven (several products past $30K MRR, one reported past $300K) and the AI-search shift is real, so the space is worth entering. But the broad category is a red ocean with no moat, the AI-citation promise is limited by off-site factors we do not control, and store owners have a stronger lever (feeds) than content, so only a narrowed version should be built.

## 4. Panel on the original broad idea

| Judge            | Score   | Verdict                                                                 | Biggest concern                                                                         |
| ---------------- | ------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| VC               | **5.4** | Pass on funding; fine as a bootstrapped business only if differentiated | No defensibility: 15+ products sell the same bundle, and Semrush/Ahrefs bundle tracking |
| Seasoned founder | 6.2     | Would build a narrowed version, not this                                | Churn: buyers pay, see nothing in 2-6 weeks, cancel                                     |
| AI marketer      | 6.8     | Can win attention if the demo is a real before/after                    | "AI SEO writer" SERP and launch sites are saturated                                     |
| GTM expert       | 5.6     | Two ICPs on two platforms is two products                               | ICP too broad to build a list of 500 and talk to them the same way                      |

Headline: lowest 5.4, average 6.0. Hard fail: VC defensibility = 3.

### Judge 1: The VC

| Criterion                   | Score | Reasoning                                                                                                              |
| --------------------------- | ----- | ---------------------------------------------------------------------------------------------------------------------- |
| Size of prize vs tier       | 6     | Outrank (~$300K MRR) and Distribb (~$30K MRR) show the bootstrapped tier is reachable in this category [Data, Tier 3]. |
| Why now                     | 8     | AI answers on 5 engines plus 1M+ new vibe-coded projects a week that have no distribution [Data].                      |
| Defensibility               | **3** | None for the broad version: writing is a commodity, clones keep launching, switching cost is zero (02 Five Forces).    |
| Platform and incumbent risk | 4     | Google spam policy can demote customer sites; Semrush/Ahrefs/Writesonic bundle tracking and writing.                   |
| Ceiling                     | 6     | A multi-site "AI search growth" tool for small companies and agencies; capped by the generic bundle.                   |

Would change my mind: a closed-loop report showing per-page citation gains on 10+ real sites. That data is the only moat available.

### Judge 2: The seasoned founder

| Criterion                             | Score | Reasoning                                                                                                                                                                                     |
| ------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Problem severity                      | 6     | "Nobody knows I exist" is acute for indie founders [Data, Tier 3]; but SEO is not felt as urgent; it is slow.                                                                                 |
| Founder-idea fit                      | 7     | The OpenSEO fork already holds about half the stack (keywords, AI visibility, site research, GSC, IndexNow). No audience [Assumption].                                                        |
| Time to first paying customer / build | 7     | Planner + writer + WordPress + GitHub PR is weeks, not months, on this base.                                                                                                                  |
| Unit economics                        | 7     | Estimated ~$1 per article and a few dollars of prompt checks per customer per month against $29-$79 [Estimate, 01 section 8]. Watch measurement cost: Profound and AthenaHQ left the low end. |
| Retention                             | **4** | VOC #1 in 02: pay, use two weeks, cancel. Results take 6-12 weeks. Retention needs a reason in month one.                                                                                     |

Would change my mind: 30-day retention above 80% in a paid pilot of 10 sites.

### Judge 3: The AI marketer

| Criterion            | Score | Reasoning                                                                                                                                                    |
| -------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hook                 | 7     | "Get cited by ChatGPT. Nothing to install." Under 10 words, believable if shown with proof.                                                                  |
| Demo-ability         | 8     | A GitHub PR with a cited page, then the same prompt in ChatGPT before and after: one screenshot.                                                             |
| Content engine       | 8     | Every customer scan produces citation data we can publish (anonymized benchmarks, "who ChatGPT recommends for X" pages).                                     |
| Channel-audience fit | 6     | Indie founders live on X, Reddit, Indie Hackers [Data]; store owners are elsewhere (Facebook groups, WooCommerce communities). Fit is good for one ICP only. |
| Discoverability      | 5     | "AI SEO tool" SERPs and directories are crowded with Outrank, SEObot and clones that have years of content.                                                  |

Would change my mind: a free tool that ranks or gets shared, for example "Is ChatGPT recommending your SaaS?".

### Judge 4: The GTM expert

| Criterion           | Score | Reasoning                                                                                                          |
| ------------------- | ----- | ------------------------------------------------------------------------------------------------------------------ |
| ICP sharpness       | 5     | SaaS + stores, WordPress + repos: four combinations, different words, different channels.                          |
| Offer and price fit | 6     | $29-$79 matches the anchor ($97-$99 incumbents, $49-$59 entries). The founder signs alone; sales cycle is minutes. |
| Path to first 10    | 6     | Concrete for indie SaaS (free audit offered in communities, then PR). Vague for stores.                            |
| Funnel math         | 5     | Base reaches €2K in about 6 months; conservative misses it in 12. All rates measure first.                         |
| Expansion           | 6     | Pro tier, extra sites, agencies. Done-for-you is off-thesis for "lean".                                            |

Would change my mind: a list of 500 named indie SaaS founders with a Next.js/Astro site and a public repo or a blog folder.

### Cross-examination (VC vs AI marketer, the widest gap)

The **VC** says the category has no moat: any feature Surfacr ships, Outrank copies in a month, and Semrush gives tracking away inside a plan people already pay for. The **AI marketer** answers that moats in this market are distribution, not code, and that Surfacr's demo (a PR plus a before/after AI answer) is more concrete than anything Outrank shows, whose site leans on self-reported totals like "10,000+ ChatGPT mentions". The VC replies that a demo is not a moat, and that off-site mentions drive AI visibility more than on-site pages, so the before/after will often show nothing. Both are right. The disagreement settles into a design rule: **the product must show measured results honestly, including "no change yet", and must point customers to off-site actions (Reddit threads, directories, review sites) where on-site pages are not enough.** The loop's data is the moat if it exists. If the loop rarely shows gains, the business does not work.

## 5. Gap map

| Gap type           | Gap                                                                                             | Evidence                                                                                                                                | Label                     |
| ------------------ | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| Abandoned ground   | Self-serve "measure, then act" for AI visibility                                                | Profound retired Starter/Growth (Sep 2026); AthenaHQ removed self-serve (Nov 2026) and was acquired                                     | [Data, Tier 3, see 02]    |
| Missing job        | Close the loop per page: which prompts this page was written for, did it get cited, did it rank | No writer reports per-page before/after on the target prompts; trackers stop at recommendations ("data paralysis", Ahrefs)              | [Data, see 02]            |
| Channel / platform | Research-led content delivered as a GitHub PR of static Markdown for vibe-coded sites           | Only RightBlogger does Git PRs, without topic research or AI tracking; SEObot/Outrank Next.js starters fetch from the vendor at runtime | [Data, see 01, 02]        |
| Price              | Writing + tracking + loop at $29                                                                | Writers anchor at $97-$99; bundles with tracking at $59-$199                                                                            | [Data, see 02]            |
| Missing job        | Specific, cited, honest content (not generic)                                                   | VOC #2 in 02; honest "when to choose the competitor" alternatives pages reported as cited more                                          | [Data, Tier 3]            |
| Model              | No plugin, no script: WordPress via Application Password                                        | Distribb, Outrank, Promptwatch all ship WordPress plugins; Distribb's help warns firewalls block it                                     | [Data, see 01]            |
| Underserved buyer  | WooCommerce category / buying-guide pages from live catalog data                                | No product found doing it; but no demand evidence either, and feeds matter more for AI shopping                                         | [Assumption, speculative] |

At least five real gaps exist. The strongest combination is the loop (abandoned ground + missing job) delivered through the platform gap.

## 6. Five niched-down ideas

Candidates generated (10): GitHub-PR citation agent for vibe-coded SaaS; closed-loop citation-gap fixer for any site; vs/alternatives page engine for SaaS; WooCommerce buying-guide engine; Shopify app (cut: founder put Shopify in a later phase); agency white-label loop (cut: needs proof first, becomes expansion); BYOK Claude Code skill that runs in the user's repo (cut as a product, kept as a model option for idea 1); one-off AI-citation audit service (cut as a product, kept as the free/low-ticket entry in idea 2); off-site mention finder (Reddit threads where the brand should appear; cut for MVP, kept as a module); devtool "get recommended by AI coding agents" (kept as wildcard).

### Idea 1. Surfacr for repos: the citation-gap agent for vibe-coded SaaS

- **Pitch:** Connect your GitHub repo; each week Surfacr opens a pull request with 1-3 cited pages aimed at AI prompts and keywords where competitors get named and you don't, then shows whether those pages got you cited.
- **Buyer:** Solo or 2-person SaaS founder, often non-technical or AI-assisted, Next.js/Astro/Nuxt site on Vercel, Cloudflare or Netlify with a public or private GitHub repo. Found on X, Indie Hackers, r/SaaS, r/indiehackers, Product Hunt, Lovable/Cursor/Claude Code communities.
- **Gap:** Platform gap (PR with research; only RightBlogger has PRs, without research) + missing-job loop.
- **Distance:** Same space, narrowed buyer and platform.
- **Build first:** (1) prompt + keyword opportunity planner from site research, DataForSEO and existing ai-visibility data; (2) writer that produces cited Markdown/MDX in the repo's existing frontmatter format (vs, alternatives, use-case, "best X for Y" templates); (3) GitHub App PR publisher plus weekly re-check of the target prompts with a per-page before/after report.
- **Monetisation:** $29/mo Starter (4 pages, 15 prompts checked weekly) anchored below Distribb $97 and SEObot $49; $79/mo Pro (12 pages, 50 prompts, 3 sites); optional BYOK tier at $19/mo where the customer's own LLM key pays for writing [Assumption].
- **GTM:** Founder-led content and community. First 10: offer 30 free "Is ChatGPT recommending you?" audits in Indie Hackers and r/SaaS threads; open one free PR for each; ask for the paid plan when the PR merges. Hook: a screenshot of the PR next to the ChatGPT answer that names a competitor and not them.
- **30-day test:** Run 30 audits, open 15 free PRs. Metric: merged PRs and paid conversions. Pass: 10 PRs merged and 5 paying. Kill: fewer than 5 merged or fewer than 2 paying after 30 days.
- **Revenue bar (€45 blended):** €2K = 45 customers, reachable in about 6 months on base, driven by free audits from community posts. €5K = 112, about 11 months on base; €7K = 156, not in 12 months. €10K = 223, not reachable in 12 months unless Pro becomes the default plan (127 customers at €79).
- **Panel:** VC 6, founder 7, AI marketer 8, GTM 7. Weakest: VC (segment size and willingness to pay of indie founders are unproven; churn-prone buyers).

### Idea 2. The citation gap fixer (any site, measured)

- **Pitch:** Pick the 15-50 AI questions your buyers ask; Surfacr shows who gets cited instead of you, writes the page that should be cited, publishes it as a WordPress draft or PR, and re-checks weekly.
- **Buyer:** SaaS and small B2B companies with a WordPress or custom marketing site, 1-20 staff, a marketer or founder doing SEO part time. Found via search, LinkedIn, SEO communities.
- **Gap:** Abandoned ground (Profound / AthenaHQ left self-serve) + price gap.
- **Distance:** Adjacent: same product, sold on the measurement loop, platform-agnostic.
- **Build first:** (1) prompt set builder + weekly tracking (existing ai-visibility); (2) gap view "competitor cited, you not" with the page brief; (3) writer + WordPress REST (Application Password) and GitHub publishers.
- **Monetisation:** $49/mo (25 prompts, 6 pages), between Otterly $29 (tracking only) and Peec $95 (tracking only); $149/mo (100 prompts, 15 pages); $99 one-off audit credited to the first month [Assumption].
- **GTM:** Free tool on our site ("AI visibility check for your domain") plus programmatic "who ChatGPT recommends for {category}" pages. First 10 from the free tool's users with a follow-up audit call.
- **30-day test:** Launch the free check. Metric: checks run and audit purchases. Pass: 300 checks and 5 paid audits. Kill: under 100 checks or 0 paid audits.
- **Revenue bar (€49 blended, Assumption):** €2K = 41 customers, about 6 months on base. €5K = 102, about 11 months. €10K = 204, not in 12 months.
- **Panel:** VC 6, founder 6, AI marketer 7, GTM 6. Weakest: founder and GTM (measurement cost at low price is what pushed Profound and AthenaHQ upmarket; ICP is broader).

### Idea 3. Honest comparison pages for SaaS (vs, alternatives, best-for)

- **Pitch:** Surfacr writes and keeps current your "X vs Y", "X alternatives" and "best X for Y" pages, with sourced pricing and features and a fair "when to choose them" section, the page types AI engines cite most for software.
- **Buyer:** SaaS founders with known competitors, seed to Series A or bootstrapped with some revenue.
- **Gap:** Missing job (specific, honest, sourced BOFU content); evidence that vs/alternatives pages predict AI traffic for SaaS [Data, Tier 3].
- **Distance:** Adjacent: narrowed to one job.
- **Build first:** (1) competitor fact collector (pricing, features, reviews) with sources; (2) comparison templates with tables; (3) monthly refresh when a competitor's pricing page changes.
- **Monetisation:** $149 one-time pack of 5 pages; $49/mo refresh and monitoring; $15 per extra page [Assumption, anchored to $3-5 per generic article in 01, priced higher for research depth].
- **GTM:** Show a free sample "You vs your top competitor" page for any SaaS URL. Outbound to founders on Product Hunt launches.
- **30-day test:** 50 free samples. Pass: 8 paid packs. Kill: under 3.
- **Revenue bar:** €2K = 14 packs a month or 41 subscribers, reachable in about 4-6 months on base if samples convert. €5K = 34 packs/mo or 102 subs, about 12 months. €10K: not reachable on one-time packs; needs the subscription to carry it.
- **Panel:** VC 5, founder 7, AI marketer 7, GTM 7. Weakest: VC (one-time revenue, narrow job, self-promotional lists may lose weight; Ahrefs studied this but findings were not read).

### Idea 4. WooCommerce buying-guide engine

- **Pitch:** Surfacr reads your WooCommerce catalog and writes buying guides, comparisons and category intros that only mention products you sell, with live prices, published as WordPress drafts with no plugin.
- **Buyer:** WooCommerce store owners, 50-5,000 products, revenue €100K-€5M a year. Found in WooCommerce Facebook groups, r/woocommerce, r/ecommerce.
- **Gap:** Underserved buyer (no product found doing catalog-grounded Woo content).
- **Distance:** Adjacent: different buyer.
- **Build first:** (1) Woo Store API catalog reader; (2) buying-guide templates with product links checked before publish; (3) WordPress draft publisher.
- **Monetisation:** $59/mo (8 guides), aligned with BabyLoveGrowth $59; $149/mo for larger catalogs [Assumption].
- **GTM:** Free "category page AI check" for a store URL; partner with WooCommerce agencies.
- **30-day test:** 20 store owner interviews and 10 free guides. Pass: 3 paying. Kill: fewer than 1, or owners say feeds/ads matter more.
- **Revenue bar (€59):** €2K = 34 customers, timeline measure first (no channel evidence). €5K = 85, not reachable in 12 months on current evidence. €10K = 170, not reachable.
- **Panel:** VC 5, founder 5, AI marketer 5, GTM 5. Weakest: all four (WooCommerce is shrinking about 8% a year; AI shopping leans on feeds and Google Shopping, not blog content).

### Idea 5 (wildcard). Get your dev tool recommended by AI coding agents

- **Pitch:** For developer-tool companies: track whether Claude Code, Cursor and ChatGPT recommend your library or API for the tasks it solves, and ship the docs pages, examples and `llms.txt` that fix the gap, as a PR to your docs repo.
- **Buyer:** DevRel or founder at a devtool startup (SDKs, APIs, databases, auth), 5-100 staff. Docs live in GitHub.
- **Gap:** Channel gap (no product we found aims prompt tracking at coding-agent recommendations) [Assumption: not researched in depth].
- **Distance:** **Wildcard.** Same data (prompt tracking) and same publisher (GitHub PR), different market (developer relations, not SEO).
- **Build first:** (1) prompt set of "how do I do X in Y" tasks; (2) tracking across engines with code-answer parsing; (3) docs PR generator.
- **Monetisation:** $199/mo per product; $499/mo with competitor benchmarks [Assumption].
- **GTM:** Publish a public leaderboard ("which auth library do AI agents recommend?") and outbound to the losers.
- **30-day test:** One leaderboard, 30 outbound emails. Pass: 5 calls and 1 paid pilot. Kill: 0 calls.
- **Revenue bar (€199):** €2K = 11 customers, maybe 6-9 months with sales-led outbound [Assumption]. €5K = 26, over 12 months. €10K = 51, not reachable in 12 months by one person.
- **Panel:** VC 6, founder 5, AI marketer 7, GTM 5. Weakest: founder and GTM (sales-led, new research needed, off the founder's stated customers).

### Ranking

| Rank | Idea                                                       | Lowest judge    | Average | Biggest risk                           |
| ---- | ---------------------------------------------------------- | --------------- | ------- | -------------------------------------- |
| 1    | Surfacr for repos (citation-gap agent for vibe-coded SaaS) | 6               | 7.0     | Indie founders churn and pay little    |
| 2    | Citation gap fixer (any site, measured)                    | 6               | 6.25    | Cost of tracking at a low price        |
| 3    | Honest comparison pages for SaaS                           | 5               | 6.5     | One-time revenue; narrow               |
| 4    | Dev tool AI-recommendation tracker (wildcard)              | 5               | 5.75    | Sales-led, off-ICP                     |
| 5    | WooCommerce buying guides                                  | 5               | 5.0     | No demand evidence; feeds beat content |
| -    | Original broad idea                                        | 5.4 (hard fail) | 6.0     | No defensibility                       |

## 7. Decision: the niche and angle for the MVP

**Build Idea 1 with Idea 2's loop at its core and Idea 3's page types as the default templates.** In one line:

> Surfacr finds the AI questions and keywords where competitors get named and you don't, writes honest, sourced pages to fix it, ships them as a GitHub pull request or a WordPress draft with nothing installed, and shows you every week whether it worked.

Why:

1. **It is the only version with a claim competitors cannot copy quickly:** per-page, per-prompt before/after data. Writers do not measure; trackers do not write and publish; the two self-serve leaders in "measure then act" just went enterprise.
2. **The GitHub PR fits the lean constraint perfectly:** static files, zero runtime on the customer's site, review built in (the founder merges), and almost no compute for us. Only one small competitor publishes this way.
3. **The repo already has the expensive half:** ai-visibility, ai-search, keywords, project-context, GSC, IndexNow.
4. **It fits Google's policy by design:** few pages, reviewed through PR or draft, sourced, product-specific. Volume is the risk; we sell measured pages instead.

Scope decisions that follow:

- **Beachhead:** indie and vibe-coded SaaS on GitHub (PR publisher). **Second publisher in the MVP:** WordPress via REST + Application Password, draft by default, which covers SaaS marketing sites on WordPress and WooCommerce stores' blogs. **Fallback:** signed JSON/Markdown feed.
- **E-commerce:** supported through WordPress for blog-style buying guides, but not the lead. Catalog-grounded Woo pages (Idea 4) stay in phase 2 until 10 store owners confirm demand. Be honest in marketing that for AI shopping, product feeds and reviews matter more.
- **Default page types:** comparison (vs), alternatives, "best X for Y", use-case/how-to answering a tracked prompt. Each with sources, a direct answer near the top, and a fair "when to choose the other option" section.
- **Default cadence:** 1-3 pages a week, review on (PR or draft). Autopublish is opt-in.
- **Measurement:** weekly re-check of target prompts on a few engines (ChatGPT, Perplexity, Google AI Overviews), plus GSC impressions per published URL. Show "no change yet" plainly.
- **Off-site:** the report lists where competitors are cited (Reddit threads, directories, review sites) so the customer can act there. No link exchange.
- **Claims we will not make:** that FAQ schema or "AEO formatting" gets pages cited; that AI search replaces Google; any guaranteed citation.
- **Price for launch:** $29 Starter, $79 Pro, first PR free.

## 8. GTM strategies (for the chosen idea)

| Rank | Motion                                 | Who / where                                                               | Offer                                                                                               | First 10                                                                                                                                                                                                                   | 30-day experiment                                          | Kill criterion                                                 |
| ---- | -------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------- |
| 1    | Free tool + founder-led community      | Indie SaaS founders on Indie Hackers, r/SaaS, X                           | Free "Is ChatGPT recommending your SaaS?" check, then a free first PR                               | 1) Ship the check on our site. 2) Post our own build-in-public results. 3) Answer 3 "how do I get users" threads a day with a free audit offer. 4) Open free PRs for the 15 best-fit sites. 5) Convert merged ones to $29. | 300 checks, 15 free PRs. Pass: 10 merged, 5 paid           | Under 100 checks or under 2 paid by day 30                     |
| 2    | Programmatic "who AI recommends" pages | Founders searching "best X tool" and "X alternatives"                     | Public pages per SaaS category built from our own prompt data, with a CTA to check your own product | Category owners listed as "not cited" get an email with their result                                                                                                                                                       | 50 pages live. Pass: 1,000 visits and 50 checks in 30 days | Under 200 visits after 60 days (pages not indexing or ranking) |
| 3    | Marketplaces and agent surfaces        | Users of Vercel/Netlify integrations, GitHub Marketplace, MCP directories | GitHub App listing; an MCP tool "check my AI visibility"                                            | List on GitHub Marketplace and MCP directories, link the free check                                                                                                                                                        | Pass: 20 installs in 30 days                               | Under 5 installs in 60 days                                    |

Funnel math is in section 1. Plan on the conservative case: it misses €2K in 12 months, so the first 60 days must lift the measure-first rates (check rate and check-to-paid) above the conservative placeholders or the plan changes (higher price, agencies).

## 9. Red and yellow flags

Red:

- **Off-site factors drive AI visibility more than on-site pages** (correlational, Ahrefs). Many customers will see no citation change from pages alone. Mitigation: honest reporting, Google rankings as half the promise, off-site action list.
- **Scaled content abuse.** Default volume must stay low and reviewed. A customer site demoted by our pages would be an existential reputation event.

Yellow:

- Crowded category with well-funded leaders and fast clones.
- Indie SaaS buyers are price-sensitive and churn after weeks (VOC #1).
- AI referral traffic is about 0.3% of web traffic; selling "AI traffic" alone overpromises.
- Measurement cost per prompt per engine at weekly cadence is not yet measured against DataForSEO's current prices.
- WooCommerce share is shrinking; store AI visibility leans on feeds.
- Most market figures come from Tier 3 vendor studies.

## 10. Next 7 days

1. Customer conversations first: message 20 indie SaaS founders (Indie Hackers, X) and 10 WooCommerce owners; goal 5+ conversations each. Ask what they do for SEO now, what they pay, and whether they would merge a content PR from a bot.
2. Run Surfacr's planner by hand on 5 real indie SaaS sites: list prompts where competitors are cited and they are not. Check that the gaps are real and winnable.
3. Price one week of weekly prompt checks for 15 prompts × 3 engines with DataForSEO's current pricing; confirm the $29 tier keeps at least 70% gross margin.
4. Write 3 sample pages (vs, alternatives, best-for) for one test site and send them as a PR to a repo we control, to check the end-to-end flow.
5. Build the free "Is ChatGPT recommending your SaaS?" check on the website from existing ai-visibility code.
6. Set up the before/after report format using our own site as the first case study.
7. Decide the kill line in writing: fewer than 2 paying customers from 15 free PRs by day 30 means re-scope (agencies or Idea 2 at a higher price).

## 11. Not verified

- Zero customer conversations. Every willingness-to-pay figure is an assumption.
- All funnel rates (visitor volume, free-check rate, check-to-paid, churn) are measure-first placeholders, not benchmarks.
- Outrank and Distribb revenue are third-party, unaudited (arr.club, trustmrr.com).
- DataForSEO cost per LLM prompt check at our planned cadence was not priced in this doc.
- Whether Surfacr pages measurably raise AI citations within 90 days: unknown until we run the loop on real sites.
- Ahrefs' study on self-promotional "best" lists: only the title was read, not the findings.
- The devtool wildcard market was not researched beyond the idea.
- WooCommerce store counts come from secondary blogs citing StoreLeads, not a primary source.
- Lovable figures are company claims; the share of vibe-coded projects that are real businesses with a marketing site is unknown.

## Sources (new in this doc)

- https://developers.google.com/search/docs/essentials/spam-policies
- https://ppc.land/google-spam-policies-now-officially-cover-ai-overviews-and-ai-mode-in-search
- https://gsqi.com/marketing-blog/august-2026-google-spam-update-case-studies/
- https://ahrefs.com/blog/google-doesnt-punish-ai-content/
- https://ahrefs.com/blog/mention-types-ai-visibility/
- https://victorious.com/quarterly-search-report/3q2026/
- https://www.airops.com/research/the-influence-of-offsite-signals-in-ai-search
- https://www.cmswire.com/digital-marketing/does-structured-data-actually-improve-answer-engine-citations/
- https://www.searchenginejournal.com/serp-faq-removal-new-data-challenge-schemas-ai-search-value/574993/
- https://seranking.com/blog/ai-traffic-research-study/
- https://ahrefs.com/blog/chatgpt-has-12-percent-of-googles-search-volume/
- https://thehoth.com/blog/ai-cites-listicles/
- https://www.datadab.com/blog/the-alternatives-page-that-actually-gets-cited-is-the-one-that-says-when-to-choose-your-competitor/
- https://techcrunch.com/2026/06/09/lovable-says-it-has-hit-500m-in-annualized-revenue-with-1-million-new-projects-a-week/
- https://thenextweb.com/news/lovable-build-economy-500m-arr-vibe-coding
- https://www.indiehackers.com/post/i-spent-4-months-building-a-saas-that-got-0-signups-on-launch-day-heres-what-actually-worked-659a35f9e9
- https://barn2.com/blog/woocommerce-stats/
- https://redstagfulfillment.com/how-many-woocommerce-stores-are-live/
- https://www.semrush.com/blog/optimize-for-chatgpt-shopping/
- https://searchenginejournal.com/chatgpt-shopping-results-lean-hard-on-product-feeds/589000
- https://www.arr.club/signal/outrank-arr-hit-3m-300-300k-mrr-in-15-months-
- Competitor sources: see `01-distribb-teardown.md` and `02-competitor-gap.md`.
