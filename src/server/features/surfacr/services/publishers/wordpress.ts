import { z } from "zod";
import { bodyExcerpt, fetchCustomerUrl, PublishProblem } from "./publishFetch";

// WordPress over its core REST API with an Application Password. Nothing is
// installed on the site.

interface WordPressAuth {
  siteUrl: string;
  username: string;
  appPassword: string;
}

const userSchema = z.object({
  capabilities: z.record(z.string(), z.unknown()).optional(),
});
const postSchema = z.object({
  id: z.number(),
  link: z.string(),
  status: z.string(),
});

/** The site's address without a trailing slash; WordPress may live in a folder. */
export function normalizeWordPressSiteUrl(input: string) {
  const raw = /^https?:\/\//i.test(input.trim())
    ? input.trim()
    : `https://${input.trim()}`;
  const url = URL.parse(raw);
  if (!url) throw new PublishProblem("Enter your site's address.");
  return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
}

function headers(auth: WordPressAuth) {
  const basic = Buffer.from(`${auth.username}:${auth.appPassword}`).toString(
    "base64",
  );
  return {
    authorization: `Basic ${basic}`,
    accept: "application/json",
    "content-type": "application/json",
    "user-agent": "surfacr",
  };
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new PublishProblem(
      "The site answered with a web page instead of JSON. A firewall or security plugin (Cloudflare, Wordfence, Sucuri) may be showing a challenge page to the REST API.",
    );
  }
}

async function explainFailure(response: Response): Promise<PublishProblem> {
  if (response.status === 401 || response.status === 403)
    return new PublishProblem(
      `WordPress refused the login (${response.status}). Check the username and application password. If they are right, a security plugin or firewall (Wordfence, Sucuri, Cloudflare) may block the REST API or Basic authentication.`,
    );
  if (response.status === 404)
    return new PublishProblem(
      "No WordPress REST API at this address (404). The REST API may be disabled, or the site isn't WordPress.",
    );
  const excerpt = await bodyExcerpt(response);
  return new PublishProblem(
    `WordPress answered ${response.status}${excerpt ? `: ${excerpt}` : "."}`,
  );
}

/** The user must be able to edit posts; publishing rights are recorded. */
export async function verifyWordPress(auth: WordPressAuth) {
  const response = await fetchCustomerUrl(
    `${auth.siteUrl}/wp-json/wp/v2/users/me?context=edit`,
    { headers: headers(auth) },
  );
  if (!response.ok) throw await explainFailure(response);
  const user = userSchema.safeParse(await readJson(response));
  if (!user.success)
    throw new PublishProblem(
      "The site's REST API answered in a form we don't recognize.",
    );
  const capabilities = user.data.capabilities ?? {};
  if (capabilities.edit_posts !== true)
    throw new PublishProblem(
      "This WordPress user can't edit posts. Use an Author, Editor or Administrator account.",
    );
  return {
    canPublish: capabilities.publish_posts === true,
    // Without it WordPress strips <script> tags but keeps their text.
    canPostScripts: capabilities.unfiltered_html === true,
  };
}

/** Creates the post, or updates `externalId` when the page was sent before. */
export async function publishWordPress(input: {
  auth: WordPressAuth;
  externalId: string | null;
  post: {
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    status: "draft" | "publish";
  };
}) {
  const send = (path: string) =>
    fetchCustomerUrl(`${input.auth.siteUrl}/wp-json/wp/v2/${path}`, {
      method: "POST",
      headers: headers(input.auth),
      body: JSON.stringify(input.post),
    });
  let response = input.externalId
    ? await send(`posts/${encodeURIComponent(input.externalId)}`)
    : await send("posts");
  // The earlier post was deleted in WordPress: create it again.
  if (input.externalId && response.status === 404)
    response = await send("posts");
  if (!response.ok) throw await explainFailure(response);
  const post = postSchema.safeParse(await readJson(response));
  if (!post.success)
    throw new PublishProblem(
      "WordPress saved the post but its reply was not recognized.",
    );
  return {
    externalId: String(post.data.id),
    link: post.data.link,
    live: post.data.status === "publish",
  };
}
