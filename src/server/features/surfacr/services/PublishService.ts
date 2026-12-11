import type { EnsuredProject } from "@/middleware/ensure-user/types";
import { IndexNowService } from "@/server/features/indexnow/services/IndexNowService";
import { AppError, describeError } from "@/server/lib/errors";
import {
  AUTOPILOT_MAX_PUBLISH_ATTEMPTS,
  normalizeQuery,
} from "@/shared/surfacr";
import {
  SurfacrPageRepository as pages,
  type PageRow,
} from "../repositories/SurfacrPageRepository";
import {
  SurfacrRepository as repo,
  type ConnectionRow,
} from "../repositories/SurfacrRepository";
import { SurfacrConnectionService } from "./SurfacrConnectionService";
import {
  buildJsonLd,
  jsonLdScript,
  renderFile,
  renderHtml,
} from "./pageRender";
import { PublishProblem } from "./publishers/publishFetch";
import {
  getGitHubPullRequest,
  mergeGitHubPullRequest,
  openGitHubPullRequest,
} from "./publishers/github";
import { deliverWebhook } from "./publishers/webhook";
import { publishWordPress, verifyWordPress } from "./publishers/wordpress";
import {
  renderSite,
  toPageView,
  type SurfacrPageView,
} from "./surfacrPageView";

interface PublishTarget {
  project: EnsuredProject;
  connection: ConnectionRow;
  secret: string;
  page: SurfacrPageView;
  targetQuery: string;
  sources: { url: string; title: string | null }[];
}

/** What publishing stored on the page, plus whether it is live now. */
type Published = Partial<PageRow> & { live: boolean };

async function toWordPress(target: PublishTarget): Promise<Published> {
  const { connection, page } = target;
  const site = renderSite(target.project);
  const auth = {
    siteUrl: connection.wpSiteUrl ?? "",
    username: connection.wpUsername ?? "",
    appPassword: target.secret,
  };
  // Authors (and everyone on multisite) lack unfiltered_html: WordPress would
  // strip the JSON-LD <script> tag and print the raw JSON in the post.
  const { canPostScripts } = await verifyWordPress(auth);
  const html = canPostScripts
    ? `${renderHtml(page)}\n${jsonLdScript(buildJsonLd(page, site, page.publishedUrl))}`
    : renderHtml(page);
  const result = await publishWordPress({
    auth,
    externalId: page.externalId,
    post: {
      title: page.title,
      slug: page.slug,
      excerpt: page.metaDescription,
      content: html,
      status:
        connection.publishMode === "publish" && connection.wpCanPublish
          ? "publish"
          : "draft",
    },
  });
  return {
    externalId: result.externalId,
    publishedUrl: result.link,
    live: result.live,
  };
}

async function toGitHub(target: PublishTarget): Promise<Published> {
  const { connection, page } = target;
  const format = connection.githubFormat ?? "md";
  const publishedUrl = (connection.githubUrlPattern ?? "").replaceAll(
    "{slug}",
    page.slug,
  );
  const path = `${connection.githubContentDir ?? ""}/${page.slug}.${format}`;
  const pull = await openGitHubPullRequest({
    repo: {
      owner: connection.githubOwner ?? "",
      repo: connection.githubRepo ?? "",
      token: target.secret,
    },
    base: connection.githubBranch ?? "main",
    head: `surfacr/${page.slug}-${page.id.replaceAll("-", "").slice(0, 6)}`,
    path,
    content: renderFile(page, format, renderSite(target.project), publishedUrl),
    commitMessage: `Add "${page.title}" (Surfacr)`,
    title: `Surfacr: ${page.title}`,
    body: [
      `Adds \`${path}\`, written for the query **${target.targetQuery}**.`,
      `It should be served at ${publishedUrl}. If your site keeps content elsewhere, move the file before merging.`,
      "### Sources",
      ...(target.sources.length
        ? target.sources.map((source) => `- ${source.url}`)
        : ["- None (written from your business context only)"]),
      "### Before you merge",
      "- [ ] Facts, prices and claims match the linked sources",
      "- [ ] Internal links point to pages that exist",
      "- [ ] The page builds and renders on a preview deploy",
    ].join("\n"),
  });
  // Auto-publish merges right away; otherwise the buyer reviews the PR.
  // A refused merge (branch protection, required checks) keeps the open PR,
  // which refreshPageStatus then tracks like a reviewed one.
  let merged = false;
  let publishError: string | null = null;
  if (connection.publishMode === "publish") {
    try {
      await mergeGitHubPullRequest(
        {
          owner: connection.githubOwner ?? "",
          repo: connection.githubRepo ?? "",
          token: target.secret,
        },
        pull.number,
      );
      merged = true;
    } catch (error) {
      if (!(error instanceof PublishProblem)) throw error;
      publishError = `Opened the pull request but could not auto-merge it (${error.message}). Merge it on GitHub.`;
    }
  }
  return {
    prUrl: pull.html_url,
    prNumber: pull.number,
    publishedUrl,
    publishError,
    live: merged,
  };
}

async function toWebhook(target: PublishTarget): Promise<Published> {
  const { page } = target;
  const jsonLd = buildJsonLd(page, renderSite(target.project));
  await deliverWebhook({
    url: target.connection.webhookUrl ?? "",
    secret: target.secret,
    event: "page.published",
    idempotencyKey: page.id,
    payload: {
      page: {
        id: page.id,
        title: page.title,
        slug: page.slug,
        metaDescription: page.metaDescription,
        answerSummary: page.answerSummary,
        contentMarkdown: page.bodyMarkdown,
        contentHtml: renderHtml(page),
        jsonLd,
        faq: page.faq,
        sources: target.sources,
        targetQuery: target.targetQuery,
        updatedAt: page.updatedAt,
      },
    },
  });
  // Assumed: the receiver publishes on receipt.
  return { live: true };
}

/** Best effort: only for projects that already set up IndexNow. */
async function pingIndexNow(project: EnsuredProject, url: string | null) {
  if (!url) return;
  const scope = {
    projectId: project.id,
    organizationId: project.organizationId,
  };
  try {
    const { key } = await IndexNowService.getSetup(scope);
    if (key) await IndexNowService.submitUrls(scope, [url]);
  } catch (error) {
    console.warn("[surfacr] IndexNow ping failed", describeError(error));
  }
}

/** Links a published prompt page to the same prompt in the AI tracker. */
async function linkTrackedPrompt(project: EnsuredProject, page: PageRow) {
  const opportunity = await repo.getOpportunity(project.id, page.opportunityId);
  if (opportunity?.kind !== "prompt") return;
  const tracked = (await pages.listTrackedPrompts(project.id)).find(
    (prompt) => normalizeQuery(prompt.text) === opportunity.normalizedQuery,
  );
  if (tracked) await pages.linkPrompt(page.id, tracked.id);
}

/**
 * Sends an approved page to the project's connection: a WordPress post (a
 * draft unless auto-publish is on), a GitHub pull request (merged at once
 * when auto-publish is on), or a signed webhook. Publishing a published page again
 * updates it. A failure the user can fix is stored on the page.
 */
async function publishPage(input: {
  project: EnsuredProject;
  pageId: string;
  approveAndPublish: boolean;
}) {
  const { project } = input;
  const row = await pages.getPage(project.id, input.pageId);
  if (!row) throw new AppError("NOT_FOUND");
  const publishable =
    row.status === "approved" ||
    row.status === "published" ||
    row.status === "failed" ||
    (row.status === "draft" && input.approveAndPublish);
  if (!publishable)
    throw new AppError(
      "VALIDATION_ERROR",
      "Approve the page before publishing.",
    );
  const opened = await SurfacrConnectionService.openConnection(project.id);
  if (!opened)
    throw new AppError("VALIDATION_ERROR", "Connect a site before publishing.");
  const opportunity = await repo.getOpportunity(project.id, row.opportunityId);
  const target: PublishTarget = {
    project,
    connection: opened.row,
    secret: opened.secret,
    page: toPageView(row),
    targetQuery: opportunity?.query ?? "",
    sources: (await pages.listSources(row)).map(({ url, title }) => ({
      url,
      title,
    })),
  };
  let published: Published;
  try {
    published =
      opened.row.kind === "wordpress"
        ? await toWordPress(target)
        : opened.row.kind === "github"
          ? await toGitHub(target)
          : await toWebhook(target);
  } catch (error) {
    if (!(error instanceof PublishProblem)) throw error;
    await pages.updatePage(project.id, row.id, {
      status: "failed",
      publishError: error.message,
      publishAttempts: row.publishAttempts + 1,
    });
    return getView(project.id, row.id);
  }
  const now = new Date().toISOString();
  await pages.markPublished(row, {
    ...published,
    publishAttempts: 0,
    publishedAt: published.live ? now : row.publishedAt,
  });
  if (published.live)
    await pingIndexNow(project, published.publishedUrl ?? null);
  await linkTrackedPrompt(project, row);
  return getView(project.id, row.id);
}

async function getView(projectId: string, pageId: string) {
  const row = await pages.getPage(projectId, pageId);
  if (!row) throw new AppError("NOT_FOUND");
  return toPageView(row);
}

/** Checks the page's pull request; a merge makes the page live. */
async function refreshPageStatus(input: {
  project: EnsuredProject;
  pageId: string;
}) {
  const { project } = input;
  const row = await pages.getPage(project.id, input.pageId);
  if (!row) throw new AppError("NOT_FOUND");
  if (!row.prNumber || row.live) return toPageView(row);
  const opened = await SurfacrConnectionService.openConnection(project.id);
  if (opened?.row.kind !== "github")
    throw new AppError(
      "VALIDATION_ERROR",
      "This page has no GitHub connection.",
    );
  let pull: Awaited<ReturnType<typeof getGitHubPullRequest>>;
  try {
    pull = await getGitHubPullRequest(
      {
        owner: opened.row.githubOwner ?? "",
        repo: opened.row.githubRepo ?? "",
        token: opened.secret,
      },
      row.prNumber,
    );
  } catch (error) {
    if (!(error instanceof PublishProblem)) throw error;
    await pages.updatePage(project.id, row.id, { publishError: error.message });
    return getView(project.id, row.id);
  }
  if (pull.merged) {
    await pages.updatePage(project.id, row.id, {
      live: true,
      publishedAt: new Date().toISOString(),
      publishError: null,
    });
    await pingIndexNow(project, row.publishedUrl);
  } else if (pull.state === "closed") {
    // The buyer rejected the page, so autopilot does not retry it.
    await pages.updatePage(project.id, row.id, {
      status: "failed",
      publishError: "The pull request was closed without merging.",
      publishAttempts: AUTOPILOT_MAX_PUBLISH_ATTEMPTS,
    });
  }
  return getView(project.id, row.id);
}

export const PublishService = { publishPage, refreshPageStatus };
