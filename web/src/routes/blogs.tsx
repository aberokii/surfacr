import { createFileRoute, Outlet } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";

export const Route = createFileRoute("/blogs")({
  component: BlogsLayout,
});

function BlogsLayout() {
  return (
    <main className="min-h-screen bg-[var(--color-surface)] text-neutral-950">
      <SiteHeader />
      <Outlet />
    </main>
  );
}
