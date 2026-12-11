import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { FaqList } from "@/components/surfacr-article";
import { MetaEvent, trackMetaEvent } from "@/lib/meta-pixel";
import { buildPageSeo } from "@/lib/seo";
import {
  CHECKOUT_URL,
  CORE_FAQ,
  estimateMonthlyCost,
  type FaqItem,
  GUARANTEE,
  GUARANTEE_FINE_PRINT,
  LIFETIME,
  LIFETIME_INCLUDES,
  MODEL_TIERS,
  type ModelTier,
  PRICES_CHECKED,
  THREE_YEAR_COMPARISON,
  usd,
} from "@/lib/surfacr";

export const Route = createFileRoute("/_marketing/pricing")({
  head: () =>
    buildPageSeo({
      title: "Surfacr Pricing: $99 Once, Lifetime Access",
      description:
        "One lifetime license for $99 (EUR 99 in the EU). No subscription, no tiers. Your own OpenRouter key pays for the AI work, about $1-4 a month at default settings by our estimate.",
      path: "/pricing",
    }),
  component: Pricing,
});

const PRICING_FAQ: FaqItem[] = [
  ...CORE_FAQ,
  {
    q: "How many sites can I use it on?",
    a: `Up to ${LIFETIME.sites} sites per license. If you need more, buy another license at the same price.`,
  },
  {
    q: "Is VAT included?",
    a: `In the EU the price is EUR ${LIFETIME.priceEur} including VAT. Elsewhere it's $${LIFETIME.priceUsd}; local sales tax may be added at checkout where it applies.`,
  },
  {
    q: "Why are seats sold in batches?",
    a: `We're a small team. We sell lifetime seats in batches of ${LIFETIME.batchSize} so support never falls behind. When a batch sells out, sales pause until we've answered the questions it brought. The price stays the same.`,
  },
  {
    q: "How do refunds work?",
    a: `Email us within ${LIFETIME.refundDays} days of purchase and we refund the full $${LIFETIME.priceUsd}, no questions. If Surfacr can't publish to your site within ${LIFETIME.connectGuaranteeDays} days and we can't fix it, you also get a full refund.`,
  },
];

function Pricing() {
  const [currency, setCurrency] = useState<"usd" | "eur">("usd");
  const [pagesPerWeek, setPagesPerWeek] = useState<number>(
    LIFETIME.weeklyPagesDefault,
  );
  const [tier, setTier] = useState<ModelTier>("default");
  const estimate = estimateMonthlyCost(pagesPerWeek, tier);

  return (
    <article className="text-neutral-900">
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-medium text-[var(--color-brand-accent)]">
          Pricing
        </p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-neutral-950 md:text-5xl">
          Pay once. Get found on Google and ChatGPT.
        </h1>
        <p className="mt-5 text-lg leading-8 text-[var(--color-brand-muted)]">
          One lifetime license. No subscription, no tiers, no upsells. Your own
          AI key pays for the work at the provider's price.
        </p>
      </header>

      {/* The one plan */}
      <section className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-[3fr_2fr]">
        <div className="flex flex-col rounded-xl border border-neutral-950 bg-white p-6 shadow-md">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-semibold text-neutral-950">
                {LIFETIME.name}
              </h2>
              <p className="mt-1 text-sm text-[var(--color-brand-muted)]">
                Everything Surfacr does, for as long as it runs.
              </p>
            </div>
            <div
              className="inline-flex rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-0.5"
              role="group"
              aria-label="Currency"
            >
              {(["usd", "eur"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setCurrency(value)}
                  aria-pressed={currency === value}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    currency === value
                      ? "bg-white text-neutral-950 shadow-sm"
                      : "text-neutral-600"
                  }`}
                >
                  {value.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-5 text-5xl font-semibold tabular-nums tracking-tight text-neutral-950">
            {currency === "usd"
              ? `$${LIFETIME.priceUsd}`
              : `€${LIFETIME.priceEur}`}
            <span className="ml-2 text-base font-normal text-[var(--color-brand-muted)]">
              once{currency === "eur" ? ", VAT included" : ""}
            </span>
          </p>
          <p className="mt-1 text-sm text-neutral-700">
            Plus your own OpenRouter usage, about {LIFETIME.costRange} a month
            at default settings (estimate).
          </p>
          <a
            href={CHECKOUT_URL}
            onClick={() =>
              trackMetaEvent(MetaEvent.AddToCart, {
                content_ids: ["lifetime"],
                content_name: LIFETIME.name,
                content_type: "product",
                currency: currency === "usd" ? "USD" : "EUR",
                value:
                  currency === "usd" ? LIFETIME.priceUsd : LIFETIME.priceEur,
              })
            }
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Get lifetime access
            <span aria-hidden="true" className="ml-1.5">
              &rarr;
            </span>
          </a>
          <p className="mt-2 text-center text-xs text-neutral-500">
            {LIFETIME.refundDays}-day refund, no questions
          </p>
          <ul className="mt-5 space-y-2.5 border-t border-[var(--color-border-subtle)] pt-5">
            {LIFETIME_INCLUDES.map((item) => (
              <li key={item} className="flex gap-2.5 text-sm text-neutral-700">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-brand-accent)]">
                  <span className="sr-only">Included:</span>
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--color-border-subtle)] bg-white p-5">
            <h2 className="text-sm font-semibold text-neutral-950">
              You pay separately
            </h2>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-neutral-700">
              <li>
                <strong className="text-neutral-950">OpenRouter</strong>{" "}
                (required): one key pays for writing and for checking AI
                answers.{" "}
                <a
                  href="/byok"
                  className="underline decoration-[var(--color-brand-accent)] underline-offset-4"
                >
                  Why your own key?
                </a>
              </li>
              <li>
                <strong className="text-neutral-950">DataForSEO</strong>{" "}
                (optional): real search volumes and Google's top 10. $50 minimum
                first payment; the balance doesn't expire.
              </li>
            </ul>
          </div>
          <div className="rounded-xl border border-[var(--color-border-subtle)] bg-white p-5">
            <h2 className="text-sm font-semibold text-neutral-950">
              Sold in batches of {LIFETIME.batchSize}
            </h2>
            <p className="mt-2 text-sm leading-6 text-neutral-700">
              We sell lifetime seats in batches so support never falls behind.
              When a batch sells out, sales pause until we've caught up. The
              price doesn't change.
            </p>
          </div>
        </div>
      </section>

      {/* Guarantee */}
      <section className="mx-auto mt-14 max-w-4xl">
        <h2 className="text-xl font-semibold tracking-tight text-neutral-950">
          The guarantee
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {GUARANTEE.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-[var(--color-border-subtle)] bg-white p-5"
            >
              <p className="font-medium text-neutral-950">{item.title}</p>
              <p className="mt-1.5 text-sm leading-6 text-[var(--color-brand-muted)]">
                {item.body}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-neutral-500">
          {GUARANTEE_FINE_PRINT}{" "}
          <a href="/refund-and-lifetime-policy" className="underline">
            Full policy
          </a>
        </p>
      </section>

      {/* API cost estimator */}
      <section className="mx-auto mt-14 max-w-4xl">
        <h2 className="text-xl font-semibold tracking-tight text-neutral-950">
          What you'll pay your AI provider
        </h2>
        <p className="mt-2 text-sm leading-6 text-[var(--color-brand-muted)]">
          Estimates from OpenRouter's prices on {PRICES_CHECKED}. Your bill
          depends on the model. Set a monthly credit limit on your OpenRouter
          key and it can't go higher.
        </p>
        <div className="mt-5 grid overflow-hidden rounded-xl border border-[var(--color-border-subtle)] bg-white md:grid-cols-2">
          <div className="space-y-5 border-b border-[var(--color-border-subtle)] p-5 md:border-b-0 md:border-r">
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <label
                  htmlFor="pages-per-week"
                  className="text-sm font-medium text-neutral-800"
                >
                  Pages a week
                </label>
                <span className="text-sm font-semibold tabular-nums">
                  {pagesPerWeek}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[var(--color-brand-muted)]">
                Default {LIFETIME.weeklyPagesDefault}, maximum{" "}
                {LIFETIME.weeklyPagesMax}.
              </p>
              <input
                id="pages-per-week"
                type="range"
                min={1}
                max={LIFETIME.weeklyPagesMax}
                value={pagesPerWeek}
                onChange={(e) => setPagesPerWeek(Number(e.target.value))}
                className="mt-2 h-1 w-full cursor-pointer appearance-none rounded-full bg-[var(--color-border-subtle)] accent-[var(--color-brand-accent)]"
              />
            </div>
            <div>
              <p className="text-sm font-medium text-neutral-800">
                Writing model
              </p>
              <div
                className="mt-2 inline-flex rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-1"
                role="group"
                aria-label="Writing model"
              >
                {(Object.keys(MODEL_TIERS) as ModelTier[]).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTier(value)}
                    aria-pressed={tier === value}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                      tier === value
                        ? "border border-[var(--color-border-subtle)] bg-white text-neutral-950 shadow-sm"
                        : "border border-transparent text-neutral-600"
                    }`}
                  >
                    {MODEL_TIERS[value].label}
                    <span className="block text-xs font-normal text-neutral-500">
                      {MODEL_TIERS[value].example}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="p-5">
            <p className="text-sm text-[var(--color-brand-muted)]">
              Estimated monthly API cost
            </p>
            <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight text-neutral-950">
              {usd(estimate.lowUsd)}-{usd(estimate.highUsd)}
            </p>
            <dl className="mt-5 space-y-2.5 border-t border-[var(--color-border-subtle)] pt-5 text-sm">
              <CostLine
                label={`Writing about ${estimate.pages} pages`}
                range={estimate.writingUsd}
              />
              <CostLine
                label="Finding new questions, about monthly"
                range={estimate.refreshUsd}
              />
              <CostLine
                label={`Monthly check of ${estimate.livePages} live pages`}
                range={estimate.checkUsd}
              />
            </dl>
          </div>
        </div>
      </section>

      {/* 3-year comparison */}
      <section className="mx-auto mt-14 max-w-4xl">
        <h2 className="text-xl font-semibold tracking-tight text-neutral-950">
          Three years, side by side
        </h2>
        <p className="mt-2 text-sm leading-6 text-[var(--color-brand-muted)]">
          List prices on {PRICES_CHECKED}, monthly billing. These tools do more
          volume than Surfacr; the comparison is what you'd pay, not a claim
          that the output is the same.
        </p>
        <div className="mt-5 overflow-x-auto rounded-xl border border-[var(--color-border-subtle)] bg-white">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border-subtle)] text-xs text-[var(--color-brand-muted)]">
                <th className="px-4 py-3 font-medium">Tool</th>
                <th className="px-4 py-3 font-medium">What you get</th>
                <th className="px-4 py-3 font-medium">Per month</th>
                <th className="px-4 py-3 font-medium">36 months</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-subtle)]">
              <tr className="bg-[var(--color-surface)]">
                <td className="px-4 py-3 font-medium text-neutral-950">
                  Surfacr
                </td>
                <td className="px-4 py-3 text-neutral-700">
                  Writer, publishing and monthly AI answer check
                </td>
                <td className="px-4 py-3 text-neutral-700">
                  $0 + your API usage
                </td>
                <td className="px-4 py-3 font-medium text-neutral-950">
                  $99 + about $36-145 of API usage (estimate)
                </td>
              </tr>
              {THREE_YEAR_COMPARISON.map((row) => (
                <tr key={row.name}>
                  <td className="px-4 py-3 font-medium text-neutral-950">
                    <a
                      href={row.source}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-[var(--color-brand-accent)] underline-offset-4"
                    >
                      {row.name}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-neutral-700">{row.what}</td>
                  <td className="px-4 py-3 text-neutral-700">
                    ${row.monthlyUsd}
                  </td>
                  <td className="px-4 py-3 text-neutral-950">
                    {usd(row.monthlyUsd * 36, 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-[var(--color-brand-muted)]">
          A writer plus a tracker, for example Distribb or Outrank with
          Otterly.AI, comes to about $4,500 over three years.{" "}
          <a
            href="/surfacr-vs-distribb"
            className="underline decoration-[var(--color-brand-accent)] underline-offset-4"
          >
            Full Distribb comparison
          </a>
        </p>
      </section>

      <div className="mx-auto max-w-4xl">
        <FaqList items={PRICING_FAQ} />
      </div>
    </article>
  );
}

function CostLine({
  label,
  range,
}: {
  label: string;
  range: readonly [number, number];
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-neutral-700">{label}</dt>
      <dd className="shrink-0 font-medium tabular-nums text-neutral-950">
        {usd(range[0])}-{usd(range[1])}
      </dd>
    </div>
  );
}
