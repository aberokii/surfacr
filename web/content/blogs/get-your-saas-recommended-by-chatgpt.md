---
title: "How to get ChatGPT to recommend your SaaS"
description: "What decides which products ChatGPT names, what you can change on your own site, what you can't, and a monthly routine to check whether it's working."
author: "Surfacr Team"
date: "2026-12-11"
faq:
  - q: "How long does it take for ChatGPT to start recommending a product?"
    a: "There's no fixed time. A new page has to be crawled and indexed by search engines first, which usually takes days to weeks, and mentions on other sites build up over months. Check the same questions monthly rather than daily."
  - q: "Can I pay to be recommended by ChatGPT?"
    a: "Not in its organic answers. You can make it easier to find and cite you: allow its search crawler, publish pages that answer buyers' questions directly, and earn mentions on sites it already cites."
  - q: "Does ChatGPT use Google results?"
    a: "ChatGPT search uses its own crawler, OAI-SearchBot, and search partners. Results overlap with Google's only partly, so ranking on Google helps but doesn't guarantee a ChatGPT mention."
  - q: "Should I add schema markup to get recommended?"
    a: "It won't hurt, but don't expect much. An Ahrefs study of 1,885 pages that added JSON-LD found no meaningful change in ChatGPT citations. Clear answers, real facts and mentions elsewhere matter more."
---

**Short answer:** ChatGPT recommends products that show up repeatedly in the pages it reads when it searches: comparison lists, review sites, forums and the vendors' own pages. To get named, make sure its search crawler can read your site, publish pages that answer the exact questions buyers ask (including honest "X vs Y" and "alternatives" pages), get mentioned on the third-party pages it already cites, and re-ask the same questions every month to see what changed.

## What decides which products ChatGPT names

When ChatGPT answers "what's the best tool for X", it usually runs a web search, reads a handful of pages, and summarizes what they agree on. So the question becomes: which pages does it read, and are you in them?

Three findings worth knowing:

- **Mentions on other sites matter most.** Ahrefs looked at 75,000 brands and found that branded web mentions correlated with AI Overview visibility at 0.664, against 0.218 for backlinks ([Ahrefs](https://ahrefs.com/blog/mention-types-ai-visibility/)). It's a correlation, but a strong one.
- **Lists get cited.** In one study of 7,258 AI citations, listicles were the most-cited page type at 23.1% ([The HOTH](https://thehoth.com/blog/ai-cites-listicles/)).
- **Honest comparisons get cited more.** Alternatives pages that say when to pick the competitor are reported to be cited more than one-sided ones ([Datadab](https://www.datadab.com/blog/the-alternatives-page-that-actually-gets-cited-is-the-one-that-says-when-to-choose-your-competitor/)).

What this means: your own site can supply clear, quotable answers, but you can't control what other sites say about you. Anyone who promises ChatGPT citations is promising something they don't control.

## Step 1: make sure ChatGPT can read your site

ChatGPT search uses a crawler called OAI-SearchBot. If your robots.txt blocks it, your pages can't appear in ChatGPT search answers ([OpenAI](https://developers.openai.com/api/docs/bots)). GPTBot is a separate crawler for model training, so you can block GPTBot and still allow OAI-SearchBot.

Check yours in a few seconds with our free [AI crawler check](/tools/ai-crawler-check). Also check your CDN: Cloudflare and others have settings that block AI bots before robots.txt is read.

## Step 2: find the questions where you're missing

Write down 10 to 20 questions your buyers would type into ChatGPT. Use their words, not yours:

- "best [category] for [type of customer]"
- "[competitor] alternatives"
- "[your product] vs [competitor]"
- "how do I [job your product does] without [common pain]"

Ask each one in ChatGPT with search on, and in Perplexity. For each answer, note:

1. Which products are named.
2. Which pages are linked as sources.
3. Whether you appear at all.

The questions where competitors are named and you aren't, and where the sources are blog posts or comparison pages rather than giant review sites, are the ones you can realistically win.

## Step 3: publish the page each question needs

For each target question, write one page that answers it in the first two or three sentences, then backs the answer up:

- Put the direct answer first. AI assistants quote passages, and a passage that answers the question on its own is easier to quote.
- Use the question's wording in a heading.
- Add a table when you compare options. Prices, limits and features in a table are easy to extract.
- Link to your sources, especially for numbers.
- Say when the other option is the better pick. It makes the page more useful and, per the study above, more likely to be cited.
- Show the date you last checked the facts.

For SaaS, "[you] vs [competitor]" and "[competitor] alternatives" pages tend to be the most direct route, because those are the exact questions buyers ask right before choosing.

## Step 4: get mentioned where ChatGPT already looks

Look at the sources from step 2. They're often "best X" lists on blogs, review sites, Reddit threads and YouTube reviews. Then:

- Ask the authors of listicles that cite your competitors to look at your product. Give them something concrete to test.
- Answer questions in the communities where your buyers ask for recommendations, as yourself, with your affiliation stated.
- Keep your listings on review sites current.

This is slower than publishing your own pages, and it's the part that moves AI visibility most.

## Step 5: re-check the same questions every month

Ask the same questions again each month and record the result: cited (your page is linked), named (you're mentioned without a link), or no change yet. Daily checks mostly show noise, because AI answers vary from one run to the next.

Remember the scale, too: AI assistants sent about 0.32% of website traffic in 2026, against 42.75% from organic search ([SE Ranking](https://seranking.com/blog/ai-traffic-research-study/)). Pages built this way should also rank on Google, which is still where most of your visitors will come from.

## Doing this on autopilot

Steps 2, 3 and 5 are what [Surfacr](/) automates: it finds the questions where competitors are named and you aren't, writes a sourced page for each, ships it as a GitHub pull request or a WordPress post, and re-asks the question monthly. It's $99 once and runs on your own OpenRouter key. Steps 1 and 4 are still yours.
