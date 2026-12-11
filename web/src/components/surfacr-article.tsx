import type { ComponentType, ReactNode } from "react";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { DocsBody } from "fumadocs-ui/page";
import { CHECKOUT_URL, type FaqItem, LIFETIME } from "@/lib/surfacr";
import { SITE_URL, toCanonicalUrl } from "@/lib/seo";

// Shared shell for Surfacr's marketing articles (comparisons, alternatives,
// BYOK, policy): header with the updated date, the MDX body, an FAQ with
// FAQPage JSON-LD, and the lifetime CTA.

const PROSE_CLASS =
  "min-w-0 text-neutral-800 [&_a:not(.not-prose_a)]:!text-neutral-950 [&_h2]:!text-neutral-950 [&_h2_a]:!no-underline [&_h3]:!text-neutral-950 [&_h3_a]:!no-underline [&_li]:!text-neutral-700 [&_li_a]:font-medium [&_li_a]:underline [&_li_a]:decoration-[var(--color-brand-accent)] [&_li_a]:underline-offset-4 [&_p]:!text-neutral-700 [&_p_a]:font-medium [&_p_a]:underline [&_p_a]:decoration-[var(--color-brand-accent)] [&_p_a]:underline-offset-4 [&_strong]:!text-neutral-950 [&_td_a]:underline [&_td_a]:decoration-[var(--color-brand-accent)]";

type Frontmatter = {
  title: string;
  description?: string;
  [key: string]: unknown;
};

/** FAQ entries from MDX frontmatter (`faq: [{ q, a }]`). */
export function readFaq(frontmatter: Frontmatter): FaqItem[] {
  const raw = frontmatter.faq;
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is FaqItem =>
      typeof item?.q === "string" && typeof item?.a === "string",
  );
}

export function faqJsonLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function FaqList({
  items,
  title = "FAQ",
}: {
  items: FaqItem[];
  title?: string;
}) {
  if (items.length === 0) return null;
  return (
    <section className="mt-14">
      <h2 className="text-2xl font-semibold tracking-tight text-neutral-950">
        {title}
      </h2>
      <dl className="mt-5 divide-y divide-[var(--color-border-subtle)] border-y border-[var(--color-border-subtle)]">
        {items.map((item) => (
          <div key={item.q} className="py-4">
            <dt className="font-medium text-neutral-950">{item.q}</dt>
            <dd className="mt-1.5 text-sm leading-6 text-[var(--color-brand-muted)]">
              {item.a}
            </dd>
          </div>
        ))}
      </dl>
      <JsonLd data={faqJsonLd(items)} />
    </section>
  );
}

export function BuyButton({
  label = `Get lifetime access, $${LIFETIME.priceUsd}`,
}: {
  label?: string;
}) {
  return (
    <div className="not-prose mt-6 flex flex-wrap items-center gap-4">
      <a
        href={CHECKOUT_URL}
        className="inline-flex h-10 items-center justify-center rounded-lg bg-neutral-950 px-5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
      >
        {label}
        <span className="ml-2" aria-hidden="true">
          &rarr;
        </span>
      </a>
      <a
        href="/pricing"
        className="text-sm font-medium text-neutral-700 underline decoration-[var(--color-brand-accent)] underline-offset-4 hover:text-neutral-950"
      >
        What's included
      </a>
    </div>
  );
}

export function BuyPanel() {
  return (
    <section className="mt-14 rounded-xl border border-[var(--color-border-subtle)] bg-white p-6">
      <p className="text-xl font-semibold tracking-tight text-neutral-950">
        ${LIFETIME.priceUsd} once. Runs on your own AI key.
      </p>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-brand-muted)]">
        Connect your site in about 5 minutes. Surfacr finds the questions where
        competitors get named and you don't, writes up to{" "}
        {LIFETIME.weeklyPagesDefault} sourced pages a week, and ships them as
        pull requests or WordPress posts. Your OpenRouter bill is about{" "}
        {LIFETIME.costRange} a month by our estimate. {LIFETIME.refundDays}-day
        refund, no questions.
      </p>
      <BuyButton />
    </section>
  );
}

export function SurfacrArticle({
  path,
  eyebrow,
  updated,
  frontmatter,
  Content,
  components,
  about,
  children,
}: {
  path: string;
  eyebrow: string;
  /** YYYY-MM-DD, shown on the page and in dateModified. */
  updated: string;
  frontmatter: Frontmatter;
  Content: ComponentType<{ components?: Record<string, unknown> }>;
  components?: Record<string, unknown>;
  /** Products the page compares, for the WebPage JSON-LD. */
  about?: Array<{ name: string; url: string }>;
  children?: ReactNode;
}) {
  const faq = readFaq(frontmatter);
  const webPageLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: frontmatter.title,
    description: frontmatter.description,
    url: toCanonicalUrl(path),
    dateModified: updated,
    about: [{ name: "Surfacr", url: SITE_URL }, ...(about ?? [])].map(
      (item) => ({ "@type": "SoftwareApplication", ...item }),
    ),
  };

  return (
    <article className="mx-auto max-w-4xl text-neutral-900">
      <header className="mb-10 border-b border-[var(--color-border-subtle)] pb-8">
        <p className="text-sm font-medium text-[var(--color-brand-accent)]">
          {eyebrow}
        </p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-neutral-950 md:text-5xl">
          {frontmatter.title}
        </h1>
        {frontmatter.description ? (
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[var(--color-brand-muted)]">
            {frontmatter.description}
          </p>
        ) : null}
        <p className="mt-4 text-xs text-neutral-500">
          Updated <time dateTime={updated}>{formatDate(updated)}</time>
        </p>
      </header>

      <DocsBody className={PROSE_CLASS}>
        <Content
          components={{ ...defaultMdxComponents, BuyButton, ...components }}
        />
      </DocsBody>

      {children}
      <FaqList items={faq} />
      <BuyPanel />
      <JsonLd data={webPageLd} />
    </article>
  );
}

export function formatDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
