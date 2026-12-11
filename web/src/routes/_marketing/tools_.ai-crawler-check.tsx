import { createFileRoute } from "@tanstack/react-router";
import { AiCrawlerCheckTool } from "@/components/ai-crawler-check-tool";
import { BuyPanel, FaqList } from "@/components/surfacr-article";
import { buildPageSeo } from "@/lib/seo";
import type { FaqItem } from "@/lib/surfacr";

const FAQ: FaqItem[] = [
  {
    q: "What does this check?",
    a: "It reads your robots.txt and tells you, for each AI and search crawler, whether it may crawl your homepage. It also checks whether you have an llms.txt file. It doesn't use any AI and costs nothing.",
  },
  {
    q: "Which crawlers matter for being cited by AI assistants?",
    a: "The search crawlers: OAI-SearchBot for ChatGPT search, Claude-SearchBot for Claude, PerplexityBot for Perplexity, and Googlebot for Google Search and AI Overviews. Blocking the training crawlers (GPTBot, ClaudeBot, Google-Extended) keeps your content out of model training without removing you from those search features.",
  },
  {
    q: "Robots.txt allows everything, but AI still can't read my site. Why?",
    a: "Your CDN or firewall may block bots before robots.txt is ever read. Cloudflare, for example, has settings that block AI crawlers. This check reads robots.txt only, so check your CDN's bot settings too.",
  },
  {
    q: "Do user-triggered fetchers follow robots.txt?",
    a: "Not always. OpenAI says ChatGPT-User may not follow robots.txt because a person asked for the page, and Perplexity says Perplexity-User generally ignores it. Anthropic says its bots, including Claude-User, follow robots.txt.",
  },
];

export const Route = createFileRoute("/_marketing/tools_/ai-crawler-check")({
  head: () =>
    buildPageSeo({
      title:
        "AI Crawler Check: Can ChatGPT, Claude and Perplexity Read Your Site?",
      description:
        "Free check of your robots.txt for GPTBot, OAI-SearchBot, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended and more. No signup.",
      path: "/tools/ai-crawler-check",
    }),
  component: AiCrawlerCheckPage,
});

function AiCrawlerCheckPage() {
  return (
    <article className="mx-auto max-w-4xl text-neutral-900">
      <header className="max-w-3xl">
        <p className="text-sm font-medium text-[var(--color-brand-accent)]">
          Free tool
        </p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-neutral-950 md:text-5xl">
          Can ChatGPT, Claude and Perplexity read your site?
        </h1>
        <p className="mt-5 text-lg leading-8 text-[var(--color-brand-muted)]">
          Enter your domain. We read your robots.txt and show which AI and
          search crawlers may visit your homepage, and which are blocked.
        </p>
      </header>

      <div className="mt-8">
        <AiCrawlerCheckTool />
      </div>

      <FaqList items={FAQ} />

      <p className="mt-6 text-sm text-[var(--color-brand-muted)]">
        Crawler names and purposes come from each company's documentation:{" "}
        <a
          className="underline"
          href="https://developers.openai.com/api/docs/bots"
          target="_blank"
          rel="noopener noreferrer"
        >
          OpenAI
        </a>
        ,{" "}
        <a
          className="underline"
          href="https://support.claude.com/en/articles/8896518"
          target="_blank"
          rel="noopener noreferrer"
        >
          Anthropic
        </a>
        ,{" "}
        <a
          className="underline"
          href="https://docs.perplexity.ai/guides/bots"
          target="_blank"
          rel="noopener noreferrer"
        >
          Perplexity
        </a>
        ,{" "}
        <a
          className="underline"
          href="https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google
        </a>
        .
      </p>

      <BuyPanel />
    </article>
  );
}
