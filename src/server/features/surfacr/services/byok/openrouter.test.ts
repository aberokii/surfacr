import { APICallError } from "ai";
import { expect, it, vi } from "vitest";
import { SurfacrKeyProblem } from "./keyProblem";
import { withModelFallback } from "./openrouter";

vi.mock("@openrouter/ai-sdk-provider", () => ({
  createOpenRouter: () => (id: string) => ({ id }),
}));

const failWith = (statusCode: number) =>
  new APICallError({
    message: `HTTP ${statusCode}`,
    url: "https://openrouter.ai/api/v1/chat/completions",
    requestBodyValues: {},
    statusCode,
  });

it("skips a retired model and answers with the next one", async () => {
  const call = vi
    .fn()
    .mockRejectedValueOnce(failWith(404))
    .mockResolvedValueOnce("written");
  await expect(
    withModelFallback("sk-or-key", ["retired/model", "working/model"], call),
  ).resolves.toBe("written");
  expect(call).toHaveBeenCalledTimes(2);
});

it("stops at a rejected key instead of trying every model", async () => {
  const call = vi.fn(async () => {
    throw failWith(401);
  });
  await expect(
    withModelFallback("sk-or-revoked", ["a/model", "b/model"], call),
  ).rejects.toBeInstanceOf(SurfacrKeyProblem);
  expect(call).toHaveBeenCalledTimes(1);
});
