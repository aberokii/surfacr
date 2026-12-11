import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { Badge } from "@/client/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/client/components/ui/tabs";
import { ProjectPageHeader } from "@/client/features/projects/ProjectPageHeader";
import type {
  SurfacrOpportunityStatus,
  SurfacrPageStatus,
  SurfacrPageTemplate,
} from "@/shared/surfacr";
import type { SurfacrConnection } from "./surfacrQueries";

/** The page shell every Surfacr route shares. */
export function SurfacrShell({
  projectId,
  title,
  children,
}: {
  projectId: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="h-full overflow-auto px-4 py-4 pb-24 md:px-6 md:py-6 md:pb-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <ProjectPageHeader projectId={projectId} title={title} />
        {children}
      </div>
    </div>
  );
}

export const CONNECTION_KIND_LABELS: Record<SurfacrConnection["kind"], string> =
  {
    github: "GitHub pull requests",
    wordpress: "WordPress",
    webhook: "Webhook",
  };

export const TEMPLATE_LABELS: Record<SurfacrPageTemplate, string> = {
  answer: "Answer",
  comparison: "Comparison",
  alternatives: "Alternatives",
  best_for: "Best for",
  how_to: "How-to",
};

const OPPORTUNITY_STATUS_VARIANTS = {
  suggested: "outline",
  approved: "info",
  dismissed: "secondary",
  drafted: "warning",
  published: "success",
} as const;

export function OpportunityStatusBadge({
  status,
}: {
  status: SurfacrOpportunityStatus;
}) {
  return (
    <Badge variant={OPPORTUNITY_STATUS_VARIANTS[status]} className="capitalize">
      {status}
    </Badge>
  );
}

const PAGE_STATUS_VARIANTS = {
  draft: "warning",
  approved: "info",
  published: "success",
  failed: "destructive",
} as const;

export function PageStatusBadge({ status }: { status: SurfacrPageStatus }) {
  return (
    <Badge variant={PAGE_STATUS_VARIANTS[status]} className="capitalize">
      {status}
    </Badge>
  );
}

/** The repo, site or URL a connection points at. */
export function connectionTarget(connection: SurfacrConnection) {
  if (connection.github)
    return `${connection.github.owner}/${connection.github.repo} (${connection.github.branch})`;
  if (connection.wordpress) return connection.wordpress.siteUrl;
  return connection.webhook?.url ?? "";
}

/** What the publish button does with this connection, in its own words. */
export function publishLabel(connection: SurfacrConnection | null) {
  if (!connection) return null;
  if (connection.kind === "github")
    return connection.autopilot.publishMode === "publish"
      ? "Open and merge pull request"
      : "Open pull request";
  if (connection.kind === "webhook") return "Send webhook";
  return connection.autopilot.publishMode === "publish" &&
    connection.wordpress?.canPublish
    ? "Publish to WordPress"
    : "Send to WordPress as draft";
}

export function formatDateTime(value: string | null) {
  if (!value) return "Never";
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

const usd = (value: number) => `$${value.toFixed(2)}`;

export function formatUsdRange({
  lowUsd,
  highUsd,
}: {
  lowUsd: number;
  highUsd: number;
}) {
  return lowUsd === highUsd ? usd(lowUsd) : `${usd(lowUsd)}-${usd(highUsd)}`;
}

/** A problem the user can fix, returned by the server as a value. */
export function ProblemAlert({ problem }: { problem: string }) {
  return (
    <Alert variant="destructive">
      <CircleAlert />
      <AlertDescription>{problem}</AlertDescription>
    </Alert>
  );
}

/** A row of tabs that picks one value, e.g. a status filter. */
export function ChoiceTabs<T extends string>({
  items,
  value,
  onChange,
}: {
  items: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        const picked = items.find((item) => item.value === next);
        if (picked) onChange(picked.value);
      }}
    >
      <TabsList>
        {items.map((item) => (
          <TabsTrigger key={item.value} value={item.value}>
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
