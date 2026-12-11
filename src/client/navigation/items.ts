import {
  Bookmark,
  KeyRound,
  Lightbulb,
  Plug,
  Rocket,
  Bot,
  Brain,
  ChartLine,
  ClipboardCheck,
  FileText,
  Globe,
  LayoutDashboard,
  Link2,
  MapPin,
  MessageSquare,
  Search,
  TrendingUp,
} from "lucide-react";
import { linkOptions } from "@tanstack/react-router";
import { GoogleGlyphMuted } from "@/client/features/gsc/GoogleGlyph";

const projectNavItems = [
  {
    to: "/p/$projectId/surfacr" as const,
    label: "Surfacr",
    icon: Rocket,
    activeOptions: { exact: true, includeSearch: false },
  },
  {
    to: "/p/$projectId/surfacr/opportunities" as const,
    label: "Opportunities",
    icon: Lightbulb,
  },
  {
    to: "/p/$projectId/surfacr/pages" as const,
    label: "Pages",
    icon: FileText,
    // Also active on a page's review screen.
    activeOptions: { includeSearch: false },
  },
  {
    to: "/p/$projectId/surfacr/connection" as const,
    label: "Connection",
    icon: Plug,
  },
  {
    to: "/p/$projectId/surfacr/keys" as const,
    label: "API Keys",
    icon: KeyRound,
  },
  {
    to: "/p/$projectId" as const,
    label: "Dashboard",
    icon: LayoutDashboard,
    // Without exact matching, the index path is a prefix of every project
    // route and the Dashboard item would render active everywhere.
    activeOptions: { exact: true, includeSearch: false },
  },
  {
    to: "/p/$projectId/keywords" as const,
    label: "Keyword Research",
    icon: Search,
  },
  {
    to: "/p/$projectId/saved" as const,
    label: "Saved Keywords",
    icon: Bookmark,
  },
  {
    to: "/p/$projectId/rank-tracking" as const,
    label: "Rank Tracking",
    icon: TrendingUp,
  },
  {
    to: "/p/$projectId/local-seo" as const,
    label: "Local SEO",
    icon: MapPin,
  },
  {
    to: "/p/$projectId/search-performance" as const,
    label: "GSC Insights",
    icon: GoogleGlyphMuted,
  },
  {
    to: "/p/$projectId/domain" as const,
    label: "Domain Overview",
    icon: Globe,
  },
  {
    to: "/p/$projectId/backlinks" as const,
    label: "Backlinks",
    icon: Link2,
  },
  {
    to: "/p/$projectId/audit" as const,
    label: "Site Audit",
    icon: ClipboardCheck,
  },
  {
    to: "/p/$projectId/ai-visibility" as const,
    label: "Prompt Tracking",
    icon: ChartLine,
    activeOptions: { exact: true, includeSearch: false },
  },
  {
    to: "/p/$projectId/ai-visibility/research" as const,
    label: "Prompt Research",
    icon: Search,
  },
  {
    to: "/p/$projectId/prompt-explorer" as const,
    label: "Prompt Explorer",
    icon: MessageSquare,
  },
  {
    to: "/p/$projectId/reports" as const,
    label: "Reports",
    icon: FileText,
  },
  {
    to: "/p/$projectId/context" as const,
    label: "Context",
    icon: Brain,
  },
] as const;

// Project-independent. Rendered inside the project "AI Tools" group when a project
// is selected, and on its own (connectNavGroup) when none is.
const aiNavItem = linkOptions({
  to: "/ai" as const,
  label: "Agent setup",
  icon: Bot,
});

// Shown only when no project is selected; with a project, Agent setup lives in
// the "AI Tools" group below.
export const connectNavGroup = {
  label: "AI Tools",
  items: [aiNavItem],
};

function getProjectNavItems(projectId: string) {
  return linkOptions(
    projectNavItems.map((item) => ({
      ...item,
      params: { projectId },
      search: {},
    })),
  );
}

// Grouped by scope: "My Site" is the project's own domain (tracked data),
// "Research" is point-at-anything lookup tools.
export function getProjectNavGroups(projectId: string) {
  const all = getProjectNavItems(projectId);
  const byPath = (path: (typeof projectNavItems)[number]["to"]) =>
    all.find((i) => i.to === path)!;

  // Surfacr first. Domain Overview, Backlinks, Rank Tracking, Local SEO, Site
  // Audit, Saved Keywords, Prompt Explorer and Reports are left out of the
  // navigation; their routes still load by URL.
  return [
    {
      label: "Surfacr",
      items: [
        byPath("/p/$projectId/surfacr"),
        byPath("/p/$projectId/surfacr/opportunities"),
        byPath("/p/$projectId/surfacr/pages"),
        byPath("/p/$projectId/surfacr/connection"),
        byPath("/p/$projectId/surfacr/keys"),
      ],
    },
    {
      label: "AI Visibility",
      items: [
        byPath("/p/$projectId/ai-visibility/research"),
        byPath("/p/$projectId/ai-visibility"),
      ],
    },
    {
      label: "Research",
      items: [byPath("/p/$projectId/keywords")],
    },
    {
      label: "My Site",
      items: [
        byPath("/p/$projectId/search-performance"),
        byPath("/p/$projectId/context"),
      ],
    },
    {
      label: "Overview",
      items: [byPath("/p/$projectId"), aiNavItem],
    },
  ];
}

export const dataforseoHelpLinkOptions = linkOptions({
  to: "/help/dataforseo-api-key",
});
