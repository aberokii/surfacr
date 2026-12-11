import { beforeEach, expect, it, vi } from "vitest";
import type { EnsuredProject } from "@/middleware/ensure-user/types";
import { publicFetch } from "@/server/lib/public-fetch";
import {
  getOptionalEnvValue,
  isHostedServerAuthMode,
} from "@/server/lib/runtime-env";
import { SurfacrRepository } from "../repositories/SurfacrRepository";
import { SurfacrConnectionService } from "./SurfacrConnectionService";

const { testDb } = await vi.hoisted(async () => {
  const { createAiVisibilityTestDb } =
    await import("@/server/features/ai-visibility/aiVisibilityTestDb");
  return { testDb: await createAiVisibilityTestDb() };
});
vi.mock("cloudflare:workers", () => ({ env: { DATABASE_PROVIDER: "d1" } }));
vi.mock("@/db", () => ({ db: testDb.db }));
vi.mock("@/db/runBatch", () => ({ runBatch: testDb.runBatch }));
vi.mock("@/server/lib/runtime-env", () => ({
  getOptionalEnvValue: vi.fn(),
  isHostedServerAuthMode: vi.fn(),
}));
vi.mock("@/server/lib/audit/url-policy", () => ({
  normalizeAndValidateStartUrl: async (url: string) => url,
}));
vi.mock("@/server/lib/public-fetch", () => ({ publicFetch: vi.fn() }));

const PASSWORD = "abcd efgh ijkl mnop qrst uvwx";
const project: EnsuredProject = {
  id: "project",
  organizationId: "organization",
  name: "OpenSEO",
  brandName: null,
  domain: "openseo.so",
  locationCode: 2840,
  languageCode: "en",
  createdAt: "2026-01-01",
  archivedAt: null,
  aiResearchKeywords: null,
  indexnowKey: null,
};
const wordpress = {
  kind: "wordpress" as const,
  siteUrl: "https://blog.openseo.so",
  username: "editor",
  appPassword: PASSWORD,
};
const wpUser = (status: number) =>
  new Response(
    JSON.stringify({ capabilities: { edit_posts: true, publish_posts: true } }),
    { status },
  );

beforeEach(async () => {
  await testDb.seedProject();
  vi.mocked(getOptionalEnvValue).mockResolvedValue("k".repeat(32));
  vi.mocked(isHostedServerAuthMode).mockResolvedValue(false);
  vi.mocked(publicFetch).mockResolvedValue(wpUser(200));
});

it("never returns or stores the secret in plain text", async () => {
  const saved = await SurfacrConnectionService.saveConnection(
    project,
    wordpress,
  );

  expect(saved).toMatchObject({
    connection: { kind: "wordpress", wordpress: { canPublish: true } },
  });
  expect(JSON.stringify(saved)).not.toContain(PASSWORD);
  const row = await SurfacrRepository.getConnection(project.id);
  expect(row?.secretCiphertext).not.toContain(PASSWORD);
});

it("explains a refused login without echoing the password", async () => {
  vi.mocked(publicFetch).mockResolvedValue(wpUser(401));

  const result = await SurfacrConnectionService.saveConnection(
    project,
    wordpress,
  );

  expect("problem" in result && result.problem).toContain("401");
  expect(JSON.stringify(result)).not.toContain(PASSWORD);
  expect(await SurfacrRepository.getConnection(project.id)).toBeNull();
});

it("refuses to save without SURFACR_SECRET_KEY", async () => {
  vi.mocked(getOptionalEnvValue).mockResolvedValue(undefined);

  await expect(
    SurfacrConnectionService.saveConnection(project, wordpress),
  ).rejects.toMatchObject({ code: "AUTH_CONFIG_MISSING" });
  expect(publicFetch).not.toHaveBeenCalled();
});

it("limits a hosted lifetime license to 3 connected sites", async () => {
  vi.mocked(isHostedServerAuthMode).mockResolvedValue(true);
  // A Response body reads once, so each verification gets a fresh one.
  vi.mocked(publicFetch).mockImplementation(async () => wpUser(200));
  await testDb.client.executeMultiple(`
    INSERT INTO projects (id, organization_id, name, domain) VALUES
      ('site-1', 'organization', 'One', 'openseo.so'),
      ('site-2', 'organization', 'Two', 'openseo.so'),
      ('site-3', 'organization', 'Three', 'openseo.so');
  `);
  for (const id of ["site-1", "site-2", "site-3"])
    expect(
      await SurfacrConnectionService.saveConnection(
        { ...project, id },
        wordpress,
      ),
    ).toHaveProperty("connection");

  const fourth = await SurfacrConnectionService.saveConnection(
    project,
    wordpress,
  );

  expect("problem" in fourth && fourth.problem).toContain("3 sites");
  expect(await SurfacrRepository.getConnection(project.id)).toBeNull();
});
