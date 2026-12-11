import { createFileRoute } from "@tanstack/react-router";
import Content, {
  frontmatter,
} from "../../../content/marketing/surfacr/seobot-alternative.mdx";
import { SurfacrArticle } from "@/components/surfacr-article";
import { buildPageSeo } from "@/lib/seo";

const PATH = "/seobot-alternative";
// Competitor facts and prices were checked on this date. Re-check them
// whenever you bump it.
const UPDATED = "2026-12-11";

export const Route = createFileRoute("/_marketing/seobot-alternative")({
  head: () =>
    buildPageSeo({
      title: "SEObot Alternative: Static Pages in Your Repo, $99 Once",
      description: frontmatter.description,
      path: PATH,
      ogType: "article",
    }),
  component: SeobotAlternativePage,
});

function SeobotAlternativePage() {
  return (
    <SurfacrArticle
      path={PATH}
      eyebrow="SEObot alternative"
      updated={UPDATED}
      frontmatter={frontmatter}
      Content={Content}
      about={[{ name: "SEObot", url: "https://seobotai.com" }]}
    />
  );
}
