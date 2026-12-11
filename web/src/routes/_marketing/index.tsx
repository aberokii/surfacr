import { createFileRoute } from "@tanstack/react-router";
import { SurfacrHome } from "@/components/surfacr-home";
import { buildPageSeo } from "@/lib/seo";

const homeTitle =
  "Surfacr - Get Found on Google and Quoted by ChatGPT, Pay Once";
const homeDescription =
  "Surfacr finds the questions where Google and AI assistants name your competitors instead of you, writes a sourced page for each, and ships it as a GitHub pull request or WordPress post. $99 once, on your own AI key, nothing to install.";

export const Route = createFileRoute("/_marketing/")({
  head: () => {
    const seo = buildPageSeo({
      title: homeTitle,
      description: homeDescription,
      path: "/",
      imageAlt: "Surfacr",
    });

    return {
      ...seo,
      links: [
        ...(seo.links ?? []),
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossOrigin: "anonymous",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap",
        },
      ],
    };
  },
  component: SurfacrHome,
});
