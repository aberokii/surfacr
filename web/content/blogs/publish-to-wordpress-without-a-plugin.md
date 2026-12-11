---
title: "How to publish to WordPress without a plugin, using the REST API"
description: "Create an Application Password, then create posts and drafts with one HTTP request. Works on any self-hosted WordPress 5.6 or later over HTTPS."
author: "Surfacr Team"
date: "2026-12-11"
faq:
  - q: "Do I need a plugin to use the WordPress REST API?"
    a: "No. The REST API and Application Passwords are part of WordPress core since version 5.6."
  - q: "Why don't I see Application Passwords on my profile?"
    a: "The site may not be served over HTTPS, or a security plugin or host setting may have turned the feature off. WordPress only offers Application Passwords over HTTPS by default."
  - q: "Is an Application Password safe to give a tool?"
    a: "Safer than your login password. It can't be used to sign in to wp-admin, each one is named, and you can revoke it at any time without changing your real password. It has the same permissions as your user, so create it on a user with the Author or Editor role if you can."
  - q: "Does this work on WordPress.com?"
    a: "This guide covers self-hosted WordPress. WordPress.com sites use a different API and authentication."
---

**Short answer:** WordPress has a built-in REST API. Create an Application Password under **Users > Profile**, then send a `POST` to `/wp-json/wp/v2/posts` with your username and that password. Set `"status": "draft"` to create a draft for review, or `"publish"` to go live. No plugin needed, on any self-hosted WordPress 5.6 or later served over HTTPS.

## Why skip the plugin

Most content tools publish to WordPress through their own plugin. A plugin runs on every request, needs updates, can conflict with other plugins, and is something else to audit. The REST API ships with WordPress, so a tool that uses it adds nothing to your site.

## Step 1: create an Application Password

1. In wp-admin, open **Users > Profile** (or edit the user who should author the posts).
2. Scroll to **Application Passwords**.
3. Enter a name, such as "Content tool", and click **Add New Application Password**.
4. Copy the password it shows. It looks like `abcd efgh ijkl mnop qrst uvwx`. WordPress shows it only once.

Use a user with the **Author** or **Editor** role rather than an administrator if you can. The password has the same permissions as its user.

Details: [Application Passwords integration guide](https://make.wordpress.org/core/2020/11/05/application-passwords-integration-guide/).

## Step 2: check the connection

```bash
curl -u "your-username:abcd efgh ijkl mnop qrst uvwx" \
  https://example.com/wp-json/wp/v2/users/me
```

A JSON response with your user's name means it works. A `401` means the username or password is wrong, or something is stripping the `Authorization` header.

## Step 3: create a draft

```bash
curl -u "your-username:abcd efgh ijkl mnop qrst uvwx" \
  -X POST https://example.com/wp-json/wp/v2/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "How to choose a project management tool",
    "content": "<p>The short answer goes first.</p><h2>What to compare</h2><p>...</p>",
    "excerpt": "One sentence that answers the question.",
    "status": "draft"
  }'
```

The response includes the new post's `id` and `link`. The draft appears under **Posts** for you to review. Change `status` to `publish` to post it live, or `future` with a `date` to schedule it. All fields are in the [posts endpoint reference](https://developer.wordpress.org/rest-api/reference/posts/).

To update a post later, send a `POST` to `/wp-json/wp/v2/posts/{id}` with only the fields you want to change.

## When it doesn't work

| Symptom                          | Likely cause                                     | Fix                                                                |
| -------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------ |
| No Application Passwords section | Site not on HTTPS, or the feature is turned off  | Serve the site over HTTPS; check security plugin settings          |
| `401` on every request           | Host or proxy strips the `Authorization` header  | Ask your host, or check your server's rewrite rules for the header |
| `403` or an HTML error page      | Firewall or security plugin blocks REST requests | Allow `/wp-json/wp/v2/` for authenticated requests                 |
| `rest_cannot_create`             | The user's role can't publish                    | Use an Author, Editor or Administrator user                        |

## Revoking access

Go back to **Users > Profile > Application Passwords** and click **Revoke** next to the password. The tool loses access at once, and your real login is untouched.

## Using it with Surfacr

[Surfacr](/) publishes to WordPress exactly this way: you paste your site URL, username and an Application Password, it checks the connection, and then it saves sourced pages as drafts (or publishes them, if you turn that on). Nothing is installed on your site. It's $99 once and runs on your own AI key.
