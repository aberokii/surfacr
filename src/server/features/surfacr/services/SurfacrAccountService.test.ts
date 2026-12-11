import { beforeEach, expect, it, vi } from "vitest";
import { isHostedServerAuthMode } from "@/server/lib/runtime-env";
import { SurfacrAccountRepository } from "../repositories/SurfacrAccountRepository";
import { SurfacrAccountService } from "./SurfacrAccountService";

const { testDb } = await vi.hoisted(async () => {
  const { createAiVisibilityTestDb } =
    await import("@/server/features/ai-visibility/aiVisibilityTestDb");
  return { testDb: await createAiVisibilityTestDb() };
});
vi.mock("cloudflare:workers", () => ({ env: { DATABASE_PROVIDER: "d1" } }));
vi.mock("@/db", () => ({ db: testDb.db }));
vi.mock("@/db/runBatch", () => ({ runBatch: testDb.runBatch }));
vi.mock("@/server/lib/runtime-env", () => ({
  getOptionalEnvValue: async () => "k".repeat(32),
  isHostedServerAuthMode: vi.fn(),
}));

const KEY = "sk-or-v1-buyer-secret-1234";
const fetchMock = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetchMock);

beforeEach(async () => {
  await testDb.seedProject();
  vi.mocked(isHostedServerAuthMode).mockResolvedValue(true);
  fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
});

it("verifies and saves the buyer's key without ever returning it", async () => {
  const saved = await SurfacrAccountService.saveKeys("organization", {
    openrouterKey: KEY,
  });

  expect(saved).toMatchObject({
    account: { openrouter: { saved: true, hint: "1234" } },
  });
  expect(JSON.stringify(saved)).not.toContain(KEY);
  const row = await SurfacrAccountRepository.getAccount("organization");
  expect(row?.openrouterKeyCiphertext).not.toContain(KEY);
});

it("saves nothing when OpenRouter rejects the key", async () => {
  fetchMock.mockResolvedValue(new Response("{}", { status: 401 }));

  const result = await SurfacrAccountService.saveKeys("organization", {
    openrouterKey: KEY,
  });

  expect(result).toHaveProperty("problem");
  expect(JSON.stringify(result)).not.toContain(KEY);
  expect(await SurfacrAccountRepository.getAccount("organization")).toBeNull();
});

it("opens hosted Surfacr only after the lifetime purchase", async () => {
  await expect(
    SurfacrAccountService.assertAccess("organization"),
  ).rejects.toMatchObject({ code: "PAYMENT_REQUIRED" });

  await SurfacrAccountRepository.grantLifetime("organization", "order_1");

  await expect(
    SurfacrAccountService.assertAccess("organization"),
  ).resolves.toBeUndefined();
});
