import type { ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Check, KeyRound, Plug, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/client/components/ui/alert";
import { Button } from "@/client/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { updateSurfacrAutopilot } from "@/serverFunctions/surfacr";
import { formatDateTime } from "./surfacrShared";
import {
  type SurfacrConnection,
  type SurfacrOverview,
  useInvalidateSurfacr,
} from "./surfacrQueries";

export function NoAccess() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Surfacr isn't unlocked for this account</CardTitle>
        <CardDescription>
          Surfacr is a one-time $99 (EUR 99) lifetime deal. Once your purchase
          is linked to this account, this page turns into your setup and
          autopilot dashboard. If you already bought it, contact support with
          your order email.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}

export function PausedAlert({
  projectId,
  connection,
}: {
  projectId: string;
  connection: SurfacrConnection;
}) {
  const invalidate = useInvalidateSurfacr(projectId);
  const resume = useMutation({
    mutationFn: () =>
      updateSurfacrAutopilot({
        data: {
          projectId,
          enabled: true,
          weeklyPageCap: connection.autopilot.weeklyPageCap,
          publishMode: connection.autopilot.publishMode,
        },
      }),
    onSuccess: async () => {
      toast.success("Autopilot resumed");
      await invalidate();
    },
  });
  return (
    <Alert variant="destructive">
      <TriangleAlert />
      <AlertTitle>
        Autopilot paused itself on{" "}
        {formatDateTime(connection.autopilot.pausedAt)}
      </AlertTitle>
      <AlertDescription>
        {connection.autopilot.lastError ??
          "Several runs in a row failed, so it stopped to avoid spending on your keys."}{" "}
        Fix the cause, then resume. Saving a new API key also resumes it.
      </AlertDescription>
      <AlertAction>
        <Button
          size="sm"
          variant="outline"
          pending={resume.isPending}
          onClick={() => resume.mutate()}
        >
          Resume autopilot
        </Button>
      </AlertAction>
    </Alert>
  );
}

export function SetupSteps({
  projectId,
  overview,
}: {
  projectId: string;
  overview: SurfacrOverview;
}) {
  const keyDone = overview.account.openrouter.saved;
  const connectionDone = overview.connection !== null;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Set up once, then leave it running</CardTitle>
        <CardDescription>
          Two steps, about five minutes. After that Surfacr finds the Google
          searches and AI-chatbot questions you can win, writes one sourced page
          for each, and ships it to your site. Nothing to install: no plugin and
          no script on your pages.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="grid gap-3 md:grid-cols-3">
          <SetupStep
            index={1}
            done={keyDone}
            title="Add your OpenRouter key"
            body="Your own key pays for writing and for checking AI answers, usually a few dollars a month. A DataForSEO login is optional."
            action={
              <Button
                size="sm"
                variant={keyDone ? "outline" : "default"}
                nativeButton={false}
                render={
                  <Link
                    to="/p/$projectId/surfacr/keys"
                    params={{ projectId }}
                  />
                }
              >
                <KeyRound data-icon="inline-start" />
                {keyDone ? "Change keys" : "Add key"}
              </Button>
            }
          />
          <SetupStep
            index={2}
            done={connectionDone}
            title="Connect your site"
            body="A GitHub repo (pages arrive as pull requests), a WordPress site (Application Password), or a signed webhook."
            action={
              <Button
                size="sm"
                variant={connectionDone ? "outline" : "default"}
                nativeButton={false}
                render={
                  <Link
                    to="/p/$projectId/surfacr/connection"
                    params={{ projectId }}
                  />
                }
              >
                <Plug data-icon="inline-start" />
                {connectionDone ? "Manage" : "Connect a site"}
              </Button>
            }
          />
          <SetupStep
            index={3}
            done={false}
            title="Autopilot takes over"
            body="It starts within minutes: up to 2 pages a week, drafts or pull requests for you to check unless you turn on auto-publish."
          />
        </ol>
      </CardContent>
    </Card>
  );
}

function SetupStep({
  index,
  done,
  title,
  body,
  action,
}: {
  index: number;
  done: boolean;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-border p-3">
      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        {done ? <Check className="size-3.5 text-success" /> : null}
        Step {index}
        {done ? " (done)" : ""}
      </p>
      <p className="font-medium">{title}</p>
      <p className="text-sm text-muted-foreground">{body}</p>
      {action ? <div className="mt-auto pt-1">{action}</div> : null}
    </li>
  );
}
