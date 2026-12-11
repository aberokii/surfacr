import { symmetricDecrypt, symmetricEncrypt } from "better-auth/crypto";
import { AppError } from "@/server/lib/errors";
import { getOptionalEnvValue } from "@/server/lib/runtime-env";
import { MIN_BETTER_AUTH_SECRET_LENGTH } from "@/shared/selfhost-checks";

// Surfacr secrets (WordPress application passwords, GitHub tokens, webhook
// signing secrets, and the buyer's own OpenRouter and DataForSEO keys) are
// encrypted at rest with a key used for nothing else.
async function getKey(): Promise<string> {
  const secret = (await getOptionalEnvValue("SURFACR_SECRET_KEY"))?.trim();
  if (!secret || secret.length < MIN_BETTER_AUTH_SECRET_LENGTH) {
    throw new AppError(
      "AUTH_CONFIG_MISSING",
      `Set SURFACR_SECRET_KEY to at least ${MIN_BETTER_AUTH_SECRET_LENGTH} random characters to save Surfacr connections and API keys. It encrypts their passwords, tokens and keys.`,
    );
  }
  return secret;
}

export async function sealSecret(plaintext: string) {
  return symmetricEncrypt({ key: await getKey(), data: plaintext });
}

/** Decrypts in memory only. The result must never be persisted or logged. */
export async function openSecret(ciphertext: string) {
  const key = await getKey();
  try {
    return await symmetricDecrypt({ key, data: ciphertext });
  } catch {
    throw new AppError(
      "AUTH_CONFIG_MISSING",
      "A saved Surfacr secret can't be read. SURFACR_SECRET_KEY may have changed; save the connection or API key again.",
    );
  }
}
