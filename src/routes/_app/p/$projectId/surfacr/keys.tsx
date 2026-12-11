import { createFileRoute } from "@tanstack/react-router";
import { SurfacrKeysPage } from "@/client/features/surfacr/SurfacrKeysPage";
import { SurfacrShell } from "@/client/features/surfacr/surfacrShared";
import { pageHead } from "@/client/lib/pageHead";

export const Route = createFileRoute("/_app/p/$projectId/surfacr/keys")({
  head: () => pageHead("API keys"),
  component: SurfacrKeysRoute,
});

function SurfacrKeysRoute() {
  const { projectId } = Route.useParams();
  return (
    <SurfacrShell projectId={projectId} title="API keys">
      <SurfacrKeysPage projectId={projectId} />
    </SurfacrShell>
  );
}
