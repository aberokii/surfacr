import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/client/components/ConfirmDialog";
import { CopyButton } from "@/client/components/CopyButton";
import { Button } from "@/client/components/ui/button";
import { Card, CardContent } from "@/client/components/ui/card";
import { downloadFile } from "@/client/lib/download";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import {
  approveSurfacrPage,
  deleteSurfacrPage,
  publishSurfacrPage,
  refreshSurfacrPageStatus,
} from "@/serverFunctions/surfacr";
import { publishLabel } from "./surfacrShared";
import {
  type SurfacrConnection,
  type SurfacrPageDetail,
  useInvalidateSurfacr,
} from "./surfacrQueries";

export function PageActions({
  projectId,
  detail,
  connection,
  isDirty,
}: {
  projectId: string;
  detail: SurfacrPageDetail;
  connection: SurfacrConnection | null;
  isDirty: boolean;
}) {
  const { page } = detail;
  const invalidate = useInvalidateSurfacr(projectId);
  const navigate = useNavigate();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const pageInput = { projectId, pageId: page.id };
  const approve = useMutation({
    mutationFn: () => approveSurfacrPage({ data: pageInput }),
    onSuccess: async () => {
      toast.success("Approved");
      await invalidate();
    },
  });
  const publish = useMutation({
    mutationFn: () =>
      publishSurfacrPage({
        data: { ...pageInput, approveAndPublish: page.status === "draft" },
      }),
    onSuccess: async (result) => {
      if (result.status === "failed")
        toast.error(result.publishError ?? "Publishing failed");
      else toast.success("Sent");
      await invalidate();
    },
  });
  const refresh = useMutation({
    mutationFn: () => refreshSurfacrPageStatus({ data: pageInput }),
    onSuccess: async (result) => {
      toast.success(
        result.live ? "Merged. The page is live." : "Not merged yet.",
      );
      await invalidate();
    },
  });
  const remove = useMutation({
    mutationFn: () => deleteSurfacrPage({ data: pageInput }),
    onSuccess: async () => {
      toast.success("Draft deleted");
      await invalidate();
      void navigate({
        to: "/p/$projectId/surfacr/pages",
        params: { projectId },
        search: {},
      });
    },
    onError: (error) => {
      setConfirmingDelete(false);
      toast.error(getStandardErrorMessage(error, "Couldn't delete."));
    },
  });
  const target = publishLabel(connection);
  const canPublish =
    target !== null &&
    (page.status === "draft" ||
      page.status === "approved" ||
      page.status === "failed" ||
      page.status === "published");
  const busy = approve.isPending || publish.isPending || isDirty;
  const file = detail.file ?? {
    format: "md" as const,
    content: detail.markdownFile,
  };
  const htmlWithJsonLd = `${detail.previewHtml}\n<script type="application/ld+json">${JSON.stringify(detail.jsonLd)}</script>`;

  return (
    <Card size="sm">
      <CardContent className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {page.status === "draft" || page.status === "failed" ? (
            <Button
              size="sm"
              variant="outline"
              pending={approve.isPending}
              disabled={busy}
              onClick={() => approve.mutate()}
            >
              Approve
            </Button>
          ) : null}
          {canPublish && target ? (
            <Button
              size="sm"
              pending={publish.isPending}
              disabled={busy}
              onClick={() => publish.mutate()}
            >
              {page.status === "published"
                ? `Update: ${target}`
                : page.status === "draft"
                  ? `Approve and ${target.charAt(0).toLowerCase()}${target.slice(1)}`
                  : target}
            </Button>
          ) : null}
          {page.prNumber && !page.live ? (
            <Button
              size="sm"
              variant="outline"
              pending={refresh.isPending}
              onClick={() => refresh.mutate()}
            >
              Check pull request
            </Button>
          ) : null}
          <CopyButton
            value={detail.markdownFile}
            successMessage="Markdown copied"
            label="Copy Markdown"
            size="sm"
          />
          <CopyButton
            value={htmlWithJsonLd}
            successMessage="HTML copied"
            label="Copy HTML"
            size="sm"
          />
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              downloadFile(
                file.content,
                `${page.slug}.${file.format}`,
                file.format === "html" ? "text/html" : "text/markdown",
              )
            }
          >
            <Download data-icon="inline-start" />
            Download .{file.format}
          </Button>
          {page.status !== "published" ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirmingDelete(true)}
            >
              <Trash2 data-icon="inline-start" />
              Delete draft
            </Button>
          ) : null}
        </div>
        {isDirty ? (
          <p className="text-sm text-muted-foreground">
            Save your edits before approving or publishing.
          </p>
        ) : null}
      </CardContent>
      {confirmingDelete ? (
        <ConfirmDialog
          title="Delete this draft?"
          confirmLabel="Delete"
          destructive
          pending={remove.isPending}
          onConfirm={() => remove.mutate()}
          onClose={() => setConfirmingDelete(false)}
        >
          The draft and its edits are deleted. The opportunity stays, so you can
          write it again later.
        </ConfirmDialog>
      ) : null}
    </Card>
  );
}
