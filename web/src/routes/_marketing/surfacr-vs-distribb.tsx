import { createFileRoute } from "@tanstack/react-router";
import Content, {
  frontmatter,
} from "../../../content/marketing/surfacr/surfacr-vs-distribb.mdx";
import { SurfacrArticle } from "@/components/surfacr-article";
import { buildPageSeo } from "@/lib/seo";

const PATH = "/surfacr-vs-distribb";
// Competitor facts and prices were checked on this date. Re-check them
// whenever you bump it.
const UPDATED = "2026-12-11";

export const Route = createFileRoute("/_marketing/surfacr-vs-distribb")({
  head: () =>
    buildPageSeo({
      title: "Surfacr vs Distribb: Distribb Alternative for $99 Once",
      description: frontmatter.description,
      path: PATH,
      ogType: "article",
    }),
  component: SurfacrVsDistribbPage,
});

function SurfacrVsDistribbPage() {
  return (
    <SurfacrArticle
      path={PATH}
      eyebrow="Distribb alternative"
      updated={UPDATED}
      frontmatter={frontmatter}
      Content={Content}
      about={[{ name: "Distribb", url: "https://distribb.io" }]}
    />
  );
}
