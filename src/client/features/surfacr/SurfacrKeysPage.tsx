import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { revalidateLogic } from "@tanstack/react-form";
import { toast } from "sonner";
import { z } from "zod";
import { QueryState } from "@/client/components/QueryState";
import { useAppForm } from "@/client/components/form/useAppForm";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import {
  removeSurfacrOpenRouterKey,
  saveSurfacrKeys,
} from "@/serverFunctions/surfacr";
import type { SaveSurfacrKeysInput } from "@/types/schemas/surfacr";
import { ProblemAlert, formatDateTime } from "./surfacrShared";
import {
  type SurfacrAccount,
  surfacrAccountQueryOptions,
  useInvalidateSurfacr,
} from "./surfacrQueries";

const MODEL_ID = /^[A-Za-z0-9._\-/:]*$/;

const openrouterSchema = z.object({
  openrouterKey: z.string().trim().min(10, "Paste the whole key."),
});
const dataforseoSchema = z.object({
  login: z.string().trim().min(1, "Enter your DataForSEO login."),
  password: z.string().trim().min(1, "Enter your DataForSEO API password."),
});
const modelSchema = z.object({
  writerModel: z
    .string()
    .trim()
    .max(120)
    .regex(
      MODEL_ID,
      "Use an OpenRouter model id like google/gemini-2.5-flash.",
    ),
});

/**
 * Saves keys and turns a problem the buyer can fix (a rejected key) into an
 * inline message. Nothing is saved when a key fails its check.
 */
function useSaveKeys(projectId: string) {
  const invalidate = useInvalidateSurfacr(projectId);
  const [problem, setProblem] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: (keys: SaveSurfacrKeysInput) =>
      saveSurfacrKeys({ data: { projectId, ...keys } }),
    onSuccess: async (result) => {
      if (result.problem !== undefined) {
        setProblem(result.problem);
        return;
      }
      setProblem(null);
      toast.success("Saved and verified");
      await invalidate();
    },
  });
  return { mutation, problem };
}

export function SurfacrKeysPage({ projectId }: { projectId: string }) {
  const query = useQuery(surfacrAccountQueryOptions(projectId));
  return (
    <QueryState query={query} errorFallback="Couldn't load your API keys.">
      {(account) => (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <OpenRouterCard projectId={projectId} account={account} />
            <ModelCard projectId={projectId} account={account} />
          </div>
          <DataforseoCard projectId={projectId} account={account} />
        </div>
      )}
    </QueryState>
  );
}

function SavedLine({
  saved,
  label,
  verifiedAt,
}: {
  saved: boolean;
  label: string;
  verifiedAt: string | null;
}) {
  return saved ? (
    <p className="flex flex-wrap items-center gap-2 text-sm">
      <Badge variant="success">Saved</Badge>
      <span className="font-mono">{label}</span>
      <span className="text-muted-foreground">
        verified {formatDateTime(verifiedAt)}
      </span>
    </p>
  ) : (
    <p className="text-sm">
      <Badge variant="outline">Not added</Badge>
    </p>
  );
}

function OpenRouterCard({
  projectId,
  account,
}: {
  projectId: string;
  account: SurfacrAccount;
}) {
  const { mutation, problem } = useSaveKeys(projectId);
  const invalidate = useInvalidateSurfacr(projectId);
  const remove = useMutation({
    mutationFn: () => removeSurfacrOpenRouterKey({ data: { projectId } }),
    onSuccess: async () => {
      toast.success(
        "OpenRouter key removed. Autopilot waits until you add one.",
      );
      await invalidate();
    },
  });
  const form = useAppForm({
    defaultValues: { openrouterKey: "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: openrouterSchema },
    onSubmit: async ({ value, formApi }) => {
      const result = await mutation.mutateAsync(value);
      if (result.problem === undefined) formApi.reset();
    },
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle>OpenRouter key (required)</CardTitle>
        <CardDescription>
          One key pays for writing pages and for asking AI assistants which
          sites they cite. Create it at openrouter.ai under Keys, add a few
          dollars of credit, and set a monthly credit limit on the key if you
          want a hard cap. We check the key with OpenRouter before saving and
          never show it again.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <SavedLine
          saved={account.openrouter.saved}
          label={`...${account.openrouter.hint ?? ""}`}
          verifiedAt={account.openrouter.verifiedAt}
        />
        {problem ? <ProblemAlert problem={problem} /> : null}
        <form.AppForm>
          <form.Form className="space-y-3">
            <form.AppField name="openrouterKey">
              {(field) => (
                <field.TextField
                  label={
                    account.openrouter.saved ? "Replace key" : "OpenRouter key"
                  }
                  type="password"
                  autoComplete="off"
                  data-ph-mask
                  className="font-mono"
                  placeholder="sk-or-v1-..."
                />
              )}
            </form.AppField>
            <div className="flex flex-wrap gap-2">
              <form.SubmitButton size="sm">Save and verify</form.SubmitButton>
              {account.openrouter.saved ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  pending={remove.isPending}
                  onClick={() => remove.mutate()}
                >
                  Remove key
                </Button>
              ) : null}
            </div>
          </form.Form>
        </form.AppForm>
      </CardContent>
    </Card>
  );
}

function ModelCard({
  projectId,
  account,
}: {
  projectId: string;
  account: SurfacrAccount;
}) {
  const { mutation, problem } = useSaveKeys(projectId);
  const form = useAppForm({
    defaultValues: { writerModel: account.writerModel ?? "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: modelSchema },
    onSubmit: async ({ value }) => {
      const writerModel = value.writerModel.trim();
      await mutation.mutateAsync({ writerModel: writerModel || null });
    },
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle>Writing model (optional)</CardTitle>
        <CardDescription>
          Leave empty to use the defaults. If a model is retired or fails,
          Surfacr moves to the next one in this list, so autopilot keeps
          running: {account.defaultWriterModels.join(", ")}.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {problem ? <ProblemAlert problem={problem} /> : null}
        <form.AppForm>
          <form.Form className="space-y-3">
            <form.AppField name="writerModel">
              {(field) => (
                <field.TextField
                  label="OpenRouter model id"
                  className="font-mono"
                  placeholder={account.defaultWriterModels[0]}
                />
              )}
            </form.AppField>
            <form.SubmitButton size="sm">Save model</form.SubmitButton>
          </form.Form>
        </form.AppForm>
      </CardContent>
    </Card>
  );
}

function DataforseoCard({
  projectId,
  account,
}: {
  projectId: string;
  account: SurfacrAccount;
}) {
  const { mutation, problem } = useSaveKeys(projectId);
  const form = useAppForm({
    defaultValues: { login: account.dataforseo.login ?? "", password: "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: dataforseoSchema },
    onSubmit: async ({ value, formApi }) => {
      const result = await mutation.mutateAsync({ dataforseo: value });
      if (result.problem === undefined)
        formApi.reset({ ...value, password: "" });
    },
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle>DataForSEO login (optional)</CardTitle>
        <CardDescription>
          Adds real Google search volumes, keyword difficulty and the current
          top 10 results to research and briefs, for well under a dollar a month
          at the default pace. Without it, Surfacr researches with your
          OpenRouter key and live web search, and volumes show as unknown. Use
          the API login and API password from the DataForSEO dashboard, not your
          account password.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <SavedLine
          saved={account.dataforseo.saved}
          label={account.dataforseo.login ?? ""}
          verifiedAt={account.dataforseo.verifiedAt}
        />
        {problem ? <ProblemAlert problem={problem} /> : null}
        <form.AppForm>
          <form.Form className="space-y-3">
            <form.AppField name="login">
              {(field) => (
                <field.TextField label="API login" autoComplete="off" />
              )}
            </form.AppField>
            <form.AppField name="password">
              {(field) => (
                <field.TextField
                  label="API password"
                  type="password"
                  autoComplete="off"
                  data-ph-mask
                />
              )}
            </form.AppField>
            <div className="flex flex-wrap gap-2">
              <form.SubmitButton size="sm">Save and verify</form.SubmitButton>
              {account.dataforseo.saved ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  pending={mutation.isPending}
                  onClick={() => mutation.mutate({ dataforseo: null })}
                >
                  Remove
                </Button>
              ) : null}
            </div>
          </form.Form>
        </form.AppForm>
      </CardContent>
    </Card>
  );
}
