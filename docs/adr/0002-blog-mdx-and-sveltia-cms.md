# Add a blog with MDX for interactive posts and Sveltia CMS for plain posts

Carte needs a blog at `/blog` that Carte staff and students can post to, without building or hosting a blogging engine. Most posts are plain text and images. Some posts need live charts or maps, like the data stories other U of T units publish. This ADR amends ADR 0001 where the blog needs it; everything else in ADR 0001 still holds.

## Decision

- **One `blog` content collection, one folder per post** (`src/content/blog/<slug>/index.md` or `index.mdx`), validated by the same `astro/zod` schema as the rest of the site. Images and post-specific components sit in the post's folder.
- **Plain posts are Markdown** and can be written by hand or in [Sveltia CMS](https://sveltiacms.app/) at `/admin/`. Sveltia is two static files in `public/admin/`; it commits to this repository through the GitHub API, so there is no database or server to run.
- **Interactive posts are MDX**, written in code through a pull request. The CMS collection is set to `extension: md`, so it never lists or edits `.mdx` posts (Sveltia cannot yet edit MDX without damaging components).
- **Every post is a pull request.** The CMS uses Sveltia's editorial workflow (branch `cms/blog/<slug>`, draft pull request, CI, then "Publish" merges). Posts written by hand follow the usual branch-and-pull-request flow.
- **CMS sign-in is "Sign in with GitHub"**, through Sveltia's authenticator running as our own `cms-auth` container (see amendment 5). A fine-grained GitHub access token per editor remains as a fallback (`auth_methods: [oauth, token]`). Switched on 2026-12-08.

## Amendments to ADR 0001

1. **Dependencies.** `@astrojs/mdx` and `@astrojs/rss` join `astro` as production dependencies (production because the Docker build runs `npm ci --omit=dev`). MDX is used only by blog posts; the other pages and collections remain plain Astro and Markdown.
2. **Scoped styles for post components.** A component that belongs to one interactive post may carry its own `<style>` block in the post's folder, so its CSS and JavaScript load only on that post. Shared blog styles (`src/styles/blog.css`) follow ADR 0001. `scripts/check-design.mjs` scans `src/content/blog` (`.astro` and `.mdx`) with every rule except the `<style>`-block ban: colour tokens only, official neutrals, no blue washes, no shadows, gradients, removed outlines, inline `style=` attributes, Tailwind classes, or unlabelled inline SVGs.
3. **Third-party script on `/admin/` only.** The CMS page loads `https://unpkg.com/@sveltia/cms@^5/dist/sveltia-cms.js` (major-version pin, as Sveltia recommends; an exact pin is flagged by Sveltia as a security risk), and the script fetches further chunks from unpkg and fonts from jsDelivr at runtime, so Subresource Integrity is not workable. Self-hosting would add about 460 files (22 MB) to the repository. We accept that the admin page runs CDN code in a browser holding a repository-scoped token. No public page loads it; `/admin/` is `noindex`.
4. **Tests.** `npm test` (Node's built-in runner, no dependency) builds the site with and without drafts and checks the blog output and CMS config, and tests the `cms-auth` service. CI runs it on every pull request.
5. **A second small service: `cms-auth`.** Added 2026-12-08 so editors don't have to create, renew and paste access tokens. It is [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) (MIT), vendored unchanged at a pinned commit and run under Node by a small adapter, beside `subscribe-api`, at `/cms-auth/`. It signs people in through a GitHub App installed on this repository only (Contents and Pull requests), with 8-hour tokens refreshed automatically. Sveltia's guide deploys it to Cloudflare Workers; we self-host it so there is no new vendor account, the app's secret stays in GitHub Actions secrets beside the Resend key, and it ships through the existing deploy. Sveltia CMS Additions (Cloudflare-only; roles, sign-in without a GitHub account) was not chosen. Setup and updating: `cms-auth/README.md`.

## Considered options

- **No CMS (Markdown files and pull requests only).** Simplest, and enough for people comfortable with GitHub. Rejected because Carte wants an editor available for routine posts; adding Sveltia later would have been equally cheap, so this is a small step.
- **Pages CMS (hosted).** Least setup and supports editors without GitHub accounts, but saves commit straight to the branch with no review step, and its GitHub App needs write access to repository contents and Actions. Carte's authors have GitHub accounts, so its main advantage doesn't apply.
- **Headless CMS (Sanity, Storyblok, Payload, Strapi).** Content outside Git, a vendor account or a service to run, and a rebuild webhook. More than a small blog needs.
- **Separate blog engine (Ghost or WordPress at `/blog`) or a separate data-story site (as School of Cities does on GitHub Pages).** Splits the brand, domain and maintenance in two for no gain, since this site can host interactive components itself.

## Consequences

- `main` is not branch-protected, so CMS "Publish" merges without waiting for CI. A post that fails the build fails the deploy and the live site stays as it was, but `main` is red until fixed. Requiring the CI check and enabling auto-merge would make Sveltia wait (it supports this).
- Editors without GitHub accounts can't use the CMS. If that becomes necessary, Sveltia CMS Additions (Cloudflare Workers) supports it and can replace `cms-auth` without changing posts.
- `cms-auth` is a server we maintain: the vendored script is updated by hand (`cms-auth/README.md`). If it is down, editors fall back to token sign-in; the public site is unaffected.
- Draft posts (`draft: true`) get pages only in `npm run dev` and `SHOW_DRAFTS=1` (or `true`) builds. The repository is public, so drafts are not private: their source is readable on GitHub, and their images can still be emitted into a production build's `/_astro/` folder, unlinked.
