import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Markdown } from "@/client/components/Markdown";
import { SafeExternalLink } from "@/client/components/SafeExternalLink";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { ChoiceTabs, formatDateTime } from "./surfacrShared";
import type { SurfacrPageDetail } from "./surfacrQueries";

const PREVIEW_TABS = [
  { value: "page", label: "Page" },
  { value: "jsonld", label: "JSON-LD" },
] as const;

export function Preview({
  detail,
  values,
}: {
  detail: SurfacrPageDetail;
  values: {
    title: string;
    answerSummary: string;
    bodyMarkdown: string;
    faq: { question: string; answer: string }[];
  };
}) {
  const [view, setView] = useState<"page" | "jsonld">("page");
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center justify-between gap-2">
          Preview
          <ChoiceTabs items={PREVIEW_TABS} value={view} onChange={setView} />
        </CardTitle>
        <CardDescription>
          {view === "page"
            ? "Unsaved edits show here. Your site's theme styles the real page."
            : "Structured data sent with the page (from the last save)."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {view === "page" ? (
          <article className="space-y-3 text-sm">
            <h1 className="text-xl font-semibold">{values.title}</h1>
            <p className="rounded-lg bg-muted p-3">{values.answerSummary}</p>
            <Markdown>{values.bodyMarkdown}</Markdown>
            {values.faq.length ? (
              <section className="space-y-2">
                <h2 className="text-sm font-semibold">
                  Frequently asked questions
                </h2>
                {values.faq.map((item, index) => (
                  // oxlint-disable-next-line react/no-array-index-key
                  <div key={index}>
                    <h3 className="font-medium">{item.question}</h3>
                    <p className="text-muted-foreground">{item.answer}</p>
                  </div>
                ))}
              </section>
            ) : null}
          </article>
        ) : (
          <pre className="max-h-[600px] overflow-auto rounded-lg bg-muted p-3 font-mono text-xs">
            {JSON.stringify(detail.jsonLd, null, 2)}
          </pre>
        )}
      </CardContent>
    </Card>
  );
}

export function SourcesCard({ detail }: { detail: SurfacrPageDetail }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sources</CardTitle>
        <CardDescription>
          The pages the writer was allowed to cite. Check that each claim
          matches its source.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {detail.sources.length ? (
          <ul className="space-y-1 text-sm">
            {detail.sources.map((source) => (
              <li key={source.url} className="break-all">
                <SafeExternalLink
                  url={source.url}
                  label={source.title || source.url}
                  className="inline-flex items-center gap-1 text-primary underline-offset-2 hover:underline"
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No sources saved.</p>
        )}
      </CardContent>
    </Card>
  );
}

export function TrackingCard({
  projectId,
  detail,
}: {
  projectId: string;
  detail: SurfacrPageDetail;
}) {
  const { page, linkedPrompts } = detail;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Is it working?</CardTitle>
        <CardDescription>
          Once live, autopilot asks an AI assistant the target question about
          once a month and records whether your site is cited. Results take
          weeks to move; "no change yet" is a normal answer.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <p>
          Last check:{" "}
          {page.lastCheckedAt
            ? `${page.lastCheckCited ? "cited" : page.lastCheckMentioned ? "named, not cited" : "no change yet"} (${formatDateTime(page.lastCheckedAt)})`
            : page.live
              ? "not checked yet"
              : "starts after the page is live"}
        </p>
        {linkedPrompts.length ? (
          <ul className="space-y-1">
            {linkedPrompts.map((prompt) => (
              <li key={prompt.promptId}>
                Tracked prompt "{prompt.text}":{" "}
                {prompt.collectedAt
                  ? prompt.cited
                    ? "cited"
                    : prompt.mentioned
                      ? "named, not cited"
                      : "not yet"
                  : "no result yet"}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">
            For weekly checks across several AI assistants, add this question in{" "}
            <Link
              to="/p/$projectId/ai-visibility/research"
              params={{ projectId }}
              className="text-primary underline"
            >
              Prompt Research
            </Link>
            .
          </p>
        )}
      </CardContent>
    </Card>
  );
}
