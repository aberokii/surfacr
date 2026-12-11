import { createHmac } from "node:crypto";
import { beforeEach, expect, it, vi } from "vitest";
import { publicFetch } from "@/server/lib/public-fetch";
import { deliverWebhook } from "./webhook";

vi.mock("@/server/lib/audit/url-policy", () => ({
  normalizeAndValidateStartUrl: async (url: string) => url,
}));
vi.mock("@/server/lib/public-fetch", () => ({ publicFetch: vi.fn() }));

const delivery = {
  url: "https://hooks.example.com/surfacr",
  secret: "a".repeat(64),
  event: "page.published" as const,
  idempotencyKey: "page-1",
  payload: { page: { id: "page-1", title: "Stripe vs Paddle" } },
};

beforeEach(() => {
  vi.mocked(publicFetch).mockResolvedValue(new Response(null, { status: 204 }));
});

it("signs the exact body it sends with HMAC-SHA256", async () => {
  await deliverWebhook(delivery);
  const [, init] = vi.mocked(publicFetch).mock.calls[0];
  const body = typeof init?.body === "string" ? init.body : "";
  const headers = new Headers(init?.headers);
  expect(headers.get("x-surfacr-signature")).toBe(
    `sha256=${createHmac("sha256", delivery.secret).update(body).digest("hex")}`,
  );
  expect(init?.redirect).toBe("manual");
});

it("fails on a redirect instead of following it", async () => {
  vi.mocked(publicFetch).mockResolvedValue(
    new Response(null, {
      status: 301,
      headers: { location: "http://169.254.169.254/latest" },
    }),
  );
  await expect(deliverWebhook(delivery)).rejects.toThrow(/redirects/);
  expect(publicFetch).toHaveBeenCalledTimes(1);
});
