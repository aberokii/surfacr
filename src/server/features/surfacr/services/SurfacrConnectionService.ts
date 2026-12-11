import type { surfacrConnections } from "@/db/schema";
import { AppError } from "@/server/lib/errors";
import { isHostedServerAuthMode } from "@/server/lib/runtime-env";
import { SURFACR_SITES_PER_LICENSE } from "@/shared/surfacr";
import { ownedAiDomain } from "@/server/features/ai-visibility/services/aiVisibilityMatching";
import type { EnsuredProject } from "@/middleware/ensure-user/types";
import type {
  SurfacrConnectionInput,
  UpdateSurfacrAutopilotInput,
} from "@/types/schemas/surfacr";
import {
  SurfacrRepository as repo,
  type ConnectionRow,
} from "../repositories/SurfacrRepository";
import { openSecret, sealSecret } from "./connectionSecrets";
import { PublishProblem } from "./publishers/publishFetch";
import { verifyGitHub } from "./publishers/github";
import { deliverWebhook, generateWebhookSecret } from "./publishers/webhook";
import {
  normalizeWordPressSiteUrl,
  verifyWordPress,
} from "./publishers/wordpress";

/**
 * What the client may see. There is no secret field: the password, token or
 * signing secret never leaves the server, in responses, errors or logs.
 */
interface SurfacrConnectionSummary {
  kind: ConnectionRow["kind"];
  status: ConnectionRow["status"];
  lastError: string | null;
  lastVerifiedAt: string | null;
  hasSecret: true;
  wordpress: { siteUrl: string; username: string; canPublish: boolean } | null;
  github: {
    owner: string;
    repo: string;
    branch: string;
    contentDir: string;
    urlPattern: string;
    format: "md" | "mdx" | "html";
  } | null;
  webhook: { url: string } | null;
  autopilot: {
    enabled: boolean;
    weeklyPageCap: number;
    publishMode: ConnectionRow["publishMode"];
    nextRunAt: string | null;
    lastRunAt: string | null;
    lastError: string | null;
    /** Set when autopilot paused itself after repeated failures. */
    pausedAt: string | null;
  };
}

function toSummary(row: ConnectionRow): SurfacrConnectionSummary {
  return {
    kind: row.kind,
    status: row.status,
    lastError: row.lastError,
    lastVerifiedAt: row.lastVerifiedAt,
    hasSecret: true,
    wordpress:
      row.kind === "wordpress"
        ? {
            siteUrl: row.wpSiteUrl ?? "",
            username: row.wpUsername ?? "",
            canPublish: row.wpCanPublish,
          }
        : null,
    github:
      row.kind === "github"
        ? {
            owner: row.githubOwner ?? "",
            repo: row.githubRepo ?? "",
            branch: row.githubBranch ?? "",
            contentDir: row.githubContentDir ?? "",
            urlPattern: row.githubUrlPattern ?? "",
            format: row.githubFormat ?? "md",
          }
        : null,
    webhook: row.kind === "webhook" ? { url: row.webhookUrl ?? "" } : null,
    autopilot: {
      enabled: row.autopilotEnabled,
      weeklyPageCap: row.weeklyPageCap,
      publishMode: row.publishMode,
      nextRunAt: row.nextAutopilotAt,
      lastRunAt: row.lastAutopilotAt,
      lastError: row.lastAutopilotError,
      pausedAt: row.autopilotPausedAt,
    },
  };
}

async function getConnection(projectId: string) {
  const row = await repo.getConnection(projectId);
  return row ? toSummary(row) : null;
}

/** The URL pattern must point at the project's own site. */
function checkUrlPattern(pattern: string, domain: string | null) {
  if (!domain) return "Set your project's website before connecting GitHub.";
  const url = URL.parse(pattern.replaceAll("{slug}", "example"));
  if (!url || url.protocol !== "https:")
    return "The page URL pattern must be an https:// address, like https://example.com/blog/{slug}.";
  if (!ownedAiDomain(url.hostname, domain))
    return `The page URL pattern must be on ${domain} or one of its subdomains.`;
  return null;
}

type Verified = Omit<
  typeof surfacrConnections.$inferInsert,
  "id" | "projectId" | "secretCiphertext" | "status" | "createdAt" | "updatedAt"
>;

async function verify(
  input: SurfacrConnectionInput,
  project: EnsuredProject,
  webhookSecret: string,
): Promise<Verified> {
  const empty = {
    wpSiteUrl: null,
    wpUsername: null,
    wpCanPublish: false,
    githubOwner: null,
    githubRepo: null,
    githubBranch: null,
    githubContentDir: null,
    githubUrlPattern: null,
    githubFormat: null,
    webhookUrl: null,
  };
  if (input.kind === "wordpress") {
    const siteUrl = normalizeWordPressSiteUrl(input.siteUrl);
    const { canPublish } = await verifyWordPress({
      siteUrl,
      username: input.username,
      appPassword: input.appPassword,
    });
    return {
      ...empty,
      kind: "wordpress",
      wpSiteUrl: siteUrl,
      wpUsername: input.username,
      wpCanPublish: canPublish,
    };
  }
  if (input.kind === "github") {
    const problem = checkUrlPattern(input.urlPattern, project.domain);
    if (problem) throw new PublishProblem(problem);
    const { branch } = await verifyGitHub(
      { owner: input.owner, repo: input.repo, token: input.token },
      input.branch,
    );
    return {
      ...empty,
      kind: "github",
      githubOwner: input.owner,
      githubRepo: input.repo,
      githubBranch: branch,
      githubContentDir: input.contentDir.replace(/\/+$/, ""),
      githubUrlPattern: input.urlPattern,
      githubFormat: input.format,
    };
  }
  await deliverWebhook({
    url: input.url,
    secret: webhookSecret,
    event: "ping",
    idempotencyKey: crypto.randomUUID(),
    payload: { project: { domain: project.domain } },
  });
  return { ...empty, kind: "webhook", webhookUrl: input.url };
}

/**
 * Verifies first, then encrypts the secret and saves. A problem the user can
 * fix comes back as a value (the client only ever sees bare error codes). A
 * new webhook signing secret is returned once, here, and never again.
 */
async function saveConnection(
  project: EnsuredProject,
  input: SurfacrConnectionInput,
): Promise<
  | { connection: SurfacrConnectionSummary; webhookSecret: string | null }
  | { problem: string }
> {
  const existing = await repo.getConnection(project.id);
  if (
    !existing &&
    (await isHostedServerAuthMode()) &&
    (await repo.countOrganizationConnections(project.organizationId)) >=
      SURFACR_SITES_PER_LICENSE
  )
    return {
      problem: `One license covers ${SURFACR_SITES_PER_LICENSE} sites. Disconnect a site first, or buy another license for more.`,
    };
  // Re-saving a webhook keeps its signing secret, so receivers keep working.
  const keptWebhookSecret =
    input.kind === "webhook" && existing?.kind === "webhook"
      ? // Unreadable after a key change: a new secret is generated and shown.
        await openSecret(existing.secretCiphertext).catch(() => null)
      : null;
  const webhookSecret = keptWebhookSecret ?? generateWebhookSecret();
  const secret =
    input.kind === "wordpress"
      ? input.appPassword
      : input.kind === "github"
        ? input.token
        : webhookSecret;
  // Fails before any outbound call when SURFACR_SECRET_KEY is missing.
  const secretCiphertext = await sealSecret(secret);
  let verified: Verified;
  try {
    verified = await verify(input, project, webhookSecret);
  } catch (error) {
    if (error instanceof PublishProblem) return { problem: error.message };
    throw error;
  }
  const now = new Date().toISOString();
  // Autopilot is on by default after setup. Reconnecting a site whose
  // autopilot paused itself resumes it; a buyer's own "off" stays off.
  const startAutopilot = !existing || existing.autopilotPausedAt !== null;
  await repo.upsertConnection({
    id: existing?.id ?? crypto.randomUUID(),
    projectId: project.id,
    ...verified,
    secretCiphertext,
    status: "connected",
    lastError: null,
    lastVerifiedAt: now,
    ...(startAutopilot
      ? {
          autopilotEnabled: true,
          nextAutopilotAt: now,
          autopilotFailures: 0,
          autopilotPausedAt: null,
          lastAutopilotError: null,
        }
      : {}),
    createdAt: now,
    updatedAt: now,
  });
  const saved = await repo.getConnection(project.id);
  if (!saved) throw new AppError("INTERNAL_ERROR");
  return {
    connection: toSummary(saved),
    webhookSecret:
      input.kind === "webhook" && !keptWebhookSecret ? webhookSecret : null,
  };
}

async function deleteConnection(projectId: string) {
  await repo.deleteConnection(projectId);
}

/** A new signing secret, shown once. Receivers must switch to it. */
async function rotateWebhookSecret(projectId: string) {
  const existing = await repo.getConnection(projectId);
  if (existing?.kind !== "webhook") throw new AppError("NOT_FOUND");
  const webhookSecret = generateWebhookSecret();
  await repo.updateConnection(projectId, {
    secretCiphertext: await sealSecret(webhookSecret),
    updatedAt: new Date().toISOString(),
  });
  return { webhookSecret };
}

/**
 * Turning autopilot on schedules the first run within one cron tick. The
 * publish mode is the single auto-publish toggle: WordPress posts go live
 * instead of staying drafts, and GitHub pull requests are merged.
 */
async function updateAutopilot(input: UpdateSurfacrAutopilotInput) {
  const existing = await repo.getConnection(input.projectId);
  if (!existing) throw new AppError("NOT_FOUND");
  const now = new Date().toISOString();
  await repo.updateConnection(input.projectId, {
    autopilotEnabled: input.enabled,
    weeklyPageCap: input.weeklyPageCap,
    publishMode: input.publishMode,
    nextAutopilotAt: input.enabled
      ? existing.autopilotEnabled
        ? (existing.nextAutopilotAt ?? now)
        : now
      : null,
    lastAutopilotError: input.enabled ? existing.lastAutopilotError : null,
    // Turning it on (again) starts from a clean slate.
    autopilotFailures: 0,
    autopilotPausedAt: null,
    updatedAt: now,
  });
  const saved = await repo.getConnection(input.projectId);
  if (!saved) throw new AppError("NOT_FOUND");
  return toSummary(saved);
}

/** For publishing: the row and its decrypted secret, in memory only. */
async function openConnection(projectId: string) {
  const row = await repo.getConnection(projectId);
  if (!row) return null;
  return { row, secret: await openSecret(row.secretCiphertext) };
}

export const SurfacrConnectionService = {
  getConnection,
  saveConnection,
  deleteConnection,
  rotateWebhookSecret,
  updateAutopilot,
  openConnection,
  toSummary,
};
