import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import { ConfirmDialog } from "@/client/components/ConfirmDialog";
import { CopyButton } from "@/client/components/CopyButton";
import { QueryState } from "@/client/components/QueryState";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/client/components/ui/alert";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { Input } from "@/client/components/ui/input";
import {
  deleteSurfacrConnection,
  rotateSurfacrWebhookSecret,
  saveSurfacrConnection,
} from "@/serverFunctions/surfacr";
import type { SurfacrConnectionInput } from "@/types/schemas/surfacr";
import {
  GitHubForm,
  WebhookForm,
  WordPressForm,
} from "./SurfacrConnectionForms";
import {
  ChoiceTabs,
  CONNECTION_KIND_LABELS,
  ProblemAlert,
  connectionTarget,
  formatDateTime,
} from "./surfacrShared";
import {
  type SurfacrConnection,
  surfacrConnectionQueryOptions,
  useInvalidateSurfacr,
} from "./surfacrQueries";

type Kind = SurfacrConnectionInput["kind"];

const KIND_TABS: { value: Kind; label: string }[] = [
  { value: "github", label: "GitHub" },
  { value: "wordpress", label: "WordPress" },
  { value: "webhook", label: "Webhook" },
];

export function SurfacrConnectionPage({ projectId }: { projectId: string }) {
  const query = useQuery(surfacrConnectionQueryOptions(projectId));
  const [shownSecret, setShownSecret] = useState<string | null>(null);
  return (
    <QueryState query={query} errorFallback="Couldn't load the connection.">
      {(connection) => (
        <div className="space-y-6">
          {shownSecret ? (
            <OneTimeSecret
              secret={shownSecret}
              onDismiss={() => setShownSecret(null)}
            />
          ) : null}
          {connection ? (
            <CurrentConnection
              projectId={projectId}
              connection={connection}
              onSecret={setShownSecret}
            />
          ) : null}
          <ConnectForm
            key={connection?.kind ?? "none"}
            projectId={projectId}
            connection={connection}
            onSecret={setShownSecret}
          />
          {connection?.kind === "webhook" ? <WebhookReceiverHelp /> : null}
        </div>
      )}
    </QueryState>
  );
}

function CurrentConnection({
  projectId,
  connection,
  onSecret,
}: {
  projectId: string;
  connection: SurfacrConnection;
  onSecret: (secret: string) => void;
}) {
  const invalidate = useInvalidateSurfacr(projectId);
  const [confirming, setConfirming] = useState(false);
  const disconnect = useMutation({
    mutationFn: () => deleteSurfacrConnection({ data: { projectId } }),
    onSuccess: async () => {
      toast.success("Disconnected");
      setConfirming(false);
      await invalidate();
    },
    onError: (error) => {
      setConfirming(false);
      toast.error(getStandardErrorMessage(error, "Couldn't disconnect."));
    },
  });
  const rotate = useMutation({
    mutationFn: () => rotateSurfacrWebhookSecret({ data: { projectId } }),
    onSuccess: (result) => onSecret(result.webhookSecret),
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          {CONNECTION_KIND_LABELS[connection.kind]}
          <Badge
            variant={
              connection.status === "connected" ? "success" : "destructive"
            }
          >
            {connection.status === "connected" ? "Connected" : "Error"}
          </Badge>
        </CardTitle>
        <CardDescription className="break-all">
          {connectionTarget(connection)}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt className="text-muted-foreground">Last verified</dt>
          <dd>{formatDateTime(connection.lastVerifiedAt)}</dd>
          {connection.github ? (
            <>
              <dt className="text-muted-foreground">Folder</dt>
              <dd className="font-mono">
                {connection.github.contentDir}/&lt;slug&gt;.
                {connection.github.format}
              </dd>
              <dt className="text-muted-foreground">Page URL</dt>
              <dd className="break-all font-mono">
                {connection.github.urlPattern}
              </dd>
            </>
          ) : null}
          {connection.wordpress ? (
            <>
              <dt className="text-muted-foreground">User</dt>
              <dd>
                {connection.wordpress.username}{" "}
                {connection.wordpress.canPublish
                  ? "(can publish)"
                  : "(drafts only)"}
              </dd>
            </>
          ) : null}
        </dl>
        {connection.lastError ? (
          <p className="text-destructive">{connection.lastError}</p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {connection.kind === "webhook" ? (
            <Button
              size="sm"
              variant="outline"
              pending={rotate.isPending}
              onClick={() => rotate.mutate()}
            >
              Rotate signing secret
            </Button>
          ) : null}
          <Button
            size="sm"
            variant="destructive"
            onClick={() => setConfirming(true)}
          >
            Disconnect
          </Button>
        </div>
      </CardContent>
      {confirming ? (
        <ConfirmDialog
          title="Disconnect this site?"
          confirmLabel="Disconnect"
          destructive
          pending={disconnect.isPending}
          onConfirm={() => disconnect.mutate()}
          onClose={() => setConfirming(false)}
        >
          Autopilot stops and the saved credential is deleted. Pages already
          published stay on your site.
        </ConfirmDialog>
      ) : null}
    </Card>
  );
}

function ConnectForm({
  projectId,
  connection,
  onSecret,
}: {
  projectId: string;
  connection: SurfacrConnection | null;
  onSecret: (secret: string) => void;
}) {
  const [kind, setKind] = useState<Kind>(connection?.kind ?? "github");
  const [problem, setProblem] = useState<string | null>(null);
  const invalidate = useInvalidateSurfacr(projectId);
  const save = useMutation({
    mutationFn: (input: SurfacrConnectionInput) =>
      saveSurfacrConnection({ data: { projectId, connection: input } }),
    onSuccess: async (result) => {
      if ("problem" in result) {
        setProblem(result.problem);
        return;
      }
      setProblem(null);
      if (result.webhookSecret) onSecret(result.webhookSecret);
      toast.success("Connected and verified");
      await invalidate();
    },
  });
  const submit = async (input: SurfacrConnectionInput) => {
    const result = await save.mutateAsync(input);
    return !("problem" in result);
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {connection ? "Change the connection" : "Connect a site"}
        </CardTitle>
        <CardDescription>
          Pick where finished pages go. Surfacr checks the credentials before
          saving, keeps them encrypted, and never shows them again. Nothing is
          installed on your site.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ChoiceTabs
          items={KIND_TABS}
          value={kind}
          onChange={(next) => {
            setKind(next);
            setProblem(null);
          }}
        />
        {problem ? <ProblemAlert problem={problem} /> : null}
        {kind === "github" ? (
          <GitHubForm connection={connection} onSubmit={submit} />
        ) : kind === "wordpress" ? (
          <WordPressForm connection={connection} onSubmit={submit} />
        ) : (
          <WebhookForm connection={connection} onSubmit={submit} />
        )}
      </CardContent>
    </Card>
  );
}

function OneTimeSecret({
  secret,
  onDismiss,
}: {
  secret: string;
  onDismiss: () => void;
}) {
  return (
    <Alert variant="warning">
      <TriangleAlert />
      <AlertTitle>Store this signing secret now</AlertTitle>
      <AlertDescription className="space-y-2">
        <p>
          It is shown once. Your receiver uses it to check the
          X-Surfacr-Signature header. If you lose it, rotate it.
        </p>
        <div className="flex gap-2">
          <Input
            readOnly
            value={secret}
            aria-label="Webhook signing secret"
            className="font-mono"
            data-ph-mask
          />
          <CopyButton value={secret} successMessage="Secret copied" size="sm" />
        </div>
        <Button size="sm" variant="ghost" onClick={onDismiss}>
          I stored it
        </Button>
      </AlertDescription>
    </Alert>
  );
}

const RECEIVER_SNIPPET = `import crypto from "node:crypto";

// Read the raw body before parsing it.
export async function POST(request) {
  const body = await request.text();
  const expected =
    "sha256=" +
    crypto
      .createHmac("sha256", process.env.SURFACR_WEBHOOK_SECRET)
      .update(body)
      .digest("hex");
  const given = request.headers.get("x-surfacr-signature") ?? "";
  if (
    given.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected))
  )
    return new Response("bad signature", { status: 401 });

  const { event, page } = JSON.parse(body);
  if (event === "page.published") {
    // Save page.contentMarkdown or page.contentHtml under page.slug.
    // Idempotency-Key is the page id: a resend updates the same page.
  }
  return new Response("ok");
}`;

function WebhookReceiverHelp() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Receiving the webhook</CardTitle>
        <CardDescription>
          Events: ping (on save) and page.published. Return any 2xx to accept a
          page. Headers: X-Surfacr-Event, X-Surfacr-Delivery, Idempotency-Key
          and X-Surfacr-Signature.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex justify-end">
          <CopyButton value={RECEIVER_SNIPPET} successMessage="Copied" />
        </div>
        <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs">
          {RECEIVER_SNIPPET}
        </pre>
      </CardContent>
    </Card>
  );
}
