/**
 * Surfacr homepage. The hero is an all-CSS scene (surfacr-home.css): frosted
 * slabs, an arch and domes on a sea-teal canvas. Copy comes from 06-offer.md.
 */

import type { ReactNode } from "react";
import { IconArrowRight } from "@/components/landing-page";
import { SiteFooter } from "@/components/site-footer";
import { faqJsonLd, JsonLd } from "@/components/surfacr-article";
import {
  CHECKOUT_URL,
  CORE_FAQ,
  GUARANTEE,
  LIFETIME,
  LIFETIME_INCLUDES,
} from "@/lib/surfacr";
import "./surfacr-home.css";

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

function Glyph() {
  return <span aria-hidden="true" className="sfr-glyph" />;
}

function Arrow({ size = 16 }: { size?: number }) {
  return <IconArrowRight size={size} className="sfr-arrow" />;
}

function SectionHead({
  kicker,
  title,
  intro,
}: {
  kicker: string;
  title: ReactNode;
  intro?: ReactNode;
}) {
  return (
    <div className="sfr-section-head">
      <div>
        <p className="sfr-kicker">{kicker}</p>
        <h2 className="sfr-display sfr-h2" style={{ marginTop: 18 }}>
          {title}
        </h2>
      </div>
      {intro ? <p className="sfr-lede">{intro}</p> : null}
    </div>
  );
}

function Panels({
  items,
  columns,
  numbered = false,
}: {
  items: { title: string; body: string }[];
  columns: 2 | 3 | 4;
  numbered?: boolean;
}) {
  return (
    <div className={`sfr-panels sfr-panels--${columns}`}>
      {items.map((item, index) => (
        <div key={item.title} className="sfr-panel">
          {numbered ? (
            <span className="sfr-panel-num">
              {String(index + 1).padStart(2, "0")}
            </span>
          ) : null}
          <h3>{item.title}</h3>
          <p>{item.body}</p>
        </div>
      ))}
    </div>
  );
}

function HeroScene() {
  return (
    <div className="sfr-scene" aria-hidden="true">
      <div className="sfr-grid" />
      <div className="sfr-slab sfr-slab--a" />
      <div className="sfr-slab sfr-slab--b" />
      <div className="sfr-slab sfr-slab--e" />
      <div className="sfr-arch" />
      <div className="sfr-slab sfr-slab--c" />
      <div className="sfr-slab sfr-slab--d" />
      <div className="sfr-dome sfr-dome--1" />
      <div className="sfr-dome sfr-dome--2" />
      <div className="sfr-dome sfr-dome--3" />
      <div className="sfr-square sfr-square--stone" />
      <div className="sfr-square sfr-square--rose" />
    </div>
  );
}

export function SurfacrHome() {
  return (
    <div className="sfr">
      <section className="sfr-hero">
        <HeroScene />
        <div className="sfr-hero-copy">
          <h1 className="sfr-display sfr-hero-title">
            Get found on <Glyph />
            Google
            <br />
            and quoted by ChatGPT
            <br />
            Pay once
          </h1>
          <p className="sfr-hero-sub">
            Surfacr finds the questions where Google and AI assistants name your
            competitors instead of you, writes a sourced page for each, and
            ships it as a GitHub pull request or a WordPress post. Every week,
            on its own.
          </p>
          <div className="sfr-hero-ctas">
            <a href={CHECKOUT_URL} className="sfr-btn sfr-btn--solid">
              Lifetime access, ${LIFETIME.priceUsd}
              <Arrow />
            </a>
            <a
              href="/tools/ai-crawler-check"
              className="sfr-btn sfr-btn--glass"
            >
              Can AI read your site?
            </a>
          </div>
          <p className="sfr-hero-note sfr-mono">
            Once, not monthly · Your own AI key, about {LIFETIME.costRange}/mo ·{" "}
            {LIFETIME.refundDays}-day refund
          </p>
        </div>
      </section>

      <section id="how-it-works" className="sfr-section">
        <div className="sfr-wrap">
          <SectionHead
            kicker="Setup"
            title={
              <>
                Five minutes
                <br />
                then leave it
              </>
            }
            intro="Three steps, once. After that Surfacr runs on a daily schedule and does one small piece of work at a time."
          />
          <Panels items={STEPS} columns={3} numbered />
          <ol className="sfr-loop">
            {AFTER_SETUP.map((item, index) => (
              <li key={item}>
                <span>Then · {String(index + 1).padStart(2, "0")}</span>
                {item}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sfr-section">
        <div className="sfr-wrap">
          <SectionHead
            kicker="Platforms"
            title={
              <>
                Built for the site
                <br />
                you already <Glyph />
                have
              </>
            }
            intro="Nothing runs on your site, so it adds no weight to your pages and nothing for you to maintain."
          />
          <Panels items={PLATFORMS} columns={3} />
        </div>
      </section>

      <section className="sfr-section">
        <div className="sfr-wrap">
          <SectionHead
            kicker="Lifetime"
            title={
              <>
                Made to run
                <br />
                for years without you
              </>
            }
            intro="A lifetime product has to keep working when nobody is watching. Surfacr depends only on stable, versioned APIs: WordPress's REST API, GitHub's REST API, signed webhooks and OpenRouter's chat API."
          />
          <Panels items={LEAVE_IT} columns={4} />
        </div>
      </section>

      <section className="sfr-section">
        <div className="sfr-wrap">
          <SectionHead
            kicker="Honest by default"
            title={
              <>
                Google first
                <br />
                AI answers too
              </>
            }
            intro={
              <>
                AI assistants still send a small share of web traffic: about
                0.32% in 2026, against 42.75% from organic search, according to{" "}
                <a
                  href="https://seranking.com/blog/ai-traffic-research-study/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sfr-inline-link"
                >
                  SE Ranking's traffic study
                </a>
                . So every page is written to rank on Google as well as to be
                quoted by ChatGPT, Perplexity, Gemini and Google's AI Overviews.
              </>
            }
          />
          <div className="sfr-panels sfr-panels--2">
            <div className="sfr-panel">
              <h3>What Surfacr won't do</h3>
              <ul className="sfr-list sfr-list--dark sfr-list--x">
                {WONT_DO.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="sfr-panel">
              <h3>Customer Zero: our own site</h3>
              <p>
                We run Surfacr on this website with our own key, and log every
                page it writes, the question it targets, what it cost, and what
                happened. Ranking and citation results take weeks, and the log
                shows "no change yet" when that's the truth.
              </p>
              <p style={{ marginTop: 24 }}>
                <a href="/customer-zero" className="sfr-textlink">
                  Read the log <Arrow size={14} />
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="pricing" className="sfr-section">
        <div className="sfr-wrap">
          <SectionHead
            kicker="Price"
            title={
              <>
                One price
                <br />
                everything <Glyph />
                included
              </>
            }
            intro="One license, no tiers, no renewals. Your OpenRouter key pays for the AI work directly, with no markup from us."
          />
          <div className="sfr-price">
            <div className="sfr-slabcard sfr-slabcard--arch">
              <p className="sfr-display sfr-price-figure">
                ${LIFETIME.priceUsd}
                <small className="sfr-mono">ONCE</small>
              </p>
              <p style={{ margin: "4px 0 0" }}>
                EUR {LIFETIME.priceEur} in the EU. Lifetime access.
              </p>
              <ul className="sfr-list">
                {LIFETIME_INCLUDES.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div
                className="sfr-hero-ctas"
                style={{ justifyContent: "flex-start" }}
              >
                <a href={CHECKOUT_URL} className="sfr-btn sfr-btn--solid">
                  Get lifetime access <Arrow />
                </a>
                <a href="/pricing" className="sfr-btn sfr-btn--glass">
                  API costs explained
                </a>
              </div>
            </div>
            <div
              className="sfr-panel"
              style={{ padding: "clamp(28px, 4vw, 44px)" }}
            >
              <p className="sfr-kicker">The guarantee</p>
              {GUARANTEE.map((item) => (
                <p key={item.title}>
                  <strong style={{ color: "#f4f8f8", fontWeight: 500 }}>
                    {item.title}
                  </strong>{" "}
                  {item.body}
                </p>
              ))}
              <p style={{ marginTop: 28 }}>
                <a href="/refund-and-lifetime-policy" className="sfr-textlink">
                  Refund and lifetime policy <Arrow size={14} />
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sfr-section">
        <div className="sfr-wrap">
          <SectionHead kicker="FAQ" title="Questions" />
          <div className="sfr-faq">
            {CORE_FAQ.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
          <JsonLd data={faqJsonLd(CORE_FAQ)} />
        </div>
      </section>

      <section className="sfr-closing sfr-section">
        <div className="sfr-dome" aria-hidden="true" />
        <div className="sfr-wrap">
          <h2 className="sfr-display sfr-closing-title">
            Plug it in
            <br />
            <Glyph />
            leave it
          </h2>
          <div className="sfr-hero-ctas">
            <a href={CHECKOUT_URL} className="sfr-btn sfr-btn--solid">
              Get Surfacr for ${LIFETIME.priceUsd} <Arrow />
            </a>
            <a href="/byok" className="sfr-btn sfr-btn--glass">
              How your own key works
            </a>
          </div>
        </div>
      </section>

      <footer className="sfr-footer">
        <div className="sfr-wrap">
          <SiteFooter />
        </div>
      </footer>
    </div>
  );
}
