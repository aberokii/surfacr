import { normalizeAndValidateStartUrl } from "@/server/lib/audit/url-policy";
import { publicFetch } from "@/server/lib/public-fetch";
import { readBoundedText } from "@/server/lib/scrape";

export const PUBLISH_TIMEOUT_MS = 15_000;

/**
 * A publishing failure the user can act on. Its message is written for them
 * and never contains a secret, so it can be shown and stored as is.
 */
export class PublishProblem extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PublishProblem";
  }
}

/**
 * Fetches a customer-supplied URL (their WordPress site or webhook). The URL
 * passes the SSRF guard first and a redirect is never followed: it comes back
 * as a problem naming the target, so the user saves the right URL instead.
 */
export async function fetchCustomerUrl(
  url: string,
  init: RequestInit,
): Promise<Response> {
  let target: string;
  try {
    target = await normalizeAndValidateStartUrl(url);
  } catch {
    throw new PublishProblem(
      "That address can't be used. Enter a public https:// URL.",
    );
  }
  const host = new URL(target).host;
  let response: Response;
  try {
    response = await publicFetch(target, {
      ...init,
      redirect: "manual",
      signal: AbortSignal.timeout(PUBLISH_TIMEOUT_MS),
    });
  } catch {
    throw new PublishProblem(
      `${host} did not answer within ${PUBLISH_TIMEOUT_MS / 1000} seconds, or refused the connection.`,
    );
  }
  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get("location");
    const redirect = location ? URL.parse(location, target) : null;
    throw new PublishProblem(
      redirect
        ? `${host} redirects to ${redirect.origin}. Use that address instead.`
        : `${host} answered with a redirect. Use the site's final address.`,
    );
  }
  return response;
}

/** At most 300 characters of a provider's reply, for an error message. */
export async function bodyExcerpt(response: Response) {
  const text = (await readBoundedText(response).catch(() => null)) ?? "";
  return text.replace(/\s+/g, " ").trim().slice(0, 300);
}
