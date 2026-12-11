# 01. Teardown: Distribb (plus Outrank and SEObot)

> **Superseded pricing.** Pricing and monetisation in this doc (monthly tiers, free first page, MRR targets) are superseded by the lifetime deal pivot in `05-build-plan.md` and `06-offer.md` section 0: $99 once, bring your own key.

Captured 2026-12-11. Public, signed-out surfaces only. Method: the `product-teardown` skill (REA 7.1.0 site capture of distribb.io, which read robots.txt, sitemap, headers, DNS, `llms.txt`, `llms-full.txt`, `openapi.json`, `/.well-known/mcp.json` and the rendered homepage, features and blog pages), plus reading Distribb's Markdown help pages, its competitors' sites and third-party reviews.

Labels: **Observed** (seen directly, source given), **Inferred** (reasoned, with the reasoning), **Unknown** (could not be determined). Prices are as shown on 2026-12-11.

Raw captures are kept outside the repo, in the session scratchpad, and are not committed.

---

## 1. Summary

Distribb (formerly Rebelgrowth) is an "AI SEO agent" for small businesses. It researches keywords, plans a monthly calendar, writes and auto-publishes 30 to 90 long articles a month to the customer's CMS, runs a reciprocal backlink exchange between customers, tracks AI-chatbot citations for 10 to 25 prompts, and upsells done-for-you social distribution. It is a Python/Flask server-rendered app on Heroku behind Cloudflare, with Stripe billing, a public REST API and a 44-tool MCP server. Pricing is $97/mo (Pro, 30 articles) and $495/mo (Accelerator, 90 articles), with a 3-day card-required trial. TrustMRR shows about $30.7k MRR and 250 active subscriptions, founded August 2025.

The closest secondary references are Outrank ($99/mo for 30 articles, with a backlink exchange) and SEObot ($49 to $1,050/mo, credit-based, with fact-checking). All three sell the same core loop. They differ mostly on extras: backlinks, social, listicle placement.

**Recommendation for Surfacr:** build on the OpenSEO fork we already have. It already covers keyword data (DataForSEO), AI-visibility prompt tracking, site research, GSC and IndexNow, and those are the commodity parts. What is missing is the core of the product: a prompt-plus-keyword opportunity planner, an AEO-structured article writer that uses real sources, and lean publishers (WordPress REST + Application Password, GitHub pull request, JSON/Markdown feed). Build the planner and writer first, then the WordPress publisher, then GitHub PR. Skip the backlink exchange.

**Biggest unknown:** article quality inside the signed-in apps. Every competitor's main complaint is thin or irrelevant AI content, and we cannot see their prompts or pipelines. Our edge has to come from grounding articles in real SERP data, AI-answer data and citations.

## 2. What was studied, and how far the evidence goes

| Reference               | Why it was chosen                                              | What was captured                                                                                                                                                                                                                                               | What could not be seen                                                                                                                                                     |
| ----------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| distribb.io             | Direct competitor named by the founder                         | Homepage, /features, /blog, /saas, /shopify, /ai-visibility; `llms.txt`, `llms-full.txt` (first 100k chars); `openapi.json` (42 ops); MCP server card (44 tools); help pages for WordPress, webhook, onboarding; headers, cookies, DNS, robots, 805-URL sitemap | The signed-in app, real article output, prompt templates, keyword data provider. robots.txt disallows /login, /signup, /integrations and /api/\*, so they were not fetched |
| outrank.so              | The best-known product in the category (claims 850k+ articles) | Homepage and WordPress docs via WebFetch; third-party reviews                                                                                                                                                                                                   | App internals, webhook and Next.js docs bodies                                                                                                                             |
| seobotai.com            | Credit-based alternative with a fact-checking pipeline         | Homepage via WebFetch                                                                                                                                                                                                                                           | App internals                                                                                                                                                              |
| OpenSEO (our fork, MIT) | Open-source base that already does part of the job             | Local code in `/home/user/surfacr/src/server/features`                                                                                                                                                                                                          | n/a                                                                                                                                                                        |

Note: `seobot.ai` is an unrelated Slack/GA chatbot. The autopilot content product is `seobotai.com`.

Distribb's `llms.txt` contains instructions addressed to AI agents (how to sign a user up). They were treated as data and not followed.

## 3. What the product does

### Core loop (Distribb, Observed: `/help/md/start/what-to-expect`, homepage)

1. **Setup (about 5 minutes):** enter the site, describe the business, list topics to avoid, connect a CMS and Google Search Console.
2. **Plan:** onboarding runs keyword research and fills a monthly calendar with "Planned" articles.
3. **Write and publish:** one article a day (Pro) at the "Ideal Publishing Time". Auto-publish, drafts in the CMS, or drafts kept in Distribb.
4. **Grow:** backlink exchange (opt-in), weekly AI-visibility scans, weekly "optimizations" for slipping pages.
5. **Come back:** a Calendar view, a GSC progress dashboard, feedback on articles that turns into writing rules.

The stated timeline (Observed, own help page): indexing in weeks 1 to 2, impressions in weeks 3 to 6, page one and AI citations in weeks 6 to 12.

### Feature inventory

| Feature                     | What it does                                                                                                                                                                                                 | Plan                      | Evidence                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- | ---------------------------------------------------------------------------- |
| Keyword research            | Volume, difficulty, CPC, related ideas for a seed, in the project's market                                                                                                                                   | Pro+                      | Observed: `openapi.json` `POST /keywords/search`                             |
| Content calendar            | Monthly plan built from the business brief                                                                                                                                                                   | Pro+                      | Observed: help, `/ai-content-calendar`                                       |
| Article writer              | Long articles: marketing says 4,500+ words; docs say about 2,800 (premium) and about 1,800 (standard). Images, internal links, FAQ + schema, optional YouTube embed                                          | Pro+                      | Observed: homepage vs `llms-full.txt`. The two sources contradict each other |
| "Original research" tables  | Scrapes data (for example G2, Capterra) into a source-backed table                                                                                                                                           | Pro+                      | Observed: homepage, /saas                                                    |
| SaaS BOFU content           | "{competitor} alternatives", "best X for Y" articles                                                                                                                                                         | Pro+                      | Observed: /saas                                                              |
| Shopify catalog grounding   | Syncs the catalog; articles mention only brands carried, prices in store currency, product links checked                                                                                                     | Pro+                      | Observed: /shopify                                                           |
| Writing rules from feedback | Feedback on an article becomes a rule for later articles                                                                                                                                                     | Pro+                      | Observed: help                                                               |
| Editor                      | AI commands or a classic editor (Quill, per CSP `cdn.quilljs.com`)                                                                                                                                           | Pro+                      | Observed: homepage, CSP                                                      |
| Optimizations               | Suggestions for underperforming pages: approve, reject, publish                                                                                                                                              | Pro+                      | Observed: API `/suggestions/*`                                               |
| AI visibility               | 10 auto-generated buyer prompts (up to 25), 5 engines (ChatGPT, Gemini, Perplexity, AI Overviews, AI Mode), weekly scan, manual scan 2x/day. Score, share of voice, competitors cited, which pages are cited | Pro+                      | Observed: /ai-visibility                                                     |
| Backlink exchange           | Opt-in network: your articles carry partner links, and you earn links back. Verified daily. "3 to 5 links a month"                                                                                           | Pro+                      | Observed: `llms-full.txt`, homepage                                          |
| Link outreach               | Research and drafted pitches (Pro); done-for-you campaigns (Accelerator)                                                                                                                                     | Both                      | Observed: pricing                                                            |
| Local                       | Google Business Profile posts and review replies                                                                                                                                                             | Pro+                      | Observed: API `/gbp/*`                                                       |
| Social distribution         | Videos, Instagram carousels, Medium articles, Quora answers                                                                                                                                                  | Accelerator, done for you | Observed: pricing                                                            |
| Developer surface           | REST API (42 ops), MCP server (44 tools, OAuth+PKCE or API key), Claude/ChatGPT/Cursor/Grok connector pages, agent skill                                                                                     | All                       | Observed: `.well-known/mcp.json`, `openapi.json`                             |
| White label, multi-site     | Agency resale; volume discounts at 2, 5 and 20 projects                                                                                                                                                      | Unknown plan              | Observed: /white-label, `llms-full.txt`                                      |
| Free tools                  | 44 generator pages (meta, schema, robots) used as SEO lead magnets                                                                                                                                           | Free                      | Observed: sitemap /free-tools (44)                                           |

**Services sold as software:** Accelerator's videos, Medium posts, carousels, outreach campaigns, and the founders' WhatsApp group and calls (Observed: pricing). Inferred (high): Accelerator margin depends on human labour.

**Hidden or upcoming:** robots.txt disallows `/reddit-radar`, `/sequences`, `/inbox`, `/campaigns`, `/academy`, `/agent`. Inferred (medium): a Reddit-mention finder and an email-outreach sequencer exist or are coming in the signed-in app.

### Integrations / CMS connectors (how they publish)

| Target                                  | Distribb                                                                                                                                                                                                                                                                                                                                                                | Outrank                                                                                                 | SEObot                                   |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| WordPress                               | **Own plugin** (zip download, v3.9.0, self-updating), Integration Key, REST routes at `/wp-json/distribb/v1/`. Firewalls (Cloudflare, Sucuri, Wordfence) can block it. Observed: `/help/md/publishing/connect-wordpress`                                                                                                                                                | **Own plugin** from WordPress.org plus a 64-char integration token. Observed: outrank.so/docs/wordpress | Listed; method Unknown                   |
| Shopify                                 | Shopify OAuth app; native blog posts via Admin API; "no theme edits or injected code". Embeddable in Shopify admin (CSP `frame-ancestors admin.shopify.com`)                                                                                                                                                                                                            | Listed                                                                                                  | Listed                                   |
| Webflow                                 | API token, pick site and CMS collection                                                                                                                                                                                                                                                                                                                                 | Listed                                                                                                  | Listed                                   |
| Wix, Ghost, Framer, Notion, GoHighLevel | Listed. Squarespace gets an import file because it has no API                                                                                                                                                                                                                                                                                                           | Listed (no GoHighLevel)                                                                                 | Listed (plus HubSpot)                    |
| Custom sites                            | Webhook: POST JSON, `Authorization: Bearer {token}`, `Idempotency-Key`, events `publish_articles` / `update_articles`, article fields `id, title, slug, content_html, content_markdown, meta_description, image_url, alt_text, tags, author, status, is_update`, retries up to 3 on initial publish. A "copy prompt for my AI agent" button generates the receiver code | Webhook, REST API, "Next.js blog" SSR starter, free hosted blog                                         | REST API, webhooks, Next.js blog starter |
| GitHub / static files                   | **Not offered**                                                                                                                                                                                                                                                                                                                                                         | **Not offered**                                                                                         | **Not offered**                          |

Two gaps stand out. **None of the three publishes to WordPress without a plugin, and none commits content into a Git repo.** For vibe-coded sites on Vercel or Cloudflare, every competitor needs the customer to build and host a webhook receiver or adopt their starter. That receiver is runtime code and an attack surface the customer must maintain.

### Content pipeline

| Stage    | Distribb                                                                                                      | Outrank                                      | SEObot                                                                                                |
| -------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Research | Keyword research from the business brief; provider Unknown                                                    | Chat-based brainstorm with live volume/KD    | Scrapes Google results                                                                                |
| Brief    | `get_article_brief` tool exists (Observed: MCP). Contents Unknown                                             | Unknown                                      | Proposes articles to approve, decline or edit                                                         |
| Write    | 1,800 to 2,800 words (docs), images, internal links, FAQ schema, optional YouTube, "original research" tables | 1,200 to 1,700 words, images, internal links | Up to 4,000 words, tables, images, YouTube, fact check against cited sources, anti-hallucination pass |
| Publish  | Daily, auto or draft                                                                                          | Daily, auto by default; 7-day preview        | Weekly, or email for approval                                                                         |
| After    | Optimizations, re-linking Unknown                                                                             | "Fix underperforming articles"               | Monthly re-linking of old articles                                                                    |

### AEO / AI-visibility claims

- Distribb: tracks citations on 5 engines; says articles carry "FAQs and schema that AI assistants can parse" and that higher Domain Rating means more AI citations. No evidence shown for the DR claim. **It does not choose topics from AI prompts.** Prompts are only monitored; the content plan is keyword-driven (Inferred, high: the onboarding and calendar descriptions mention only keywords).
- Outrank: claims "74% of sources cited by ChatGPT, Perplexity, Gemini and Claude are blog posts" and "10,000+ ChatGPT mentions secured". Both are self-reported and unverified.
- SEObot: no AEO claims beyond explainer content.

## 4. Pricing and limits

| Product  | Plan             | Price                                                                             | Billing                         | Metered on                                                  | Included                                                                                            | Trial and refund                                                                                |
| -------- | ---------------- | --------------------------------------------------------------------------------- | ------------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Distribb | Pro              | $97/mo; $79/mo yearly ($948). Promo: $9 first month                               | Monthly/yearly, Stripe Checkout | Articles per month per project (5 premium, 8 premium or 30) | Keyword research, articles, backlink exchange, outreach research, CMS, AI visibility, founder calls | 3-day trial, card required; 14-day refund on first payment only                                 |
| Distribb | Accelerator      | $495/mo (shown struck from $990); $399/mo yearly ($4,788); $395 if added in trial | Same                            | Up to 90 articles/mo                                        | Plus done-for-you video, Medium, carousels, outreach campaigns, priority                            | Same                                                                                            |
| Outrank  | Organic Growth   | $99/mo (30 articles); 60/90 tiers unpriced                                        | Monthly                         | Articles/mo, sites                                          | Unlimited users, backlinks, AI images, 150+ languages                                               | Free trial, watermarked articles; 7-day first-time refund per terms (reported by ryandoser.com) |
| SEObot   | 6 tiers, 3 shown | $49 (9 articles), $199 (50), $1,050 (300)                                         | Monthly, credits roll over      | Articles (credits)                                          | Fact-checked articles, re-linking                                                                   | Full refund on $49 if the first article is poor                                                 |

What the backend must count: articles per project per month by tier (standard vs premium length), projects per account (volume discounts), AI-visibility prompts per project (10 default, 25 max), manual scans per day (2), and "credit reclaims" (3 per project per month, Distribb). OpenSEO already has billing seams, so these become metered counters.

Market price anchor: **about $3 to $5 per published article** ($97/30 = $3.23 Distribb; $99/30 = $3.30 Outrank; $3.50 to $5.44 SEObot).

## 5. Technology stack (Distribb)

| Layer                          | Finding                                                                                                                                     | Label                                                                 | Evidence                                                                                            |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Edge and DNS                   | Cloudflare DNS and proxy, HTTP/3                                                                                                            | Observed                                                              | `server: cloudflare`, `cf-ray`, NS `*.ns.cloudflare.com`                                            |
| Hosting                        | Heroku (main app); AWS App Runner and S3 also allowed                                                                                       | Observed (Heroku), Inferred medium (App Runner for workers or an API) | `via: 2.0 heroku-router`, `heroku-session-affinity`; CSP `*.awsapprunner.com`, `*.s3.amazonaws.com` |
| Backend language and framework | Python Flask, server-rendered                                                                                                               | Inferred (high)                                                       | `csrf_token` + `session` cookies (Flask-WTF pattern); paths like `/help/md/`                        |
| Database                       | Unknown                                                                                                                                     | Unknown                                                               | Not exposed; would need job posts                                                                   |
| Frontend                       | Server-rendered HTML, Tailwind CDN, jQuery, Quill editor                                                                                    | Observed (CSP)                                                        | CSP: `cdn.tailwindcss.com`, `code.jquery.com`, `cdn.quilljs.com`                                    |
| Auth                           | Email + Google and Microsoft sign-in; own OAuth server with dynamic client registration for MCP                                             | Observed                                                              | CSP `accounts.google.com`, `alcdn.msauth.net`; `/.well-known/oauth-authorization-server`            |
| Billing                        | Stripe Checkout; Plaid allowed (Inferred: payouts or ACH)                                                                                   | Observed / Inferred low                                               | CSP `js.stripe.com`, `cdn.plaid.com`; `llms.txt`                                                    |
| File and media storage         | AWS S3                                                                                                                                      | Inferred (medium)                                                     | CSP `*.s3.amazonaws.com`                                                                            |
| Background jobs                | Unknown queue; App Runner possibly runs the writer                                                                                          | Inferred (low)                                                        | CSP                                                                                                 |
| Real-time                      | Socket.IO (likely live writing progress)                                                                                                    | Observed allowed / Inferred                                           | CSP `socket.io`                                                                                     |
| Email                          | Google Workspace for staff mail                                                                                                             | Observed                                                              | MX `smtp.google.com`                                                                                |
| Search                         | None visible                                                                                                                                | Unknown                                                               | —                                                                                                   |
| AI models and data providers   | Keyword data provider Unknown; Groq Whisper used in a free tool. Reviews allege "cheap AI models"                                           | Observed (Groq) / Unknown                                             | `llms-full.txt`; Trustpilot                                                                         |
| Monitoring / growth            | PostHog, GA4, GTM, Cloudflare Web Analytics, DataFast; Meta, Google and LinkedIn ads; three affiliate tools (Rewardful, Affonso, Endorsely) | Observed                                                              | Loaded scripts, cookies                                                                             |

Takeaway: a two-founder Flask monolith reaches about $30k MRR. The moat is not the tech. It is distribution: 651 blog posts, 44 free tools, 14 "vs" pages, affiliate programs, MCP and ChatGPT connectors.

## 6. Data model

**Observed** (from `openapi.json` and the MCP tools):

- `Project`: business_description, primary_location, ai_instructions, tone, publish_time, timezone, backlinks_network, article_plan, setup (onboarding progress), forbidden topics/domains.
- `Article`: id, project_id, keyword, title, slug, content (HTML), content_markdown, meta_description, feature_image, alt_text, category, tags, author, article_style, status (Draft, Planned, Published), scheduled_date, published url, claimed, distribb_is_writing, external_id.
- `Integration` (one CMS per project): platform, credentials, connect steps.
- `Suggestion`/Optimization: approve, reject, publish.
- `Backlink`: matched, earned, verified.
- `AIVisibility` report per project; `Keyword` search results; GSC and GBP data.

**Proposed for Surfacr** (normalized, fits OpenSEO's existing project tables, dual-dialect):

- `opportunity` (project_id, kind = keyword | prompt, text, volume, difficulty, ai_engines_answering, current_citations, competitor_domains_cited, win_score, status)
- `content_plan_item` (project_id, opportunity_id, content_type = guide | comparison | alternatives | faq | product_roundup, target_url_slug, scheduled_for, status)
- `article` (plan_item_id, title, slug, markdown, meta_description, faq JSON-LD, sources[] in a child table `article_source(url, title, quoted_fact)`, status, version)
- `publish_target` (project_id, type = wordpress | github | feed, config, encrypted secret reference)
- `publication` (article_id, target_id, external_id or PR URL, published_url, state, last_error)
- Reuse the existing ai-visibility prompt tables for measurement, and link `opportunity` rows of kind prompt to them.

## 7. Integrations to build

| Integration                                                                | Why                                                   | How (lean)                                                                                                                                                                                                 | Evidence it matters                                                       |
| -------------------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| WordPress / WooCommerce                                                    | Founder's first platform; competitors need a plugin   | Core REST API `/wp-json/wp/v2/posts` + Application Password (built in since WP 5.6). No plugin. Upload images via `/wp/v2/media`; send Yoast/RankMath meta only if those plugins are present               | Distribb and Outrank both ship plugins and hit firewall issues (Observed) |
| GitHub PR (Next.js, Astro, Nuxt and others on Vercel, Cloudflare, Netlify) | Vibe-coded SaaS; zero runtime                         | GitHub App, install on one repo, detect framework and content dir (`content/`, `src/content/blog`, `app/blog`), open a PR adding `.mdx`/`.md` with frontmatter; the host's preview deploy shows the result | No competitor does this (Observed)                                        |
| JSON / Markdown feed + webhook                                             | Fallback for anything else                            | Signed webhook (HMAC) with a Distribb-like payload, plus a read-only feed URL                                                                                                                              | Every competitor has a webhook                                            |
| Google Search Console                                                      | Measure                                               | Already in OpenSEO                                                                                                                                                                                         | —                                                                         |
| IndexNow                                                                   | Faster discovery on Bing (which feeds ChatGPT search) | Already in OpenSEO                                                                                                                                                                                         | —                                                                         |
| Shopify                                                                    | Phase 2                                               | Admin API blog articles                                                                                                                                                                                    | Distribb /shopify                                                         |

## 8. External services and cost to run

Costs are estimates unless quoted. Check current price pages before committing.

| Dependency                                    | Use                                                      | Pricing model   | Estimate per customer (30 articles/mo)                                               |
| --------------------------------------------- | -------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------ |
| DataForSEO (already integrated)               | Keyword ideas/volume, SERP, AI Overview and LLM mentions | Pay per request | Estimate: a few dollars per month for planning and SERP pulls per article            |
| OpenRouter (already integrated)               | Research synthesis, outline, draft, critique             | Per token       | Estimate: under $0.50 per 2,000-word article with a mid-tier model and a review pass |
| Image generation                              | Feature image                                            | Per image       | Optional; can ship without it or use a cheap model                                   |
| GitHub App, WordPress                         | Publishing                                               | Free            | $0                                                                                   |
| Cloudflare Workers + D1 / Postgres (existing) | Hosting, queues, workflows                               | Usage           | Low; work is asynchronous and bursty                                                 |

At $3 to $5 of revenue per article in this market, an estimated marginal cost of about $1 per article leaves room. Keeping it there needs cached SERP data and one strong draft plus a cheap critique pass, not multi-agent chains.

## 9. Fork, assemble or build

**Fork (already done): OpenSEO.** Keep: keywords, ai-visibility, ai-search, project-context/websiteResearch, gsc, indexnow, audit, auth, billing seams. Hide from the Surfacr MVP UI: backlinks explorer, local-seo, rank-tracking, ga4, sam chat (keep the code; just don't surface it). Add: opportunity planner, AEO writer, publishers, scheduler.

## 10. What to copy

1. **The 5-minute, set-and-forget loop:** URL in, plan auto-generated, calendar, auto-publish with an optional review-first toggle (all three competitors do this).
2. **Business brief + "never write about" list + feedback-to-rules** (Distribb). It is cheap to build and directly addresses the top complaint, "irrelevant articles".
3. **Catalog grounding for stores:** only mention products carried, verify product links before publishing (Distribb /shopify). Apply to WooCommerce via the Store API.
4. **BOFU content types for SaaS:** alternatives, comparisons, "best X for Y" with source-backed tables.
5. **Source-backed facts and a fact-check pass** (SEObot). It is the strongest quality signal any of them advertises.
6. **Agent-friendly surface:** `llms.txt`, Markdown copies of help pages, MCP server. OpenSEO already has an MCP server and plugin, so expose Surfacr's tools there.
7. **Price anchor:** about 30 articles for about $99/mo, a 3-day or first-article trial, and a 14-day first-payment refund.
8. **Distribution playbook:** free tools, "vs" pages, a programmatic blog, an affiliate program. That is their real growth engine (Observed: sitemap, affiliate scripts).

## 11. What to do differently

1. **Pick topics from AI prompts, not only keywords.** Competitors monitor prompts after the fact. Surfacr should score each prompt by which engines answer it, who they cite, and whether our customer could plausibly be cited, then write the page that fills the gap. This is the core differentiator and OpenSEO's ai-visibility and ai-search data already support it.
2. **No plugin, no runtime.** WordPress via Application Password; GitHub PR for static and vibe-coded sites; a signed feed as fallback. Zero JS on the customer's site. Competitors' plugins trigger firewall problems (Observed, Distribb help).
3. **Fewer, better pages.** Reviews of all three complain about thin, inconsistent, irrelevant content (Trustpilot, G2, ryandoser.com). Unreviewed volume is also exposed to Google's scaled-content-abuse policy. Default to a cadence the customer's site can support, a review queue on, and cited sources in every article.
4. **No backlink exchange.** Google's spam policies name "excessive link exchanges". Distribb has a penalty complaint on Trustpilot, and Outrank's terms make users indemnify the company (ryandoser.com). Liability, not a feature.
5. **Honest measurement.** Show which pages got indexed, which prompts now cite the customer, and GSC clicks. No mock dashboards ("Example data" is all over Distribb's site).
6. **Clean billing.** In-app cancel; the trial does not charge before it ends. Cancellation and charge complaints recur for both Distribb and Outrank.
7. **Refresh, not just publish.** Track each published page's citations and rankings and propose updates (Distribb has "optimizations"; make it core).

## 12. What not to build (for the MVP)

| Feature                                            | Why skip                                            | Evidence                                                         |
| -------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------- |
| Backlink exchange                                  | Policy risk, reputation risk                        | Google spam policy; Trustpilot penalty claim; Outrank terms §7.3 |
| Done-for-you video, Medium, Instagram, Quora       | Human services; off-thesis for "lean"               | Distribb Accelerator                                             |
| Google Business Profile posts and replies          | Local businesses are not our ICP                    | —                                                                |
| WordPress plugin                                   | Application Password does the job with no footprint | WP core REST API                                                 |
| Wix, Ghost, Framer, Notion, Squarespace connectors | Long tail; the feed/webhook covers them             | —                                                                |
| Hosted blog / Next.js starter                      | GitHub PR into their existing repo is leaner        | —                                                                |
| 150+ languages at launch                           | Add later; English first                            | —                                                                |

## 13. Build order for the MVP

Ordered by what proves value earliest: a real, good page live on a customer's site that targets a prompt they are not cited for yet.

1. **Opportunity planner** (prompts + keywords). From the project's site research, generate candidate buyer prompts and keywords. Pull DataForSEO volume/KD, SERP and AI Overview presence, and LLM mention data. Score "winnability" (low difficulty, engines answer with listicles or blogs, competitors cited, customer not cited). Output a ranked list and a 30-day plan.
2. **AEO article writer.** Per plan item: collect sources (top SERP pages, AI-cited URLs), build an outline that leads with a direct 40 to 60 word answer, add question-style H2s, a comparison table where relevant, an FAQ with FAQPage JSON-LD and a source list. Write Markdown. Run one critique pass for facts against sources, brand and catalog grounding, and banned topics. Store the sources.
3. **Review queue + export.** Approve or edit in the app; download Markdown/HTML. This is usable before any connector exists.
4. **WordPress publisher** (REST + Application Password): connection test, draft or publish, featured image, categories, Yoast/RankMath meta if present. Covers WooCommerce stores too.
5. **GitHub PR publisher** (GitHub App): detect framework and content folder, write `.md`/`.mdx` with frontmatter, open a PR, record the PR URL; merging triggers the customer's existing Vercel/Cloudflare build.
6. **Signed webhook + JSON feed** fallback (copy Distribb's payload shape, add HMAC signing).
7. **Scheduler + autopilot toggle** (Cloudflare cron/workflows): N items per week, auto-publish or draft, IndexNow ping on publish.
8. **Results loop:** weekly re-check of target prompts (existing ai-visibility) + GSC per published URL; flag pages to refresh.
9. **Billing limits:** articles/month and projects per plan, through the existing billing seams.
10. Later: Shopify publisher, multi-language, an MCP tool set for Surfacr actions.

## Remaining unknowns that matter

- Competitors' real article quality and prompts. To settle: a paid trial account, which is not in scope. It does not change the plan, because our pipeline is designed around grounding regardless.
- Distribb's keyword data provider. Does not matter; we use DataForSEO.
- Whether AEO formatting (answer-first, FAQ schema) causes citations. Public evidence is mixed and vendor-driven. We will measure it with our own prompt tracking instead of claiming it.

## Sources

- https://distribb.io (homepage, pricing), https://distribb.io/features, /saas, /shopify, /ai-visibility
- https://distribb.io/llms.txt, https://distribb.io/llms-full.txt, https://distribb.io/openapi.json, https://distribb.io/.well-known/mcp.json, https://distribb.io/robots.txt, https://distribb.io/sitemap.xml
- https://distribb.io/help/md/publishing/connect-wordpress, /help/md/publishing/connect-a-webhook, /help/md/start/what-to-expect
- https://trustmrr.com/startup/distribb (MRR $30,742; 250 subscriptions; founded Aug 2025; read 2026-12-11)
- https://www.trustpilot.com/review/distribb.io (3.6/5, 8 reviews)
- https://websites2know.com/distribb-review/
- https://outrank.so, https://www.outrank.so/docs/wordpress
- https://ryandoser.com/outrank-review/ (author sells a competing product)
- https://www.g2.com/products/outrank-2026-01-25/reviews, https://ca.trustpilot.com/review/outrank.so
- https://seobotai.com
- Google spam policies (link schemes, scaled content abuse): https://developers.google.com/search/docs/essentials/spam-policies
