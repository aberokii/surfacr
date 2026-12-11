import { createServerFn } from "@tanstack/react-start";
import { requireProjectContext } from "@/serverFunctions/middleware";
import { OpportunityService } from "@/server/features/surfacr/services/OpportunityService";
import { PublishService } from "@/server/features/surfacr/services/PublishService";
import { SurfacrAccountService } from "@/server/features/surfacr/services/SurfacrAccountService";
import { SurfacrConnectionService } from "@/server/features/surfacr/services/SurfacrConnectionService";
import { keyProblemAsValue } from "@/server/features/surfacr/services/byok/keyProblem";
import { SurfacrPageService } from "@/server/features/surfacr/services/SurfacrPageService";
import { writeDraft } from "@/server/features/surfacr/services/pageWriter";
import {
  findSurfacrOpportunitiesSchema,
  listSurfacrOpportunitiesSchema,
  listSurfacrPagesSchema,
  publishSurfacrPageSchema,
  saveSurfacrConnectionSchema,
  saveSurfacrKeysSchema,
  setSurfacrOpportunityStatusSchema,
  surfacrOpportunitySchema,
  surfacrPageSchema,
  surfacrProjectSchema,
  updateSurfacrAutopilotSchema,
  updateSurfacrPageSchema,
} from "@/types/schemas/surfacr";

// Surfacr server functions. Every one is project-scoped: ids are looked up
// with the verified project, so another project's id is NOT_FOUND. Problems a
// user can fix (a wrong WordPress password, a rejected API key) come back as
// `{ problem: string }` values, because the client only receives bare error
// codes. Surfacr is sold as a one-time lifetime deal and runs on the buyer's
// own keys (BYOK): paid actions throw PAYMENT_REQUIRED without the lifetime
// licence (hosted only) and return a problem when no OpenRouter key is saved.
//
// Account (shared by every project in the organization)
//   getSurfacrAccount({ projectId }) -> { hasAccess, openrouter: { saved,
//     hint, verifiedAt }, dataforseo: { saved, login, verifiedAt },
//     writerModel: string | null, defaultWriterModels: string[] }
//   saveSurfacrKeys({ projectId, openrouterKey?, dataforseo?: { login,
//     password } | null, writerModel?: string | null })
//     -> { account } | { problem }   (each key is verified before saving)
//   removeSurfacrOpenRouterKey({ projectId }) -> account
// Connection
//   getSurfacrConnection({ projectId }) -> SurfacrConnectionSummary | null
//   saveSurfacrConnection({ projectId, connection: wordpress | github | webhook })
//     -> { connection, webhookSecret: string | null } | { problem: string }
//     (webhookSecret is shown once, only when a new one was generated;
//     a new connection starts with autopilot on)
//   deleteSurfacrConnection({ projectId }) -> { ok: true }
//   rotateSurfacrWebhookSecret({ projectId }) -> { webhookSecret }
//   updateSurfacrAutopilot({ projectId, enabled, weeklyPageCap 1-5,
//     publishMode: "draft" | "publish" }) -> SurfacrConnectionSummary
//     (publishMode "publish" = auto-publish: WordPress posts go live, GitHub
//     pull requests are merged; autopilot.pausedAt is set when it paused
//     itself, with the reason in autopilot.lastError)
// Opportunities
//   findSurfacrOpportunities({ projectId, seeds?: string[] (max 3) })
//     -> { opportunities } | { problem }   (1-3 minutes; at most once per 10
//     minutes per project)
//   listSurfacrOpportunities({ projectId, status?, kind? }) -> opportunities
//   setSurfacrOpportunityStatus({ projectId, opportunityId,
//     action: "approve" | "dismiss" | "restore" }) -> opportunity
// Pages
//   writeSurfacrDraft({ projectId, opportunityId })
//     -> { pageId, qualityIssues: string[] } | { problem }  (up to ~5 minutes)
//   listSurfacrPages({ projectId, status? }) -> pages with targetQuery, kind,
//     lastCheckedAt, lastCheckCited, lastCheckMentioned
//   getSurfacrPage({ projectId, pageId }) -> { page, opportunity, sources,
//     linkedPrompts, previewHtml, jsonLd, markdownFile, file }
//   updateSurfacrPage({ projectId, pageId, title, slug, metaDescription,
//     answerSummary, bodyMarkdown, faq }) -> page (back to draft)
//   approveSurfacrPage({ projectId, pageId }) -> page
//   publishSurfacrPage({ projectId, pageId, approveAndPublish? }) -> page
//     (status "failed" with publishError when the destination refused it)
//   refreshSurfacrPageStatus({ projectId, pageId }) -> page
//   deleteSurfacrPage({ projectId, pageId }) -> { ok: true }
//   getSurfacrOverview({ projectId }) -> { connection, account, opportunities,
//     pages, estimatedMonthlyCostUsd: { lowUsd, highUsd } }

export const getSurfacrAccount = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(surfacrProjectSchema)
  .handler(({ context }) =>
    SurfacrAccountService.getAccountSummary(context.organizationId),
  );

export const saveSurfacrKeys = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(saveSurfacrKeysSchema)
  .handler(({ data, context }) => {
    const { projectId: _projectId, ...keys } = data;
    return SurfacrAccountService.saveKeys(context.organizationId, keys);
  });

export const removeSurfacrOpenRouterKey = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(surfacrProjectSchema)
  .handler(({ context }) =>
    SurfacrAccountService.removeOpenRouterKey(context.organizationId),
  );

export const getSurfacrConnection = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(surfacrProjectSchema)
  .handler(({ context }) =>
    SurfacrConnectionService.getConnection(context.projectId),
  );

export const saveSurfacrConnection = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(saveSurfacrConnectionSchema)
  .handler(({ data, context }) =>
    SurfacrConnectionService.saveConnection(context.project, data.connection),
  );

export const deleteSurfacrConnection = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(surfacrProjectSchema)
  .handler(async ({ context }) => {
    await SurfacrConnectionService.deleteConnection(context.projectId);
    return { ok: true as const };
  });

export const rotateSurfacrWebhookSecret = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(surfacrProjectSchema)
  .handler(({ context }) =>
    SurfacrConnectionService.rotateWebhookSecret(context.projectId),
  );

export const updateSurfacrAutopilot = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(updateSurfacrAutopilotSchema)
  .handler(({ data, context }) =>
    SurfacrConnectionService.updateAutopilot({
      ...data,
      projectId: context.projectId,
    }),
  );

export const findSurfacrOpportunities = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(findSurfacrOpportunitiesSchema)
  .handler(({ data, context }) =>
    OpportunityService.findOpportunities(
      { seeds: data.seeds },
      context.project,
    ),
  );

export const listSurfacrOpportunities = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(listSurfacrOpportunitiesSchema)
  .handler(({ data, context }) =>
    OpportunityService.listOpportunities({
      ...data,
      projectId: context.projectId,
    }),
  );

export const setSurfacrOpportunityStatus = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(setSurfacrOpportunityStatusSchema)
  .handler(({ data, context }) =>
    OpportunityService.setStatus({ ...data, projectId: context.projectId }),
  );

export const writeSurfacrDraft = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(surfacrOpportunitySchema)
  .handler(({ data, context }) =>
    keyProblemAsValue(() =>
      writeDraft({
        project: context.project,
        opportunityId: data.opportunityId,
        generatedBy: "user",
      }),
    ),
  );

export const listSurfacrPages = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(listSurfacrPagesSchema)
  .handler(({ data, context }) =>
    SurfacrPageService.listPages(context.projectId, data.status),
  );

export const getSurfacrPage = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(surfacrPageSchema)
  .handler(({ data, context }) =>
    SurfacrPageService.getPage(context.project, data.pageId),
  );

export const updateSurfacrPage = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(updateSurfacrPageSchema)
  .handler(({ data, context }) =>
    SurfacrPageService.updatePage({ ...data, projectId: context.projectId }),
  );

export const approveSurfacrPage = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(surfacrPageSchema)
  .handler(({ data, context }) =>
    SurfacrPageService.approvePage(context.projectId, data.pageId),
  );

export const publishSurfacrPage = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(publishSurfacrPageSchema)
  .handler(({ data, context }) =>
    PublishService.publishPage({
      project: context.project,
      pageId: data.pageId,
      approveAndPublish: data.approveAndPublish,
    }),
  );

export const refreshSurfacrPageStatus = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(surfacrPageSchema)
  .handler(({ data, context }) =>
    PublishService.refreshPageStatus({
      project: context.project,
      pageId: data.pageId,
    }),
  );

export const deleteSurfacrPage = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(surfacrPageSchema)
  .handler(async ({ data, context }) => {
    await SurfacrPageService.deletePage(context.projectId, data.pageId);
    return { ok: true as const };
  });

export const getSurfacrOverview = createServerFn({ method: "POST" })
  .middleware(requireProjectContext)
  .validator(surfacrProjectSchema)
  .handler(({ context }) => SurfacrPageService.getOverview(context.project));
