import { eq } from "drizzle-orm";
import { db } from "@/db";
import { surfacrAccounts } from "@/db/schema";

// The account's lifetime licence and its own API keys, one row per
// organization. Every query names the organization (tenant scoping).

type AccountRow = typeof surfacrAccounts.$inferSelect;

async function getAccount(organizationId: string) {
  return (
    (
      await db
        .select()
        .from(surfacrAccounts)
        .where(eq(surfacrAccounts.organizationId, organizationId))
        .limit(1)
    )[0] ?? null
  );
}

/** Creates the row on first use; later calls change only the given fields. */
async function saveAccount(
  organizationId: string,
  values: Partial<Omit<AccountRow, "organizationId" | "createdAt">>,
) {
  const now = new Date().toISOString();
  await db
    .insert(surfacrAccounts)
    .values({ organizationId, ...values, createdAt: now, updatedAt: now })
    .onConflictDoUpdate({
      target: surfacrAccounts.organizationId,
      set: { ...values, updatedAt: now },
    });
}

/**
 * Records the one-time lifetime purchase.
 * TODO(payment): call this from the payment provider's order webhook (for
 * example a Lemon Squeezy or Stripe Checkout one-time payment), passing the
 * order id as the reference, after verifying the webhook signature. Until
 * then a maintainer grants access by running this from a script.
 */
async function grantLifetime(organizationId: string, reference: string) {
  await saveAccount(organizationId, {
    lifetimeGrantedAt: new Date().toISOString(),
    lifetimeReference: reference,
  });
}

export const SurfacrAccountRepository = {
  getAccount,
  saveAccount,
  grantLifetime,
};
