import { createFileRoute } from "@tanstack/react-router";
import { BuyPanel } from "@/components/surfacr-article";
import { buildPageSeo } from "@/lib/seo";

// The public log of pages Surfacr writes for this site. Add a row to ENTRIES
// each time a page ships, and update its result after the monthly check.
// Never fill in a result before the check has run.
type Entry = {
  date: string;
  page: string;
  url: string;
  question: string;
  costUsd: number | null;
  result: string;
};

const ENTRIES: Entry[] = [];

export const Route = createFileRoute("/_marketing/customer-zero")({
  head: () =>
    buildPageSeo({
      title: "Customer Zero: Surfacr on Its Own Website",
      description:
        "Every page Surfacr writes for this site, the question it targets, what it cost on our own API key, and what happened, updated monthly.",
      path: "/customer-zero",
    }),
  component: CustomerZeroPage,
});

function CustomerZeroPage() {
  return (
    <article className="mx-auto max-w-4xl text-neutral-900">
      <header className="mb-10 border-b border-[var(--color-border-subtle)] pb-8">
        <p className="text-sm font-medium text-[var(--color-brand-accent)]">
          Customer Zero
        </p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-neutral-950 md:text-5xl">
          Surfacr on its own website
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-[var(--color-brand-muted)]">
          We run Surfacr on this site with our own OpenRouter key, on the same
          settings a buyer gets. This log lists every page it writes, the
          question the page targets, what it cost, and what the monthly check
          found.
        </p>
      </header>

      <section>
        <h2 className="text-2xl font-semibold tracking-tight text-neutral-950">
          How to read this log
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-neutral-700">
          <li>
            <strong className="text-neutral-950">Cited</strong> means an AI
            assistant with web search linked to our page when asked the
            question.
          </li>
          <li>
            <strong className="text-neutral-950">Named</strong> means it
            mentioned Surfacr without linking.
          </li>
          <li>
            <strong className="text-neutral-950">No change yet</strong> means
            neither, so far. New pages usually take several weeks to be indexed
            and picked up, so expect plenty of these early on.
          </li>
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-neutral-950">
          The log
        </h2>
        {ENTRIES.length === 0 ? (
          <p className="mt-4 rounded-xl border border-[var(--color-border-subtle)] bg-white p-5 text-neutral-700">
            No entries yet. The first rows appear when Surfacr publishes its
            first page on this site, and results follow after the first monthly
            check.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--color-border-subtle)] bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border-subtle)] text-xs text-[var(--color-brand-muted)]">
                  <th className="px-4 py-3 font-medium">Published</th>
                  <th className="px-4 py-3 font-medium">Page</th>
                  <th className="px-4 py-3 font-medium">Target question</th>
                  <th className="px-4 py-3 font-medium">API cost</th>
                  <th className="px-4 py-3 font-medium">Latest check</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-subtle)]">
                {ENTRIES.map((entry) => (
                  <tr key={entry.url}>
                    <td className="px-4 py-3 text-neutral-700">{entry.date}</td>
                    <td className="px-4 py-3">
                      <a
                        href={entry.url}
                        className="font-medium underline decoration-[var(--color-brand-accent)] underline-offset-4"
                      >
                        {entry.page}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-neutral-700">
                      {entry.question}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-neutral-700">
                      {entry.costUsd === null
                        ? "Not measured"
                        : `$${entry.costUsd.toFixed(2)}`}
                    </td>
                    <td className="px-4 py-3 text-neutral-700">
                      {entry.result}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <BuyPanel />
    </article>
  );
}
