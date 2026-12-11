import { z } from "zod";
import {
  MAX_SEEDS,
  SURFACR_GITHUB_FORMATS,
  SURFACR_OPPORTUNITY_KINDS,
  SURFACR_OPPORTUNITY_STATUSES,
  SURFACR_PAGE_STATUSES,
  SURFACR_PUBLISH_MODES,
  WEEKLY_CAP_MAX,
} from "@/shared/surfacr";

const projectId = z.string().min(1);
const id = z.string().min(1).max(64);

export const surfacrProjectSchema = z.object({ projectId });

const githubName = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[A-Za-z0-9_.-]+$/, "Use only letters, digits, '.', '_' and '-'.");

// Each connection kind's fields, without `kind`, so the forms can validate
// with the same rules the server applies.
export const wordpressConnectionFields = z.object({
  siteUrl: z.string().trim().min(1).max(500),
  username: z.string().trim().min(1).max(200),
  appPassword: z.string().trim().min(1).max(200),
});

export const githubConnectionFields = z.object({
  owner: githubName,
  repo: githubName,
  // Empty uses the repository's default branch.
  branch: z.string().trim().max(200),
  contentDir: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .refine(
      (dir) =>
        !dir.startsWith("/") &&
        !dir.split("/").some((part) => part === ".." || part === "."),
      "Use a relative folder such as content/blog.",
    ),
  format: z.enum(SURFACR_GITHUB_FORMATS),
  urlPattern: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine((pattern) => pattern.includes("{slug}"), "Include {slug}."),
  token: z.string().trim().min(1).max(500),
});

export const webhookConnectionFields = z.object({
  url: z.string().trim().min(1).max(500),
});

export const saveSurfacrConnectionSchema = z.object({
  projectId,
  connection: z.discriminatedUnion("kind", [
    wordpressConnectionFields.extend({ kind: z.literal("wordpress") }),
    githubConnectionFields.extend({
      kind: z.literal("github"),
      branch: z.string().trim().max(200).default(""),
    }),
    webhookConnectionFields.extend({ kind: z.literal("webhook") }),
  ]),
});
export type SaveSurfacrConnectionInput = z.infer<
  typeof saveSurfacrConnectionSchema
>;
export type SurfacrConnectionInput = SaveSurfacrConnectionInput["connection"];

export const updateSurfacrAutopilotSchema = z.object({
  projectId,
  enabled: z.boolean(),
  weeklyPageCap: z.number().int().min(1).max(WEEKLY_CAP_MAX),
  publishMode: z.enum(SURFACR_PUBLISH_MODES),
});
export type UpdateSurfacrAutopilotInput = z.infer<
  typeof updateSurfacrAutopilotSchema
>;

// The buyer's own API keys. A field left out keeps what is saved; DataForSEO
// null removes it; writerModel null goes back to the default model list.
export const saveSurfacrKeysSchema = z.object({
  projectId,
  openrouterKey: z.string().trim().min(10).max(300).optional(),
  dataforseo: z
    .object({
      login: z.string().trim().min(1).max(200),
      password: z.string().trim().min(1).max(200),
    })
    .nullable()
    .optional(),
  writerModel: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(
      /^[A-Za-z0-9._\-/:]+$/,
      "Use an OpenRouter model id like google/gemini-2.5-flash.",
    )
    .nullable()
    .optional(),
});
export type SaveSurfacrKeysInput = Omit<
  z.infer<typeof saveSurfacrKeysSchema>,
  "projectId"
>;

export const findSurfacrOpportunitiesSchema = z.object({
  projectId,
  seeds: z.array(z.string().trim().min(1).max(80)).max(MAX_SEEDS).default([]),
});

export const listSurfacrOpportunitiesSchema = z.object({
  projectId,
  status: z.enum(SURFACR_OPPORTUNITY_STATUSES).optional(),
  kind: z.enum(SURFACR_OPPORTUNITY_KINDS).optional(),
});
export type ListSurfacrOpportunitiesInput = z.infer<
  typeof listSurfacrOpportunitiesSchema
>;

export const setSurfacrOpportunityStatusSchema = z.object({
  projectId,
  opportunityId: id,
  action: z.enum(["approve", "dismiss", "restore"]),
});

export const surfacrOpportunitySchema = z.object({
  projectId,
  opportunityId: id,
});

export const listSurfacrPagesSchema = z.object({
  projectId,
  status: z.enum(SURFACR_PAGE_STATUSES).optional(),
});

export const surfacrPageSchema = z.object({ projectId, pageId: id });

export const surfacrFaqItemSchema = z.object({
  question: z.string(),
  answer: z.string(),
});
export type SurfacrFaqItem = z.infer<typeof surfacrFaqItemSchema>;

export const updateSurfacrPageSchema = z.object({
  projectId,
  pageId: id,
  title: z.string().trim().min(1).max(200),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words and hyphens."),
  metaDescription: z.string().trim().max(300),
  answerSummary: z.string().trim().max(2000),
  bodyMarkdown: z.string().max(100_000),
  faq: z
    .array(
      z.object({
        question: z.string().trim().min(1).max(500),
        answer: z.string().trim().min(1).max(3000),
      }),
    )
    .max(10),
});
export type UpdateSurfacrPageInput = z.infer<typeof updateSurfacrPageSchema>;

export const publishSurfacrPageSchema = z.object({
  projectId,
  pageId: id,
  approveAndPublish: z.boolean().default(false),
});

// What the writer model returns. Length limits are checked afterwards by the
// quality gate instead of here: a structured-output schema that fails to
// parse would throw away a paid draft.
export const surfacrPageOutputSchema = z.object({
  title: z.string().describe("At most 70 characters"),
  slug: z.string().describe("kebab-case, at most 80 characters"),
  metaDescription: z.string().describe("At most 160 characters"),
  answerSummary: z
    .string()
    .describe("40-60 words that answer the target query directly"),
  bodyMarkdown: z
    .string()
    .describe("The page body in Markdown, without the FAQ section"),
  faq: z.array(surfacrFaqItemSchema).describe("3-6 questions and answers"),
  sourcesUsed: z
    .array(z.object({ url: z.string(), title: z.string() }))
    .describe("Only URLs from the supplied sources"),
  internalLinksUsed: z.array(z.string()),
});
export type SurfacrPageOutput = z.infer<typeof surfacrPageOutputSchema>;
