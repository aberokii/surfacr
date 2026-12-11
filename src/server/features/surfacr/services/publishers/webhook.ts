import { bodyExcerpt, fetchCustomerUrl, PublishProblem } from "./publishFetch";

// A signed JSON delivery for any other CMS or static-site setup. Receivers
// verify X-Surfacr-Signature, an HMAC-SHA256 of the raw body.

export function generateWebhookSecret() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

async function sign(secret: string, body: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(body));
  return Array.from(new Uint8Array(signature), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

/** One attempt; any 2xx is a delivery. */
export async function deliverWebhook(input: {
  url: string;
  secret: string;
  event: "ping" | "page.published";
  idempotencyKey: string;
  payload: Record<string, unknown>;
}) {
  const body = JSON.stringify({
    event: input.event,
    sentAt: new Date().toISOString(),
    ...input.payload,
  });
  const response = await fetchCustomerUrl(input.url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "user-agent": "surfacr",
      "x-surfacr-event": input.event,
      "x-surfacr-delivery": crypto.randomUUID(),
      "idempotency-key": input.idempotencyKey,
      "x-surfacr-signature": `sha256=${await sign(input.secret, body)}`,
    },
    body,
  });
  if (!response.ok) {
    const excerpt = await bodyExcerpt(response);
    throw new PublishProblem(
      `The webhook answered ${response.status}${excerpt ? `: ${excerpt}` : "."}`,
    );
  }
}
