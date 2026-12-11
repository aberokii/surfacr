/**
 * Surfacr homepage. Reuses the landing canvas styles (landing-page.css) so
 * the page keeps the site's look; the copy comes from 06-offer.md.
 */

import type { ReactNode } from "react";
import { Container, IconArrowRight } from "@/components/landing-page";
import { SiteFooter } from "@/components/site-footer";
import { faqJsonLd, JsonLd } from "@/components/surfacr-article";
import {
  CHECKOUT_URL,
  CORE_FAQ,
  GUARANTEE,
  LIFETIME,
  LIFETIME_INCLUDES,
} from "@/lib/surfacr";
import "./landing-page.css";

const STEPS = [
  {
    title: "Paste your URL and your OpenRouter key",
    body: "Surfacr reads your site to learn what you sell and who you compete with. Your key pays for the AI work at OpenRouter's prices.",
  },
  {
    title: "Connect GitHub or WordPress",
    body: "A GitHub token scoped to one repo, or a WordPress Application Password. No plugin, no script, no CMS to adopt.",
  },
  {
    title: "Pick two settings",
    body: "Pull request or auto-merge. Draft or publish. That's the setup.",
  },
];

const AFTER_SETUP = [
  "Finds Google searches and AI-chatbot questions where competitors are named and you aren't",
  `Writes up to ${LIFETIME.weeklyPagesDefault} sourced pages a week, each aimed at one question`,
  "Ships each page as a pull request or a WordPress post",
  "Re-asks each page's question every month and shows whether you're cited",
  "Finds new questions on its own when the queue runs low",
];

const PLATFORMS = [
  {
    title: "SaaS sites in a GitHub repo",
    body: "Next.js, Astro, Nuxt and similar on Vercel, Cloudflare or Netlify. Each page is one Markdown, MDX or HTML file in a pull request. Your host's preview deploy shows it, and once merged it's a static page with nothing loading from us.",
  },
  {
    title: "WordPress and WooCommerce",
    body: "Published through the REST API that ships with WordPress, signed in with an Application Password you can revoke at any time. Nothing to install or update.",
  },
  {
    title: "Anything else",
    body: "A signed webhook (HMAC) posts each page as JSON with HTML and Markdown, so any stack can receive it.",
  },
];

const LEAVE_IT = [
  {
    title: "It pauses instead of failing forever",
    body: "Every failure is retried with backoff. After repeated failures, such as a revoked key or an empty balance, autopilot pauses itself and shows you why.",
  },
  {
    title: "A retired model doesn't stop it",
    body: "Your model choice comes with a fallback list. If a model disappears, Surfacr moves to the next one.",
  },
  {
    title: "Nothing on your site to update",
    body: "No plugin, no script, no runtime dependency. Pages are files in your repo or posts in your WordPress.",
  },
  {
    title: "You control the bill",
    body: "The app shows an estimated monthly cost for your settings, and a credit limit on your OpenRouter key caps it for good.",
  },
];

const WONT_DO = [
  "Charge you every month",
  "Install a plugin or a script on your site",
  "Publish 30 unreviewed articles a month",
  "Trade backlinks with other customers",
  "Promise that ChatGPT will cite you",
];

function Section({
  id,
  title,
  intro,
  children,
}: {
  id?: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="itc-section">
      <Container>
        <div className="itc-narrow">
          <h2 className="itc-display-lg">{title}</h2>
          {intro ? (
            <p className="itc-subhead itc-muted" style={{ margin: "20px 0 0" }}>
              {intro}
            </p>
          ) : null}
        </div>
        {children}
      </Container>
    </section>
  );
}

function Cards({ items }: { items: { title: string; body: string }[] }) {
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div key={item.title} className="itc-card p-5">
          <h3 className="itc-card-title">{item.title}</h3>
          <p className="itc-body-sm itc-muted" style={{ margin: "10px 0 0" }}>
            {item.body}
          </p>
        </div>
      ))}
    </div>
  );
}

export function SurfacrHome() {
  return (
    <div className="itc">
      <section className="itc-hero">
        <Container>
          <h1 className="itc-hero-title" style={{ margin: "0 auto" }}>
            Get found on Google and quoted by ChatGPT. Pay once. Nothing to
            install.
          </h1>
          <p
            className="itc-subhead itc-muted"
            style={{ margin: "24px auto 0", maxWidth: 720 }}
          >
            Surfacr finds the questions where Google and AI assistants name your
            competitors instead of you, writes a sourced page for each, and
            ships it as a GitHub pull request or a WordPress post, every week,
            on its own. ${LIFETIME.priceUsd} once. Runs on your own AI key,
            about {LIFETIME.costRange} a month.
          </p>
          <div className="itc-hero-ctas">
            <a
              href={CHECKOUT_URL}
              className="itc-btn itc-btn-primary itc-btn-lg"
            >
              Get lifetime access, ${LIFETIME.priceUsd}
              <IconArrowRight size={18} className="itc-arrow" />
            </a>
            <a
              href="/tools/ai-crawler-check"
              className="itc-btn itc-btn-secondary itc-btn-lg"
            >
              Can AI read your site? Free check
            </a>
          </div>
          <p className="itc-caption itc-subtle" style={{ marginTop: 16 }}>
            {LIFETIME.refundDays}-day refund, no questions. EUR{" "}
            {LIFETIME.priceEur} in the EU.
          </p>
        </Container>
      </section>

      <Section
        id="how-it-works"
        title="5 minutes of setup, then leave it"
        intro="Three steps, once. After that Surfacr runs on a daily schedule and does one small piece of work at a time."
      >
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="itc-card p-5">
              <span className="font-mono text-sm text-[var(--color-brand-accent)]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="itc-card-title mt-2">{step.title}</h3>
              <p
                className="itc-body-sm itc-muted"
                style={{ margin: "10px 0 0" }}
              >
                {step.body}
              </p>
            </li>
          ))}
        </ol>
        <div className="itc-card mt-4 p-5">
          <h3 className="itc-card-title">Then, on its own:</h3>
          <ul className="mt-3 grid gap-2 md:grid-cols-2">
            {AFTER_SETUP.map((item) => (
              <li key={item} className="itc-body-sm itc-muted flex gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-brand-accent)]"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section
        title="Built for the site you already have"
        intro="Nothing runs on your site, so it adds no weight to your pages and nothing for you to maintain."
      >
        <Cards items={PLATFORMS} />
      </Section>

      <Section
        title="Made to run for years without you"
        intro="A lifetime product has to keep working when nobody is watching. Surfacr depends only on stable, versioned APIs: WordPress's REST API, GitHub's REST API, signed webhooks and OpenRouter's chat API."
      >
        <Cards items={LEAVE_IT} />
      </Section>

      <Section
        title="Google first, AI answers too"
        intro={
          <>
            AI assistants still send a small share of web traffic: about 0.32%
            in 2026, against 42.75% from organic search, according to{" "}
            <a
              href="https://seranking.com/blog/ai-traffic-research-study/"
              target="_blank"
              rel="noopener noreferrer"
              className="itc-inline-link"
            >
              SE Ranking's traffic study
            </a>
            . So every page is written to rank on Google as well as to be quoted
            by ChatGPT, Perplexity, Gemini and Google's AI Overviews.
          </>
        }
      >
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="itc-card p-5">
            <h3 className="itc-card-title">What Surfacr won't do</h3>
            <ul className="mt-3 space-y-2">
              {WONT_DO.map((item) => (
                <li key={item} className="itc-body-sm itc-muted">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="itc-card p-5">
            <h3 className="itc-card-title">Customer Zero: our own site</h3>
            <p className="itc-body-sm itc-muted" style={{ margin: "10px 0 0" }}>
              We run Surfacr on this website with our own key, and log every
              page it writes, the question it targets, what it cost, and what
              happened. Ranking and citation results take weeks, and the log
              shows "no change yet" when that's the truth.
            </p>
            <a href="/customer-zero" className="itc-textlink mt-4 inline-flex">
              Read the log <IconArrowRight size={15} className="itc-arrow" />
            </a>
          </div>
        </div>
      </Section>

      <Section
        title={`$${LIFETIME.priceUsd} once. Everything included.`}
        intro="One license, no tiers, no renewals. Your OpenRouter key pays for the AI work directly, with no markup from us."
      >
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="itc-card p-6">
            <p className="text-4xl font-semibold tracking-tight">
              ${LIFETIME.priceUsd}{" "}
              <span className="text-base font-normal itc-muted">
                once (EUR {LIFETIME.priceEur} in the EU)
              </span>
            </p>
            <ul className="mt-5 space-y-2">
              {LIFETIME_INCLUDES.map((item) => (
                <li key={item} className="itc-body-sm itc-muted flex gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-brand-accent)]"
                  />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={CHECKOUT_URL} className="itc-btn itc-btn-primary">
                Get lifetime access
                <IconArrowRight size={16} className="itc-arrow" />
              </a>
              <a href="/pricing" className="itc-btn itc-btn-secondary">
                Pricing and API costs
              </a>
            </div>
          </div>
          <div className="itc-card p-6">
            <h3 className="itc-card-title">The guarantee</h3>
            {GUARANTEE.map((item) => (
              <p
                key={item.title}
                className="itc-body-sm itc-muted"
                style={{ margin: "12px 0 0" }}
              >
                <strong className="text-neutral-950">{item.title}</strong>{" "}
                {item.body}
              </p>
            ))}
            <a
              href="/refund-and-lifetime-policy"
              className="itc-textlink mt-4 inline-flex"
            >
              Refund and lifetime policy{" "}
              <IconArrowRight size={15} className="itc-arrow" />
            </a>
          </div>
        </div>
      </Section>

      <section className="itc-section">
        <Container>
          <div className="itc-faq">
            <h2 className="itc-display-lg">Questions</h2>
            <dl>
              {CORE_FAQ.map((item) => (
                <div key={item.q}>
                  <dt>{item.q}</dt>
                  <dd>{item.a}</dd>
                </div>
              ))}
            </dl>
          </div>
          <JsonLd data={faqJsonLd(CORE_FAQ)} />
        </Container>
      </section>

      <footer className="itc-footer">
        <Container>
          <div className="itc-sitefooter" style={{ padding: "48px 0 40px" }}>
            <SiteFooter />
          </div>
        </Container>
      </footer>
    </div>
  );
}
