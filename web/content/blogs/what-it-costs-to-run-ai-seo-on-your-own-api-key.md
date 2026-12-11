---
title: "What it costs to write SEO pages on your own OpenRouter API key"
description: "The per-page and per-month cost of researching, writing and checking SEO pages with OpenRouter, worked out from current model prices."
author: "Surfacr Team"
date: "2026-12-11"
faq:
  - q: "How much does one AI-written SEO page cost on OpenRouter?"
    a: "By our estimate, about $0.08-0.17 with Gemini Flash and about $0.12-0.30 with Claude Sonnet, including web-search research, a draft and one rewrite if the draft fails an automatic quality check."
  - q: "How do I stop the bill from growing?"
    a: "Set a credit limit on the key in OpenRouter, with a monthly reset. OpenRouter stops the key when it reaches the limit."
  - q: "Is a cheaper model good enough?"
    a: "For drafts grounded in sources you supply, a fast model often does well. Try both on the same topic and compare. The difference is a few cents per page."
  - q: "Will prices change?"
    a: "Yes. Model prices move, and model aliases such as ~anthropic/claude-sonnet-latest can point to a newer model with a different price. Check OpenRouter's model list before relying on any estimate, including ours."
---

**Short answer:** writing one researched SEO page through OpenRouter costs roughly **$0.08-0.17** with Gemini Flash and **$0.12-0.30** with Claude Sonnet, by our estimate. At 2 pages a week, plus finding new topics and re-checking each published page in AI answers once a month, that's about **$1-4 a month**. These are estimates from OpenRouter's prices on December 11, 2026, not measured bills. We'll replace them with our own measured costs as our [Customer Zero log](/customer-zero) fills in.

## The prices we used

From [OpenRouter's model list](https://openrouter.ai/api/v1/models) and [web search docs](https://openrouter.ai/docs/guides/features/web-search) on December 11, 2026:

| Model or feature                    | Input, per million tokens | Output, per million tokens | Per request   |
| ----------------------------------- | ------------------------- | -------------------------- | ------------- |
| `~anthropic/claude-sonnet-latest`   | $2.00                     | $10.00                     |               |
| `~google/gemini-flash-latest`       | $1.50                     | $7.50                      |               |
| `perplexity/sonar`                  | $1.00                     | $1.00                      | $0.005 search |
| Web search via the `:online` suffix |                           |                            | $0.007        |

## What one page costs

A page that's researched before it's written takes three kinds of calls:

| Step          | What happens                                                          | Estimated cost                     |
| ------------- | --------------------------------------------------------------------- | ---------------------------------- |
| Research      | About 3 web-search calls to find sources and see who gets cited       | About $0.025                       |
| Draft         | About 20,000 tokens in (sources, site facts, instructions), 5,000 out | About $0.07 on Gemini Flash        |
| Quality check | An automatic check; if the draft fails it, one rewrite                | $0, or about $0.07 for the rewrite |
| **Total**     |                                                                       | **About $0.08-0.17 on Flash**      |

The draft cost is simple arithmetic: 20,000 input tokens at $1.50 per million is $0.03, and 5,000 output tokens at $7.50 per million is about $0.04. On Claude Sonnet the same draft is about $0.09, so a page costs about $0.12-0.30.

## What a month costs

At 2 pages a week, about 9 a month, with about 50 pages already published:

| Activity               | Volume                                | Estimated cost             |
| ---------------------- | ------------------------------------- | -------------------------- |
| Writing pages          | About 9 a month                       | $0.70-1.50 on Gemini Flash |
| Finding new topics     | Once a month, twice at most           | $0.10-0.60                 |
| Re-checking AI answers | Each published page once a month, ~50 | $0.30-1.00                 |
| **Total**              |                                       | **About $1.10-3.10**       |

With Claude Sonnet as the writer the total is roughly $1.40-4.20 a month. In your first months, with few pages published, it's lower.

## Compared with a subscription

Autopilot writers charge $49-$99 a month for their bundles: SEObot starts at $49 for 9 articles, Distribb and Outrank at $97 and $99 for 30. Those bundles include more volume and other features, so it's not a like-for-like comparison. But the raw AI cost of the pages themselves is a few dollars a month, and the rest is what you pay for the service around them.

## How to keep the bill predictable

1. **Create a separate key** for the tool, so its usage is easy to see.
2. **Set a credit limit with a monthly reset** on that key. OpenRouter [supports this per key](https://openrouter.ai/docs/api-reference/api-keys/create-api-key).
3. **Cap the pages per week.** Volume is the main cost driver.
4. **Check monthly, not daily.** AI answers vary run to run, so daily checks cost 30 times as much and mostly show noise.

## Why Surfacr works this way

[Surfacr](/) is $99 once and runs on your own OpenRouter key, for exactly this reason: the AI cost is small enough that a one-time price works if you pay the provider directly. More on that in [why Surfacr uses your own key](/byok).
