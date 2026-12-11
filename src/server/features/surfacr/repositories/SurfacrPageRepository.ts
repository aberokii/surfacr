import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  isNotNull,
  isNull,
  lt,
  or,
} from "drizzle-orm";
import { db } from "@/db";
import { runBatch } from "@/db/runBatch";
import {
  aiMatches,
  aiObservations,
  aiPrompts,
  aiTrackers,
  surfacrOpportunities,
  surfacrPagePrompts,
  surfacrPageSources,
  surfacrPages,
} from "@/db/schema";
import type { SurfacrPageStatus } from "@/shared/surfacr";

// Pages, their sources and prompt links. Every query a user can reach names
// the project (tenant scoping).

export type PageRow = typeof surfacrPages.$inferSelect;

async function getPage(projectId: string, pageId: string) {
  return (
    (
      await db
        .select()
        .from(surfacrPages)
        .where(
          and(
            eq(surfacrPages.projectId, projectId),
            eq(surfacrPages.id, pageId),
          ),
        )
        .limit(1)
    )[0] ?? null
  );
}

async function getPageForOpportunity(projectId: string, opportunityId: string) {
  return (
    (
      await db
        .select()
        .from(surfacrPages)
        .where(
          and(
            eq(surfacrPages.projectId, projectId),
            eq(surfacrPages.opportunityId, opportunityId),
          ),
        )
        .limit(1)
    )[0] ?? null
  );
}

type DraftContent = Pick<
  PageRow,
  | "title"
  | "slug"
  | "metaDescription"
  | "answerSummary"
  | "bodyMarkdown"
  | "faqJson"
  | "qualityIssues"
  | "generatedBy"
>;

/**
 * Writes a draft for an opportunity, replacing any earlier draft (one page per
 * opportunity), its sources, and marks the opportunity drafted, in one batch.
 * Publishing fields stay so a republish updates the same post.
 */
async function saveDraft(input: {
  projectId: string;
  opportunityId: string;
  content: DraftContent;
  sources: { url: string; title: string | null }[];
}) {
  const now = new Date().toISOString();
  const existing = await getPageForOpportunity(
    input.projectId,
    input.opportunityId,
  );
  const pageId = existing?.id ?? crypto.randomUUID();
  await runBatch((tx) => [
    tx
      .insert(surfacrPages)
      .values({
        id: pageId,
        projectId: input.projectId,
        opportunityId: input.opportunityId,
        ...input.content,
        status: "draft",
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: surfacrPages.opportunityId,
        set: {
          ...input.content,
          status: "draft",
          publishError: null,
          updatedAt: now,
        },
      }),
    tx.delete(surfacrPageSources).where(eq(surfacrPageSources.pageId, pageId)),
    ...input.sources.map((source) =>
      tx
        .insert(surfacrPageSources)
        .values({ id: crypto.randomUUID(), pageId, ...source })
        .onConflictDoNothing(),
    ),
    tx
      .update(surfacrOpportunities)
      .set({ status: "drafted" })
      .where(
        and(
          eq(surfacrOpportunities.projectId, input.projectId),
          eq(surfacrOpportunities.id, input.opportunityId),
        ),
      ),
  ]);
  return pageId;
}

async function updatePage(
  projectId: string,
  pageId: string,
  values: Partial<PageRow>,
) {
  await db
    .update(surfacrPages)
    .set({ ...values, updatedAt: new Date().toISOString() })
    .where(
      and(eq(surfacrPages.projectId, projectId), eq(surfacrPages.id, pageId)),
    );
}

/** Publishing a page also marks its opportunity published, in one batch. */
async function markPublished(
  page: Pick<PageRow, "projectId" | "id" | "opportunityId">,
  values: Partial<PageRow>,
) {
  const now = new Date().toISOString();
  await runBatch((tx) => [
    tx
      .update(surfacrPages)
      .set({
        publishError: null,
        ...values,
        status: "published",
        updatedAt: now,
      })
      .where(
        and(
          eq(surfacrPages.projectId, page.projectId),
          eq(surfacrPages.id, page.id),
        ),
      ),
    tx
      .update(surfacrOpportunities)
      .set({ status: "published" })
      .where(
        and(
          eq(surfacrOpportunities.projectId, page.projectId),
          eq(surfacrOpportunities.id, page.opportunityId),
        ),
      ),
  ]);
}

/** Deleting a draft puts its opportunity back in the approved queue. */
async function deletePage(
  page: Pick<PageRow, "projectId" | "id" | "opportunityId">,
) {
  await runBatch((tx) => [
    tx
      .delete(surfacrPages)
      .where(
        and(
          eq(surfacrPages.projectId, page.projectId),
          eq(surfacrPages.id, page.id),
        ),
      ),
    tx
      .update(surfacrOpportunities)
      .set({ status: "approved" })
      .where(
        and(
          eq(surfacrOpportunities.projectId, page.projectId),
          eq(surfacrOpportunities.id, page.opportunityId),
        ),
      ),
  ]);
}

function listPages(projectId: string, status?: SurfacrPageStatus) {
  return db
    .select({
      page: surfacrPages,
      targetQuery: surfacrOpportunities.query,
      kind: surfacrOpportunities.kind,
    })
    .from(surfacrPages)
    .innerJoin(
      surfacrOpportunities,
      eq(surfacrOpportunities.id, surfacrPages.opportunityId),
    )
    .where(
      and(
        eq(surfacrPages.projectId, projectId),
        status ? eq(surfacrPages.status, status) : undefined,
      ),
    )
    .orderBy(desc(surfacrPages.updatedAt))
    .limit(500);
}

function listSources(page: Pick<PageRow, "id">) {
  return db
    .select()
    .from(surfacrPageSources)
    .where(eq(surfacrPageSources.pageId, page.id));
}

async function listPublishedUrls(projectId: string) {
  return (
    await db
      .select({ url: surfacrPages.publishedUrl })
      .from(surfacrPages)
      .where(
        and(
          eq(surfacrPages.projectId, projectId),
          eq(surfacrPages.live, true),
          isNotNull(surfacrPages.publishedUrl),
        ),
      )
      .limit(200)
  ).flatMap((row) => (row.url ? [row.url] : []));
}

/** Pull requests opened but not merged yet. */
function listOpenPullRequests(projectId: string) {
  return db
    .select()
    .from(surfacrPages)
    .where(
      and(
        eq(surfacrPages.projectId, projectId),
        eq(surfacrPages.status, "published"),
        eq(surfacrPages.live, false),
        isNotNull(surfacrPages.prNumber),
      ),
    )
    .limit(20);
}

/** Autopilot pages a destination refused, still worth another try. */
function listRetryablePages(projectId: string, maxAttempts: number) {
  return db
    .select()
    .from(surfacrPages)
    .where(
      and(
        eq(surfacrPages.projectId, projectId),
        eq(surfacrPages.status, "failed"),
        eq(surfacrPages.generatedBy, "autopilot"),
        isNull(surfacrPages.qualityIssues),
        lt(surfacrPages.publishAttempts, maxAttempts),
      ),
    )
    .orderBy(asc(surfacrPages.updatedAt))
    .limit(1);
}

/** Live pages whose target query was not checked since `before`, oldest first. */
function listPagesDueForCheck(
  projectId: string,
  before: string,
  limit: number,
) {
  return db
    .select({ page: surfacrPages, query: surfacrOpportunities.query })
    .from(surfacrPages)
    .innerJoin(
      surfacrOpportunities,
      eq(surfacrOpportunities.id, surfacrPages.opportunityId),
    )
    .where(
      and(
        eq(surfacrPages.projectId, projectId),
        eq(surfacrPages.live, true),
        or(
          isNull(surfacrPages.lastCheckedAt),
          lt(surfacrPages.lastCheckedAt, before),
        ),
      ),
    )
    .orderBy(asc(surfacrPages.lastCheckedAt))
    .limit(limit);
}

function countPagesByStatus(projectId: string) {
  return db
    .select({
      status: surfacrPages.status,
      live: surfacrPages.live,
      count: count(),
    })
    .from(surfacrPages)
    .where(eq(surfacrPages.projectId, projectId))
    .groupBy(surfacrPages.status, surfacrPages.live);
}

/** Unarchived prompts in the project's AI tracker. */
function listTrackedPrompts(projectId: string) {
  return db
    .select({ id: aiPrompts.id, text: aiPrompts.text })
    .from(aiPrompts)
    .innerJoin(aiTrackers, eq(aiTrackers.id, aiPrompts.trackerId))
    .where(
      and(eq(aiTrackers.projectId, projectId), eq(aiPrompts.archived, false)),
    );
}

async function linkPrompt(pageId: string, promptId: string) {
  await db
    .insert(surfacrPagePrompts)
    .values({ pageId, promptId })
    .onConflictDoNothing();
}

/**
 * The newest completed answers for the prompts linked to a page, with the
 * project's own match in each. Scoped by the page, which the caller loaded
 * with its project.
 */
async function listLinkedPromptResults(page: Pick<PageRow, "id">) {
  const links = await db
    .select({ promptId: aiPrompts.id, text: aiPrompts.text })
    .from(surfacrPagePrompts)
    .innerJoin(aiPrompts, eq(aiPrompts.id, surfacrPagePrompts.promptId))
    .where(eq(surfacrPagePrompts.pageId, page.id));
  if (!links.length) return [];
  const answers = await db
    .select({
      promptId: aiObservations.promptId,
      engine: aiObservations.engine,
      collectedAt: aiObservations.collectedAt,
      cited: aiMatches.cited,
      mentioned: aiMatches.mentioned,
    })
    .from(aiObservations)
    .leftJoin(
      aiMatches,
      and(
        eq(aiMatches.observationId, aiObservations.id),
        eq(aiMatches.own, true),
      ),
    )
    .where(
      and(
        inArray(
          aiObservations.promptId,
          links.map((link) => link.promptId).slice(0, 50),
        ),
        eq(aiObservations.status, "completed"),
      ),
    )
    .orderBy(desc(aiObservations.collectedAt))
    .limit(200);
  return links.map((link) => {
    const latest = answers.find((answer) => answer.promptId === link.promptId);
    return {
      promptId: link.promptId,
      text: link.text,
      engine: latest?.engine ?? null,
      collectedAt: latest?.collectedAt ?? null,
      cited: latest?.cited ?? false,
      mentioned: latest?.mentioned ?? false,
    };
  });
}

export const SurfacrPageRepository = {
  getPage,
  saveDraft,
  updatePage,
  markPublished,
  deletePage,
  listPages,
  listSources,
  listPublishedUrls,
  listOpenPullRequests,
  listRetryablePages,
  listPagesDueForCheck,
  countPagesByStatus,
  listTrackedPrompts,
  linkPrompt,
  listLinkedPromptResults,
};
