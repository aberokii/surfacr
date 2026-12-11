import {
  sqliteTable,
  text,
  integer,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/sqlite-core";
import { projects } from "./app.schema";
import { aiPrompts } from "./ai-visibility.schema";
import { organization } from "./better-auth-schema";

// Surfacr: find the searches and AI prompts a site can win, write a page for
// each, and publish it through the project's one connection.

// One publishing connection per project. The secret (WordPress application
// password, GitHub token or webhook signing secret) is encrypted with
// SURFACR_SECRET_KEY and never leaves the server.
export const surfacrConnections = sqliteTable(
  "surfacr_connections",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ["wordpress", "github", "webhook"] }).notNull(),
    wpSiteUrl: text("wp_site_url"),
    wpUsername: text("wp_username"),
    wpCanPublish: integer("wp_can_publish", { mode: "boolean" })
      .notNull()
      .default(false),
    githubOwner: text("github_owner"),
    githubRepo: text("github_repo"),
    githubBranch: text("github_branch"),
    githubContentDir: text("github_content_dir"),
    githubUrlPattern: text("github_url_pattern"),
    githubFormat: text("github_format", { enum: ["md", "mdx", "html"] }),
    webhookUrl: text("webhook_url"),
    secretCiphertext: text("secret_ciphertext").notNull(),
    status: text("status", { enum: ["connected", "error"] }).notNull(),
    lastError: text("last_error"),
    lastVerifiedAt: text("last_verified_at"),
    autopilotEnabled: integer("autopilot_enabled", { mode: "boolean" })
      .notNull()
      .default(false),
    weeklyPageCap: integer("weekly_page_cap").notNull().default(2),
    publishMode: text("publish_mode", { enum: ["draft", "publish"] })
      .notNull()
      .default("draft"),
    nextAutopilotAt: text("next_autopilot_at"),
    lastAutopilotAt: text("last_autopilot_at"),
    lastAutopilotError: text("last_autopilot_error"),
    // Consecutive failed runs. Autopilot backs off after each and pauses
    // itself (autopilot_paused_at, reason in last_autopilot_error) at the limit.
    autopilotFailures: integer("autopilot_failures").notNull().default(0),
    autopilotPausedAt: text("autopilot_paused_at"),
    // When autopilot last refilled the opportunity queue on its own.
    lastOpportunityRefreshAt: text("last_opportunity_refresh_at"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("surfacr_connections_project_idx").on(t.projectId),
    index("surfacr_connections_autopilot_idx").on(
      t.autopilotEnabled,
      t.nextAutopilotAt,
    ),
  ],
);

// A Google search or AI prompt the project could win. Re-finding keeps the
// user's status and refreshes the metrics.
export const surfacrOpportunities = sqliteTable(
  "surfacr_opportunities",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ["keyword", "prompt"] }).notNull(),
    query: text("query").notNull(),
    normalizedQuery: text("normalized_query").notNull(),
    seed: text("seed").notNull(),
    searchVolume: integer("search_volume"),
    keywordDifficulty: integer("keyword_difficulty"),
    intent: text("intent", {
      enum: [
        "informational",
        "commercial",
        "transactional",
        "navigational",
        "unknown",
      ],
    }).notNull(),
    ownCited: integer("own_cited", { mode: "boolean" })
      .notNull()
      .default(false),
    competitorCited: integer("competitor_cited", { mode: "boolean" })
      .notNull()
      .default(false),
    brandMentioned: integer("brand_mentioned", { mode: "boolean" })
      .notNull()
      .default(false),
    score: integer("score").notNull(),
    scoreReason: text("score_reason").notNull(),
    template: text("template", {
      enum: ["answer", "comparison", "alternatives", "best_for", "how_to"],
    }).notNull(),
    status: text("status", {
      enum: ["suggested", "approved", "dismissed", "drafted", "published"],
    })
      .notNull()
      .default("suggested"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("surfacr_opportunities_project_query_idx").on(
      t.projectId,
      t.normalizedQuery,
    ),
    index("surfacr_opportunities_project_status_idx").on(
      t.projectId,
      t.status,
      t.score,
    ),
  ],
);

// The sources an AI answer cited for a prompt opportunity.
export const surfacrOpportunityCitations = sqliteTable(
  "surfacr_opportunity_citations",
  {
    id: text("id").primaryKey(),
    opportunityId: text("opportunity_id")
      .notNull()
      .references(() => surfacrOpportunities.id, { onDelete: "cascade" }),
    domain: text("domain").notNull(),
    url: text("url").notNull(),
    title: text("title"),
    isOwn: integer("is_own", { mode: "boolean" }).notNull(),
    isCompetitor: integer("is_competitor", { mode: "boolean" }).notNull(),
  },
  (t) => [
    uniqueIndex("surfacr_opportunity_citations_url_idx").on(
      t.opportunityId,
      t.url,
    ),
  ],
);

// One page per opportunity: rewriting replaces the draft.
export const surfacrPages = sqliteTable(
  "surfacr_pages",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    opportunityId: text("opportunity_id")
      .notNull()
      .references(() => surfacrOpportunities.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    metaDescription: text("meta_description").notNull(),
    answerSummary: text("answer_summary").notNull(),
    bodyMarkdown: text("body_markdown").notNull(),
    // A bounded [{question, answer}] list that belongs to this page alone and
    // is never queried, so JSON is fine under the normalized-data rule.
    faqJson: text("faq_json").notNull(),
    // Newline-separated problems the quality check found, for the reviewer.
    qualityIssues: text("quality_issues"),
    status: text("status", {
      enum: ["draft", "approved", "published", "failed"],
    }).notNull(),
    generatedBy: text("generated_by", {
      enum: ["user", "autopilot"],
    }).notNull(),
    externalId: text("external_id"),
    prUrl: text("pr_url"),
    prNumber: integer("pr_number"),
    publishedUrl: text("published_url"),
    live: integer("live", { mode: "boolean" }).notNull().default(false),
    publishError: text("publish_error"),
    // Failed publishes autopilot has retried, so a broken destination stops.
    publishAttempts: integer("publish_attempts").notNull().default(0),
    // The latest re-check of the target query in an AI answer (null: never).
    lastCheckedAt: text("last_checked_at"),
    lastCheckCited: integer("last_check_cited", { mode: "boolean" }),
    lastCheckMentioned: integer("last_check_mentioned", { mode: "boolean" }),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
    publishedAt: text("published_at"),
  },
  (t) => [
    uniqueIndex("surfacr_pages_opportunity_idx").on(t.opportunityId),
    index("surfacr_pages_project_status_idx").on(t.projectId, t.status),
    index("surfacr_pages_project_generated_idx").on(
      t.projectId,
      t.generatedBy,
      t.createdAt,
    ),
  ],
);

export const surfacrPageSources = sqliteTable(
  "surfacr_page_sources",
  {
    id: text("id").primaryKey(),
    pageId: text("page_id")
      .notNull()
      .references(() => surfacrPages.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    title: text("title"),
  },
  (t) => [uniqueIndex("surfacr_page_sources_url_idx").on(t.pageId, t.url)],
);

// Links a published page to the tracked AI prompt it targets.
export const surfacrPagePrompts = sqliteTable(
  "surfacr_page_prompts",
  {
    pageId: text("page_id")
      .notNull()
      .references(() => surfacrPages.id, { onDelete: "cascade" }),
    promptId: text("prompt_id")
      .notNull()
      .references(() => aiPrompts.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.pageId, t.promptId] })],
);

// The account's Surfacr licence and its own API keys (bring your own key).
// One row per organization. Keys are encrypted with SURFACR_SECRET_KEY, never
// leave the server, and pay for every model and DataForSEO call Surfacr makes
// for this account; the deployment's own keys never do.
export const surfacrAccounts = sqliteTable("surfacr_accounts", {
  organizationId: text("organization_id")
    .primaryKey()
    .references(() => organization.id, { onDelete: "cascade" }),
  // Set when the one-time lifetime purchase is recorded (hosted mode only).
  lifetimeGrantedAt: text("lifetime_granted_at"),
  // The payment provider's order id, for refunds and support.
  lifetimeReference: text("lifetime_reference"),
  openrouterKeyCiphertext: text("openrouter_key_ciphertext"),
  // The key's last four characters, so the buyer can tell which key is saved.
  openrouterKeyHint: text("openrouter_key_hint"),
  openrouterVerifiedAt: text("openrouter_verified_at"),
  // Null uses the built-in default. Fallbacks are tried after it in order.
  writerModel: text("writer_model"),
  dataforseoLogin: text("dataforseo_login"),
  dataforseoPasswordCiphertext: text("dataforseo_password_ciphertext"),
  dataforseoVerifiedAt: text("dataforseo_verified_at"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
