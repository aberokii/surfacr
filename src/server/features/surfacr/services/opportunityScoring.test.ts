import { expect, it } from "vitest";
import {
  classifyIntent,
  pageTemplateFor,
  scoreKeyword,
  scorePrompt,
} from "./opportunityScoring";

const prompt = {
  query: "which invoicing tool should a freelancer use",
  sourceCount: 4,
  brandMentioned: false,
  brand: "Billfox",
};

it("ranks a prompt where a competitor is cited above one citing us", () => {
  const gap = scorePrompt({
    ...prompt,
    ownCited: false,
    competitorDomains: ["acme.com"],
  });
  const won = scorePrompt({ ...prompt, ownCited: true, competitorDomains: [] });
  expect(gap.score).toBeGreaterThan(won.score);
  expect(gap.scoreReason).toContain("acme.com");
});

it("scores a query naming the project's brand 0", () => {
  expect(
    scoreKeyword({
      query: "billfox pricing",
      volume: 5000,
      difficulty: 10,
      intent: "commercial",
      brand: "Billfox",
    }),
  ).toMatchObject({ score: 0, ownBrand: true });
});

it("classifies intent from the query's wording", () => {
  expect(classifyIntent("stripe vs paddle")).toBe("commercial");
  expect(classifyIntent("cheap invoice software")).toBe("transactional");
  expect(classifyIntent("how do I send an invoice")).toBe("informational");
  expect(classifyIntent("invoice template")).toBe("unknown");
});

it("picks a page template from the query", () => {
  expect(pageTemplateFor("Stripe vs Paddle")).toBe("comparison");
  expect(pageTemplateFor("freshbooks alternatives")).toBe("alternatives");
  expect(pageTemplateFor("best invoicing app for freelancers")).toBe(
    "best_for",
  );
  expect(pageTemplateFor("how to send an invoice")).toBe("how_to");
  expect(pageTemplateFor("what is a pro forma invoice")).toBe("answer");
});
