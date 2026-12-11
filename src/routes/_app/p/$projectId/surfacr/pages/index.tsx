import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { SurfacrPagesPage } from "@/client/features/surfacr/SurfacrPagesPage";
import { SurfacrShell } from "@/client/features/surfacr/surfacrShared";
import { pageHead } from "@/client/lib/pageHead";
import { SURFACR_PAGE_STATUSES } from "@/shared/surfacr";

const searchSchema = z.object({
  status: z.enum(SURFACR_PAGE_STATUSES).optional().catch(undefined),
});

export const Route = createFileRoute("/_app/p/$projectId/surfacr/pages/")({
  head: () => pageHead("Pages"),
  validateSearch: searchSchema,
  component: SurfacrPagesRoute,
});

function SurfacrPagesRoute() {
  const { projectId } = Route.useParams();
  const { status } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <SurfacrShell projectId={projectId} title="Pages">
      <SurfacrPagesPage
        projectId={projectId}
        status={status}
        onStatusChange={(next) =>
          void navigate({ search: { status: next }, replace: true })
        }
      />
    </SurfacrShell>
  );
}
