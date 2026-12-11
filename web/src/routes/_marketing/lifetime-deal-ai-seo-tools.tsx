import { createFileRoute } from "@tanstack/react-router";
import Content, {
  frontmatter,
} from "../../../content/marketing/surfacr/lifetime-deal-ai-seo-tools.mdx";
import { SurfacrArticle } from "@/components/surfacr-article";
import { buildPageSeo } from "@/lib/seo";

const PATH = "/lifetime-deal-ai-seo-tools";
// Competitor facts and prices were checked on this date. Re-check them
// whenever you bump it.
const UPDATED = "2026-12-11";

export const Route = createFileRoute("/_marketing/lifetime-deal-ai-seo-tools")({
  head: () =>
    buildPageSeo({
      title: "Lifetime Deal AI SEO Tools Compared (2026)",
      description: frontmatter.description,
      path: PATH,
      ogType: "article",
    }),
  component: LifetimeDealToolsPage,
});

function LifetimeDealToolsPage() {
  return (
    <SurfacrArticle
      path={PATH}
      eyebrow="Lifetime deals compared"
      updated={UPDATED}
      frontmatter={frontmatter}
      Content={Content}
    />
  );
}
