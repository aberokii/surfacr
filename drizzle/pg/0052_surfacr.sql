CREATE TABLE "surfacr_accounts" (
	"organization_id" text PRIMARY KEY NOT NULL,
	"lifetime_granted_at" text,
	"lifetime_reference" text,
	"openrouter_key_ciphertext" text,
	"openrouter_key_hint" text,
	"openrouter_verified_at" text,
	"writer_model" text,
	"dataforseo_login" text,
	"dataforseo_password_ciphertext" text,
	"dataforseo_verified_at" text,
	"created_at" text NOT NULL,
	"updated_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "surfacr_connections" (
	"id" text PRIMARY KEY NOT NULL,
	"project_id" text NOT NULL,
	"kind" text NOT NULL,
	"wp_site_url" text,
	"wp_username" text,
	"wp_can_publish" boolean DEFAULT false NOT NULL,
	"github_owner" text,
	"github_repo" text,
	"github_branch" text,
	"github_content_dir" text,
	"github_url_pattern" text,
	"github_format" text,
	"webhook_url" text,
	"secret_ciphertext" text NOT NULL,
	"status" text NOT NULL,
	"last_error" text,
	"last_verified_at" text,
	"autopilot_enabled" boolean DEFAULT false NOT NULL,
	"weekly_page_cap" integer DEFAULT 2 NOT NULL,
	"publish_mode" text DEFAULT 'draft' NOT NULL,
	"next_autopilot_at" text,
	"last_autopilot_at" text,
	"last_autopilot_error" text,
	"autopilot_failures" integer DEFAULT 0 NOT NULL,
	"autopilot_paused_at" text,
	"last_opportunity_refresh_at" text,
	"created_at" text NOT NULL,
	"updated_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "surfacr_opportunities" (
	"id" text PRIMARY KEY NOT NULL,
	"project_id" text NOT NULL,
	"kind" text NOT NULL,
	"query" text NOT NULL,
	"normalized_query" text NOT NULL,
	"seed" text NOT NULL,
	"search_volume" integer,
	"keyword_difficulty" integer,
	"intent" text NOT NULL,
	"own_cited" boolean DEFAULT false NOT NULL,
	"competitor_cited" boolean DEFAULT false NOT NULL,
	"brand_mentioned" boolean DEFAULT false NOT NULL,
	"score" integer NOT NULL,
	"score_reason" text NOT NULL,
	"template" text NOT NULL,
	"status" text DEFAULT 'suggested' NOT NULL,
	"created_at" text NOT NULL,
	"updated_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "surfacr_opportunity_citations" (
	"id" text PRIMARY KEY NOT NULL,
	"opportunity_id" text NOT NULL,
	"domain" text NOT NULL,
	"url" text NOT NULL,
	"title" text,
	"is_own" boolean NOT NULL,
	"is_competitor" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE "surfacr_page_prompts" (
	"page_id" text NOT NULL,
	"prompt_id" text NOT NULL,
	CONSTRAINT "surfacr_page_prompts_page_id_prompt_id_pk" PRIMARY KEY("page_id","prompt_id")
);
--> statement-breakpoint
CREATE TABLE "surfacr_page_sources" (
	"id" text PRIMARY KEY NOT NULL,
	"page_id" text NOT NULL,
	"url" text NOT NULL,
	"title" text
);
--> statement-breakpoint
CREATE TABLE "surfacr_pages" (
	"id" text PRIMARY KEY NOT NULL,
	"project_id" text NOT NULL,
	"opportunity_id" text NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"meta_description" text NOT NULL,
	"answer_summary" text NOT NULL,
	"body_markdown" text NOT NULL,
	"faq_json" text NOT NULL,
	"quality_issues" text,
	"status" text NOT NULL,
	"generated_by" text NOT NULL,
	"external_id" text,
	"pr_url" text,
	"pr_number" integer,
	"published_url" text,
	"live" boolean DEFAULT false NOT NULL,
	"publish_error" text,
	"publish_attempts" integer DEFAULT 0 NOT NULL,
	"last_checked_at" text,
	"last_check_cited" boolean,
	"last_check_mentioned" boolean,
	"created_at" text NOT NULL,
	"updated_at" text NOT NULL,
	"published_at" text
);
--> statement-breakpoint
ALTER TABLE "surfacr_accounts" ADD CONSTRAINT "surfacr_accounts_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "surfacr_connections" ADD CONSTRAINT "surfacr_connections_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "surfacr_opportunities" ADD CONSTRAINT "surfacr_opportunities_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "surfacr_opportunity_citations" ADD CONSTRAINT "surfacr_opportunity_citations_opportunity_id_surfacr_opportunities_id_fk" FOREIGN KEY ("opportunity_id") REFERENCES "public"."surfacr_opportunities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "surfacr_page_prompts" ADD CONSTRAINT "surfacr_page_prompts_page_id_surfacr_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."surfacr_pages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "surfacr_page_prompts" ADD CONSTRAINT "surfacr_page_prompts_prompt_id_ai_prompts_id_fk" FOREIGN KEY ("prompt_id") REFERENCES "public"."ai_prompts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "surfacr_page_sources" ADD CONSTRAINT "surfacr_page_sources_page_id_surfacr_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."surfacr_pages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "surfacr_pages" ADD CONSTRAINT "surfacr_pages_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "surfacr_pages" ADD CONSTRAINT "surfacr_pages_opportunity_id_surfacr_opportunities_id_fk" FOREIGN KEY ("opportunity_id") REFERENCES "public"."surfacr_opportunities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "surfacr_connections_project_idx" ON "surfacr_connections" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "surfacr_connections_autopilot_idx" ON "surfacr_connections" USING btree ("autopilot_enabled","next_autopilot_at");--> statement-breakpoint
CREATE UNIQUE INDEX "surfacr_opportunities_project_query_idx" ON "surfacr_opportunities" USING btree ("project_id","normalized_query");--> statement-breakpoint
CREATE INDEX "surfacr_opportunities_project_status_idx" ON "surfacr_opportunities" USING btree ("project_id","status","score");--> statement-breakpoint
CREATE UNIQUE INDEX "surfacr_opportunity_citations_url_idx" ON "surfacr_opportunity_citations" USING btree ("opportunity_id","url");--> statement-breakpoint
CREATE UNIQUE INDEX "surfacr_page_sources_url_idx" ON "surfacr_page_sources" USING btree ("page_id","url");--> statement-breakpoint
CREATE UNIQUE INDEX "surfacr_pages_opportunity_idx" ON "surfacr_pages" USING btree ("opportunity_id");--> statement-breakpoint
CREATE INDEX "surfacr_pages_project_status_idx" ON "surfacr_pages" USING btree ("project_id","status");--> statement-breakpoint
CREATE INDEX "surfacr_pages_project_generated_idx" ON "surfacr_pages" USING btree ("project_id","generated_by","created_at");