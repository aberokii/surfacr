import { z } from "zod";
import {
  bodyExcerpt,
  PUBLISH_TIMEOUT_MS,
  PublishProblem,
} from "./publishFetch";

// GitHub with a fine-grained personal access token: a page is a static file
// added in a pull request, so the site has no runtime dependency on us.
// api.github.com is a fixed provider host, so it needs no SSRF screening.

interface Repo {
  owner: string;
  repo: string;
  token: string;
}

const repoSchema = z.object({
  default_branch: z.string(),
  permissions: z.object({ push: z.boolean() }).partial().optional(),
});
const refSchema = z.object({ object: z.object({ sha: z.string() }) });
const contentSchema = z.object({ sha: z.string() });
const pullSchema = z.object({
  number: z.number(),
  html_url: z.string(),
  state: z.string(),
  merged: z.boolean().optional(),
});

async function api(repo: Repo, path: string, init: RequestInit = {}) {
  try {
    return await fetch(
      `https://api.github.com/repos/${repo.owner}/${repo.repo}${path}`,
      {
        ...init,
        headers: {
          accept: "application/vnd.github+json",
          authorization: `Bearer ${repo.token}`,
          "x-github-api-version": "2022-11-28",
          "user-agent": "surfacr",
          ...(init.body ? { "content-type": "application/json" } : {}),
        },
        signal: AbortSignal.timeout(PUBLISH_TIMEOUT_MS),
      },
    );
  } catch {
    throw new PublishProblem("GitHub did not answer in time. Try again.");
  }
}

async function failure(response: Response, action: string) {
  if (response.status === 401)
    return new PublishProblem(
      "GitHub rejected the token. It may have expired or been revoked.",
    );
  if (response.status === 403 || response.status === 404)
    return new PublishProblem(
      `GitHub refused to ${action} (${response.status}). Check the repository name and that the token has Contents and Pull requests read/write access to it.`,
    );
  const excerpt = await bodyExcerpt(response);
  return new PublishProblem(
    `GitHub couldn't ${action} (${response.status})${excerpt ? `: ${excerpt}` : "."}`,
  );
}

async function parse<T>(schema: z.ZodType<T>, response: Response) {
  const parsed = schema.safeParse(await response.json().catch(() => null));
  if (!parsed.success)
    throw new PublishProblem("GitHub answered in a form we don't recognize.");
  return parsed.data;
}

/** The token can push to the repository and the branch exists. */
export async function verifyGitHub(repo: Repo, branch: string) {
  const repoResponse = await api(repo, "");
  if (!repoResponse.ok)
    throw await failure(repoResponse, "open the repository");
  const info = await parse(repoSchema, repoResponse);
  if (info.permissions?.push !== true)
    throw new PublishProblem(
      "This token can't write to the repository. Grant Contents and Pull requests read/write access.",
    );
  const resolved = branch || info.default_branch;
  const refResponse = await api(
    repo,
    `/git/ref/heads/${encodeURIComponent(resolved)}`,
  );
  if (!refResponse.ok)
    throw new PublishProblem(
      `The branch "${resolved}" doesn't exist in this repository.`,
    );
  return { branch: resolved };
}

/** Commits the file on its own branch and opens (or finds) the pull request. */
export async function openGitHubPullRequest(input: {
  repo: Repo;
  base: string;
  head: string;
  path: string;
  content: string;
  commitMessage: string;
  title: string;
  body: string;
}) {
  const { repo } = input;
  const baseRef = await api(
    repo,
    `/git/ref/heads/${encodeURIComponent(input.base)}`,
  );
  if (!baseRef.ok)
    throw await failure(baseRef, `read the branch "${input.base}"`);
  const { object } = await parse(refSchema, baseRef);
  const created = await api(repo, "/git/refs", {
    method: "POST",
    body: JSON.stringify({ ref: `refs/heads/${input.head}`, sha: object.sha }),
  });
  // 422: the branch exists from an earlier publish; commit on top of it.
  if (!created.ok && created.status !== 422)
    throw await failure(created, "create a branch");

  const encodedPath = input.path.split("/").map(encodeURIComponent).join("/");
  const existing = await api(
    repo,
    `/contents/${encodedPath}?ref=${encodeURIComponent(input.head)}`,
  );
  const sha = existing.ok
    ? (await parse(contentSchema, existing)).sha
    : undefined;
  const put = await api(repo, `/contents/${encodedPath}`, {
    method: "PUT",
    body: JSON.stringify({
      message: input.commitMessage,
      content: Buffer.from(input.content, "utf8").toString("base64"),
      branch: input.head,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!put.ok) throw await failure(put, "commit the file");

  const pull = await api(repo, "/pulls", {
    method: "POST",
    body: JSON.stringify({
      title: input.title,
      head: input.head,
      base: input.base,
      body: input.body,
    }),
  });
  if (pull.ok) return parse(pullSchema, pull);
  // 422: a pull request for this branch is already open.
  if (pull.status === 422) {
    const open = await api(
      repo,
      `/pulls?state=open&head=${encodeURIComponent(`${repo.owner}:${input.head}`)}`,
    );
    if (open.ok) {
      const [found] = await parse(z.array(pullSchema), open);
      if (found) return found;
    }
  }
  throw await failure(pull, "open the pull request");
}

export async function getGitHubPullRequest(repo: Repo, number: number) {
  const response = await api(repo, `/pulls/${number}`);
  if (!response.ok) throw await failure(response, "read the pull request");
  const pull = await parse(pullSchema, response);
  return { merged: pull.merged === true, state: pull.state };
}

/** Auto-publish for GitHub: merges the pull request Surfacr just opened. */
export async function mergeGitHubPullRequest(repo: Repo, number: number) {
  const response = await api(repo, `/pulls/${number}/merge`, {
    method: "PUT",
    body: JSON.stringify({ merge_method: "squash" }),
  });
  if (!response.ok) throw await failure(response, "merge the pull request");
}
