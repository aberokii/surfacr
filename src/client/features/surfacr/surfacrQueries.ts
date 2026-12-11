import { queryOptions, useQueryClient } from "@tanstack/react-query";
import {
  getSurfacrAccount,
  getSurfacrConnection,
  getSurfacrOverview,
  getSurfacrPage,
  listSurfacrOpportunities,
  listSurfacrPages,
} from "@/serverFunctions/surfacr";
import type {
  SurfacrOpportunityKind,
  SurfacrOpportunityStatus,
  SurfacrPageStatus,
} from "@/shared/surfacr";

// Every key starts with ["surfacr", projectId], so one prefix invalidation
// refreshes the whole feature after a change. Finding opportunities and
// writing drafts cost money, so they are mutations only: never a query that a
// window focus could refetch.

export const surfacrOverviewQueryOptions = (projectId: string) =>
  queryOptions({
    queryKey: ["surfacr", projectId, "overview"],
    queryFn: () => getSurfacrOverview({ data: { projectId } }),
  });

export const surfacrAccountQueryOptions = (projectId: string) =>
  queryOptions({
    queryKey: ["surfacr", projectId, "account"],
    queryFn: () => getSurfacrAccount({ data: { projectId } }),
  });

export const surfacrConnectionQueryOptions = (projectId: string) =>
  queryOptions({
    queryKey: ["surfacr", projectId, "connection"],
    queryFn: () => getSurfacrConnection({ data: { projectId } }),
  });

export const surfacrOpportunitiesQueryOptions = (
  projectId: string,
  filters: { status?: SurfacrOpportunityStatus; kind?: SurfacrOpportunityKind },
) =>
  queryOptions({
    queryKey: ["surfacr", projectId, "opportunities", filters],
    queryFn: () =>
      listSurfacrOpportunities({ data: { projectId, ...filters } }),
  });

export const surfacrPagesQueryOptions = (
  projectId: string,
  status: SurfacrPageStatus | undefined,
) =>
  queryOptions({
    queryKey: ["surfacr", projectId, "pages", { status }],
    queryFn: () => listSurfacrPages({ data: { projectId, status } }),
  });

export const surfacrPageQueryOptions = (projectId: string, pageId: string) =>
  queryOptions({
    queryKey: ["surfacr", projectId, "page", pageId],
    queryFn: () => getSurfacrPage({ data: { projectId, pageId } }),
  });

export type SurfacrConnection = NonNullable<
  Awaited<ReturnType<typeof getSurfacrConnection>>
>;
export type SurfacrOpportunity = Awaited<
  ReturnType<typeof listSurfacrOpportunities>
>[number];
export type SurfacrAccount = Awaited<ReturnType<typeof getSurfacrAccount>>;
export type SurfacrPageListItem = Awaited<
  ReturnType<typeof listSurfacrPages>
>[number];
export type SurfacrOverview = Awaited<ReturnType<typeof getSurfacrOverview>>;
export type SurfacrPageDetail = Awaited<ReturnType<typeof getSurfacrPage>>;

/** Refreshes every Surfacr query of the project. */
export function useInvalidateSurfacr(projectId: string) {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({ queryKey: ["surfacr", projectId] });
}
