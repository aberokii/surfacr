import { beforeEach, expect, it, vi } from "vitest";
import { projects } from "@/db/schema";
import type { EnsuredProject } from "@/middleware/ensure-user/types";
import type * as RuntimeEnv from "@/server/lib/runtime-env";
import { SurfacrAccountRepository } from "../repositories/SurfacrAccountRepository";
import { SurfacrPageRepository } from "../repositories/SurfacrPageRepository";
import { SurfacrRepository } from "../repositories/SurfacrRepository";
import { OpportunityService } from "./OpportunityService";
import { SurfacrPageService } from "./SurfacrPageService";
import type * as ByokOpenRouter from "./byok/openrouter";
import { withModelFallback } from "./byok/openrouter";
import { sealSecret } from "./connectionSecrets";
import { writeDraft } from "./pageWriter";
import { runScheduledSurfacrAutopilot } from "./scheduledAutopilot";

const { testDb } = await vi.hoisted(async () => {
  const { createAiVisibilityTestDb } =
    await import("@/server/features/ai-visibility/aiVisibilityTestDb");
  return { testDb: await createAiVisibilityTestDb() };
});
vi.mock("cloudflare:workers", () => ({ env: { DATABASE_PROVIDER: "d1" } }));
vi.mock("@/db", () => ({ db: testDb.db }));
vi.mock("@/db/runBatch", () => ({ runBatch: testDb.runBatch }));
// Self-hosted (no lifetime check) with a Surfacr secret key.
vi.mock("@/server/lib/runtime-env", async (importOriginal) => ({
  ...(await importOriginal<typeof RuntimeEnv>()),
  getOptionalEnvValue: async () => "k".repeat(32),
  isHostedServerAuthMode: async () => false,
}));
vi.mock("@/server/features/ai-visibility/services/aiPromptResearch", () => ({
  listAiResearchKeywords: async () => ({ keywords: [], trackedTopics: [] }),
}));
// Model calls on the buyer's key are mocked; everything else is real.
vi.mock("./byok/openrouter", async (importOriginal) => ({
  ...(await importOriginal<typeof ByokOpenRouter>()),
  withModelFallback: vi.fn(),
}));
// The writer is mocked; the draft is still saved through the repository.
vi.mock("./pageWriter", () => ({ writeDraft: vi.fn() }));

const project: EnsuredProject = {
  id: "project",
  organizationId: "organization",
  name: "OpenSEO",
  brandName: null,
  domain: "openseo.so",
  locationCode: 2840,
  languageCode: "en",
  createdAt: "2026-01-01",
  archivedAt: null,
  aiResearchKeywords: null,
  indexnowKey: null,
};

async function addOpportunity(query: string, status: "approved" | "suggested") {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await SurfacrRepository.upsertOpportunity(
    {
      id,
      projectId: project.id,
      kind: "keyword",
      query,
      normalizedQuery: query,
      seed: "seo",
      intent: "commercial",
      score: 80,
      scoreReason: "test",
      template: "answer",
      status,
      createdAt: now,
      updatedAt: now,
    },
    [],
  );
  return id;
}

function saveDraft(opportunityId: string, generatedBy: "user" | "autopilot") {
  return SurfacrPageRepository.saveDraft({
    projectId: project.id,
    opportunityId,
    content: {
      title: "Title",
      slug: "title",
      metaDescription: "",
      answerSummary: "",
      bodyMarkdown: "",
      faqJson: "[]",
      qualityIssues: "needs review",
      generatedBy,
    },
    sources: [],
  });
}

async function enableAutopilot(weeklyPageCap: number) {
  const now = new Date().toISOString();
  await SurfacrRepository.upsertConnection({
    id: "connection",
    projectId: project.id,
    kind: "webhook",
    webhookUrl: "https://hooks.example.com",
    secretCiphertext: "sealed",
    status: "connected",
    autopilotEnabled: true,
    weeklyPageCap,
    nextAutopilotAt: now,
    // The queue was just refilled, so runs go straight to writing.
    lastOpportunityRefreshAt: now,
    createdAt: now,
    updatedAt: now,
  });
}

async function findOpportunities() {
  const result = await OpportunityService.findOpportunities(
    { seeds: ["seo"] },
    project,
  );
  if (!("opportunities" in result)) throw new Error(result.problem);
  return result.opportunities;
}

beforeEach(async () => {
  await testDb.seedProject();
  await testDb.db.insert(projects).values({
    id: "other-project",
    organizationId: "organization",
    name: "Other",
    domain: "other.example",
  });
  await SurfacrAccountRepository.saveAccount("organization", {
    openrouterKeyCiphertext: await sealSecret("sk-or-buyer-key"),
  });
  vi.mocked(withModelFallback).mockResolvedValue({
    output: {
      searches: [{ query: "seo software for saas", intent: "commercial" }],
      questions: [],
    },
  });
  vi.mocked(writeDraft).mockImplementation(async (input) => ({
    pageId: await saveDraft(input.opportunityId, input.generatedBy),
    qualityIssues: ["needs review"],
  }));
});

it("does not resolve one project's page or opportunity from another", async () => {
  const opportunityId = await addOpportunity("seo audit tool", "approved");
  const pageId = await saveDraft(opportunityId, "user");

  await expect(
    SurfacrPageService.getPage({ ...project, id: "other-project" }, pageId),
  ).rejects.toMatchObject({ code: "NOT_FOUND" });
  await expect(
    OpportunityService.setStatus({
      projectId: "other-project",
      opportunityId,
      action: "dismiss",
    }),
  ).rejects.toMatchObject({ code: "NOT_FOUND" });
});

it("keeps an approved status when research runs again", async () => {
  vi.useFakeTimers({ now: new Date("2026-12-01T00:00:00Z"), toFake: ["Date"] });
  const [found] = await findOpportunities();
  await OpportunityService.setStatus({
    projectId: project.id,
    opportunityId: found.id,
    action: "approve",
  });
  vi.setSystemTime(new Date("2026-12-01T00:11:00Z"));

  const opportunities = await findOpportunities();
  vi.useRealTimers();
  expect(opportunities).toMatchObject([{ id: found.id, status: "approved" }]);
});

it("writes once when two ticks claim the same due project", async () => {
  await enableAutopilot(2);
  await addOpportunity("seo audit tool", "approved");

  await Promise.all([
    runScheduledSurfacrAutopilot(),
    runScheduledSurfacrAutopilot(),
  ]);

  expect(writeDraft).toHaveBeenCalledTimes(1);
});

it("stops autopilot at the weekly page cap", async () => {
  await enableAutopilot(2);
  await saveDraft(await addOpportunity("first", "approved"), "autopilot");
  await saveDraft(await addOpportunity("second", "approved"), "autopilot");
  await addOpportunity("third", "approved");

  await runScheduledSurfacrAutopilot();

  expect(writeDraft).not.toHaveBeenCalled();
});

it("pauses autopilot with the reason after repeated failed runs", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  await enableAutopilot(2);
  await addOpportunity("seo audit tool", "approved");
  vi.mocked(writeDraft).mockRejectedValue(new Error("provider down"));

  for (let run = 0; run < 4; run++) {
    await runScheduledSurfacrAutopilot();
    // Past the longest backoff, so the next run is due.
    vi.setSystemTime(Date.now() + 25 * 60 * 60_000);
  }
  vi.useRealTimers();

  expect(writeDraft).toHaveBeenCalledTimes(4);
  const connection = await SurfacrRepository.getConnection(project.id);
  expect(connection?.autopilotEnabled).toBe(false);
  expect(connection?.autopilotPausedAt).not.toBeNull();
  expect(connection?.lastAutopilotError).toContain(
    "Paused after 4 failed runs",
  );
});
