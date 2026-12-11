import type { SurfacrPageTemplate } from "@/shared/surfacr";
import type { SurfacrPageOutput } from "@/types/schemas/surfacr";

const BANNED_PHRASES = [
  "as an ai",
  "in today's fast-paced",
  "delve",
  "unlock the power",
  "game-changer",
];
const TABLE_TEMPLATES: SurfacrPageTemplate[] = [
  "comparison",
  "alternatives",
  "best_for",
];

const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Comparable form of a URL: no hash, no trailing slash. */
function urlKey(raw: string) {
  const url = URL.parse(raw.trim());
  if (!url) return raw.trim();
  url.hash = "";
  return url.toString().replace(/\/$/, "");
}

/**
 * Problems a reviewer should see before a page goes out. Empty means the
 * draft passed. `allowed` holds the only URLs the writer may link or cite.
 */
export function checkPageQuality(
  page: SurfacrPageOutput,
  allowed: {
    template: SurfacrPageTemplate;
    sourceUrls: string[];
    internalUrls: string[];
    domain: string;
  },
): string[] {
  const problems: string[] = [];
  const summaryWords = wordCount(page.answerSummary);
  if (summaryWords < 30 || summaryWords > 80)
    problems.push(
      `The answer summary has ${summaryWords} words; it should have 40-60.`,
    );
  const bodyWords = wordCount(page.bodyMarkdown);
  if (bodyWords < 600 || bodyWords > 3500)
    problems.push(`The body has ${bodyWords} words; it should have 600-3,500.`);
  const headings = page.bodyMarkdown
    .split("\n")
    .filter((line) => /^##\s/.test(line))
    .map((line) => line.replace(/^##\s+/, "").trim());
  if (headings.length < 3) problems.push("Use at least 3 H2 (##) sections.");
  if (headings.filter((heading) => heading.endsWith("?")).length < 2)
    problems.push("Phrase at least 2 H2 headings as questions.");
  if (
    TABLE_TEMPLATES.includes(allowed.template) &&
    !/^\s*\|.*\|\s*\n\s*\|\s*:?-{3,}/m.test(page.bodyMarkdown)
  )
    problems.push("This kind of page needs at least one comparison table.");

  const sources = new Set(allowed.sourceUrls.map(urlKey));
  const linkable = new Set([...sources, ...allowed.internalUrls.map(urlKey)]);
  // Relative links must still point at a supplied page, so none 404.
  const internalPaths = new Set(
    allowed.internalUrls.map(
      (raw) => URL.parse(raw)?.pathname.replace(/\/$/, "") ?? raw,
    ),
  );
  for (const [, href] of page.bodyMarkdown.matchAll(/\]\(([^)\s]+)[^)]*\)/g)) {
    const known =
      href.startsWith("#") ||
      linkable.has(urlKey(href)) ||
      (href.startsWith("/") &&
        internalPaths.has(href.split(/[?#]/)[0].replace(/\/$/, "")));
    if (!known)
      problems.push(
        `Links to ${href}, which is not a supplied source or page.`,
      );
  }
  for (const source of page.sourcesUsed)
    if (!sources.has(urlKey(source.url)))
      problems.push(`Cites ${source.url}, which is not a supplied source.`);
  if (sources.size && !page.sourcesUsed.length)
    problems.push("Cite at least one of the supplied sources.");

  const text = [
    page.title,
    page.answerSummary,
    page.bodyMarkdown,
    ...page.faq.flatMap((item) => [item.question, item.answer]),
  ]
    .join("\n")
    .toLowerCase()
    .replaceAll("’", "'");
  for (const phrase of BANNED_PHRASES)
    if (text.includes(phrase)) problems.push(`Remove the phrase "${phrase}".`);
  if (page.faq.length < 3 || page.faq.length > 6)
    problems.push(
      `The FAQ has ${page.faq.length} questions; it should have 3-6.`,
    );
  return problems;
}
