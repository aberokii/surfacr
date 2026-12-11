import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { QueryState } from "@/client/components/QueryState";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import type {
  SurfacrOpportunityStatus,
  SurfacrPageStatus,
} from "@/shared/surfacr";
import { SurfacrAutopilotCard } from "./SurfacrAutopilotCard";
import { NoAccess, PausedAlert, SetupSteps } from "./SurfacrSetupSteps";
import {
  CONNECTION_KIND_LABELS,
  connectionTarget,
  formatDateTime,
  formatUsdRange,
} from "./surfacrShared";
import {
  type SurfacrConnection,
  type SurfacrOverview,
  surfacrOverviewQueryOptions,
} from "./surfacrQueries";

export function SurfacrOverviewPage({ projectId }: { projectId: string }) {
  const query = useQuery(surfacrOverviewQueryOptions(projectId));
  return (
    <QueryState query={query} errorFallback="Couldn't load Surfacr.">
      {(overview) => {
        const { connection, account, opportunities, pages } = overview;
        if (!account.hasAccess) return <NoAccess />;
        const setupDone = account.openrouter.saved && connection !== null;
        const actions = nextActions(overview);
        return (
          <div className="space-y-6">
            {connection?.autopilot.pausedAt ? (
              <PausedAlert projectId={projectId} connection={connection} />
            ) : null}
            {setupDone ? null : (
              <SetupSteps projectId={projectId} overview={overview} />
            )}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Count label="Suggested" value={opportunities.suggested} />
              <Count label="Approved" value={opportunities.approved} />
              <Count label="Drafts to review" value={pages.draft} />
              <Count label="Live pages" value={pages.live} />
            </div>
            {actions.length ? (
              <Card>
                <CardHeader>
                  <CardTitle>Next up</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {actions.map((action) => (
                    <ActionLink
                      key={action.label}
                      projectId={projectId}
                      action={action}
                    />
                  ))}
                </CardContent>
              </Card>
            ) : null}
            {connection ? (
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-6">
                  <ConnectionCard
                    projectId={projectId}
                    connection={connection}
                  />
                  <KeysCard projectId={projectId} overview={overview} />
                </div>
                <SurfacrAutopilotCard
                  // Remount when the server changes the settings (a pause).
                  key={`${connection.autopilot.enabled}-${connection.autopilot.pausedAt}`}
                  projectId={projectId}
                  connection={connection}
                  livePages={pages.live}
                  hasDataforseo={account.dataforseo.saved}
                />
              </div>
            ) : null}
          </div>
        );
      }}
    </QueryState>
  );
}

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

type Action =
  | { label: string; to: "opportunities"; status?: SurfacrOpportunityStatus }
  | { label: string; to: "pages"; status?: SurfacrPageStatus };

function nextActions({
  connection,
  account,
  opportunities,
  pages,
}: SurfacrOverview): Action[] {
  if (!account.openrouter.saved || !connection) return [];
  const actions: Action[] = [];
  if (opportunities.suggested)
    actions.push({
      label: `${plural(opportunities.suggested, "opportunity", "opportunities")} to look over (autopilot also picks strong ones itself)`,
      to: "opportunities",
      status: "suggested",
    });
  if (pages.draft)
    actions.push({
      label: `${plural(pages.draft, "draft", "drafts")} to review`,
      to: "pages",
      status: "draft",
    });
  if (pages.openPullRequests)
    actions.push({
      label: `${plural(pages.openPullRequests, "pull request", "pull requests")} waiting for a merge`,
      to: "pages",
      status: "published",
    });
  if (pages.failed)
    actions.push({
      label: `${plural(pages.failed, "page", "pages")} failed to publish`,
      to: "pages",
      status: "failed",
    });
  if (!opportunities.suggested && !opportunities.approved && !pages.draft)
    actions.push({
      label: "Find opportunities now instead of waiting for autopilot",
      to: "opportunities",
    });
  return actions.slice(0, 3);
}

function ActionLink({
  projectId,
  action,
}: {
  projectId: string;
  action: Action;
}) {
  const className =
    "flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted";
  const content = (
    <>
      {action.label}
      <ArrowRight className="size-4 text-muted-foreground" />
    </>
  );
  return action.to === "pages" ? (
    <Link
      to="/p/$projectId/surfacr/pages"
      params={{ projectId }}
      search={{ status: action.status }}
      className={className}
    >
      {content}
    </Link>
  ) : (
    <Link
      to="/p/$projectId/surfacr/opportunities"
      params={{ projectId }}
      search={{ status: action.status }}
      className={className}
    >
      {content}
    </Link>
  );
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <Card size="sm">
      <CardContent>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
      </CardContent>
    </Card>
  );
}

function ConnectionCard({
  projectId,
  connection,
}: {
  projectId: string;
  connection: SurfacrConnection;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Connection</CardTitle>
        <CardDescription>Where finished pages go.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">
            {CONNECTION_KIND_LABELS[connection.kind]}
          </span>
          <Badge
            variant={
              connection.status === "connected" ? "success" : "destructive"
            }
          >
            {connection.status === "connected" ? "Connected" : "Error"}
          </Badge>
        </div>
        <p className="break-all text-muted-foreground">
          {connectionTarget(connection)}
        </p>
        <p className="text-muted-foreground">
          Last verified {formatDateTime(connection.lastVerifiedAt)}
        </p>
        {connection.lastError ? (
          <p className="text-destructive">{connection.lastError}</p>
        ) : null}
        <Button
          size="sm"
          variant="outline"
          nativeButton={false}
          render={
            <Link
              to="/p/$projectId/surfacr/connection"
              params={{ projectId }}
            />
          }
        >
          Manage connection
        </Button>
      </CardContent>
    </Card>
  );
}

function KeysCard({
  projectId,
  overview,
}: {
  projectId: string;
  overview: SurfacrOverview;
}) {
  const { account, estimatedMonthlyCostUsd } = overview;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your API keys</CardTitle>
        <CardDescription>
          Surfacr runs on your own keys, so there is no monthly fee from us.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p>
          OpenRouter:{" "}
          {account.openrouter.saved ? (
            <span className="font-mono">...{account.openrouter.hint}</span>
          ) : (
            <span className="text-destructive">not added</span>
          )}
        </p>
        <p>
          DataForSEO:{" "}
          {account.dataforseo.saved
            ? account.dataforseo.login
            : "not added (optional)"}
        </p>
        <p>
          Estimated spend with the saved settings:{" "}
          <span className="font-medium">
            {formatUsdRange(estimatedMonthlyCostUsd)} a month
          </span>
        </p>
        <Button
          size="sm"
          variant="outline"
          nativeButton={false}
          render={
            <Link to="/p/$projectId/surfacr/keys" params={{ projectId }} />
          }
        >
          Manage keys
        </Button>
      </CardContent>
    </Card>
  );
}
