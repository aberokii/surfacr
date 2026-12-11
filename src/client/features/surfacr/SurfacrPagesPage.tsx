import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import { EmptyState } from "@/client/components/EmptyState";
import { QueryState } from "@/client/components/QueryState";
import { SafeExternalLink } from "@/client/components/SafeExternalLink";
import { Badge } from "@/client/components/ui/badge";
import {
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import type { SurfacrPageStatus } from "@/shared/surfacr";
import { ChoiceTabs, PageStatusBadge, formatDateTime } from "./surfacrShared";
import {
  type SurfacrPageListItem,
  surfacrPagesQueryOptions,
} from "./surfacrQueries";

const STATUS_TABS: { value: SurfacrPageStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "draft", label: "Drafts" },
  { value: "approved", label: "Approved" },
  { value: "published", label: "Published" },
  { value: "failed", label: "Failed" },
];

export function SurfacrPagesPage({
  projectId,
  status,
  onStatusChange,
}: {
  projectId: string;
  status: SurfacrPageStatus | undefined;
  onStatusChange: (status: SurfacrPageStatus | undefined) => void;
}) {
  const query = useQuery(surfacrPagesQueryOptions(projectId, status));
  return (
    <div className="space-y-4">
      <ChoiceTabs
        items={STATUS_TABS}
        value={status ?? "all"}
        onChange={(value) =>
          onStatusChange(value === "all" ? undefined : value)
        }
      />
      <QueryState query={query} errorFallback="Couldn't load pages.">
        {(pages) =>
          pages.length ? (
            <PagesTable projectId={projectId} pages={pages} />
          ) : status ? (
            <EmptyState
              kind="filtered"
              title="No pages with this status"
              description="Pick All above to see every page."
            />
          ) : (
            <EmptyState
              title="No pages yet"
              description={
                <>
                  Autopilot writes pages on its own, up to your weekly limit. To
                  write one now, approve an opportunity and click Write draft on
                  the{" "}
                  <Link
                    to="/p/$projectId/surfacr/opportunities"
                    params={{ projectId }}
                    className="text-primary underline"
                  >
                    Opportunities
                  </Link>{" "}
                  page.
                </>
              }
            />
          )
        }
      </QueryState>
    </div>
  );
}

function PagesTable({
  projectId,
  pages,
}: {
  projectId: string;
  pages: SurfacrPageListItem[];
}) {
  return (
    <TableCard>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Page</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Written by</TableHead>
            <TableHead>Where</TableHead>
            <TableHead>Last AI check</TableHead>
            <TableHead>Updated</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pages.map((page) => (
            <TableRow key={page.id}>
              <TableCell className="max-w-96">
                <Link
                  to="/p/$projectId/surfacr/pages/$pageId"
                  params={{ projectId, pageId: page.id }}
                  className="font-medium hover:underline"
                >
                  {page.title}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {page.kind === "prompt" ? "AI prompt" : "Google"}:{" "}
                  {page.targetQuery}
                </p>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap items-center gap-1">
                  <PageStatusBadge status={page.status} />
                  {page.live ? <Badge variant="success">Live</Badge> : null}
                  {page.qualityIssues.length ? (
                    <Badge variant="warning">
                      <TriangleAlert />
                      {page.qualityIssues.length} issue
                      {page.qualityIssues.length === 1 ? "" : "s"}
                    </Badge>
                  ) : null}
                </div>
              </TableCell>
              <TableCell>
                {page.generatedBy === "autopilot" ? "Autopilot" : "You"}
              </TableCell>
              <TableCell className="text-xs">
                <PageWhere page={page} />
              </TableCell>
              <TableCell className="text-xs">
                <LastCheck page={page} />
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {formatDateTime(page.updatedAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableCard>
  );
}

const linkClass =
  "inline-flex items-center gap-1 text-primary underline-offset-2 hover:underline";

function PageWhere({ page }: { page: SurfacrPageListItem }) {
  if (page.status === "failed")
    return (
      <span className="text-destructive">
        {page.publishError ?? "Publishing failed"}
      </span>
    );
  return (
    <div className="space-y-1">
      {page.prUrl ? (
        <SafeExternalLink
          url={page.prUrl}
          label={`Pull request #${page.prNumber ?? ""}`}
          className={linkClass}
        />
      ) : null}
      {page.publishedUrl ? (
        <SafeExternalLink
          url={page.publishedUrl}
          label={page.live ? "View page" : "Page URL (not live yet)"}
          className={linkClass}
        />
      ) : null}
      {!page.prUrl && !page.publishedUrl ? (
        <span className="text-muted-foreground">Not sent yet</span>
      ) : null}
    </div>
  );
}

function LastCheck({ page }: { page: SurfacrPageListItem }) {
  if (!page.lastCheckedAt)
    return (
      <span className="text-muted-foreground">
        {page.live ? "Not checked yet" : "-"}
      </span>
    );
  return (
    <div className="space-y-0.5">
      <p>
        {page.lastCheckCited
          ? "Cited"
          : page.lastCheckMentioned
            ? "Named, not cited"
            : "No change yet"}
      </p>
      <p className="text-muted-foreground">
        {formatDateTime(page.lastCheckedAt)}
      </p>
    </div>
  );
}
