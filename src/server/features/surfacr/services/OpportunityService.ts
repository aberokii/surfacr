import { generateText, Output } from "ai";
import { sortBy } from "remeda";
import { z } from "zod";
import type { EnsuredProject } from "@/middleware/ensure-user/types";
import { listAiResearchKeywords } from "@/server/features/ai-visibility/services/aiPromptResearch";
import { ProjectContextRepository } from "@/server/features/project-context/repositories/ProjectContextRepository";
import { AppError } from "@/server/lib/errors";
import { ownBrandName } from "@/shared/ai-visibility";
import {
  MAX_SEEDS,
  normalizeQuery,
  SURFACR_WRITER_MODELS,
} from "@/shared/surfacr";
import type { KeywordIntent } from "@/types/keywords";
import type { ListSurfacrOpportunitiesInput } from "@/types/schemas/surfacr";
import {
  SurfacrRepository as repo,
  type OpportunityRow,
} from "../repositories/SurfacrRepository";
import {
  SurfacrAccountService,
  type SurfacrKeys,
} from "./SurfacrAccountService";
import { dataforseoKeywordIdeas } from "./byok/dataforseo";
import { keyProblemAsValue } from "./byok/keyProblem";
import {
  checkAiAnswer,
  modelsToTry,
  withModelFallback,
} from "./byok/openrouter";
import {
  pageTemplateFor,
  scoreKeyword,
  scorePrompt,
} from "./opportunityScoring";

const KEYWORDS_PER_SEED = 15;
// Each checked question is one web-search call on the buyer's key.
const QUESTIONS_PER_SEED = 4;
const RESEARCH_COOLDOWN_MS = 10 * 60_000;
const KNOWN_QUERIES_IN_PROMPT = 60;

const INTENTS = [
  "informational",
  "commercial",
  "transactional",
  "navigational",
] as const;

const researchPlanSchema = z.object({
  searches: z
    .array(z.object({ query: z.string(), intent: z.enum(INTENTS) }))
    .describe("10 Google searches a buyer of this business would type"),
  questions: z
    .array(z.string())
    .describe("6 questions a buyer would ask ChatGPT or Perplexity"),
});

const seedsSchema = z.object({
  topics: z.array(z.string()).describe("3 short topics, 1-4 words each"),
});

function asIntent(value: string | null): KeywordIntent | null {
  return INTENTS.find((intent) => intent === value) ?? null;
}

interface Research {
  project: EnsuredProject & { domain: string };
  keys: SurfacrKeys;
  competitors: { domain: string }[];
  business: string;
}

function writerModels(keys: SurfacrKeys) {
  return modelsToTry(keys.writerModel, SURFACR_WRITER_MODELS);
}

/** The business in a few lines, from the crawled project context. */
async function describeBusiness(project: EnsuredProject & { domain: string }) {
  const sections = await ProjectContextRepository.listSections(project.id);
  const context = sections
    .filter((section) =>
      ["business_overview", "positioning"].includes(section.key),
    )
    .map((section) => section.content.slice(0, 2000))
    .join("\n\n");
  return `${ownBrandName(project)} (${project.domain})\n${context}`.trim();
}

/** Topics to research when the buyer saved none: suggested from the business. */
async function suggestSeeds(research: Research, covered: string[]) {
  const { output } = await withModelFallback(
    research.keys.openrouterKey,
    writerModels(research.keys),
    (model) =>
      generateText({
        model,
        output: Output.object({ schema: seedsSchema }),
        maxRetries: 1,
        abortSignal: AbortSignal.timeout(60_000),
        system:
          "You plan content for a business's website. Suggest topics its buyers search for before they buy. Topics already covered are listed; suggest different ones.",
        prompt: JSON.stringify({ business: research.business, covered }),
      }),
  );
  return output.topics;
}

async function saveKeyword(
  research: Research,
  seed: string,
  row: {
    keyword: string;
    searchVolume: number | null;
    keywordDifficulty: number | null;
    intent: KeywordIntent | null;
  },
) {
  const scored = scoreKeyword({
    query: row.keyword,
    volume: row.searchVolume,
    difficulty: row.keywordDifficulty,
    intent: row.intent,
    brand: ownBrandName(research.project),
  });
  const now = new Date().toISOString();
  await repo.upsertOpportunity(
    {
      id: crypto.randomUUID(),
      projectId: research.project.id,
      kind: "keyword",
      query: row.keyword,
      normalizedQuery: normalizeQuery(row.keyword),
      seed,
      searchVolume: row.searchVolume,
      keywordDifficulty: row.keywordDifficulty,
      intent: scored.intent,
      ownCited: false,
      competitorCited: false,
      brandMentioned: false,
      score: scored.score,
      scoreReason: scored.scoreReason,
      template: pageTemplateFor(row.keyword),
      status: scored.ownBrand ? "dismissed" : "suggested",
      createdAt: now,
      updatedAt: now,
    },
    [],
  );
}

async function savePrompt(research: Research, seed: string, question: string) {
  const { project } = research;
  const answer = await checkAiAnswer({
    apiKey: research.keys.openrouterKey,
    question,
    site: { brand: ownBrandName(project), domain: project.domain },
    competitorDomains: research.competitors.map((c) => c.domain),
  });
  const competitorDomains = [
    ...new Set(answer.sources.filter((s) => s.competitor).map((s) => s.domain)),
  ];
  const scored = scorePrompt({
    query: question,
    sourceCount: answer.sources.length,
    ownCited: answer.ownCited,
    competitorDomains,
    brandMentioned: answer.brandMentioned,
    brand: ownBrandName(project),
  });
  const now = new Date().toISOString();
  await repo.upsertOpportunity(
    {
      id: crypto.randomUUID(),
      projectId: project.id,
      kind: "prompt",
      query: question,
      normalizedQuery: normalizeQuery(question),
      seed,
      searchVolume: null,
      keywordDifficulty: null,
      intent: scored.intent,
      ownCited: answer.ownCited,
      competitorCited: competitorDomains.length > 0,
      brandMentioned: answer.brandMentioned,
      score: scored.score,
      scoreReason: scored.scoreReason,
      template: pageTemplateFor(question),
      status: scored.ownBrand ? "dismissed" : "suggested",
      createdAt: now,
      updatedAt: now,
    },
    answer.sources.map((source) => ({
      id: crypto.randomUUID(),
      domain: source.domain,
      url: source.url,
      title: source.title,
      isOwn: source.own,
      isCompetitor: source.competitor,
    })),
  );
}

/**
 * One seed: keyword ideas (DataForSEO when the buyer added a key, otherwise
 * the model's own list without volumes), then a few buyer questions asked to
 * a web-search model to see who gets cited.
 */
async function researchSeed(research: Research, seed: string, known: string[]) {
  const { project, keys } = research;
  const { output: plan } = await withModelFallback(
    keys.openrouterKey,
    writerModels(keys),
    (model) =>
      generateText({
        model,
        output: Output.object({ schema: researchPlanSchema }),
        maxRetries: 1,
        abortSignal: AbortSignal.timeout(90_000),
        system:
          "You research what a business's buyers search for on Google and ask AI assistants, before they buy. Write in the market's language. Skip anything in the known list. Never name the business itself.",
        prompt: JSON.stringify({
          business: research.business,
          topic: seed,
          market: {
            locationCode: project.locationCode,
            languageCode: project.languageCode,
          },
          known: known.slice(0, KNOWN_QUERIES_IN_PROMPT),
        }),
      }),
  );

  const keywords = keys.dataforseo
    ? (
        await dataforseoKeywordIdeas(keys.dataforseo, {
          seed,
          locationCode: project.locationCode,
          languageCode: project.languageCode,
        })
      ).map((row) => ({ ...row, intent: asIntent(row.intent) }))
    : plan.searches.map((search) => ({
        keyword: search.query,
        searchVolume: null,
        keywordDifficulty: null,
        intent: search.intent,
      }));
  const ranked = sortBy(
    keys.dataforseo
      ? keywords.filter((row) => (row.searchVolume ?? 0) > 0)
      : keywords,
    [(row) => row.searchVolume ?? 0, "desc"],
  ).slice(0, KEYWORDS_PER_SEED);
  for (const row of ranked)
    if (row.keyword.trim()) await saveKeyword(research, seed, row);

  const knownSet = new Set(known);
  const questions = plan.questions
    .map((question) => question.trim())
    .filter((question) => question && !knownSet.has(normalizeQuery(question)))
    .slice(0, QUESTIONS_PER_SEED);
  for (const question of questions) await savePrompt(research, seed, question);
}

/**
 * Researches up to 3 topics on the buyer's own keys and saves what it finds.
 * Re-running refreshes metrics and keeps every status the user set. Topics
 * come from the input, else the project's saved topics, else the model.
 */
async function refreshOpportunities(
  project: EnsuredProject,
  keys: SurfacrKeys,
  seeds: string[] = [],
) {
  const domain = project.domain;
  if (!domain)
    throw new AppError(
      "VALIDATION_ERROR",
      "Set your project's website before finding opportunities.",
    );
  const research: Research = {
    project: { ...project, domain },
    keys,
    competitors: await ProjectContextRepository.listCompetitors(project.id),
    business: await describeBusiness({ ...project, domain }),
  };
  const existing = await repo.listOpportunities({ projectId: project.id });
  const known = existing.map((row) => row.normalizedQuery);
  const requested = seeds.map(normalizeQuery).filter(Boolean);
  const saved = requested.length
    ? requested
    : (await listAiResearchKeywords({ projectId: project.id })).keywords;
  const topics = saved.length
    ? saved
    : await suggestSeeds(research, [...new Set(existing.map((r) => r.seed))]);
  const picked = [...new Set(topics.map(normalizeQuery))]
    .filter(Boolean)
    .slice(0, MAX_SEEDS);
  for (const seed of picked) await researchSeed(research, seed, known);
}

/**
 * The "Find opportunities" button. A problem the buyer can fix (no key, a
 * rejected key) comes back as a value, because the client only receives
 * bare error codes.
 */
async function findOpportunities(
  input: { seeds: string[] },
  project: EnsuredProject,
): Promise<
  | { opportunities: Awaited<ReturnType<typeof listOpportunities>> }
  | { problem: string }
> {
  await SurfacrAccountService.assertAccess(project.organizationId);
  const last = await repo.lastOpportunityUpdate(project.id);
  if (last && Date.now() - Date.parse(last) < RESEARCH_COOLDOWN_MS)
    return {
      problem:
        "Opportunities were refreshed less than 10 minutes ago. Try again later.",
    };
  return keyProblemAsValue(async () => {
    const keys = await SurfacrAccountService.openKeys(project.organizationId);
    await refreshOpportunities(project, keys, input.seeds);
    return {
      opportunities: await listOpportunities({ projectId: project.id }),
    };
  });
}

/** Highest score first, each with the AI answer sources it was found with. */
async function listOpportunities(input: ListSurfacrOpportunitiesInput) {
  const rows = await repo.listOpportunities(input);
  const citations = await repo.listCitations(
    input.projectId,
    rows.filter((row) => row.kind === "prompt").map((row) => row.id),
  );
  return rows.map((row) => ({
    ...row,
    citations: citations
      .filter((citation) => citation.opportunityId === row.id)
      .map(({ domain, url, title, isOwn, isCompetitor }) => ({
        domain,
        url,
        title,
        isOwn,
        isCompetitor,
      })),
  }));
}

const NEXT_STATUS: Record<
  "approve" | "dismiss" | "restore",
  OpportunityRow["status"]
> = { approve: "approved", dismiss: "dismissed", restore: "suggested" };

async function setStatus(input: {
  projectId: string;
  opportunityId: string;
  action: "approve" | "dismiss" | "restore";
}) {
  const opportunity = await repo.getOpportunity(
    input.projectId,
    input.opportunityId,
  );
  if (!opportunity) throw new AppError("NOT_FOUND");
  if (opportunity.status === "drafted" || opportunity.status === "published")
    throw new AppError(
      "VALIDATION_ERROR",
      "This opportunity already has a page. Manage it from Pages.",
    );
  await repo.setOpportunityStatus(
    input.projectId,
    input.opportunityId,
    NEXT_STATUS[input.action],
  );
  return { ...opportunity, status: NEXT_STATUS[input.action] };
}

export const OpportunityService = {
  findOpportunities,
  refreshOpportunities,
  listOpportunities,
  setStatus,
};
