import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAppForm } from "@/client/components/form/useAppForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { updateSurfacrAutopilot } from "@/serverFunctions/surfacr";
import {
  estimateMonthlyApiCost,
  type SURFACR_PUBLISH_MODES,
  WEEKLY_CAP_MAX,
} from "@/shared/surfacr";
import { formatDateTime, formatUsdRange } from "./surfacrShared";
import { type SurfacrConnection, useInvalidateSurfacr } from "./surfacrQueries";

type PublishMode = (typeof SURFACR_PUBLISH_MODES)[number];

const CAP_ITEMS = Array.from({ length: WEEKLY_CAP_MAX }, (_, index) => ({
  value: index + 1,
  label: index === 0 ? "1 page a week" : `${index + 1} pages a week`,
}));

const PUBLISH_MODE_ITEMS: Record<
  "wordpress" | "github",
  { value: PublishMode; label: string }[]
> = {
  wordpress: [
    { value: "draft", label: "Save as a WordPress draft (you publish)" },
    { value: "publish", label: "Publish right away" },
  ],
  github: [
    { value: "draft", label: "Open a pull request (you merge)" },
    { value: "publish", label: "Open and merge the pull request" },
  ],
};

export function SurfacrAutopilotCard({
  projectId,
  connection,
  livePages,
  hasDataforseo,
}: {
  projectId: string;
  connection: SurfacrConnection;
  livePages: number;
  hasDataforseo: boolean;
}) {
  const invalidate = useInvalidateSurfacr(projectId);
  const { autopilot } = connection;
  const mutation = useMutation({
    mutationFn: (value: {
      enabled: boolean;
      weeklyPageCap: number;
      publishMode: PublishMode;
    }) => updateSurfacrAutopilot({ data: { projectId, ...value } }),
    onSuccess: async () => {
      toast.success("Autopilot settings saved");
      await invalidate();
    },
  });
  const form = useAppForm({
    defaultValues: {
      enabled: autopilot.enabled,
      weeklyPageCap: autopilot.weeklyPageCap,
      publishMode: autopilot.publishMode,
    },
    onSubmit: ({ value }) => mutation.mutateAsync(value),
  });
  const modeKind = connection.kind === "webhook" ? null : connection.kind;
  const wordpressCantPublish =
    connection.kind === "wordpress" && !connection.wordpress?.canPublish;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Autopilot</CardTitle>
        <CardDescription>
          Once a day Surfacr checks open pull requests, keeps the opportunity
          list topped up, and writes a page for your best opportunity, up to
          your weekly limit. Drafts with quality issues wait for you.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form.AppForm>
          <form.Form className="space-y-4">
            <form.AppField name="enabled">
              {(field) => (
                <field.SwitchField
                  label="Run autopilot"
                  description="On by default once a site is connected. Turning it on starts a run within 5 minutes."
                />
              )}
            </form.AppField>
            <form.AppField name="weeklyPageCap">
              {(field) => (
                <field.SelectField
                  label="Pages per week"
                  items={CAP_ITEMS}
                  description="Fewer, better pages. Two a week is a good start."
                />
              )}
            </form.AppField>
            {modeKind === null ? (
              <p className="text-sm text-muted-foreground">
                Every page is sent to your webhook. Your receiver decides when
                it goes live.
              </p>
            ) : (
              <form.AppField name="publishMode">
                {(field) => (
                  <field.SelectField
                    label={
                      modeKind === "github"
                        ? "Pull requests"
                        : "WordPress posts"
                    }
                    items={PUBLISH_MODE_ITEMS[modeKind]}
                    disabled={wordpressCantPublish}
                    description={
                      wordpressCantPublish
                        ? "This WordPress user can't publish, so posts are saved as drafts."
                        : "Reviewing each page before it goes live is the safe default."
                    }
                  />
                )}
              </form.AppField>
            )}
            <form.Subscribe selector={(state) => state.values}>
              {(values) => {
                const cost = estimateMonthlyApiCost({
                  weeklyPageCap: values.enabled ? values.weeklyPageCap : 0,
                  publishedPages: livePages,
                  hasDataforseo,
                });
                return (
                  <p className="rounded-lg bg-muted px-3 py-2 text-sm">
                    Estimated API cost on your own keys:{" "}
                    <span className="font-medium">
                      {formatUsdRange(cost)} a month
                    </span>
                    . An estimate from list prices; your OpenRouter dashboard
                    shows the real spend.
                  </p>
                );
              }}
            </form.Subscribe>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <dt className="text-muted-foreground">Next run</dt>
              <dd>
                {autopilot.enabled
                  ? formatDateTime(autopilot.nextRunAt)
                  : autopilot.pausedAt
                    ? "Paused"
                    : "Off"}
              </dd>
              <dt className="text-muted-foreground">Last run</dt>
              <dd>{formatDateTime(autopilot.lastRunAt)}</dd>
            </dl>
            {autopilot.lastError && !autopilot.pausedAt ? (
              <p className="text-sm text-destructive">
                Last run problem: {autopilot.lastError}
              </p>
            ) : null}
            <form.SubmitButton size="sm">Save autopilot</form.SubmitButton>
          </form.Form>
        </form.AppForm>
      </CardContent>
    </Card>
  );
}
