import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  isNull,
  lte,
  max,
  or,
} from "drizzle-orm";
import { chunk } from "remeda";
import { db } from "@/db";
import { runBatch } from "@/db/runBatch";
import {
  projects,
  surfacrConnections,
  surfacrOpportunities,
  surfacrOpportunityCitations,
  surfacrPages,
} from "@/db/schema";
import type { ListSurfacrOpportunitiesInput } from "@/types/schemas/surfacr";

// Connections and opportunities. Every read and write a user can reach names
// the project, so one project's ids never resolve in another (tenant scoping).

export type ConnectionRow = typeof surfacrConnections.$inferSelect;
export type OpportunityRow = typeof surfacrOpportunities.$inferSelect;

async function getConnection(projectId: string) {
  return (
    (
      await db
        .select()
        .from(surfacrConnections)
        .where(eq(surfacrConnections.projectId, projectId))
        .limit(1)
    )[0] ?? null
  );
}

/** One connection per project: saving another kind replaces it. */
async function upsertConnection(row: typeof surfacrConnections.$inferInsert) {
  const {
    id: _id,
    projectId: _projectId,
    createdAt: _createdAt,
    ...rest
  } = row;
  await db
    .insert(surfacrConnections)
    .values(row)
    .onConflictDoUpdate({ target: surfacrConnections.projectId, set: rest });
}

async function updateConnection(
  projectId: string,
  values: Partial<ConnectionRow>,
) {
  await db
    .update(surfacrConnections)
    .set(values)
    .where(eq(surfacrConnections.projectId, projectId));
}

async function deleteConnection(projectId: string) {
  await db
    .delete(surfacrConnections)
    .where(eq(surfacrConnections.projectId, projectId));
}

/** Oldest due first. Archived projects never run. */
function listDueAutopilot(now: string, limit: number) {
  return db
    .select({
      connection: surfacrConnections,
      organizationId: projects.organizationId,
    })
    .from(surfacrConnections)
    .innerJoin(projects, eq(projects.id, surfacrConnections.projectId))
    .where(
      and(
        eq(surfacrConnections.autopilotEnabled, true),
        lte(surfacrConnections.nextAutopilotAt, now),
        isNull(projects.archivedAt),
      ),
    )
    .orderBy(asc(surfacrConnections.nextAutopilotAt))
    .limit(limit);
}

/**
 * After the buyer saves a key: every autopilot in the organization that is on
 * or paused itself runs on the next tick, with its failure count reset.
 */
async function wakeAutopilot(organizationId: string) {
  await db
    .update(surfacrConnections)
    .set({
      autopilotEnabled: true,
      autopilotFailures: 0,
      autopilotPausedAt: null,
      nextAutopilotAt: new Date().toISOString(),
    })
    .where(
      and(
        inArray(
          surfacrConnections.projectId,
          db
            .select({ id: projects.id })
            .from(projects)
            .where(eq(projects.organizationId, organizationId)),
        ),
        or(
          eq(surfacrConnections.autopilotEnabled, true),
          isNotNull(surfacrConnections.autopilotPausedAt),
        ),
      ),
    );
}

/** Connected sites across the organization, for the per-license site limit. */
async function countOrganizationConnections(organizationId: string) {
  const [row] = await db
    .select({ total: count() })
    .from(surfacrConnections)
    .innerJoin(projects, eq(projects.id, surfacrConnections.projectId))
    .where(eq(projects.organizationId, organizationId));
  return row?.total ?? 0;
}

/** Conditional update: of two ticks that saw the same due time, one wins. */
async function claimAutopilot(input: {
  connectionId: string;
  observedNextAutopilotAt: string;
  nextAutopilotAt: string;
}) {
  const claimed = await db
    .update(surfacrConnections)
    .set({ nextAutopilotAt: input.nextAutopilotAt })
    .where(
      and(
        eq(surfacrConnections.id, input.connectionId),
        eq(surfacrConnections.autopilotEnabled, true),
        eq(surfacrConnections.nextAutopilotAt, input.observedNextAutopilotAt),
      ),
    )
    .returning({ id: surfacrConnections.id });
  return claimed.length > 0;
}

async function getOpportunity(projectId: string, opportunityId: string) {
  return (
    (
      await db
        .select()
        .from(surfacrOpportunities)
        .where(
          and(
            eq(surfacrOpportunities.projectId, projectId),
            eq(surfacrOpportunities.id, opportunityId),
          ),
        )
        .limit(1)
    )[0] ?? null
  );
}

/**
 * Refreshes metrics, score and citations but keeps the user's status. The
 * opportunity and its citations change in one batch.
 */
async function upsertOpportunity(
  row: typeof surfacrOpportunities.$inferInsert,
  citations: Omit<
    typeof surfacrOpportunityCitations.$inferInsert,
    "opportunityId"
  >[],
) {
  const existing = (
    await db
      .select({ id: surfacrOpportunities.id })
      .from(surfacrOpportunities)
      .where(
        and(
          eq(surfacrOpportunities.projectId, row.projectId),
          eq(surfacrOpportunities.normalizedQuery, row.normalizedQuery),
        ),
      )
      .limit(1)
  )[0];
  const opportunityId = existing?.id ?? row.id;
  await runBatch((tx) => [
    tx
      .insert(surfacrOpportunities)
      .values({ ...row, id: opportunityId })
      .onConflictDoUpdate({
        target: [
          surfacrOpportunities.projectId,
          surfacrOpportunities.normalizedQuery,
        ],
        set: {
          query: row.query,
          seed: row.seed,
          searchVolume: row.searchVolume,
          keywordDifficulty: row.keywordDifficulty,
          intent: row.intent,
          ownCited: row.ownCited,
          competitorCited: row.competitorCited,
          brandMentioned: row.brandMentioned,
          score: row.score,
          scoreReason: row.scoreReason,
          template: row.template,
          updatedAt: row.updatedAt,
        },
      }),
    tx
      .delete(surfacrOpportunityCitations)
      .where(eq(surfacrOpportunityCitations.opportunityId, opportunityId)),
    ...citations.map((citation) =>
      tx
        .insert(surfacrOpportunityCitations)
        .values({ ...citation, opportunityId })
        .onConflictDoNothing(),
    ),
  ]);
}

function listOpportunities(input: ListSurfacrOpportunitiesInput) {
  return db
    .select()
    .from(surfacrOpportunities)
    .where(
      and(
        eq(surfacrOpportunities.projectId, input.projectId),
        input.status
          ? eq(surfacrOpportunities.status, input.status)
          : undefined,
        input.kind ? eq(surfacrOpportunities.kind, input.kind) : undefined,
      ),
    )
    .orderBy(desc(surfacrOpportunities.score), asc(surfacrOpportunities.query))
    .limit(500);
}

async function listCitations(projectId: string, opportunityIds: string[]) {
  const citations: (typeof surfacrOpportunityCitations.$inferSelect)[] = [];
  // D1 allows 100 bound parameters per statement.
  for (const ids of chunk(opportunityIds, 90)) {
    const rows = await db
      .select({ citation: surfacrOpportunityCitations })
      .from(surfacrOpportunityCitations)
      .innerJoin(
        surfacrOpportunities,
        eq(surfacrOpportunities.id, surfacrOpportunityCitations.opportunityId),
      )
      .where(
        and(
          eq(surfacrOpportunities.projectId, projectId),
          inArray(surfacrOpportunityCitations.opportunityId, ids),
        ),
      );
    citations.push(...rows.map((row) => row.citation));
  }
  return citations;
}

async function setOpportunityStatus(
  projectId: string,
  opportunityId: string,
  status: OpportunityRow["status"],
) {
  await db
    .update(surfacrOpportunities)
    .set({ status })
    .where(
      and(
        eq(surfacrOpportunities.projectId, projectId),
        eq(surfacrOpportunities.id, opportunityId),
      ),
    );
}

/**
 * When research last refreshed the project's opportunities. Status changes
 * leave updated_at alone, so this is what the research rate limit reads.
 */
async function lastOpportunityUpdate(projectId: string) {
  return (
    (
      await db
        .select({ at: max(surfacrOpportunities.updatedAt) })
        .from(surfacrOpportunities)
        .where(eq(surfacrOpportunities.projectId, projectId))
    )[0]?.at ?? null
  );
}

/** The best opportunity in these statuses that has no page yet. */
async function topOpportunityWithoutPage(input: {
  projectId: string;
  status: OpportunityRow["status"];
  minScore: number;
}) {
  return (
    (
      await db
        .select({ opportunity: surfacrOpportunities })
        .from(surfacrOpportunities)
        .leftJoin(
          surfacrPages,
          eq(surfacrPages.opportunityId, surfacrOpportunities.id),
        )
        .where(
          and(
            eq(surfacrOpportunities.projectId, input.projectId),
            eq(surfacrOpportunities.status, input.status),
            gte(surfacrOpportunities.score, input.minScore),
            isNull(surfacrPages.id),
          ),
        )
        .orderBy(desc(surfacrOpportunities.score))
        .limit(1)
    )[0]?.opportunity ?? null
  );
}

/** Opportunities autopilot could still write: approved, or strong suggestions. */
async function countWritableOpportunities(projectId: string, minScore: number) {
  return (
    (
      await db
        .select({ count: count() })
        .from(surfacrOpportunities)
        .leftJoin(
          surfacrPages,
          eq(surfacrPages.opportunityId, surfacrOpportunities.id),
        )
        .where(
          and(
            eq(surfacrOpportunities.projectId, projectId),
            isNull(surfacrPages.id),
            or(
              eq(surfacrOpportunities.status, "approved"),
              and(
                eq(surfacrOpportunities.status, "suggested"),
                gte(surfacrOpportunities.score, minScore),
              ),
            ),
          ),
        )
    )[0]?.count ?? 0
  );
}

function countOpportunitiesByStatus(projectId: string) {
  return db
    .select({ status: surfacrOpportunities.status, count: count() })
    .from(surfacrOpportunities)
    .where(eq(surfacrOpportunities.projectId, projectId))
    .groupBy(surfacrOpportunities.status);
}

/** Pages autopilot wrote for this project since `since`. */
async function countAutopilotPagesSince(projectId: string, since: string) {
  return (
    (
      await db
        .select({ count: count() })
        .from(surfacrPages)
        .where(
          and(
            eq(surfacrPages.projectId, projectId),
            eq(surfacrPages.generatedBy, "autopilot"),
            gte(surfacrPages.createdAt, since),
          ),
        )
    )[0]?.count ?? 0
  );
}

export const SurfacrRepository = {
  getConnection,
  upsertConnection,
  updateConnection,
  deleteConnection,
  listDueAutopilot,
  wakeAutopilot,
  countOrganizationConnections,
  claimAutopilot,
  getOpportunity,
  upsertOpportunity,
  listOpportunities,
  listCitations,
  setOpportunityStatus,
  lastOpportunityUpdate,
  topOpportunityWithoutPage,
  countWritableOpportunities,
  countOpportunitiesByStatus,
  countAutopilotPagesSince,
};
