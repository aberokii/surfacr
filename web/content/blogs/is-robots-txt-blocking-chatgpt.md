---
title: "Is your robots.txt blocking ChatGPT, Claude or Perplexity?"
description: "Which AI crawlers to allow if you want to be cited in AI answers, which ones only collect training data, and how to check your robots.txt and CDN in two minutes."
author: "Surfacr Team"
date: "2026-12-11"
faq:
  - q: "If I block GPTBot, will ChatGPT stop citing me?"
    a: "No. GPTBot collects training data. ChatGPT search uses OAI-SearchBot. You can block GPTBot and allow OAI-SearchBot."
  - q: "Does blocking Google-Extended remove me from AI Overviews?"
    a: "No. Google-Extended controls whether your content is used for Gemini training and grounding. AI Overviews are part of Google Search and use Googlebot."
  - q: "How long does a robots.txt change take to apply?"
    a: "OpenAI says changes for OAI-SearchBot can take about 24 hours. Other crawlers re-read robots.txt on their own schedules."
  - q: "My robots.txt allows everything. Why can't AI read my site?"
    a: "A CDN or firewall can block bots before they reach robots.txt. Check your CDN's bot or AI crawler settings, and any security plugin on WordPress."
---

**Short answer:** to be cited in AI answers, allow the search crawlers: **OAI-SearchBot** (ChatGPT search), **Claude-SearchBot** (Claude), **PerplexityBot** (Perplexity) and **Googlebot** (Google Search and AI Overviews). The training crawlers, **GPTBot**, **ClaudeBot** and **Google-Extended**, are separate, so blocking them doesn't remove you from those search features. Run our free [AI crawler check](/tools/ai-crawler-check) to see what your robots.txt allows today.

## The crawlers that matter, and what each one does

| Crawler          | Company    | What it does                                              | Follows robots.txt?           |
| ---------------- | ---------- | --------------------------------------------------------- | ----------------------------- |
| OAI-SearchBot    | OpenAI     | Finds pages to show in ChatGPT search                     | Yes                           |
| GPTBot           | OpenAI     | Collects content that may train OpenAI models             | Yes                           |
| ChatGPT-User     | OpenAI     | Opens a page when a ChatGPT user asks                     | May not, because a user asked |
| Claude-SearchBot | Anthropic  | Improves Claude's search results                          | Yes                           |
| ClaudeBot        | Anthropic  | Collects content that may train Claude                    | Yes                           |
| Claude-User      | Anthropic  | Opens a page when a Claude user asks                      | Yes, per Anthropic            |
| PerplexityBot    | Perplexity | Finds pages to show and link in Perplexity                | Yes                           |
| Perplexity-User  | Perplexity | Opens a page during a user's request                      | Generally no                  |
| Googlebot        | Google     | Google Search, including AI Overviews                     | Yes                           |
| Google-Extended  | Google     | Controls use in Gemini training and grounding, not Search | Yes                           |

Sources: [OpenAI](https://developers.openai.com/api/docs/bots), [Anthropic](https://support.claude.com/en/articles/8896518), [Perplexity](https://docs.perplexity.ai/guides/bots), [Google](https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers).

## How to check your robots.txt

1. Open `https://yourdomain.com/robots.txt` in a browser.
2. Look for `User-agent:` lines naming any crawler above, and the `Disallow:` lines under them.
3. A group with `Disallow: /` blocks that crawler from the whole site.
4. If a crawler isn't named, the `User-agent: *` group applies to it.

Or paste your domain into the [AI crawler check](/tools/ai-crawler-check), which reads the file and shows the result per crawler.

## A robots.txt that allows AI search and blocks training

```txt
User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /

User-agent: Google-Extended
Disallow: /

User-agent: *
Allow: /

Sitemap: https://yourdomain.com/sitemap.xml
```

OAI-SearchBot, Claude-SearchBot, PerplexityBot and Googlebot fall under `User-agent: *` here, so they're allowed. Whether to block training is your call. It doesn't change whether search features can cite you.

## Check your CDN and security plugins too

Robots.txt is a request, read by the crawler. A CDN or firewall can turn bots away before that:

- **Cloudflare** has settings that block AI crawlers. Look in the dashboard's bot settings and make sure the search crawlers you want aren't blocked.
- **WordPress security plugins** can block unfamiliar user agents or rate-limit bots. Check their firewall logs if a crawler can't get through.

## What to do after you've unblocked

Being readable is the starting line. To be cited, you also need pages that answer the questions your buyers ask, and mentions on the sites AI assistants already trust. Our guide on [getting your SaaS recommended by ChatGPT](/blogs/get-your-saas-recommended-by-chatgpt) covers the rest.
