import { createFileRoute } from "@tanstack/react-router";
import { SurfacrOverviewPage } from "@/client/features/surfacr/SurfacrOverviewPage";
import { SurfacrShell } from "@/client/features/surfacr/surfacrShared";
import { pageHead } from "@/client/lib/pageHead";

export const Route = createFileRoute("/_app/p/$projectId/surfacr/")({
  head: () => pageHead("Surfacr"),
  component: SurfacrOverviewRoute,
});

function SurfacrOverviewRoute() {
  const { projectId } = Route.useParams();
  return (
    <SurfacrShell projectId={projectId} title="Surfacr">
      <SurfacrOverviewPage projectId={projectId} />
    </SurfacrShell>
  );
}
