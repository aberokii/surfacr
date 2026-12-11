import { z } from "zod";
import { ownBrandName } from "@/shared/ai-visibility";
import { surfacrFaqItemSchema } from "@/types/schemas/surfacr";
import type { PageRow } from "../repositories/SurfacrPageRepository";
import type { RenderSite } from "./pageRender";

const faqListSchema = z.array(surfacrFaqItemSchema).catch([]);

/** A stored page as the client and the renderers see it. */
export function toPageView(row: PageRow) {
  const { faqJson, ...rest } = row;
  let faq: z.infer<typeof faqListSchema> = [];
  try {
    faq = faqListSchema.parse(JSON.parse(faqJson));
  } catch {
    // Written by this app; an unreadable value shows as no FAQ.
  }
  return {
    ...rest,
    faq,
    qualityIssues: row.qualityIssues ? row.qualityIssues.split("\n") : [],
  };
}
export type SurfacrPageView = ReturnType<typeof toPageView>;

export function renderSite(project: {
  name: string;
  brandName: string | null;
  domain: string | null;
}): RenderSite {
  return { brand: ownBrandName(project), domain: project.domain ?? "" };
}
