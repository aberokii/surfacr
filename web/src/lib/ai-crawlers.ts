// AI crawler access check: which AI and search bots a site's robots.txt lets
// in. Pure functions, so the API route stays small. Follows RFC 9309 for the
// parts that decide access to the homepage: group matching by product token,
// longest-match rules, and Allow winning ties.

export type CrawlerInfo = {
  token: string;
  owner: string;
  purpose: string;
  /** User-triggered fetchers may not follow robots.txt at all. */
  userTriggered?: boolean;
};

export const AI_CRAWLERS: CrawlerInfo[] = [
  {
    token: "OAI-SearchBot",
    owner: "OpenAI",
    purpose: "ChatGPT search results",
  },
  {
    token: "ChatGPT-User",
    owner: "OpenAI",
    purpose: "Pages a ChatGPT user asks it to open",
    userTriggered: true,
  },
  { token: "GPTBot", owner: "OpenAI", purpose: "Training OpenAI models" },
  {
    token: "Claude-SearchBot",
    owner: "Anthropic",
    purpose: "Claude search results",
  },
  {
    token: "Claude-User",
    owner: "Anthropic",
    purpose: "Pages a Claude user asks it to open",
  },
  {
    token: "ClaudeBot",
    owner: "Anthropic",
    purpose: "Training Anthropic models",
  },
  {
    token: "PerplexityBot",
    owner: "Perplexity",
    purpose: "Perplexity search results",
  },
  {
    token: "Perplexity-User",
    owner: "Perplexity",
    purpose: "Pages a Perplexity user asks it to open",
    userTriggered: true,
  },
  {
    token: "Googlebot",
    owner: "Google",
    purpose: "Google Search, including AI Overviews",
  },
  {
    token: "Google-Extended",
    owner: "Google",
    purpose: "Gemini training and grounding (not Search)",
  },
  { token: "Bingbot", owner: "Microsoft", purpose: "Bing search and Copilot" },
];

export type Access = "allowed" | "partial" | "blocked";

type Rule = { allow: boolean; path: string };
type Group = { agents: string[]; rules: Rule[] };

export function parseRobots(text: string): Group[] {
  const groups: Group[] = [];
  let current: Group | null = null;
  let lastWasAgent = false;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    const match = /^([A-Za-z-]+)\s*:\s*(.*)$/.exec(line);
    if (!match) continue;
    const field = match[1]!.toLowerCase();
    const value = match[2]!.trim();
    if (field === "user-agent") {
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else if ((field === "allow" || field === "disallow") && current) {
      current.rules.push({ allow: field === "allow", path: value });
      lastWasAgent = false;
    } else {
      lastWasAgent = false;
    }
  }
  return groups;
}

/** RFC 9309 path matching with `*` wildcards and a `$` end anchor. */
function matches(pattern: string, path: string) {
  const anchored = pattern.endsWith("$");
  const body = anchored ? pattern.slice(0, -1) : pattern;
  const regex = body
    .split("*")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${regex}${anchored ? "$" : ""}`).test(path);
}

export function accessFor(groups: Group[], token: string): Access {
  const name = token.toLowerCase();
  let selected = groups.filter((group) => group.agents.includes(name));
  if (selected.length === 0)
    selected = groups.filter((group) => group.agents.includes("*"));
  const rules = selected.flatMap((group) => group.rules).filter((r) => r.path);
  const rootRules = rules.filter((rule) => matches(rule.path, "/"));
  const best = rootRules.sort(
    (a, b) =>
      b.path.length - a.path.length || Number(b.allow) - Number(a.allow),
  )[0];
  if (best && !best.allow) return "blocked";
  return rules.some((rule) => !rule.allow) ? "partial" : "allowed";
}
