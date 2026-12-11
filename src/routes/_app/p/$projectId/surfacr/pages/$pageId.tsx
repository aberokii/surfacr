import { createFileRoute } from "@tanstack/react-router";
import { SurfacrPageReview } from "@/client/features/surfacr/SurfacrPageReview";
import { SurfacrShell } from "@/client/features/surfacr/surfacrShared";
import { pageHead } from "@/client/lib/pageHead";

export const Route = createFileRoute(
  "/_app/p/$projectId/surfacr/pages/$pageId",
)({
  head: () => pageHead("Review page"),
  component: SurfacrPageReviewRoute,
});

function SurfacrPageReviewRoute() {
  const { projectId, pageId } = Route.useParams();
  return (
    <SurfacrShell projectId={projectId} title="Review page">
      <SurfacrPageReview projectId={projectId} pageId={pageId} />
    </SurfacrShell>
  );
}
