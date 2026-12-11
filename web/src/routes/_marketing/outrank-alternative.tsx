import { createFileRoute } from "@tanstack/react-router";
import Content, {
  frontmatter,
} from "../../../content/marketing/surfacr/outrank-alternative.mdx";
import { SurfacrArticle } from "@/components/surfacr-article";
import { buildPageSeo } from "@/lib/seo";

const PATH = "/outrank-alternative";
// Competitor facts and prices were checked on this date. Re-check them
// whenever you bump it.
const UPDATED = "2026-12-11";

export const Route = createFileRoute("/_marketing/outrank-alternative")({
  head: () =>
    buildPageSeo({
      title: "Outrank Alternative: $99 Once, No Plugin, Checked Questions",
      description: frontmatter.description,
      path: PATH,
      ogType: "article",
    }),
  component: OutrankAlternativePage,
});

function OutrankAlternativePage() {
  return (
    <SurfacrArticle
      path={PATH}
      eyebrow="Outrank alternative"
      updated={UPDATED}
      frontmatter={frontmatter}
      Content={Content}
      about={[{ name: "Outrank", url: "https://outrank.so" }]}
    />
  );
}
