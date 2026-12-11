import { revalidateLogic } from "@tanstack/react-form";
import { useAppForm } from "@/client/components/form/useAppForm";
import { SURFACR_GITHUB_FORMATS } from "@/shared/surfacr";
import {
  githubConnectionFields,
  type SurfacrConnectionInput,
  webhookConnectionFields,
  wordpressConnectionFields,
} from "@/types/schemas/surfacr";
import type { SurfacrConnection } from "./surfacrQueries";

const FORMAT_ITEMS = SURFACR_GITHUB_FORMATS.map((format) => ({
  value: format,
  label:
    format === "md"
      ? "Markdown (.md)"
      : format === "mdx"
        ? "MDX (.mdx)"
        : "HTML fragment (.html)",
}));

type FormProps = {
  connection: SurfacrConnection | null;
  /** Resolves true when saved, false when the server reported a problem. */
  onSubmit: (input: SurfacrConnectionInput) => Promise<boolean>;
};

export function GitHubForm({ connection, onSubmit }: FormProps) {
  const github = connection?.github;
  const form = useAppForm({
    defaultValues: {
      owner: github?.owner ?? "",
      repo: github?.repo ?? "",
      branch: github?.branch ?? "",
      contentDir: github?.contentDir ?? "content/blog",
      format: github?.format ?? ("md" as const),
      urlPattern: github?.urlPattern ?? "",
      token: "",
    },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: githubConnectionFields },
    onSubmit: async ({ value, formApi }) => {
      if (await onSubmit({ kind: "github", ...value }))
        formApi.reset({ ...value, token: "" });
    },
  });
  return (
    <form.AppForm>
      <form.Form className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Each page arrives as a pull request that adds one static file to your
          repo. Nothing runs on your site, and nothing goes live until you merge
          (unless you turn on auto-merge in Autopilot).
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <form.AppField name="owner">
            {(field) => <field.TextField label="Owner" placeholder="acme" />}
          </form.AppField>
          <form.AppField name="repo">
            {(field) => (
              <field.TextField label="Repository" placeholder="website" />
            )}
          </form.AppField>
          <form.AppField name="branch">
            {(field) => (
              <field.TextField
                label="Base branch"
                placeholder="main"
                description="Leave empty to use the repo's default branch."
              />
            )}
          </form.AppField>
          <form.AppField name="format">
            {(field) => (
              <field.SelectField label="File format" items={FORMAT_ITEMS} />
            )}
          </form.AppField>
        </div>
        <form.AppField name="contentDir">
          {(field) => (
            <field.TextField
              label="Content folder"
              className="font-mono"
              placeholder="content/blog"
              description="Where your blog posts live in the repo, relative to its root."
            />
          )}
        </form.AppField>
        <form.AppField name="urlPattern">
          {(field) => (
            <field.TextField
              label="Public page URL"
              className="font-mono"
              placeholder="https://example.com/blog/{slug}"
              description="How a post's URL looks once deployed. {slug} is replaced by the page's slug. Must be on your project's domain."
            />
          )}
        </form.AppField>
        <form.AppField name="token">
          {(field) => (
            <field.TextField
              label="Fine-grained personal access token"
              type="password"
              autoComplete="off"
              data-ph-mask
              className="font-mono"
              placeholder="github_pat_..."
              description="GitHub > Settings > Developer settings > Fine-grained tokens. Give it access to this one repository with Contents: Read and write and Pull requests: Read and write. Pick a long expiry so autopilot keeps working."
            />
          )}
        </form.AppField>
        <form.SubmitButton>Save and verify</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  );
}

export function WordPressForm({ connection, onSubmit }: FormProps) {
  const wordpress = connection?.wordpress;
  const form = useAppForm({
    defaultValues: {
      siteUrl: wordpress?.siteUrl ?? "",
      username: wordpress?.username ?? "",
      appPassword: "",
    },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: wordpressConnectionFields },
    onSubmit: async ({ value, formApi }) => {
      if (await onSubmit({ kind: "wordpress", ...value }))
        formApi.reset({ ...value, appPassword: "" });
    },
  });
  return (
    <form.AppForm>
      <form.Form className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Uses the REST API built into WordPress (and WooCommerce sites). No
          plugin. Posts are saved as drafts unless you turn on auto-publish.
        </p>
        <form.AppField name="siteUrl">
          {(field) => (
            <field.TextField
              label="Site URL"
              placeholder="https://example.com"
              description="Use the exact address your site loads at, including www if it has one."
            />
          )}
        </form.AppField>
        <form.AppField name="username">
          {(field) => (
            <field.TextField label="WordPress username" autoComplete="off" />
          )}
        </form.AppField>
        <form.AppField name="appPassword">
          {(field) => (
            <field.TextField
              label="Application Password"
              type="password"
              autoComplete="off"
              data-ph-mask
              className="font-mono"
              placeholder="abcd efgh ijkl mnop qrst uvwx"
              description="In WordPress: Users > Profile > Application Passwords. Enter a name such as Surfacr and click Add. This is not your login password. Use an Editor or Administrator account."
            />
          )}
        </form.AppField>
        <form.SubmitButton>Save and verify</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  );
}

export function WebhookForm({ connection, onSubmit }: FormProps) {
  const form = useAppForm({
    defaultValues: { url: connection?.webhook?.url ?? "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: webhookConnectionFields },
    onSubmit: async ({ value }) => {
      await onSubmit({ kind: "webhook", ...value });
    },
  });
  return (
    <form.AppForm>
      <form.Form className="space-y-4">
        <p className="text-sm text-muted-foreground">
          For any other CMS or build setup. Surfacr POSTs each finished page as
          JSON (Markdown, HTML and JSON-LD), signed with HMAC-SHA256. We send a
          test ping when you save.
        </p>
        <form.AppField name="url">
          {(field) => (
            <field.TextField
              label="Endpoint URL"
              className="font-mono"
              placeholder="https://example.com/api/surfacr"
              description="Must be https. Redirects are not followed."
            />
          )}
        </form.AppField>
        <form.SubmitButton>Save and send test ping</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  );
}
