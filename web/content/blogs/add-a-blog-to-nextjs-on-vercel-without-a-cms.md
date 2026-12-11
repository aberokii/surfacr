---
title: "How to add a blog to a Next.js site on Vercel without a CMS"
description: "Keep posts as Markdown files in your repo, render them at build time with the App Router, and publish by merging a pull request. About 60 lines of code, no CMS, no database."
author: "Surfacr Team"
date: "2026-12-11"
faq:
  - q: "Do I need MDX?"
    a: "Only if you want React components inside posts. Plain Markdown with frontmatter covers most blogs and is simpler to render. Next.js has an official MDX guide if you need it later."
  - q: "Will Markdown posts be indexed by Google?"
    a: "Yes. With generateStaticParams the posts are rendered to static HTML at build time, so crawlers get the full text without running JavaScript."
  - q: "How do non-developers add posts?"
    a: "They can edit files in GitHub's web editor, or a tool can open a pull request for them. Vercel builds a preview for every pull request, so anyone can check the page before merging."
  - q: "Does this work on Cloudflare or Netlify too?"
    a: "Yes. Nothing here is Vercel-specific. Any host that builds Next.js from your repo will render the posts the same way."
---

**Short answer:** put each post in `content/blog/` as a Markdown file with frontmatter, read the folder at build time, and render each post on a static route with `generateStaticParams`. Vercel rebuilds when you merge to `main`, so publishing a post is merging a pull request. No CMS, no database, and nothing extra loads when someone reads the post.

This guide uses the App Router (Next.js 15 or later) and two small packages: `gray-matter` for frontmatter and `marked` for Markdown to HTML.

## Why files in the repo beat a headless CMS for a small site

- **No extra service.** Nothing to sign up for, pay for, or keep an API key for.
- **Static pages.** Posts are HTML at build time, so they load fast and index cleanly.
- **Reviews you already know.** A new post is a pull request with a preview deploy.
- **You own everything.** Posts are plain text in your Git history.

The trade-off: editing happens in Git, which suits founders and developers better than a marketing team.

## Step 1: add the packages

```bash
npm install gray-matter marked
```

## Step 2: write a post

Create `content/blog/first-post.md`:

```md
---
title: "Our first post"
description: "One sentence that answers the post's question."
date: "2026-12-11"
---

The direct answer goes here, in the first paragraph.

## A question your reader asks

The details.
```

## Step 3: read the posts

Create `lib/posts.ts`:

```ts
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const dir = path.join(process.cwd(), "content/blog");

export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string;
};

export function getPosts(): Post[] {
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const { data } = matter(fs.readFileSync(path.join(dir, file), "utf8"));
      return { slug: file.replace(/\.md$/, ""), ...data } as Post;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function getPost(slug: string) {
  const file = path.join(dir, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  return { ...(data as Omit<Post, "slug">), slug, html: await marked(content) };
}
```

## Step 4: the post page

Create `app/blog/[slug]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { getPost, getPosts } from "@/lib/posts";

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const post = await getPost((await params).slug);
  return post ? { title: post.title, description: post.description } : {};
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return (
    <article>
      <h1>{post.title}</h1>
      <time dateTime={post.date}>{post.date}</time>
      <div dangerouslySetInnerHTML={{ __html: post.html }} />
    </article>
  );
}
```

The HTML comes from files in your own repo, so rendering it directly is fine. If other people can submit posts, sanitize it first.

## Step 5: the index page and sitemap

Create `app/blog/page.tsx`:

```tsx
import Link from "next/link";
import { getPosts } from "@/lib/posts";

export default function BlogIndex() {
  return (
    <ul>
      {getPosts().map((post) => (
        <li key={post.slug}>
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          <p>{post.description}</p>
        </li>
      ))}
    </ul>
  );
}
```

And add the posts to `app/sitemap.ts` so search engines find them:

```ts
import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/posts";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://example.com";
  return [
    { url: base },
    ...getPosts().map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: post.date,
    })),
  ];
}
```

## Step 6: publish by pull request

1. Add a Markdown file on a new branch.
2. Open a pull request. Vercel posts a preview URL on it.
3. Read the page on the preview, then merge. Vercel deploys `main` and the post is live.

## Writing posts that get found

The code is the easy part. What gets a post found on Google and quoted by AI assistants is the content: one question per post, the answer in the first paragraph, question-style headings, tables for comparisons, and links to your sources.

If you'd rather not write them yourself, [Surfacr](/) researches the questions your buyers ask, writes a sourced Markdown post for each, and opens the pull request into the folder you choose. It's $99 once and runs on your own AI key.
