import { ProjectRepository } from "@/server/features/projects/repositories/ProjectRepository";
import { AppError, describeError } from "@/server/lib/errors";
import { ownBrandName } from "@/shared/ai-visibility";
import {
  AUTOPILOT_INTERVAL_HOURS,
  AUTOPILOT_MAX_FAILURES,
  AUTOPILOT_MAX_PUBLISH_ATTEMPTS,
  AUTOPILOT_MIN_QUEUE,
  AUTOPILOT_MIN_SCORE,
  OPPORTUNITY_REFRESH_DAYS,
  RECHECK_INTERVAL_DAYS,
} from "@/shared/surfacr";
import { ProjectContextRepository } from "@/server/features/project-context/repositories/ProjectContextRepository";
import { SurfacrPageRepository as pages } from "../repositories/SurfacrPageRepository";
import {
  SurfacrRepository as repo,
  type ConnectionRow,
} from "../repositories/SurfacrRepository";
import { OpportunityService } from "./OpportunityService";
import { PublishService } from "./PublishService";
import {
  SurfacrAccountService,
  type SurfacrKeys,
} from "./SurfacrAccountService";
import { SurfacrKeyProblem } from "./byok/keyProblem";
import { checkAiAnswer } from "./byok/openrouter";
import { writeDraft } from "./pageWriter";
import { PublishProblem } from "./publishers/publishFetch";

// Autopilot: once a day per project, on the existing 5-minute cron tick. Each
// run does one piece of real work at most (refill the queue, or write and
// publish one page), so a tick stays short and the buyer's API spend small.

const DUE_LIMIT = 5;
const MAX_DRAFTS_PER_TICK = 2;
const TICK_DEADLINE_MS = 3 * 60_000;
const HOUR_MS = 60 * 60_000;
const DAY_MS = 24 * HOUR_MS;
const RECHECKS_PER_RUN = 2;
// Wait before retrying after the 1st, 2nd and 3rd failed run in a row.
const BACKOFF_HOURS = [1, 6, 24];

type ProjectRow = NonNullable<
  Awaited<ReturnType<typeof ProjectRepository.getProjectForOrganization>>
>;

/** The best approved opportunity, else a strong suggestion, with no page yet. */
async function pickOpportunity(projectId: string) {
  return (
    (await repo.topOpportunityWithoutPage({
      projectId,
      status: "approved",
      minScore: 0,
    })) ??
    (await repo.topOpportunityWithoutPage({
      projectId,
      status: "suggested",
      minScore: AUTOPILOT_MIN_SCORE,
    }))
  );
}

const daysAgo = (days: number) =>
  new Date(Date.now() - days * DAY_MS).toISOString();

/** Monthly: asks an AI assistant each live page's target query again. */
async function recheckPages(project: ProjectRow, keys: SurfacrKeys) {
  if (!project.domain) return;
  const due = await pages.listPagesDueForCheck(
    project.id,
    daysAgo(RECHECK_INTERVAL_DAYS),
    RECHECKS_PER_RUN,
  );
  if (!due.length) return;
  const competitors = await ProjectContextRepository.listCompetitors(
    project.id,
  );
  for (const { page, query } of due) {
    const answer = await checkAiAnswer({
      apiKey: keys.openrouterKey,
      question: query,
      site: { brand: ownBrandName(project), domain: project.domain },
      competitorDomains: competitors.map((c) => c.domain),
    });
    await pages.updatePage(project.id, page.id, {
      lastCheckedAt: new Date().toISOString(),
      lastCheckCited: answer.ownCited,
      lastCheckMentioned: answer.brandMentioned,
    });
  }
}

/**
 * One run for one project. Returns whether a draft was written. Throws on a
 * failure that should count against the run.
 */
async function runProject(project: ProjectRow, connection: ConnectionRow) {
  await SurfacrAccountService.assertAccess(project.organizationId);
  const keys = await SurfacrAccountService.openKeys(project.organizationId);

  for (const pull of await pages.listOpenPullRequests(project.id))
    await PublishService.refreshPageStatus({ project, pageId: pull.id }).catch(
      (error: unknown) =>
        console.warn("[surfacr] PR refresh failed", describeError(error)),
    );

  // A page the destination refused earlier gets another try.
  const [retry] = await pages.listRetryablePages(
    project.id,
    AUTOPILOT_MAX_PUBLISH_ATTEMPTS,
  );
  if (retry) {
    const view = await PublishService.publishPage({
      project,
      pageId: retry.id,
      approveAndPublish: false,
    });
    if (view.status === "failed")
      throw new PublishProblem(view.publishError ?? "Publishing failed.");
  }

  await recheckPages(project, keys).catch((error: unknown) => {
    if (error instanceof SurfacrKeyProblem) throw error;
    console.warn("[surfacr] re-check failed", describeError(error));
  });

  const queue = await repo.countWritableOpportunities(
    project.id,
    AUTOPILOT_MIN_SCORE,
  );
  const lastRefresh = connection.lastOpportunityRefreshAt;
  if (
    queue < AUTOPILOT_MIN_QUEUE &&
    (!lastRefresh || lastRefresh < daysAgo(OPPORTUNITY_REFRESH_DAYS))
  ) {
    // Stamped first, so a failing refresh is not retried every run.
    await repo.updateConnection(project.id, {
      lastOpportunityRefreshAt: new Date().toISOString(),
    });
    await OpportunityService.refreshOpportunities(project, keys);
    // Writing waits for tomorrow's run, to keep each run short.
    return false;
  }

  if (
    (await repo.countAutopilotPagesSince(project.id, daysAgo(7))) >=
    connection.weeklyPageCap
  )
    return false;
  const opportunity = await pickOpportunity(project.id);
  if (!opportunity) return false;
  const { pageId, qualityIssues } = await writeDraft({
    project,
    opportunityId: opportunity.id,
    generatedBy: "autopilot",
  });
  // A draft with quality issues waits for a person.
  if (!qualityIssues.length) {
    await pages.updatePage(project.id, pageId, { status: "approved" });
    const view = await PublishService.publishPage({
      project,
      pageId,
      approveAndPublish: false,
    });
    if (view.status === "failed")
      throw new PublishProblem(view.publishError ?? "Publishing failed.");
  }
  return true;
}

/** Words for the buyer. Never contains a key or a provider's raw reply. */
function reasonFor(error: unknown) {
  if (error instanceof SurfacrKeyProblem || error instanceof PublishProblem)
    return error.message;
  if (error instanceof AppError && error.code === "PAYMENT_REQUIRED")
    return "Surfacr is not active for this account.";
  if (error instanceof AppError && error.code === "AUTH_CONFIG_MISSING")
    return "A saved key can't be read. Save your API keys and connection again.";
  console.error("[surfacr] autopilot run failed", describeError(error));
  return "Autopilot could not finish this run.";
}

/**
 * What a run leaves on the connection. Waiting for the buyer (no key, no
 * access) is not a failure: autopilot checks again tomorrow at no cost.
 * Anything else backs off, and the fourth failure in a row pauses autopilot
 * with the reason, instead of failing forever.
 */
function outcome(connection: ConnectionRow, error: unknown) {
  const now = new Date();
  if (error === null)
    return {
      lastAutopilotAt: now.toISOString(),
      lastAutopilotError: null,
      autopilotFailures: 0,
    };
  const reason = reasonFor(error);
  const waiting =
    (error instanceof SurfacrKeyProblem && error.missing) ||
    (error instanceof AppError && error.code === "PAYMENT_REQUIRED");
  if (waiting)
    return { lastAutopilotAt: now.toISOString(), lastAutopilotError: reason };
  const failures = connection.autopilotFailures + 1;
  if (failures >= AUTOPILOT_MAX_FAILURES)
    return {
      lastAutopilotAt: now.toISOString(),
      lastAutopilotError: `Paused after ${failures} failed runs in a row: ${reason}`,
      autopilotFailures: failures,
      autopilotEnabled: false,
      autopilotPausedAt: now.toISOString(),
      nextAutopilotAt: null,
    };
  const backoff = BACKOFF_HOURS[failures - 1] ?? AUTOPILOT_INTERVAL_HOURS;
  return {
    lastAutopilotAt: now.toISOString(),
    lastAutopilotError: `${reason} Autopilot tries again in ${backoff} hour${backoff === 1 ? "" : "s"}.`,
    autopilotFailures: failures,
    nextAutopilotAt: new Date(now.getTime() + backoff * HOUR_MS).toISOString(),
  };
}

/** Cron body: one run a day per project with autopilot on. */
export async function runScheduledSurfacrAutopilot() {
  const deadline = Date.now() + TICK_DEADLINE_MS;
  let drafts = 0;
  for (const { connection, organizationId } of await repo.listDueAutopilot(
    new Date().toISOString(),
    DUE_LIMIT,
  )) {
    // Projects past the limits stay due for the next tick, oldest first.
    if (Date.now() >= deadline || drafts >= MAX_DRAFTS_PER_TICK) break;
    // Unreachable: the due query only returns connections with a next run.
    if (!connection.nextAutopilotAt) continue;
    const claimed = await repo.claimAutopilot({
      connectionId: connection.id,
      observedNextAutopilotAt: connection.nextAutopilotAt,
      nextAutopilotAt: new Date(
        Date.now() + AUTOPILOT_INTERVAL_HOURS * HOUR_MS,
      ).toISOString(),
    });
    if (!claimed) continue;
    const project = await ProjectRepository.getProjectForOrganization(
      connection.projectId,
      organizationId,
    );
    if (!project) continue;
    let failure: unknown = null;
    try {
      if (await runProject(project, connection)) drafts++;
    } catch (error) {
      failure = error;
    }
    await repo
      .updateConnection(connection.projectId, outcome(connection, failure))
      .catch((error: unknown) =>
        console.error(
          "[surfacr] autopilot state not saved",
          describeError(error),
        ),
      );
  }
}
