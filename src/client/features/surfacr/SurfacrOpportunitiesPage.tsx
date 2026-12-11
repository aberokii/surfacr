import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/client/components/EmptyState";
import { QueryState } from "@/client/components/QueryState";
import { Button } from "@/client/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { Input } from "@/client/components/ui/input";
import { findSurfacrOpportunities } from "@/serverFunctions/surfacr";
import {
  MAX_SEEDS,
  type SurfacrOpportunityKind,
  type SurfacrOpportunityStatus,
} from "@/shared/surfacr";
import { OpportunityTable } from "./SurfacrOpportunityTable";
import { ChoiceTabs, ProblemAlert } from "./surfacrShared";
import {
  surfacrOpportunitiesQueryOptions,
  useInvalidateSurfacr,
} from "./surfacrQueries";

type Filters = {
  status?: SurfacrOpportunityStatus;
  kind?: SurfacrOpportunityKind;
};

const STATUS_TABS: {
  value: SurfacrOpportunityStatus | "all";
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "suggested", label: "Suggested" },
  { value: "approved", label: "Approved" },
  { value: "drafted", label: "Drafted" },
  { value: "published", label: "Published" },
  { value: "dismissed", label: "Dismissed" },
];

const KIND_TABS: { value: SurfacrOpportunityKind | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "keyword", label: "Google" },
  { value: "prompt", label: "AI prompt" },
];

export function SurfacrOpportunitiesPage({
  projectId,
  filters,
  onFiltersChange,
}: {
  projectId: string;
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
}) {
  const query = useQuery(surfacrOpportunitiesQueryOptions(projectId, filters));
  return (
    <div className="space-y-6">
      <FindCard projectId={projectId} />
      <div className="flex flex-wrap items-center gap-3">
        <ChoiceTabs
          items={STATUS_TABS}
          value={filters.status ?? "all"}
          onChange={(value) =>
            onFiltersChange({
              ...filters,
              status: value === "all" ? undefined : value,
            })
          }
        />
        <ChoiceTabs
          items={KIND_TABS}
          value={filters.kind ?? "all"}
          onChange={(value) =>
            onFiltersChange({
              ...filters,
              kind: value === "all" ? undefined : value,
            })
          }
        />
      </div>
      <QueryState query={query} errorFallback="Couldn't load opportunities.">
        {(opportunities) =>
          opportunities.length ? (
            <OpportunityTable
              projectId={projectId}
              opportunities={opportunities}
            />
          ) : filters.status || filters.kind ? (
            <EmptyState
              kind="filtered"
              title="Nothing matches these filters"
              description="Pick All in the filters above to see every opportunity."
            />
          ) : (
            <EmptyState
              title="No opportunities yet"
              description="Autopilot finds them on its own once your key and site are set up. To start now, use Find opportunities above."
            />
          )
        }
      </QueryState>
    </div>
  );
}

function FindCard({ projectId }: { projectId: string }) {
  const invalidate = useInvalidateSurfacr(projectId);
  const [topics, setTopics] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const find = useMutation({
    mutationFn: (seeds: string[]) =>
      findSurfacrOpportunities({ data: { projectId, seeds } }),
    onSuccess: async (result) => {
      if ("problem" in result) {
        setProblem(result.problem);
        return;
      }
      setProblem(null);
      toast.success(
        `${result.opportunities.length} opportunities ready to review`,
      );
      await invalidate();
    },
  });
  const seeds = topics
    .split(",")
    .map((topic) => topic.trim())
    .filter(Boolean);
  const tooMany = seeds.length > MAX_SEEDS;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Find opportunities</CardTitle>
        <CardDescription>
          Surfacr looks for Google searches and AI-chatbot questions around up
          to 3 topics, checks who AI answers cite today, and scores each one by
          how winnable it looks for your site. Leave the topics empty to use
          your saved topics, or let Surfacr pick from your site. Uses your own
          API keys and takes 1-3 minutes.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {problem ? <ProblemAlert problem={problem} /> : null}
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (!tooMany) find.mutate(seeds);
          }}
        >
          <Input
            value={topics}
            onChange={(event) => setTopics(event.target.value)}
            placeholder="invoicing software, freelance invoices"
            aria-label="Topics, separated by commas"
            aria-invalid={tooMany || undefined}
          />
          <Button type="submit" pending={find.isPending} disabled={tooMany}>
            <Search data-icon="inline-start" />
            {find.isPending ? "Researching..." : "Find opportunities"}
          </Button>
        </form>
        {tooMany ? (
          <p className="text-sm text-destructive">Use at most 3 topics.</p>
        ) : null}
        {find.isPending ? (
          <p className="text-sm text-muted-foreground">
            Researching. This takes 1-3 minutes; keep this tab open.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
