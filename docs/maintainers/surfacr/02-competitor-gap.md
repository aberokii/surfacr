# 02 — Competitor and gap analysis

> **Superseded pricing.** Pricing and monetisation in this doc (monthly tiers, free first page, MRR targets) are superseded by the lifetime deal pivot in `05-build-plan.md` and `06-offer.md` section 0: $99 once, bring your own key.

Market: autopilot SEO plus AEO/GEO content, researched, written and published for SaaS builders (many indie or vibe-coded) and e-commerce brands. Research date: 11 Dec 2026.

Method: the competitor-gap-analysis skill pipeline (Five Forces, feature matrix, voice of customer, white space, pricing gaps, ERRC, beachhead). Every product below was checked against its own site or a 2026 third-party source. Where sources disagree the disagreement is stated. Prices are list prices seen on the date above and move often. "Not seen" means the vendor's page did not mention it, not proof it is absent.

## 1. Landscape

### Three clusters

**A. Autopilot blog writers.** Keyword plan, write, auto-publish. Most have bolted on a light "AI visibility" tracker and a backlink network in 2026.

| Product        | What it does today                                                                                                                                                                                                                                                                                                                                                                           | Entry price                                                                                                | Source                                                                                    |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Distribb       | Keyword research, content calendar, auto-published long-form articles with FAQ schema, page optimizations, Search Console view, GBP review replies/posts, social repurposing (Accelerator), backlink exchange (3-5 links/mo), weekly AI citation scans (ChatGPT, Gemini, Perplexity, AI Overview, AI Mode) with share of voice and cited pages. MCP server, Claude plugin, ChatGPT app, API. | Pro $97/mo (3-day trial); Accelerator $495/mo (shown struck from $990)                                     | https://distribb.io                                                                       |
| Outrank        | 30 articles/mo (60/90 upgrades), 150+ languages, auto-publish, content refresh, automated backlinks, free AI visibility checker, MCP + CLI. Has a "Next.js Blog" integration.                                                                                                                                                                                                                | $99/mo                                                                                                     | https://outrank.so                                                                        |
| SEObot         | Reads URL, plans keywords, writes up to 4,000 words with research and fact-check passes, internal links refreshed monthly, programmatic SEO module, ListingBott directories. Next.js blog starter that pulls articles from SEObot's API at runtime. No GEO feature in the product.                                                                                                           | $49/mo for 9 articles; $199/50; $1,050/300                                                                 | https://seobotai.com, https://www.github.com/MarsX-dev/seobot-nextjs-blog                 |
| BabyLoveGrowth | 30 articles/mo, technical fixes, schema, backlink network (5,000+ sites), 10 AI prompts tracked daily, Reddit/Quora suggestions, social posts, 90-day money-back guarantee. Trustpilot rating currently suspended for a guideline breach.                                                                                                                                                    | Grow $59/mo (also shown $99); Scale $239/mo                                                                | https://www.babylovegrowth.ai/pricing, https://nz.trustpilot.com/review/babylovegrowth.ai |
| Koala          | Word-metered writer with bulk writing, Amazon data for affiliates, "Content Calendar Autopilot" from Boost tier, MCP, API. No named AI visibility feature.                                                                                                                                                                                                                                   | $25/mo Starter; autopilot from $99/mo                                                                      | https://koala.sh/pricing                                                                  |
| Byword         | Article bundles, programmatic SEO, whitelabel at Scale. No AI visibility feature seen.                                                                                                                                                                                                                                                                                                       | $99/mo for 25 articles; $299/80; $999/300 (third-party figures; unlimited tier quoted as $1,999 or $2,499) | https://byword.ai/pricing, https://www.gomega.ai/blog/byword-pricing-plans                |
| Arvow          | Credit-based AutoBlog, Site Optimizer agent (on-page fixes), LLM brand visibility (6 credits per prompt), backlinks, local SEO.                                                                                                                                                                                                                                                              | $39/mo yearly ($69 monthly)                                                                                | https://arvow.com/pricing                                                                 |
| Junia          | Writer with AutoBlog scheduling and LLM brand visibility on Scale plans; done-for-you from $2,000/mo.                                                                                                                                                                                                                                                                                        | $17/mo (no autopilot); $29/mo Scale Starter with autopilot                                                 | https://www.junia.ai/pricing                                                              |
| RightBlogger   | Writer with a real Git integration: GitHub app, each post opened as a pull request, frontmatter copied from your newest post, works for Astro/Next.js/Hugo/Eleventy/Jekyll; also Cloudflare Artifacts. Topics appear to be user-supplied. No AI visibility tracking seen.                                                                                                                    | Not on the page; 7-day trial                                                                               | https://rightblogger.com/git                                                              |

Long tail: dozens of indie clones (SeoZast, BlogSEO, SerpPilot, Autoblogwriter, Timetopost, open-source bloggy-ai-bot) mostly pitched as "cheaper Outrank". Autoblogwriter and Timetopost also offer MDX or Git PR output. Sources: https://www.producthunt.com/products/seozast, https://alternativeto.net/software/autoblogwriter/about, https://timetopost.co/guides/automatic-seo-blog-publishing/, https://github.com/gregorym/bloggy-ai-bot.

**B. AI visibility trackers.** Measure brand mentions and citations across answer engines. Moving upmarket and adding "action centers" and content agents.

| Product            | What it does today                                                                                                                                                                                         | Entry price                                   | Source                                                                                                           |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Profound           | Enterprise tracking across up to nine engines, agents that generate and publish content. Self-serve Starter ($99) and Growth ($399) retired Sep 2026; Enterprise only, buyers report ~$36k/yr (anecdotal). | Custom                                        | https://apiserpent.com/blog/profound-pricing-2026                                                                |
| Peec AI            | Daily tracking, 3 active engines from a list of 10 (ChatGPT, Perplexity, AI Overview, AI Mode, Gemini, etc.). Tracking and recommendations only; no writing or publishing.                                 | $95/mo for 50 prompts                         | https://www.peec.ai/pricing                                                                                      |
| Otterly.AI         | Credit-based tracking; Lite ~16 prompts on 4 engines. Tracking only.                                                                                                                                       | $29/mo                                        | https://help.otterly.ai/pricing-of-otterlyai                                                                     |
| AthenaHQ           | Tracking plus action center routed to a content agent; Shopify and Webflow integrations. Self-serve removed Nov 2026; acquired by Bloomreach.                                                              | Free Essential (300 credits); Starter $295/mo | https://derivatex.agency/blog/athenahq-pricing/, https://ecommercefastlane.com/bloomreach-acquires-athenahq/     |
| Scrunch            | Brand tracking; reported acquired by Sitecore Jun 2026.                                                                                                                                                    | Core $250/mo                                  | https://www.scrunch.com/pricing                                                                                  |
| Promptwatch        | Tracking plus Content Agent: finds prompts you do not answer, drafts the page into a review inbox, optional auto-publish behind a quality check; WordPress (plugin), Webflow, Framer.                      | Not public                                    | https://promptwatch.com/content-agents                                                                           |
| LLMrefs, Rankscale | Low-cost trackers.                                                                                                                                                                                         | LLMrefs $79/mo; Rankscale ~$20/mo yearly      | https://www.rankability.com/blog/llmrefs-review/, https://industry-lens.com/resources/ai-visibility-tool-pricing |

**C. Content ops platforms.** Workflow builders and editors aimed at marketing teams.

| Product    | What it does today                                                                                                              | Entry price                                                     | Source                                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| AirOps     | AI search tracking across 10+ engines plus content workflow automation. Paid tiers sales-led.                                   | Free Insights; Solo ~$199, Pro ~$1,999 (unverified third-party) | https://pricingsaas.com/companies/airops, https://aigrowthagent.co/articles/best-airops-alternatives-pricing |
| Writesonic | Writer plus GEO tracking ("missing prompts": competitors mentioned, you not) and an Action Center. GEO only on ~$199/mo+ tiers. | ~$39-79/mo; GEO from ~$199/mo (sources conflict)                | https://www.eesel.ai/blog/writesonic-pricing, https://apidocs.writesonic.com/docs/missing-prompts            |
| Surfer     | Content editor; AI Tracker is a $95/mo add-on on a ~$99 base; does not monitor Claude.                                          | ~$99 + $95                                                      | https://dev.to/techsifted/surfer-seo-pricing-2026-plans-costs-is-it-worth-it-4k0n                            |
| Frase      | Editor with AI visibility tracking included.                                                                                    | ~$39/mo yearly                                                  | https://frase.io/blog/8-best-surfer-seo-alternatives-in-2026-ranked-and-reviewed                             |

### Five Forces verdict (short)

- **Rivalry: very high** in cluster A. Feature sets converge on the same bundle at $49-$99/mo, and indie clones keep launching.
- **Buyer power: high.** Switching cost is near zero (cancel, keep the published posts). Indie buyers churn after a few weeks (see section 3).
- **Substitutes: high.** Founders can run Claude/ChatGPT plus a GitHub Action themselves; open-source autoblog repos exist.
- **Supplier power: moderate.** LLM tokens and SERP/LLM data (DataForSEO) are commodities with falling prices; Google spam policy is the real "supplier" risk.
- **Entry barriers: low** for writing, **higher** for trustworthy measurement data and safe distribution.

Verdict: entering as "another autoblog writer" is a red ocean. Entering is worth it only with a wedge the bundle players do not serve well (section 6).

## 2. Feature matrix

Legend: Y = present, P = partial or add-on, - = not seen. Tags: **TS** table stakes (most rivals have it), **DIFF** rare/differentiating, **DB** everyone has it but users complain (do better).

| Capability                                              | Distribb    | Outrank        | SEObot                  | BLG          | Koala             | Arvow     | Junia | RightBlogger | Peec/Otterly   | Promptwatch | Writesonic | AirOps | Tag                     |
| ------------------------------------------------------- | ----------- | -------------- | ----------------------- | ------------ | ----------------- | --------- | ----- | ------------ | -------------- | ----------- | ---------- | ------ | ----------------------- |
| Keyword research / plan from URL                        | Y           | Y              | Y                       | Y            | P                 | Y         | Y     | P            | -              | -           | Y          | Y      | TS                      |
| Auto-written long-form articles                         | Y           | Y              | Y                       | Y            | Y                 | Y         | Y     | Y            | -              | Y           | Y          | Y      | TS, DB (generic output) |
| Auto-publish on schedule                                | Y           | Y              | Y                       | Y            | P                 | Y         | Y     | Y            | -              | P           | P          | Y      | TS                      |
| WordPress publish                                       | Y           | Y              | Y                       | Y            | Y                 | Y         | Y     | -            | -              | Y (plugin)  | Y          | Y      | TS                      |
| Shopify publish                                         | Y           | Y              | Y                       | Y            | Y                 | Y         | Y     | -            | -              | -           | -          | -      | TS for ecom             |
| WooCommerce product/category content                    | -           | -              | -                       | -            | -                 | -         | -     | -            | -              | -           | -          | -      | gap                     |
| Webhook / API                                           | Y           | Y              | Y                       | -            | Y                 | Y         | Y     | Y            | -              | -           | Y          | Y      | TS                      |
| GitHub PR into repo (zero-runtime static files)         | -           | -              | - (runtime API starter) | -            | -                 | -         | -     | Y            | -              | -           | -          | -      | DIFF                    |
| AI citation tracking                                    | Y weekly    | P free checker | -                       | Y 10 prompts | -                 | P credits | P     | -            | Y              | Y           | Y $199+    | Y      | becoming TS             |
| Prompt discovery (which AI prompts to target)           | P           | -              | -                       | P            | -                 | -         | -     | -            | P              | Y           | Y          | Y      | DIFF                    |
| Write specifically for missing citations                | P (claimed) | -              | -                       | -            | -                 | -         | -     | -            | -              | Y           | P          | P      | DIFF                    |
| Re-measure the same prompts after publish and attribute | - seen      | -              | -                       | -            | -                 | -         | -     | -            | P (trend only) | P           | P          | P      | gap                     |
| Fact-check / cited sources in article                   | P           | -              | Y                       | -            | P (deep research) | -         | -     | -            | -              | P           | -          | P      | DIFF                    |
| Backlink exchange/network                               | Y           | Y              | P (directories)         | Y            | P                 | Y         | -     | -            | -              | -           | -          | -      | TS in A, risky          |
| Social repurposing                                      | Y           | -              | -                       | Y            | -                 | -         | -     | -            | -              | -           | -          | -      | noise                   |
| MCP / agent access                                      | Y           | Y              | -                       | -            | Y                 | Y         | -     | -            | -              | Y (MCP)     | -          | -      | becoming TS             |

Sources: product pages listed in section 1.

Reading the matrix:

- Table stakes we must match: URL-to-plan, auto-written articles, scheduled publishing, WordPress, webhook/API, some AI citation tracking.
- Real differentiators that few have: GitHub PR publishing (only RightBlogger, without autopilot topic research or AI tracking), prompt discovery, writing for specific citation gaps, and a measured before/after loop.
- Nobody we found does content for WooCommerce product and category pages through the plain REST API.

## 3. Voice of customer (ranked by frequency x intensity)

Evidence is thinner than ideal: Reddit threads did not surface in search, so this leans on G2, Trustpilot, Indie Hackers and Product Hunt. Treat ranks as directional.

1. **Price vs use: pay $99-$299/mo, use it two weeks, forget, cancel months later.** High frequency on Indie Hackers; the top G2 dislike for Outrank is cost. https://www.indiehackers.com/post/i-built-my-own-seo-tool-because-i-was-tired-of-paying-200-mo-for-tools-i-didn-t-use-or-understand-9014b09c28, https://www.g2.com/products/outrank-2026-01-25/reviews
2. **Generic output that reads like everyone else's**, and token markups. Repeated by builders of competing tools and by Product Hunt commenters asking how cheap tools avoid spam. https://www.indiehackers.com/post/i-built-a-10-mo-byok-ai-content-tool-for-saas-founders-no-funding-no-team-no-agency-3360f26319, https://www.producthunt.com/products/seozast
3. **Billing and cancellation friction** is the recurring theme in Outrank one-star reviews (single reviewer's synthesis). https://ryandoser.com/outrank-review/
4. **Keyword problems causing duplicate content and manual research.** Outrank G2. https://www.g2.com/products/outrank-2026-01-25/reviews
5. **"Automation" that still needs hand work.** BabyLoveGrowth Trustpilot. https://ie.trustpilot.com/review/babylovegrowth.ai?page=8
6. **Backlink exchange risk.** Reviewers and analysts question the safety of link exchanges bundled into $99 plans. https://ryandoser.com/outrank-review/
7. **AI visibility data paralysis**: tracking dashboards show numbers but users do not know what to do next. https://ahrefs.com/blog/ai-visibility-workflow

Underlying risk, not a complaint but a bigger threat: Google's scaled content abuse policy. August and September 2026 spam updates reportedly hit sites scaling AI pages; one observer saw ~1.7% of a sample deindexed within days (single sample, not a Google figure). Ahrefs' 331k-page study finds Google punishes bad content, not AI content. https://gsqi.com/marketing-blog/august-2026-google-spam-update-case-studies/, https://ahrefs.com/blog/google-doesnt-punish-ai-content/

## 4. Gaps

### Underserved jobs (JTBD)

Core job: "Get my site found when buyers search Google or ask an AI assistant, without me becoming an SEO."

| Step                | Outcome users want                                                        | Served today?                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Find what to target | Prompts and keywords I can realistically win, with evidence               | Keywords yes; prompts poorly (only trackers, and they assume you already know the prompts)                                       |
| Create              | Pages that are specific to my product, cite sources, not generic          | Weak (complaint #2)                                                                                                              |
| Publish             | Lands in my actual stack with no plugin, no script, no runtime dependency | WordPress/Shopify yes; vibe-coded repos mostly no (one PR tool, or runtime API starters that make the site depend on the vendor) |
| Verify              | Did this page get me cited or ranked?                                     | Almost nobody closes this per page                                                                                               |
| Keep going          | Refresh what slipped, kill what failed                                    | Partial (Outrank refresh, Distribb optimizations)                                                                                |

### White space by axis

- **Workflow (strongest):** the closed loop. Measure AI answers for a fixed prompt set -> pick prompts where competitors are cited and we are not -> write a page built to be cited -> publish -> re-run the same prompts on a schedule and show before/after per page. Writers lack measurement depth; trackers mostly stop at a brief or recommendation; Promptwatch and AthenaHQ come closest but are demo-gated or enterprise and do not target vibe-coded repos. AthenaHQ (Bloomreach) and Profound both went enterprise-only in late 2026, which leaves the self-serve end of the loop open.
- **Platform:** GitHub PR publishing for Next.js/Astro sites on Vercel/Cloudflare/Netlify, combined with autopilot research and AI tracking. RightBlogger has the PR mechanic but not the research or the loop. SEObot/Outrank "Next.js blog" approaches fetch from the vendor at runtime, which adds a dependency and latency to the customer's site; a static file in the repo has none.
- **Segment:** vibe-coded SaaS founders (Lovable/Cursor/Bolt/Claude Code output, deployed to Vercel). They already live in GitHub and accept PRs from bots (Dependabot, Renovate), so a content PR fits their habits.
- **E-commerce:** WooCommerce category/buying-guide/comparison pages via REST API with product data (price, specs) pulled from the store. Bundle players publish blog posts to Shopify but do not touch product/category intent. Shopify product-page AEO apps exist (Deeplumen, Agentic Commerce Engine) but those are Shopify-only and on-page enrichment, not research-led pages. https://apps.shopify.com/deeplumen-ai-seo-optimizer
- **Price point:** a real autopilot plus loop at $29-$49/mo with fewer, better pages. Cluster A sells volume (30-300 articles) at $49-$99; trackers sell prompts at $29-$500. Nobody sells "fewer pages, each one measured".

### Demand-or-absence check

- Closed loop: demand evidenced by Writesonic documenting the "missing prompts -> draft -> recheck" workflow, Promptwatch and AthenaHQ building it upmarket, and Ahrefs writing about data paralysis. Not empty for lack of demand; empty at the self-serve price because measurement costs money. Our DataForSEO LLM endpoints plus cheap OpenRouter models make it affordable if we limit prompt count and frequency (weekly, not daily).
- GitHub PR: demand evidenced by RightBlogger, Autoblogwriter, Timetopost and several open-source repos building it. Small vendors only; nobody large has it. Risk: segment may be small and price-sensitive. Labelled moderate confidence.
- WooCommerce product-intent pages: no failed attempts found, but also little direct evidence of demand. Labelled speculative.
- Dead ends to avoid: link exchanges (policy risk, review complaints), pure volume publishing (scaled content abuse).

### Pricing gaps

- Cluster A anchors at $97-$99/mo (Distribb, Outrank, Byword) with $49-$59 entry from SEObot/BabyLoveGrowth.
- Trackers: $29 (Otterly Lite) to $95 (Peec) self-serve; Profound/AthenaHQ moved to custom.
- Bundle including both writing and tracking: Distribb $97, BabyLoveGrowth $59, Writesonic GEO ~$199.
- Opening: $29/mo starter that includes both (fewer pages, weekly prompt checks), $79/mo growth. Below Distribb, above clones, justified by the loop and the zero-runtime publishing.

## 5. Recommended play

### Industry value curve (cluster A)

High on: article volume, languages, social repurposing, backlink network, number of integrations. Low on: proof of results per page, source citations, product-specific accuracy, publishing to code repos, cost transparency.

### ERRC

| Eliminate                                 | Reduce                                                                     |
| ----------------------------------------- | -------------------------------------------------------------------------- |
| Backlink exchanges and link networks      | Article volume (quality over 30/mo; default ~8-12/mo)                      |
| Social carousel/video repurposing         | Number of engines tracked daily (weekly checks, a few engines that matter) |
| WordPress plugins and client-side scripts | Dashboard surface area (one "what we did and what changed" view)           |
| Runtime API dependencies on our servers   | Languages on day one (English first)                                       |

| Raise                                                                                    | Create                                                                                                  |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Specificity: pages grounded in the crawled site, product facts, and cited sources        | Closed loop report: per-page before/after AI citations and rankings for the exact prompts targeted      |
| Review control: PR or draft by default, autopilot opt-in                                 | GitHub PR publishing with autopilot research for Next.js/Astro/etc. (static Markdown/MDX, zero runtime) |
| Safety against spam policy: cap volume, de-duplicate topics, quality gate before publish | Prompt discovery: which AI questions the site can realistically win, not only which keywords            |
| Cost transparency                                                                        | WooCommerce category/comparison pages using live product data via REST API (speculative, phase 2)       |

### Value proposition (one sentence)

For SaaS founders and store owners who want buyers to find them on Google and in AI answers: Surfacr finds the questions you can win, writes cited pages that fit your site, ships them as a WordPress draft or a GitHub pull request with nothing installed, and shows you which pages got you cited.

## 6. Wedge

Beachhead: **vibe-coded and indie SaaS founders with a Next.js/Astro site in GitHub, deployed on Vercel/Cloudflare/Netlify.**

Why this segment:

- Reachable: concentrated in Indie Hackers, Product Hunt, X, Reddit (r/SaaS, r/indiehackers), and the Lovable/Cursor/Claude Code communities.
- Underserved: the big writers treat them as a "Next.js blog" side integration; only RightBlogger offers PRs and it lacks research and measurement.
- Lean fit: a PR adding Markdown files has zero runtime cost on their site and almost zero compute for us.
- Word of mouth: founders share tools publicly and the before/after citation report is screenshot-friendly.
- Risk: price-sensitive, churn-prone (VOC #1). Counter with low price and a monthly proof report that shows value even in quiet months.

Expansion path:

1. WordPress sites (SaaS marketing sites and small blogs) via REST API + Application Password, draft by default. Same loop.
2. WooCommerce stores: buying guides, comparisons, category intros using product data. Validate demand before deep investment.
3. Shopify (later phase, per founder decision), then agencies managing many sites.

## Prioritised opportunities

| #   | Opportunity                                                                            | Pain evidence (freq x intensity)                                                      | Reachability                                                                 | Confidence                       |
| --- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------- |
| 1   | Closed loop: prompt set -> gap -> page -> weekly re-measure with per-page before/after | Data paralysis + "paid and never saw results"; trackers and writers both stop halfway | High; reuse ai-visibility, ai-search, keywords, project-context in this repo | High                             |
| 2   | GitHub PR publishing with autopilot research for vibe-coded sites                      | Clear segment fit; only one small competitor with partial coverage                    | High for indie SaaS                                                          | Moderate (segment size unproven) |
| 3   | Low price, fewer pages ($29 starter including tracking)                                | Price is the top complaint; churn after two weeks                                     | High                                                                         | High                             |
| 4   | Specific, cited, product-grounded pages with a quality gate and volume caps            | Generic-output complaint; Google scaled content abuse enforcement                     | Medium (quality is hard to prove in a landing page; the loop report helps)   | Moderate                         |
| 5   | WordPress draft publishing via Application Password, no plugin                         | Table stakes, but "no plugin" is a lean differentiator vs Promptwatch's plugin        | High                                                                         | High                             |
| 6   | WooCommerce product-intent pages                                                       | No direct evidence found                                                              | Medium                                                                       | Speculative                      |

## What this means for the build (repo mapping)

Reuse from this fork: `src/server/features/project-context` and `projects` (crawl and understand the site), `keywords` (DataForSEO keyword data), `ai-visibility` and `ai-search` (prompt tracking, citation and share-of-voice matching) for both the "find gaps" and "re-measure" steps, `gsc` for ranking proof, `indexnow` to ping after publish. New pieces: page writer (OpenRouter via `ai`), WordPress REST publisher, GitHub PR publisher, JSON/Markdown feed fallback, and the before/after report.

## Assumptions made (no founder input requested)

- Weekly AI checks are enough for small sites; daily tracking is a cost we skip. Based on Writesonic's own guidance that single data points mean little and 2-3 month trends matter (https://www.seo-day.de/news/article/how-to-create-an-ai-visibility-report-with-writesonic?lang=en).
- English only at launch.
- Default to review mode (PR/draft); autopilot publish is opt-in. Reduces spam-policy and quality risk.
- Competitor prices labelled "shown $X (also $Y)" reflect pages showing promo and list prices side by side; we used the lower as the effective price.
