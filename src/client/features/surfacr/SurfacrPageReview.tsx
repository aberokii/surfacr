import { useQuery, useMutation } from "@tanstack/react-query";
import { revalidateLogic } from "@tanstack/react-form";
import { Plus, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { QueryState } from "@/client/components/QueryState";
import { SafeExternalLink } from "@/client/components/SafeExternalLink";
import { useAppForm } from "@/client/components/form/useAppForm";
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
import { updateSurfacrPage } from "@/serverFunctions/surfacr";
import { updateSurfacrPageSchema } from "@/types/schemas/surfacr";
import { PageActions } from "./SurfacrPageActions";
import { Preview, SourcesCard, TrackingCard } from "./SurfacrPagePanels";
import {
  PageStatusBadge,
  TEMPLATE_LABELS,
  formatDateTime,
} from "./surfacrShared";
import {
  type SurfacrConnection,
  type SurfacrPageDetail,
  surfacrConnectionQueryOptions,
  surfacrPageQueryOptions,
  useInvalidateSurfacr,
} from "./surfacrQueries";

const editSchema = updateSurfacrPageSchema.omit({
  projectId: true,
  pageId: true,
});

const countWords = (text: string) =>
  text.trim() ? text.trim().split(/\s+/).length : 0;

export function SurfacrPageReview({
  projectId,
  pageId,
}: {
  projectId: string;
  pageId: string;
}) {
  const query = useQuery(surfacrPageQueryOptions(projectId, pageId));
  const connectionQuery = useQuery(surfacrConnectionQueryOptions(projectId));
  return (
    <QueryState query={query} errorFallback="Couldn't load this page.">
      {(detail) => (
        <PageEditor
          // Reset the form when the saved page changes underneath it.
          key={detail.page.updatedAt}
          projectId={projectId}
          detail={detail}
          connection={connectionQuery.data ?? null}
        />
      )}
    </QueryState>
  );
}

function PageEditor({
  projectId,
  detail,
  connection,
}: {
  projectId: string;
  detail: SurfacrPageDetail;
  connection: SurfacrConnection | null;
}) {
  const { page } = detail;
  const invalidate = useInvalidateSurfacr(projectId);
  const save = useMutation({
    mutationFn: (value: z.infer<typeof editSchema>) =>
      updateSurfacrPage({ data: { projectId, pageId: page.id, ...value } }),
    onSuccess: async () => {
      toast.success("Saved. The page is a draft again until you approve it.");
      await invalidate();
    },
  });
  const form = useAppForm({
    defaultValues: {
      title: page.title,
      slug: page.slug,
      metaDescription: page.metaDescription,
      answerSummary: page.answerSummary,
      bodyMarkdown: page.bodyMarkdown,
      faq: page.faq,
    },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: editSchema },
    onSubmit: ({ value }) => save.mutateAsync(value),
  });

  return (
    <div className="space-y-6">
      <PageHeaderCard detail={detail} connection={connection} />
      {page.qualityIssues.length ? (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertTitle>Quality check found issues</AlertTitle>
          <AlertDescription>
            <p>
              Autopilot never publishes a page with issues. Fix them below or
              publish it yourself if you're happy with it.
            </p>
            <ul className="mt-1 list-disc pl-5">
              {page.qualityIssues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : null}
      {page.publishError ? (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>Publishing failed</AlertTitle>
          <AlertDescription>{page.publishError}</AlertDescription>
        </Alert>
      ) : null}
      <form.Subscribe selector={(state) => state.isDirty}>
        {(isDirty) => (
          <PageActions
            projectId={projectId}
            detail={detail}
            connection={connection}
            isDirty={isDirty}
          />
        )}
      </form.Subscribe>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Edit</CardTitle>
            <CardDescription>
              Saving an edit sends the page back to draft.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form.AppForm>
              <form.Form className="space-y-4">
                <form.Subscribe selector={(state) => state.values}>
                  {(values) => (
                    <>
                      <form.AppField name="title">
                        {(field) => (
                          <field.TextField
                            label="Title"
                            description={`${values.title.length}/70 characters`}
                          />
                        )}
                      </form.AppField>
                      <form.AppField name="slug">
                        {(field) => (
                          <field.TextField
                            label="Slug"
                            className="font-mono"
                            description="Lowercase words and hyphens. Changing it after publishing changes the URL."
                          />
                        )}
                      </form.AppField>
                      <form.AppField name="metaDescription">
                        {(field) => (
                          <field.TextareaField
                            label="Meta description"
                            rows={2}
                            description={`${values.metaDescription.length}/160 characters`}
                          />
                        )}
                      </form.AppField>
                      <form.AppField name="answerSummary">
                        {(field) => (
                          <field.TextareaField
                            label="Answer summary"
                            rows={3}
                            description={`${countWords(values.answerSummary)} words (aim for 40-60). The direct answer at the top of the page.`}
                          />
                        )}
                      </form.AppField>
                    </>
                  )}
                </form.Subscribe>
                <form.AppField name="bodyMarkdown">
                  {(field) => (
                    <field.TextareaField
                      label="Body (Markdown)"
                      rows={20}
                      className="font-mono text-xs"
                    />
                  )}
                </form.AppField>
                <form.Field name="faq" mode="array">
                  {(faqField) => (
                    <div className="space-y-3">
                      <p className="text-sm font-medium">FAQ</p>
                      {faqField.state.value.map((_, index) => (
                        <div
                          // FAQ items have no id; position is their identity.
                          // oxlint-disable-next-line react/no-array-index-key
                          key={index}
                          className="space-y-2 rounded-lg border border-border p-3"
                        >
                          <form.AppField name={`faq[${index}].question`}>
                            {(field) => (
                              <field.TextField
                                label={`Question ${index + 1}`}
                              />
                            )}
                          </form.AppField>
                          <form.AppField name={`faq[${index}].answer`}>
                            {(field) => (
                              <field.TextareaField label="Answer" rows={2} />
                            )}
                          </form.AppField>
                          <Button
                            type="button"
                            size="xs"
                            variant="ghost"
                            onClick={() => faqField.removeValue(index)}
                          >
                            <Trash2 data-icon="inline-start" />
                            Remove
                          </Button>
                        </div>
                      ))}
                      {faqField.state.value.length < 10 ? (
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() =>
                            faqField.pushValue({ question: "", answer: "" })
                          }
                        >
                          <Plus data-icon="inline-start" />
                          Add question
                        </Button>
                      ) : null}
                    </div>
                  )}
                </form.Field>
                <form.SubmitButton>Save edits</form.SubmitButton>
              </form.Form>
            </form.AppForm>
          </CardContent>
        </Card>
        <form.Subscribe selector={(state) => state.values}>
          {(values) => <Preview detail={detail} values={values} />}
        </form.Subscribe>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <SourcesCard detail={detail} />
        <TrackingCard projectId={projectId} detail={detail} />
      </div>
    </div>
  );
}

function PageHeaderCard({
  detail,
  connection,
}: {
  detail: SurfacrPageDetail;
  connection: SurfacrConnection | null;
}) {
  const { page, opportunity } = detail;
  const linkClass =
    "inline-flex items-center gap-1 text-primary underline-offset-2 hover:underline";
  return (
    <Card size="sm">
      <CardContent className="space-y-2 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <PageStatusBadge status={page.status} />
          {page.live ? <Badge variant="success">Live</Badge> : null}
          <Badge variant="outline">
            {page.generatedBy === "autopilot" ? "Autopilot" : "Written by you"}
          </Badge>
          {opportunity ? (
            <Badge variant="outline">
              {TEMPLATE_LABELS[opportunity.template]}
            </Badge>
          ) : null}
        </div>
        {opportunity ? (
          <p>
            <span className="text-muted-foreground">
              Targets{" "}
              {opportunity.kind === "prompt" ? "AI prompt" : "Google search"}:
            </span>{" "}
            <span className="font-medium">{opportunity.query}</span>
          </p>
        ) : null}
        <div className="flex flex-wrap gap-4">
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
              label={page.live ? "View live page" : "Page URL (not live yet)"}
              className={linkClass}
            />
          ) : null}
          {page.publishedAt ? (
            <span className="text-muted-foreground">
              Published {formatDateTime(page.publishedAt)}
            </span>
          ) : null}
        </div>
        {!connection ? (
          <p className="text-muted-foreground">
            No site connected, so this page can only be copied or downloaded.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
