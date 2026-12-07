# CARTE website (Astro)

Static Astro site with pure vanilla CSS (compiled via Vite 8 LightningCSS) for Carte (`carte.utoronto.ca`). Pages live in `src/pages`, shared layouts/components in `src/layouts` and `src/components`, centralized styles in `src/styles`, and Markdown+YAML content collections in `src/content`.

## Local development
- `npm install`
- `npm run dev` — start the dev server
- `npm run build` — production build to `dist/` (validates all 49 `.md` files via `src/content.config.ts`)
- `npm run preview` — serve the built site locally at `http://localhost:4321`
- `npm run design:check` — run design-system and raw-CSS guardrails (`scripts/check-design.mjs`)
- `npm run a11y` — run WCAG 2 AA checks across all 8 routes against `npm run preview` (`.pa11yci.json`)

## Styling architecture
All CSS lives in `src/styles/` (zero `<style>` blocks, zero inline `style=` attributes) and compiles into a single minified stylesheet under an explicit cascade order (`src/styles/global.css`):

```css
@layer reset, tokens, base, components, patterns, layout, site, utilities;
```

- `theme.css` (`@layer tokens`) is the single source of literal hex colours and design tokens.
- `carte-type.css`, `carte-components.css`, and `carte-patterns.css` implement the Carte design system primitives and patterns.
- `layout.css`, `site.css`, and `utilities.css` provide composable layout primitives, site-chrome/route styles, and semantic helpers.

See [docs/adr/0001-stripped-astro-and-vanilla-css.md](docs/adr/0001-stripped-astro-and-vanilla-css.md) for architectural rationale.

## Deployment
- `Dockerfile` runs `npm ci --omit=dev` and `npm run build` in `node:24-alpine`, then serves `dist/` with `caddy:alpine`.
- `.github/workflows/ci.yml` runs `npm ci --omit=dev`, `npm run design:check`, and `npm run build` on pull requests targeting `main`.
- `.github/workflows/deploy.yml` gates on `scripts/check-design.mjs`, builds/pushes images to GHCR (`ghcr.io/carte-uoft/*`), and deploys via SSH to the VM.
- Caddy configuration lives in `Caddyfile` (HTTP/2-only `protocols h1 h2`, `zstd`/`gzip`, immutable asset caching, security headers, and legacy `301` redirects).

### Domain Configuration
- **Primary domain:** `https://carte.utoronto.ca`
- **Redirect:** `www.carte.utoronto.ca` → `carte.utoronto.ca`
- Caddy automatically provisions TLS certificates via Let's Encrypt (ACME HTTP-01 challenge)
- Requires ports 80 (ACME + redirect) and 443 (HTTPS) to be open on the VM

## Content
- Content is updated by editing the Markdown+YAML `.md` files under `src/content/` (`research`, `training`, `partnerships`), validated by `astro/zod` schemas in `src/content.config.ts`.
