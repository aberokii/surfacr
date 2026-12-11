import { createFileRoute } from "@tanstack/react-router";
import Content, {
  frontmatter,
} from "../../../content/marketing/surfacr/byok.mdx";
import { SurfacrArticle } from "@/components/surfacr-article";
import { buildPageSeo } from "@/lib/seo";

const PATH = "/byok";
// Competitor facts and prices were checked on this date. Re-check them
// whenever you bump it.
const UPDATED = "2026-12-11";

export const Route = createFileRoute("/_marketing/byok")({
  head: () =>
    buildPageSeo({
      title: "Why Surfacr Runs on Your Own AI Key (BYOK)",
      description: frontmatter.description,
      path: PATH,
      ogType: "article",
    }),
  component: ByokPage,
});

function ByokPage() {
  return (
    <SurfacrArticle
      path={PATH}
      eyebrow="Bring your own key"
      updated={UPDATED}
      frontmatter={frontmatter}
      Content={Content}
    />
  );
}
