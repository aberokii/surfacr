import { AppError } from "@/server/lib/errors";
import { isHostedServerAuthMode } from "@/server/lib/runtime-env";
import { SURFACR_WRITER_MODELS } from "@/shared/surfacr";
import type { SaveSurfacrKeysInput } from "@/types/schemas/surfacr";
import { SurfacrAccountRepository as accounts } from "../repositories/SurfacrAccountRepository";
import { SurfacrRepository as repo } from "../repositories/SurfacrRepository";
import { verifyDataforseoKey, type DataforseoKey } from "./byok/dataforseo";
import { SurfacrKeyProblem } from "./byok/keyProblem";
import { verifyOpenRouterKey } from "./byok/openrouter";
import { openSecret, sealSecret } from "./connectionSecrets";

// Access (the one-time lifetime purchase) and the buyer's own API keys.

/**
 * The single entitlement check. Hosted Surfacr is sold only as a one-time
 * lifetime deal; self-hosted deployments are ungated by design.
 */
async function hasAccess(organizationId: string) {
  if (!(await isHostedServerAuthMode())) return true;
  return !!(await accounts.getAccount(organizationId))?.lifetimeGrantedAt;
}

async function assertAccess(organizationId: string) {
  if (!(await hasAccess(organizationId)))
    throw new AppError(
      "PAYMENT_REQUIRED",
      "Surfacr needs the lifetime deal for this account.",
    );
}

/**
 * What the client may see. There is no key field: keys never leave the
 * server. The hint is the key's last four characters.
 */
async function getAccountSummary(organizationId: string) {
  const row = await accounts.getAccount(organizationId);
  return {
    hasAccess: await hasAccess(organizationId),
    openrouter: {
      saved: !!row?.openrouterKeyCiphertext,
      hint: row?.openrouterKeyHint ?? null,
      verifiedAt: row?.openrouterVerifiedAt ?? null,
    },
    dataforseo: {
      saved: !!row?.dataforseoPasswordCiphertext,
      login: row?.dataforseoLogin ?? null,
      verifiedAt: row?.dataforseoVerifiedAt ?? null,
    },
    writerModel: row?.writerModel ?? null,
    defaultWriterModels: [...SURFACR_WRITER_MODELS],
  };
}

/**
 * Verifies each key given before saving it; a key left out is kept, and an
 * empty string removes it (DataForSEO is optional). A key that fails the
 * check comes back as a problem the buyer can fix, and nothing is saved.
 */
async function saveKeys(organizationId: string, input: SaveSurfacrKeysInput) {
  const now = new Date().toISOString();
  const values: Parameters<typeof accounts.saveAccount>[1] = {};
  try {
    if (input.openrouterKey) {
      await verifyOpenRouterKey(input.openrouterKey);
      values.openrouterKeyCiphertext = await sealSecret(input.openrouterKey);
      values.openrouterKeyHint = input.openrouterKey.slice(-4);
      values.openrouterVerifiedAt = now;
    }
    if (input.dataforseo === null) {
      values.dataforseoLogin = null;
      values.dataforseoPasswordCiphertext = null;
      values.dataforseoVerifiedAt = null;
    } else if (input.dataforseo) {
      await verifyDataforseoKey(input.dataforseo);
      values.dataforseoLogin = input.dataforseo.login;
      values.dataforseoPasswordCiphertext = await sealSecret(
        input.dataforseo.password,
      );
      values.dataforseoVerifiedAt = now;
    }
  } catch (error) {
    if (error instanceof SurfacrKeyProblem) return { problem: error.message };
    throw error;
  }
  if (input.writerModel !== undefined) values.writerModel = input.writerModel;
  await accounts.saveAccount(organizationId, values);
  // A new key is the fix for most pauses, so autopilot tries again now.
  if (input.openrouterKey || input.dataforseo)
    await repo.wakeAutopilot(organizationId);
  return { account: await getAccountSummary(organizationId) };
}

/** Deleting the OpenRouter key stops writing; autopilot pauses on its next run. */
async function removeOpenRouterKey(organizationId: string) {
  await accounts.saveAccount(organizationId, {
    openrouterKeyCiphertext: null,
    openrouterKeyHint: null,
    openrouterVerifiedAt: null,
  });
  return getAccountSummary(organizationId);
}

export interface SurfacrKeys {
  openrouterKey: string;
  writerModel: string | null;
  dataforseo: DataforseoKey | null;
}

/** The decrypted keys, in memory only. Never persist, log or return them. */
async function openKeys(organizationId: string): Promise<SurfacrKeys> {
  const row = await accounts.getAccount(organizationId);
  if (!row?.openrouterKeyCiphertext)
    throw new SurfacrKeyProblem(
      "Add your OpenRouter API key in Surfacr settings. It pays for writing and checking pages.",
      true,
    );
  return {
    openrouterKey: await openSecret(row.openrouterKeyCiphertext),
    writerModel: row.writerModel,
    dataforseo:
      row.dataforseoLogin && row.dataforseoPasswordCiphertext
        ? {
            login: row.dataforseoLogin,
            password: await openSecret(row.dataforseoPasswordCiphertext),
          }
        : null,
  };
}

export const SurfacrAccountService = {
  assertAccess,
  getAccountSummary,
  saveKeys,
  removeOpenRouterKey,
  openKeys,
};
