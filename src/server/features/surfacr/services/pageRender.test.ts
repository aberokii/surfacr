import { expect, it } from "vitest";
import { parse } from "yaml";
import { buildJsonLd, renderFile } from "./pageRender";

const page = {
  title: "Stripe vs Paddle",
  slug: "stripe-vs-paddle",
  metaDescription: "Which billing platform fits a SaaS.",
  answerSummary: "Paddle is a merchant of record; Stripe is not.",
  bodyMarkdown:
    "## Which costs less?\n\nFees are {per sale} and <5% here.\n\nUse `{ key }` in config.\n\n```js\nconst a = { b: 1 } < 2;\n```",
  faq: [{ question: "Is Paddle a merchant of record?", answer: "Yes." }],
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-02T00:00:00.000Z",
};
const site = { brand: "Billfox", domain: "billfox.com" };

it("escapes braces and < in MDX prose but not in code", () => {
  const file = renderFile(page, "mdx", site);
  expect(file).toContain("Fees are \\{per sale\\} and \\<5% here.");
  expect(file).toContain("Use `{ key }` in config.");
  expect(file).toContain("const a = { b: 1 } < 2;");
});

it("builds Article and FAQPage JSON-LD", () => {
  const types = buildJsonLd(page, site)["@graph"].map((node) => node["@type"]);
  expect(types).toEqual(["Article", "FAQPage"]);
});

it("writes frontmatter that parses back", () => {
  const [, frontmatter] = renderFile(page, "md", site).split("---\n");
  expect(parse(frontmatter)).toMatchObject({
    title: page.title,
    slug: page.slug,
    faq: page.faq,
  });
});
