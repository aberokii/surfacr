import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SIGNIN_URL, CHECKOUT_URL, LIFETIME } from "@/lib/surfacr";

const navLinks = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "Your own key", href: "/byok" },
  { label: "Blog", href: "/blogs" },
];

const compareLinks = [
  {
    label: "Surfacr vs Distribb",
    href: "/surfacr-vs-distribb",
    description: "Fewer pages, no plugin, paid once.",
  },
  {
    label: "Outrank alternative",
    href: "/outrank-alternative",
    description: "Review control and repo publishing.",
  },
  {
    label: "SEObot alternative",
    href: "/seobot-alternative",
    description: "Static files instead of a runtime API.",
  },
  {
    label: "Lifetime deal tools",
    href: "/lifetime-deal-ai-seo-tools",
    description: "One-time-price AI SEO tools compared.",
  },
];

function MenuIcon({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

function CloseIcon({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </svg>
  );
}

function ArrowRightIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Keep the page behind the open mobile menu from scrolling. The menu is
  // md:hidden, so close it at desktop widths to release the lock.
  // Lock <html>, not <body>: app.css clips overflow-x on both, so overflow on
  // <body> no longer reaches the viewport and would make <body> the sticky
  // header's scroll container, leaving the header and menu scrolled off screen.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMobileMenuOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      root.style.overflow = prevOverflow;
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#ded9d2] bg-[#f5f1ec]/95 backdrop-blur-xl">
      <div className="relative mx-auto w-full max-w-[1232px] px-6">
        <nav
          aria-label="Main navigation"
          className="flex h-16 items-center gap-10 md:h-[76px] lg:gap-14"
        >
          <Link
            to="/"
            className="text-xl font-medium tracking-[-0.04em] hover:opacity-80 transition-opacity"
          >
            Surfacr
          </Link>

          <div className="hidden items-center gap-7 md:flex">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
              >
                {item.label}
              </a>
            ))}
            <CompareDropdown />
          </div>

          <div className="ml-auto flex items-center justify-end gap-2 sm:gap-3">
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-neutral-900 transition-colors hover:bg-[#ebe5dd] md:hidden"
            >
              {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
            <a
              href={SIGNIN_URL}
              className="hidden h-9 items-center gap-2 px-2 text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900 md:inline-flex"
            >
              Sign in
            </a>
            <a
              href={CHECKOUT_URL}
              className="hidden h-9 items-center rounded-lg bg-neutral-950 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800 md:inline-flex"
            >
              Get it for ${LIFETIME.priceUsd}
            </a>
          </div>
        </nav>

        {mobileMenuOpen ? (
          <div className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-[#ded9d2] bg-[#f5f1ec] px-6 pb-8 md:hidden">
            <nav aria-label="Mobile navigation">
              {[...navLinks, ...compareLinks].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-15 items-center justify-between gap-4 border-b border-[#ded9d2] text-[24px] font-medium tracking-[-0.02em] text-neutral-900 transition-colors active:text-neutral-500"
                >
                  {item.label}
                  <span className="text-neutral-400">
                    <ArrowRightIcon />
                  </span>
                </a>
              ))}
            </nav>

            <div className="mt-8 grid gap-3">
              <a
                href={CHECKOUT_URL}
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-13 items-center justify-center rounded-xl bg-neutral-950 px-3 text-base font-medium text-white transition-colors hover:bg-neutral-800"
              >
                Get lifetime access, ${LIFETIME.priceUsd}
              </a>
              <a
                href={SIGNIN_URL}
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-13 items-center justify-center rounded-xl border border-[#ded9d2] bg-white px-3 text-base font-medium text-neutral-800 transition-colors hover:border-neutral-900"
              >
                Sign in
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}

function CompareDropdown() {
  return (
    <div className="group relative">
      <button
        type="button"
        className="inline-flex h-10 items-center text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
      >
        Compare
      </button>
      <div className="pointer-events-none absolute left-0 top-[calc(100%-2px)] z-20 w-[280px] pt-2 opacity-0 transition group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
        <div className="rounded-lg border border-[var(--color-border-subtle)] bg-white p-3 shadow-xl shadow-neutral-900/10">
          {compareLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="block rounded-md px-3 py-2.5 transition-colors hover:bg-[#f5f1ec]"
            >
              <span className="block text-sm font-semibold text-neutral-900">
                {item.label}
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-neutral-600">
                {item.description}
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
