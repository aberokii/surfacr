import { expect, it } from "vitest";
import type { SurfacrPageOutput } from "@/types/schemas/surfacr";
import { checkPageQuality } from "./pageQuality";

const words = (count: number) => Array(count).fill("word").join(" ");
const allowed = {
  template: "answer" as const,
  sourceUrls: ["https://source.example/guide"],
  internalUrls: ["https://billfox.com/pricing"],
  domain: "billfox.com",
};
const page = (bodyExtra = ""): SurfacrPageOutput => ({
  title: "How do freelancers invoice?",
  slug: "freelancer-invoicing",
  metaDescription: "How freelancers send invoices.",
  answerSummary: words(50),
  bodyMarkdown: [
    "## What is an invoice?",
    words(250),
    "## Who sends one?",
    `${words(250)} [guide](https://source.example/guide) and [pricing](https://billfox.com/pricing).`,
    "## Next steps",
    words(150),
    bodyExtra,
  ].join("\n\n"),
  faq: [1, 2, 3].map((n) => ({ question: `Question ${n}?`, answer: "Yes." })),
  sourcesUsed: [{ url: "https://source.example/guide", title: "Guide" }],
  internalLinksUsed: ["https://billfox.com/pricing"],
});

it("passes a page that follows the checklist", () => {
  expect(checkPageQuality(page(), allowed)).toEqual([]);
});

it("flags a link to a URL the writer was not given", () => {
  expect(
    checkPageQuality(
      page("[made up](https://elsewhere.example/stat)"),
      allowed,
    ),
  ).toEqual([expect.stringContaining("https://elsewhere.example/stat")]);
});

it("flags a comparison page without a table", () => {
  expect(
    checkPageQuality(page(), { ...allowed, template: "comparison" }),
  ).toEqual([expect.stringContaining("table")]);
});

it("flags a link to a page on the customer's site that was not supplied", () => {
  expect(
    checkPageQuality(
      page("[made up](https://billfox.com/no-such-page)"),
      allowed,
    ),
  ).toEqual([expect.stringContaining("https://billfox.com/no-such-page")]);
});
