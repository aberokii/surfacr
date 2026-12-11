import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { SurfacrOpportunitiesPage } from "@/client/features/surfacr/SurfacrOpportunitiesPage";
import { SurfacrShell } from "@/client/features/surfacr/surfacrShared";
import { pageHead } from "@/client/lib/pageHead";
import {
  SURFACR_OPPORTUNITY_KINDS,
  SURFACR_OPPORTUNITY_STATUSES,
} from "@/shared/surfacr";

const searchSchema = z.object({
  status: z.enum(SURFACR_OPPORTUNITY_STATUSES).optional().catch(undefined),
  kind: z.enum(SURFACR_OPPORTUNITY_KINDS).optional().catch(undefined),
});

export const Route = createFileRoute(
  "/_app/p/$projectId/surfacr/opportunities",
)({
  head: () => pageHead("Opportunities"),
  validateSearch: searchSchema,
  component: SurfacrOpportunitiesRoute,
});

function SurfacrOpportunitiesRoute() {
  const { projectId } = Route.useParams();
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <SurfacrShell projectId={projectId} title="Opportunities">
      <SurfacrOpportunitiesPage
        projectId={projectId}
        filters={filters}
        onFiltersChange={(next) =>
          void navigate({ search: next, replace: true })
        }
      />
    </SurfacrShell>
  );
}
