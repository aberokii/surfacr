import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { ConfirmDialog } from "@/client/components/ConfirmDialog";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import {
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import {
  setSurfacrOpportunityStatus,
  writeSurfacrDraft,
} from "@/serverFunctions/surfacr";
import {
  OpportunityStatusBadge,
  ProblemAlert,
  TEMPLATE_LABELS,
} from "./surfacrShared";
import {
  type SurfacrOpportunity,
  surfacrPagesQueryOptions,
  useInvalidateSurfacr,
} from "./surfacrQueries";

export function OpportunityTable({
  projectId,
  opportunities,
}: {
  projectId: string;
  opportunities: SurfacrOpportunity[];
}) {
  const invalidate = useInvalidateSurfacr(projectId);
  const navigate = useNavigate();
  const pagesQuery = useQuery(surfacrPagesQueryOptions(projectId, undefined));
  const pageIdFor = new Map(
    (pagesQuery.data ?? []).map((page) => [page.opportunityId, page.id]),
  );
  const [problem, setProblem] = useState<string | null>(null);
  const [rewrite, setRewrite] = useState<SurfacrOpportunity | null>(null);
  const setStatus = useMutation({
    mutationFn: (input: {
      opportunityId: string;
      action: "approve" | "dismiss" | "restore";
    }) => setSurfacrOpportunityStatus({ data: { projectId, ...input } }),
    onSuccess: () => invalidate(),
  });
  const write = useMutation({
    mutationFn: (opportunityId: string) =>
      writeSurfacrDraft({ data: { projectId, opportunityId } }),
    onSuccess: async (result) => {
      setRewrite(null);
      if ("problem" in result) {
        setProblem(result.problem);
        return;
      }
      setProblem(null);
      toast.success(
        result.qualityIssues.length
          ? "Draft written. It has quality issues to look at."
          : "Draft written",
      );
      await invalidate();
      void navigate({
        to: "/p/$projectId/surfacr/pages/$pageId",
        params: { projectId, pageId: result.pageId },
      });
    },
    onError: (error) => {
      setRewrite(null);
      toast.error(getStandardErrorMessage(error));
    },
  });
  const writingId = write.isPending ? write.variables : null;

  return (
    <div className="space-y-3">
      {problem ? <ProblemAlert problem={problem} /> : null}
      {writingId ? (
        <p className="text-sm text-muted-foreground">
          Writing a draft. It reads the top results and sources first, so it can
          take up to 5 minutes. Keep this tab open.
        </p>
      ) : null}
      <TableCard>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Query</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Score</TableHead>
              <TableHead className="text-right">Volume</TableHead>
              <TableHead className="text-right">KD</TableHead>
              <TableHead>Intent</TableHead>
              <TableHead>Page type</TableHead>
              <TableHead>AI answers cite</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {opportunities.map((opportunity) => {
              const pageId = pageIdFor.get(opportunity.id);
              const busy =
                setStatus.isPending &&
                setStatus.variables?.opportunityId === opportunity.id;
              return (
                <TableRow key={opportunity.id}>
                  <TableCell className="max-w-72">
                    <p className="font-medium">{opportunity.query}</p>
                    <p className="text-xs text-muted-foreground">
                      Topic: {opportunity.seed}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        opportunity.kind === "prompt" ? "soft" : "outline"
                      }
                    >
                      {opportunity.kind === "prompt" ? "AI prompt" : "Google"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Tooltip>
                      <TooltipTrigger
                        delay={0}
                        render={
                          <span
                            tabIndex={0}
                            className="cursor-help font-semibold tabular-nums underline decoration-dotted"
                          />
                        }
                      >
                        {opportunity.score}
                      </TooltipTrigger>
                      <TooltipContent>{opportunity.scoreReason}</TooltipContent>
                    </Tooltip>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {opportunity.searchVolume?.toLocaleString() ?? "-"}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {opportunity.keywordDifficulty ?? "-"}
                  </TableCell>
                  <TableCell className="capitalize">
                    {opportunity.intent}
                  </TableCell>
                  <TableCell>{TEMPLATE_LABELS[opportunity.template]}</TableCell>
                  <TableCell className="max-w-56 text-xs">
                    <Citations opportunity={opportunity} />
                  </TableCell>
                  <TableCell>
                    <OpportunityStatusBadge status={opportunity.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      {opportunity.status === "suggested" ? (
                        <Button
                          size="xs"
                          disabled={busy}
                          onClick={() =>
                            setStatus.mutate({
                              opportunityId: opportunity.id,
                              action: "approve",
                            })
                          }
                        >
                          Approve
                        </Button>
                      ) : null}
                      {opportunity.status === "approved" ? (
                        <Button
                          size="xs"
                          pending={writingId === opportunity.id}
                          disabled={write.isPending}
                          onClick={() => write.mutate(opportunity.id)}
                        >
                          {writingId === opportunity.id
                            ? "Writing..."
                            : "Write draft"}
                        </Button>
                      ) : null}
                      {opportunity.status === "suggested" ||
                      opportunity.status === "approved" ? (
                        <Button
                          size="xs"
                          variant="ghost"
                          disabled={busy}
                          onClick={() =>
                            setStatus.mutate({
                              opportunityId: opportunity.id,
                              action: "dismiss",
                            })
                          }
                        >
                          Dismiss
                        </Button>
                      ) : null}
                      {opportunity.status === "dismissed" ? (
                        <Button
                          size="xs"
                          variant="outline"
                          disabled={busy}
                          onClick={() =>
                            setStatus.mutate({
                              opportunityId: opportunity.id,
                              action: "restore",
                            })
                          }
                        >
                          Restore
                        </Button>
                      ) : null}
                      {pageId ? (
                        <Button
                          size="xs"
                          variant="outline"
                          nativeButton={false}
                          render={
                            <Link
                              to="/p/$projectId/surfacr/pages/$pageId"
                              params={{ projectId, pageId }}
                            />
                          }
                        >
                          Open page
                        </Button>
                      ) : null}
                      {opportunity.status === "drafted" ? (
                        <Button
                          size="xs"
                          variant="ghost"
                          pending={writingId === opportunity.id}
                          disabled={write.isPending}
                          onClick={() => setRewrite(opportunity)}
                        >
                          Rewrite
                        </Button>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableCard>
      {rewrite ? (
        <ConfirmDialog
          title="Rewrite this draft?"
          confirmLabel="Rewrite"
          destructive
          pending={write.isPending}
          onConfirm={() => write.mutate(rewrite.id)}
          onClose={() => setRewrite(null)}
        >
          The new draft replaces the current one, including any edits you made.
          It uses your API keys and takes a few minutes.
        </ConfirmDialog>
      ) : null}
    </div>
  );
}

function Citations({ opportunity }: { opportunity: SurfacrOpportunity }) {
  if (opportunity.kind !== "prompt") return <span>-</span>;
  const own = opportunity.citations.some((citation) => citation.isOwn);
  const competitors = [
    ...new Set(
      opportunity.citations
        .filter((citation) => citation.isCompetitor)
        .map((citation) => citation.domain),
    ),
  ];
  const others = opportunity.citations.length;
  return (
    <div className="space-y-1">
      {own ? <Badge variant="success">You</Badge> : null}
      {competitors.length ? (
        <p>
          <span className="font-medium text-destructive">Competitors: </span>
          {competitors.slice(0, 3).join(", ")}
        </p>
      ) : null}
      {!own && !competitors.length ? (
        <p className="text-muted-foreground">
          {others
            ? `${others} other source${others === 1 ? "" : "s"}, not you`
            : "No sources"}
        </p>
      ) : null}
    </div>
  );
}
