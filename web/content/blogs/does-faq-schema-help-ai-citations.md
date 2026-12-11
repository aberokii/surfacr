---
title: "Does FAQ schema help you get cited by AI?"
description: "What the 2026 evidence says about FAQ and other structured data for AI citations, and what to spend your time on instead."
author: "Surfacr Team"
date: "2026-12-11"
faq:
  - q: "Should I remove FAQ schema from my site?"
    a: "No need. It doesn't hurt, and it describes your page accurately. Just don't expect it to win citations on its own, and don't add FAQ sections purely for the markup."
  - q: "Does Google need schema for AI Overviews?"
    a: "No. Google says there are no extra requirements for appearing in AI Overviews or AI Mode beyond being indexed and eligible to show a snippet in Search."
  - q: "Are FAQ sections still worth writing?"
    a: "Yes, when they answer real follow-up questions in a sentence or two. A short, self-contained answer is easy for a person to scan and for an AI assistant to quote, with or without markup."
---

**Short answer:** probably not by itself. The best test so far, an Ahrefs study of 1,885 pages that added JSON-LD, found no meaningful change in citations from ChatGPT or Google's AI Mode, and a slight dip in AI Overviews. Google has also stopped showing FAQ rich results. What does correlate with AI citations is being mentioned on other sites, and pages that answer questions clearly with specific, sourced facts.

## What the evidence says

- **Adding schema didn't move citations.** Ahrefs compared 1,885 pages that added JSON-LD between August 2025 and March 2026 with matched pages that didn't, 30 days before and after. ChatGPT citations rose about 2.2% and AI Mode about 2.4%, which is within noise, and AI Overviews dipped slightly ([CMSWire's summary](https://www.cmswire.com/digital-marketing/does-structured-data-actually-improve-answer-engine-citations/)). One caveat: every page in the study already had 100+ AI Overview citations, so it doesn't tell us much about pages nobody cites yet.
- **Google stopped showing FAQ rich results.** Google limited them to government and health sites in [August 2023](https://developers.google.com/search/blog/2023/08/howto-faq-changes) and removed them in 2026 ([Search Engine Journal](https://www.searchenginejournal.com/serp-faq-removal-new-data-challenge-schemas-ai-search-value/574993/)).
- **Google says AI features need no special markup.** Its guidance for [AI features](https://developers.google.com/search/docs/appearance/ai-features) asks for the same things as regular Search: indexable pages that can show a snippet.
- **Off-site mentions correlate much more.** Across 75,000 brands, branded web mentions correlated with AI Overview visibility at 0.664, backlinks at 0.218 ([Ahrefs](https://ahrefs.com/blog/mention-types-ai-visibility/)).

## Why vendors still sell it

Schema is easy to add, easy to show in a report, and was useful for Google rich results for years. "We added FAQ schema" sounds like progress. The evidence above says it isn't the part that gets you cited.

## What helps instead

Things with better support, roughly in order of effort:

1. **Let AI search crawlers in.** Check with the [AI crawler check](/tools/ai-crawler-check). A blocked crawler can't cite anything.
2. **Answer the question in the first few sentences.** A passage that answers on its own is easy to quote.
3. **Add facts only you have.** Your prices, limits, test results, customer counts. Research on generative engines from Princeton and others found that adding citations, quotations and statistics made content more visible in AI answers, by up to about 40% in their tests ([GEO paper](https://arxiv.org/abs/2311.09735)).
4. **Cite your sources.** Link the numbers you use.
5. **Write honest comparisons.** Say when a competitor is the better choice.
6. **Get mentioned elsewhere.** Listicles, reviews and community threads that AI assistants already cite.

## So should you add FAQ schema?

If your page has a real FAQ, marking it up takes minutes and describes the page accurately, so go ahead. [Surfacr](/) adds FAQPage JSON-LD to the pages it writes for that reason. Just put your effort into the answers, the facts and the mentions, which is where the citations come from.
