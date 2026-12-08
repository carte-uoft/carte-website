# CARTE website (Astro)

Static Astro site with pure vanilla CSS (compiled via Vite 8 LightningCSS) for Carte (`carte.utoronto.ca`). Pages live in `src/pages`, shared layouts/components in `src/layouts` and `src/components`, centralized styles in `src/styles`, and Markdown+YAML content collections in `src/content`.

## Local development
- `npm install`
- `npm run dev` — start the dev server
- `npm run build` — production build to `dist/` (validates all content files via `src/content.config.ts`; `SHOW_DRAFTS=1` includes draft blog posts)
- `npm test` — builds the site with and without drafts and checks the blog output and CMS config (`tests/`)
- `npm run preview` — serve the built site locally at `http://localhost:4321`
- `npm run design:check` — run design-system and raw-CSS guardrails (`scripts/check-design.mjs`)
- `npm run a11y` — run WCAG 2 AA checks across all 9 routes against `npm run preview` (`.pa11yci.json`)

## Styling architecture
All site CSS lives in `src/styles/` (no `<style>` blocks or inline `style=` attributes in pages, components or layouts; the one exception is a component belonging to a single interactive blog post, see [ADR 0002](docs/adr/0002-blog-mdx-and-sveltia-cms.md)) and compiles into a single minified stylesheet under an explicit cascade order (`src/styles/global.css`):

```css
@layer reset, tokens, base, components, patterns, layout, site, utilities;
```

- `theme.css` (`@layer tokens`) is the single source of literal hex colours and design tokens.
- `carte-type.css`, `carte-components.css`, and `carte-patterns.css` implement the Carte design system primitives and patterns.
- `layout.css`, `site.css`, and `utilities.css` provide composable layout primitives, site-chrome/route styles, and semantic helpers.

See [docs/adr/0001-stripped-astro-and-vanilla-css.md](docs/adr/0001-stripped-astro-and-vanilla-css.md) for architectural rationale.

## Deployment
- `Dockerfile` runs `npm ci --omit=dev` and `npm run build` in `node:24-alpine`, then serves `dist/` with `caddy:alpine`.
- `.github/workflows/ci.yml` runs `npm ci --omit=dev`, `npm run design:check`, `npm run build`, and `npm test` on pull requests targeting `main`.
- `.github/workflows/deploy.yml` gates on `scripts/check-design.mjs`, builds/pushes images to GHCR (`ghcr.io/carte-uoft/*`), and deploys via SSH to the VM.
- Caddy configuration lives in `Caddyfile` (HTTP/2-only `protocols h1 h2`, `zstd`/`gzip`, immutable asset caching, security headers, and legacy `301` redirects).

### Domain Configuration
- **Primary domain:** `https://carte.utoronto.ca`
- **Redirect:** `www.carte.utoronto.ca` → `carte.utoronto.ca`
- Caddy automatically provisions TLS certificates via Let's Encrypt (ACME HTTP-01 challenge)
- Requires ports 80 (ACME + redirect) and 443 (HTTPS) to be open on the VM

## Content
- Content is updated by editing the Markdown+YAML files under `src/content/` (`research`, `training`, `partnerships`, `blog`), validated by `astro/zod` schemas in `src/content.config.ts`. Blog posts: see below.

## Writing a blog post

Posts live in `src/content/blog/`, one folder per post. The folder name becomes the address (`src/content/blog/my-post/` → `/blog/my-post`). Every post reaches the live site through a pull request, so the design check and build run on it first. Background: [docs/adr/0002-blog-mdx-and-sveltia-cms.md](docs/adr/0002-blog-mdx-and-sveltia-cms.md).

Two templates show everything a post can do. They are drafts, so they aren't listed, linked or given a page on the live site (their source is still public in this repository, and their images may be copied into the build output): run `npm run dev` and open `/blog` to see them. Only `SHOW_DRAFTS=1` or `SHOW_DRAFTS=true` includes drafts in a build.

- `src/content/blog/example-plain-post/`: every field, and each kind of Markdown formatting
- `src/content/blog/example-interactive-post/`: an MDX post with a small interactive chart

### Plain posts: in the editor

1. You need write access to `carte-uoft/carte-website` on GitHub.
2. Go to `https://carte.utoronto.ca/admin/` and choose **Sign in with GitHub**. The first time, GitHub asks you to authorize the Carte blog editor app. You stay signed in on that browser; you only sign in again after six months without using it.

   If GitHub sign-in is unavailable, the fallback is a fine-grained token: GitHub → Settings → Developer settings → Fine-grained tokens, resource owner `carte-uoft`, repository `carte-website` only, **Contents** and **Pull requests** read and write. Choose **Sign in using access token** and paste it.
3. Create a post. Saving opens a draft pull request (`cms/blog/<slug>`) and runs CI. Set the status to **In review** and ask a colleague to look. **Publish** merges it and the site redeploys.

Images you add in the editor are saved in the post's folder. Every image needs a description (alt text); a cover image can't be saved without one.

To try the editor without touching GitHub, run `npm run dev`, open `http://localhost:4321/admin/index.html` in Chrome or Edge, and choose **Work with Local Repository**. It edits files in your clone.

### Plain posts: by hand

Copy `example-plain-post/`, rename the folder, edit `index.md`, set `draft: false`, and open a pull request.

### Interactive posts

Copy `example-interactive-post/`, rename it, and replace `PapersByYear.astro` with your own component (import it at the top of `index.mdx`). Interactive posts are written in code only: the editor doesn't list `.mdx` files, so it can't damage them.

- Put data files (CSV or JSON) in the post's folder and import them, or read a content collection as the example does.
- Use colour tokens (`var(--brand-primary)`, the accent colours for chart keys), never colour codes; `npm run design:check` scans post components.
- Styles can go in the component's own `<style>` block, so they load only on that post.
- Wrap a chart in `<figure class="post-wide">` with a `<figcaption>` that names the data source.
- Render the chart at build time so it reads without JavaScript, use real `<button>` elements for controls, and run `npm run a11y` before opening the pull request.
- A post that needs a charting or mapping library adds it as a dependency in its pull request; say why in the description.
