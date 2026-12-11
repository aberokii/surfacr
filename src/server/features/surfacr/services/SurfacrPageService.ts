import type { EnsuredProject } from "@/middleware/ensure-user/types";
import { AppError } from "@/server/lib/errors";
import {
  estimateMonthlyApiCost,
  type SurfacrOpportunityStatus,
  type SurfacrPageStatus,
} from "@/shared/surfacr";
import type { UpdateSurfacrPageInput } from "@/types/schemas/surfacr";
import { SurfacrPageRepository as pages } from "../repositories/SurfacrPageRepository";
import { SurfacrRepository as repo } from "../repositories/SurfacrRepository";
import { SurfacrAccountService } from "./SurfacrAccountService";
import { SurfacrConnectionService } from "./SurfacrConnectionService";
import { buildJsonLd, renderFile, renderHtml } from "./pageRender";
import { renderSite, toPageView } from "./surfacrPageView";

async function listPages(projectId: string, status?: SurfacrPageStatus) {
  return (await pages.listPages(projectId, status)).map((row) => ({
    ...toPageView(row.page),
    targetQuery: row.targetQuery,
    kind: row.kind,
  }));
}

async function loadPage(projectId: string, pageId: string) {
  const row = await pages.getPage(projectId, pageId);
  if (!row) throw new AppError("NOT_FOUND");
  return row;
}

/**
 * The review screen: the page, its sources, the linked prompts' latest
 * results, and what each destination would receive.
 */
async function getPage(project: EnsuredProject, pageId: string) {
  const row = await loadPage(project.id, pageId);
  const [opportunity, sources, linkedPrompts, connection] = await Promise.all([
    repo.getOpportunity(project.id, row.opportunityId),
    pages.listSources(row),
    pages.listLinkedPromptResults(row),
    repo.getConnection(project.id),
  ]);
  const view = toPageView(row);
  const site = renderSite(project);
  return {
    page: view,
    opportunity: opportunity
      ? {
          id: opportunity.id,
          kind: opportunity.kind,
          query: opportunity.query,
          template: opportunity.template,
        }
      : null,
    sources: sources.map(({ url, title }) => ({ url, title })),
    linkedPrompts,
    previewHtml: renderHtml(view),
    jsonLd: buildJsonLd(view, site, view.publishedUrl),
    markdownFile: renderFile(view, "md", site, view.publishedUrl),
    // The file a pull request would add, in the connection's format.
    file:
      connection?.kind === "github" && connection.githubFormat
        ? {
            format: connection.githubFormat,
            content: renderFile(
              view,
              connection.githubFormat,
              site,
              view.publishedUrl,
            ),
          }
        : null,
  };
}

/** Any edit sends the page back to draft, to be approved again. */
async function updatePage(input: UpdateSurfacrPageInput) {
  const row = await loadPage(input.projectId, input.pageId);
  await pages.updatePage(input.projectId, row.id, {
    title: input.title,
    slug: input.slug,
    metaDescription: input.metaDescription,
    answerSummary: input.answerSummary,
    bodyMarkdown: input.bodyMarkdown,
    faqJson: JSON.stringify(input.faq),
    status: "draft",
  });
  return toPageView(await loadPage(input.projectId, row.id));
}

async function approvePage(projectId: string, pageId: string) {
  const row = await loadPage(projectId, pageId);
  if (row.status !== "draft" && row.status !== "failed")
    throw new AppError("VALIDATION_ERROR", "Only a draft can be approved.");
  await pages.updatePage(projectId, row.id, { status: "approved" });
  return toPageView(await loadPage(projectId, row.id));
}

/** A published page stays: it exists on the customer's site. */
async function deletePage(projectId: string, pageId: string) {
  const row = await loadPage(projectId, pageId);
  if (row.status === "published")
    throw new AppError(
      "VALIDATION_ERROR",
      "A published page can't be deleted here.",
    );
  await pages.deletePage(row);
}

/**
 * Counts per status, the connection and autopilot state, the account's keys
 * and access, and the estimated monthly API spend of the current settings.
 */
async function getOverview(
  project: Pick<EnsuredProject, "id" | "organizationId">,
) {
  const projectId = project.id;
  const [opportunityCounts, pageCounts, connection, openPullRequests, account] =
    await Promise.all([
      repo.countOpportunitiesByStatus(projectId),
      pages.countPagesByStatus(projectId),
      SurfacrConnectionService.getConnection(projectId),
      pages.listOpenPullRequests(projectId),
      SurfacrAccountService.getAccountSummary(project.organizationId),
    ]);
  const live = pageCounts
    .filter((row) => row.live)
    .reduce((sum, row) => sum + row.count, 0);
  const opportunityCount = (status: SurfacrOpportunityStatus) =>
    opportunityCounts.find((row) => row.status === status)?.count ?? 0;
  const pageCount = (status: SurfacrPageStatus) =>
    pageCounts
      .filter((row) => row.status === status)
      .reduce((sum, row) => sum + row.count, 0);
  const opportunities = {
    suggested: opportunityCount("suggested"),
    approved: opportunityCount("approved"),
    dismissed: opportunityCount("dismissed"),
    drafted: opportunityCount("drafted"),
    published: opportunityCount("published"),
  };
  const pagesByStatus = {
    draft: pageCount("draft"),
    approved: pageCount("approved"),
    published: pageCount("published"),
    failed: pageCount("failed"),
  };
  return {
    connection,
    account,
    opportunities,
    pages: {
      ...pagesByStatus,
      live,
      openPullRequests: openPullRequests.length,
    },
    estimatedMonthlyCostUsd: estimateMonthlyApiCost({
      weeklyPageCap: connection?.autopilot.enabled
        ? connection.autopilot.weeklyPageCap
        : 0,
      publishedPages: live,
      hasDataforseo: account.dataforseo.saved,
    }),
  };
}

export const SurfacrPageService = {
  listPages,
  getPage,
  updatePage,
  approvePage,
  deletePage,
  getOverview,
};
