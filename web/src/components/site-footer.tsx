import { Link } from "@tanstack/react-router";
import { PrivacyChoicesLink } from "@/components/privacy-choices";
import { SUPPORT_EMAIL } from "@/lib/surfacr";

const columns = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "Pricing", href: "/pricing" },
      { label: "Your own AI key", href: "/byok" },
      {
        label: "Refund and lifetime policy",
        href: "/refund-and-lifetime-policy",
      },
      { label: "Customer Zero log", href: "/customer-zero" },
    ],
  },
  {
    title: "Compare",
    links: [
      { label: "Surfacr vs Distribb", href: "/surfacr-vs-distribb" },
      { label: "Outrank alternative", href: "/outrank-alternative" },
      { label: "SEObot alternative", href: "/seobot-alternative" },
      {
        label: "Lifetime deal AI SEO tools",
        href: "/lifetime-deal-ai-seo-tools",
      },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "AI crawler check", href: "/tools/ai-crawler-check" },
      { label: "Blog", href: "/blogs" },
    ],
  },
];

export function SiteFooter({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Link to="/" className="text-sm font-semibold text-neutral-900">
        Surfacr
      </Link>
      <p className="mt-1">
        Get found on Google and quoted by AI assistants. Pay once.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-8 md:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
        {columns.map((column) => (
          <div key={column.title}>
            <p className="font-semibold text-neutral-900">{column.title}</p>
            <div className="mt-2 flex flex-col gap-1.5">
              {column.links.map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        ))}

        <div>
          <p className="font-semibold text-neutral-900">Company</p>
          <div className="mt-2 flex flex-col gap-1.5">
            <a href={`mailto:${SUPPORT_EMAIL}`}>Support</a>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms-and-conditions">Terms</Link>
            <PrivacyChoicesLink />
          </div>
        </div>
      </div>
    </div>
  );
}
