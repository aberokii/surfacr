import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { stringify } from "yaml";
import type { SurfacrGithubFormat } from "@/shared/surfacr";
import type { SurfacrFaqItem } from "@/types/schemas/surfacr";

// Turns a stored page into what each destination takes: HTML for WordPress
// and the webhook, a Markdown/MDX/HTML file for a pull request, and JSON-LD.
// The answer summary always comes first, then the body, then the FAQ.

interface RenderablePage {
  title: string;
  slug: string;
  metaDescription: string;
  answerSummary: string;
  bodyMarkdown: string;
  faq: SurfacrFaqItem[];
  createdAt: string;
  updatedAt: string;
}

export interface RenderSite {
  brand: string;
  domain: string;
}

const FAQ_HEADING = "Frequently asked questions";

function hasFaqSection(markdown: string) {
  return /^##\s+(faqs?\b|frequently asked)/im.test(markdown);
}

function faqMarkdown(page: RenderablePage) {
  if (!page.faq.length || hasFaqSection(page.bodyMarkdown)) return "";
  return [
    `## ${FAQ_HEADING}`,
    ...page.faq.map((item) => `### ${item.question}\n\n${item.answer}`),
  ].join("\n\n");
}

/** The whole page as Markdown: summary, body, FAQ. */
function pageMarkdown(page: RenderablePage) {
  return [page.answerSummary, page.bodyMarkdown, faqMarkdown(page)]
    .map((part) => part.trim())
    .filter(Boolean)
    .join("\n\n");
}

/** Raw HTML inside the Markdown is not rendered, which is the safe default. */
export function renderHtml(page: RenderablePage) {
  return renderToStaticMarkup(
    <Markdown remarkPlugins={[remarkGfm]}>{pageMarkdown(page)}</Markdown>,
  );
}

export function buildJsonLd(
  page: RenderablePage,
  site: RenderSite,
  publishedUrl?: string | null,
) {
  const organization = {
    "@type": "Organization",
    name: site.brand,
    url: `https://${site.domain}`,
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: page.title,
        description: page.metaDescription,
        datePublished: page.createdAt,
        dateModified: page.updatedAt,
        author: organization,
        publisher: organization,
        ...(publishedUrl ? { mainEntityOfPage: publishedUrl } : {}),
      },
      ...(page.faq.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: page.faq.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer },
              })),
            },
          ]
        : []),
    ],
  };
}

/** JSON-LD inside a script tag; `<` is escaped so text can't close the tag. */
export function jsonLdScript(jsonLd: unknown) {
  return `<script type="application/ld+json">${JSON.stringify(jsonLd).replaceAll("<", "\\u003c")}</script>`;
}

function escapeMdxText(text: string) {
  return text.replace(/[{}<]/g, (char) => `\\${char}`);
}

/**
 * MDX reads `{`, `}` and `<` as JavaScript and JSX, so prose containing them
 * breaks the site's build. Escape them everywhere except inside fenced code
 * blocks and inline code spans.
 */
function escapeMdx(markdown: string) {
  let inFence = false;
  return markdown
    .split("\n")
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) {
        inFence = !inFence;
        return line;
      }
      if (inFence) return line;
      return line
        .split(/(`+[^`]*`+)/)
        .map((part, index) => (index % 2 === 1 ? part : escapeMdxText(part)))
        .join("");
    })
    .join("\n");
}

/** The file a pull request adds. */
export function renderFile(
  page: RenderablePage,
  format: SurfacrGithubFormat,
  site: RenderSite,
  publishedUrl?: string | null,
) {
  const jsonLd = buildJsonLd(page, site, publishedUrl);
  if (format === "html")
    return `<article>\n<h1>${escapeHtml(page.title)}</h1>\n${renderHtml(page)}\n${jsonLdScript(jsonLd)}\n</article>\n`;
  const frontmatter = stringify({
    title: page.title,
    description: page.metaDescription,
    slug: page.slug,
    date: page.createdAt,
    updated: page.updatedAt,
    author: site.brand,
    faq: page.faq,
    jsonLd: JSON.stringify(jsonLd),
  });
  const body = pageMarkdown(page);
  return `---\n${frontmatter}---\n\n${format === "mdx" ? escapeMdx(body) : body}\n`;
}

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
