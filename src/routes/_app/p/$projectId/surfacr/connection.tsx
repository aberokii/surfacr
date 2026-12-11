import { createFileRoute } from "@tanstack/react-router";
import { SurfacrConnectionPage } from "@/client/features/surfacr/SurfacrConnectionPage";
import { SurfacrShell } from "@/client/features/surfacr/surfacrShared";
import { pageHead } from "@/client/lib/pageHead";

export const Route = createFileRoute("/_app/p/$projectId/surfacr/connection")({
  head: () => pageHead("Connection"),
  component: SurfacrConnectionRoute,
});

function SurfacrConnectionRoute() {
  const { projectId } = Route.useParams();
  return (
    <SurfacrShell projectId={projectId} title="Connection">
      <SurfacrConnectionPage projectId={projectId} />
    </SurfacrShell>
  );
}
