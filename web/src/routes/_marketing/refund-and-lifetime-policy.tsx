import { createFileRoute } from "@tanstack/react-router";
import Content, {
  frontmatter,
} from "../../../content/marketing/surfacr/refund-and-lifetime-policy.mdx";
import { SurfacrArticle } from "@/components/surfacr-article";
import { buildPageSeo } from "@/lib/seo";
import { SHUTDOWN_PROMISE_APPROVED } from "@/lib/surfacr";

const PATH = "/refund-and-lifetime-policy";
// Competitor facts and prices were checked on this date. Re-check them
// whenever you bump it.
const UPDATED = "2026-12-11";

export const Route = createFileRoute("/_marketing/refund-and-lifetime-policy")({
  head: () =>
    buildPageSeo({
      title: "Refund and Lifetime Policy - Surfacr",
      description: frontmatter.description,
      path: PATH,
      ogType: "article",
    }),
  component: RefundPolicyPage,
});

function RefundPolicyPage() {
  return (
    <SurfacrArticle
      path={PATH}
      eyebrow="Policy"
      updated={UPDATED}
      frontmatter={frontmatter}
      Content={Content}
      components={{ ShutdownPromise }}
    />
  );
}

// Shown only once the founder has approved the shutdown promise.
function ShutdownPromise() {
  if (!SHUTDOWN_PROMISE_APPROVED) return null;
  return (
    <>
      <h2>If Surfacr ever closes</h2>
      <p>
        You get 90 days' notice, a full export of your pages and data, and we
        release Surfacr's source code under the MIT license so you can run it
        yourself. Your pages are already plain files or WordPress posts on your
        own site, so nothing there breaks either way.
      </p>
    </>
  );
}
