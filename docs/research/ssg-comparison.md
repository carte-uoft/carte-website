# SSG & Toolchain Comparison for `carte.utoronto.ca`

**Ticket:** [#81](https://github.com/carte-uoft/carte-website/issues/81) (Parent map: [#78](https://github.com/carte-uoft/carte-website/issues/78))  
**Date:** 2026-12-03  
**Evaluation Priorities:**
1. **Priority #1 — End-user speed & weight:** responsive AVIF + WebP output, HTML/CSS/JS minification, content-hashed asset filenames for immutable Caddy caching, font/asset preload control, and zero framework runtime JS.
2. **Priority #2 — Clean human & AI-agent maintainability:** template ergonomics, clean handling of the 49 Markdown+YAML-frontmatter files, frontmatter schema validation, local dev experience, dependency/upgrade churn, and `Dockerfile`/GitHub Actions simplicity (zero manual VM changes, `/beta` removed).

---

## Executive Summary & Recommendation

| Rank | Candidate | Priority #1: End-User Output | Priority #2: Maintainability & Deploy | Verdict |
|---|---|---|---|---|
| **1** | **Astro (stripped)** | **Ceiling** — native Sharp AVIF/WebP, Vite/Rolldown CSS/JS bundling & minification, `compressHTML`, `/_astro/*` hashed filenames (incl. local fonts via `fonts` API), zero framework runtime JS | **Strongest ergonomics & lowest risk** — zero migration of 9 pages, 6 active components, 49 YAML files, or `scripts/check-design.mjs`; built-in Zod schema validation; trade-off is 298 transitive npm packages & Astro's yearly major releases | **Recommended default.** Ties Hugo on shipped bytes while winning decisively on readability, schema safety, and migration cost. |
| **2** | **Hugo (≥ v0.170)** | **Ceiling** — native WebP + AVIF (since v0.162; standard binary since v0.170), `tdewolff/minify` HTML, `css.Build` + `js.Build` (embedded esbuild), `fingerprint` on all assets including fonts, zero framework JS | **Best CI/supply-chain simplicity, weaker templates** — single Go binary in Docker, zero edits to the 49 YAML files (`cascade` `build.render = "never"`), but Go `html/template` syntax is noisier for humans/LLMs and lacks built-in schema validation | **Only compelling alternative** if removing Node from Docker builds and eliminating npm/Astro major-version churn outweighs porting templates to Go syntax. |
| **3** | **Eleventy (11ty v3)** | **DIY to reach ceiling** — `@11ty/eleventy-img` handles Sharp AVIF/WebP well, but HTML/CSS/JS minification, TS compilation, and asset fingerprinting require assembling 4–5 extra tools/transforms | **Worst trade-off for this repo** — still requires Node + `npm ci` + Sharp in Docker (no supply-chain win over Astro), forces full template rewrite, and drops built-in Zod validation and Vite bundling | **Not recommended.** Same Node/Docker footprint as Astro with more bespoke build plumbing. |
| **4** | **Zola** | **Gaps without external tools** — native AVIF/WebP (`resize_image`) and `minify_html`, but **no JS/TS bundler or minifier**, no plain-CSS minifier (only Sass via `grass`), and `cachebust=true` emits `?h=<sha256>` query strings rather than hashed filenames | **High friction on 49 content files** — supports YAML (`---`), but **strictly rejects custom top-level fields** (all 49 files must move fields under `extra:` and add per-file `render: false`, since section `render = false` does not suppress child pages); no schema validation for `extra:` | **Not recommended.** Requires rewriting all 49 content files and still needs external tooling (e.g., `esbuild`) to minify JS/CSS. |
| **5** | **Custom Node/Bun script** | **Ceiling (manual)** — direct `sharp` + `lightningcss` + `esbuild` + `html-minifier-terser` + hash manifest can match Astro/Hugo byte-for-byte | **False economy** — realistic pipeline (caching, hashing, HTML URL rewriting, templating, dev server/live reload, Zod checks) grows to ~300–500 LOC of bespoke build infrastructure while keeping Node + Sharp in Docker | **Not recommended.** Owning a home-grown SSG buys zero end-user advantage over stripped Astro or Hugo. |

---

## 1. Exact Repository Requirements (Verified from Source)

All comparisons below are anchored to the actual contents of `carte-uoft/carte-website` on `main` (`1be4dd4`):

- **9 static routes** (`src/pages/`): `/` (`index.astro`), `/about`, `/contact`, `/faculty`, `/mitacs-project-explorer`, `/partnerships`, `/research`, `/students`, `/training`.
- **Layout & components:** `src/layouts/BaseLayout.astro` + **6 active components** (`Header.astro`, `Footer.astro`, `Hero.astro`, `InteractiveDots.astro`, `SectionIndex.astro`, `SocialLinks.astro`). Three additional files (`Button.astro`, `CheckItem.astro`, `CarouselNav.astro`) are currently unimported dead code.
- **49 Markdown + YAML-frontmatter files** (`src/content/`):
  - `research/` (28 files: 8 have Markdown bodies, 20 empty)
  - `training/` (15 files: all 15 have Markdown bodies)
  - `partnerships/` (6 files: all 6 have Markdown bodies)
  - **29 of 49 files contain Markdown bodies on disk, but 0 bodies are rendered anywhere.** Every consumer (`index.astro`, `research.astro`, `training.astro`, `partnerships.astro`) reads only frontmatter fields (`entry.data.*`) and never calls `render()`.
  - `index.astro` and `partnerships.astro` look up specific entries by slug/ID (`getEntry('research', id)`) and throw a build-time error if an entry is missing.
  - `src/content.config.ts` enforces Zod schemas with required fields, defaults (`featured: false`, `tags: []`, `order: 99`), optional fields (`partner`, `duration`, `year`, `gets`, `time`, `funding`, `link`), and a nested object (`testimonial: { quote, attribution }`).
- **3 raster images + 3 SVGs** (`src/assets/`):
  - `hero-image.jpg` (1600×1066, 279 KB JPEG) — rendered in `Hero.astro` (desktop `<picture>` with a 1×1 blank GIF below `1024px` and `[640, 960, 1280, 1600]` WebP `srcset`) and `index.astro` (mobile `<Image>` at `[400, 800, 1200]` WebP), plus duplicated in `public/hero-image.jpg` for `og:image`.
  - `alex-headshot.jpg` (400×400, 36 KB JPEG) — `/about` (`w-40 h-40`) and `/contact` (`width={128} height={128}`).
  - `defy-gravity-white.png` (1386×738, 41 KB RGBA PNG with alpha transparency) — `Footer.astro` on every page (`width={60} densities={[1, 2, 3]}`).
  - SVGs: `uoft-crest.svg` (3.7 KB), `uoft-eng-blue.svg` (28 KB), `uoft-eng-white.svg` (26 KB).
  - **Current gap:** only WebP is generated today; no AVIF variants are emitted yet.
- **4 active client-side vanilla JS/TS scripts:**
  1. `Header.astro` `<script is:inline>` (~55 LOC JS): sticky scroll state + accessible mobile menu toggle (currently unminified because `is:inline` bypasses Vite).
  2. `InteractiveDots.astro` `<script>` (~355 LOC TS, bundled on all 9 pages via `BaseLayout.astro` → `4.7 KB` minified in `dist/_astro/`).
  3. `src/scripts/subscribe.ts` (~59 LOC TS, imported on `/` and `/contact` → `1.3 KB` shared chunk + `32 B` wrapper modules in `dist/_astro/`).
  4. `partnerships.astro` `<script>` (~30 LOC TS, Mitacs funding toggle → automatically minified & inlined as `<script type="module">` in `dist/partnerships/index.html`).
- **4 self-hosted WOFF2 fonts** (`public/fonts/`): Host Grotesk normal & italic, Latin & Latin-Ext (12–21 KB each), referenced via `src/styles/fonts.css` and preloaded manually in `BaseLayout.astro`. Currently **unhashed** (not matched by `Caddyfile`'s `@astro path /_astro/*` immutable cache rule).
- **Current dependency & build baseline:**
  - `package.json`: `astro: ^7.4.13`, `@astrojs/mdx: ^8.1.6` (**completely unused** — zero `.mdx` files in `src/`), `@tailwindcss/vite: ^4.1.17`, `tailwindcss: ^4.1.17`, and dev-only `pa11y-ci: ^5.0.0`.
  - `package-lock.json` contains **472 packages** total: **335** reachable from `astro + @astrojs/mdx + @tailwindcss/vite + tailwindcss`, **298** reachable from `astro` alone, and **90** reachable from `pa11y-ci`.
  - Deployment: multi-stage `Dockerfile` (`FROM node:24-alpine AS builder` → `FROM caddy:alpine` copying static output to `/srv`), built and pushed to GHCR by `.github/workflows/deploy.yml`, deployed via SSH `docker compose pull && docker compose up -d` with `infra/docker-compose.yml` and `Caddyfile`. Zero VM changes allowed.
  - Local QA: `npm run a11y` (`.pa11yci.json`, hits all 9 routes on `http://localhost:4321`) and `npm run design:check` (`scripts/check-design.mjs`, scans `.astro` and `.css` files in `src/`).

---

## 2. Side-by-Side Comparison Matrix

### Priority #1 — End-User Output Quality

| Capability | Astro (stripped) | Zola | Hugo (≥ v0.170) | Eleventy (11ty v3) | Custom Script (Node/Bun) |
|---|---|---|---|---|---|
| **Responsive WebP & AVIF** | Native via `astro:assets` (Sharp): `<Picture formats={['avif','webp']}>` & `getImage()` | Native via `resize_image(format="avif"\|"webp")`; manual Tera `<picture>` macro | Native WebP & AVIF (v0.162+; standard binary since v0.170); manual Go `<picture>` partial | Official `@11ty/eleventy-img` plugin (Sharp): `eleventyImageTransformPlugin` auto-rewrites `<img>` to `<picture>` | Manual via `sharp` + custom `<picture>` helper + disk cache |
| **HTML minification** | Built-in `compressHTML` (`'jsx'` default in v7, or `true` for full whitespace collapse; skips `is:inline` scripts) | Built-in `minify_html = true` in `zola.toml` | Built-in `hugo --minify` (`tdewolff/minify` — full HTML/SVG/JSON/XML minification) | None built-in; add `addTransform` + `html-minifier-terser` | Manual (`html-minifier-terser` or `@minify-html/node`) |
| **CSS bundling & minification** | Built-in via Vite/Rolldown (`cssMinify: true`); `build.inlineStylesheets: 'auto'\|'always'` | Built-in Sass (`compile_sass = true` via `grass`) minifies `.scss`; **plain CSS in `static/` is NOT minified** | Built-in `css.Build` (v0.158+, embedded esbuild: recursive `@import`, lowering, minification) or `resources.Concat \| minify` | None built-in (`addBundle("css")` emits raw text); add `lightningcss` or `esbuild` | Manual (`lightningcss` or `esbuild`) |
| **JS/TS bundling & minification** | Built-in via Vite/Rolldown; auto-inlines tiny scripts, hashes larger chunks | **None** — no JS bundler, no TS transpiler, no JS minifier; requires external `esbuild` | Built-in `js.Build` (embedded esbuild: TS transpile, tree-shake, bundle, minify) | None built-in; add `esbuild` or `terser` | Manual (`esbuild` / `Bun.build`) |
| **Content-hash filenames for Caddy immutable cache** | Automatic `/_astro/<name>.<hash>.<ext>` for CSS, JS, images, SVGs, and (via `fonts` API) WOFF2 fonts | Hashed filenames for `processed_images/` only; `get_url(..., cachebust=true)` uses **`?h=<sha256>` query strings** (not filenames; unusable in static CSS `@font-face`) | Automatic `\| fingerprint "sha256"` on **all** resources (CSS, JS, images, SVGs, **and WOFF2 fonts**) + SRI `.Data.Integrity` | Hashed filenames for images via `@11ty/eleventy-img`; **manual `crypto` hashing** for CSS/JS/fonts | Manual `crypto` hashing + manifest + URL rewriting |
| **Font & asset preload control** | Full `<head>` control + stable `<Font cssVariable preload />` with `fontProviders.local()` | Manual `<head>` tags; fonts in `static/` unhashed | Full `<head>` control; can preload exact fingerprinted `$font.RelPermalink` and inject into `fonts.css` | Full `<head>` control; manual hashing if preloading hashed fonts | Full `<head>` control |
| **Zero framework runtime JS** | **Yes** (verified in `dist/`: 0 B Astro runtime) | **Yes** (0 B runtime) | **Yes** (0 B runtime) | **Yes** (0 B runtime) | **Yes** (0 B runtime) |

### Priority #2 — Human/Agent Maintainability & Deploy

| Dimension | Astro (stripped) | Zola | Hugo (≥ v0.170) | Eleventy (11ty v3) | Custom Script (Node/Bun) |
|---|---|---|---|---|---|
| **Template ergonomics (humans & LLMs)** | **Excellent** — HTML + TypeScript frontmatter, typed `Props`, standard JS expressions | **Good** — Tera (Jinja2/Twig), clean & familiar; untyped macros | **Weak** — Go `html/template` (`.` context rebinding, `dict`, prefix `eq`/`and`, whitespace trimming) | **Good** — Nunjucks/Liquid/WebC/`.11ty.ts`, familiar to humans & LLMs | **Variable** — clean TS template literals, but bespoke conventions every agent must read |
| **49 Markdown+YAML files** | **Zero edits** — `glob()` loader ignores bodies, emits 0 routes, supports `getEntry()` | **Must rewrite all 49 files** — YAML supported, but custom fields forbidden at top level (must nest under `extra:`) AND every file needs `render: false` (section `render = false` does not suppress children) | **Zero edits** — native YAML frontmatter mapped to `.Params.*`; one `cascade` rule (`build.render = "never"`, `build.list = "local"`) suppresses all 49 routes | **Zero edits** — native YAML via `gray-matter`; one directory data file (`permalink: false`) suppresses routes | **Zero edits** — `gray-matter` reads all 49 files directly |
| **Frontmatter schema validation** | **Built-in Zod** (`src/content.config.ts`) + generated TypeScript types | **None** for `extra:` (untyped map) | **None built-in** — manual `errorf` + `isset` + `printf "%T"` template partial, or external Node/Zod script | **None built-in** — add Zod check inside `addCollection` callback | Manual Zod check in build script |
| **Local dev experience** | `npm run dev` (Vite HMR, instant reload, TS errors) | `zola serve` (sub-10ms live reload, single binary) | `hugo server` (sub-10ms live reload, single binary) | `eleventy --serve` (fast built-in dev server, live reload) | Must build/maintain file watcher + dev server + reload |
| **Dependency & upgrade churn** | **High** — 298 transitive npm packages (`astro` alone); 3 major versions (v5 → v6 → v7) in ~2 years | **Very low** — single Rust binary, 0 prod npm deps (pre-1.0 minor breaks occasionally) | **Very low** — single Go binary, 0 prod npm deps; strong backward compatibility (occasional config renames like `_build` → `build`) | **Moderate** — Node + Sharp + 4–5 extra packages (HTML/CSS/JS minifiers); slow major cadence (v2 → v3) | **Moderate** — still pins Node/Bun + `sharp` + `esbuild` + `lightningcss` + `zod` + `gray-matter` |
| **`Dockerfile` & CI build** | Existing `node:24-alpine` → `caddy:alpine` (zero CI change; `npm ci` + Sharp) | `ghcr.io/getzola/zola:vX.Y.Z` → `caddy:alpine` (pinned tag, no shell, exec-form `RUN`; breaks single-stage purity if `esbuild` added) | `ghcr.io/gohugoio/hugo:vX.Y.Z` → `caddy:alpine` (single binary, sub-second build, zero `npm ci`) | `node:24-alpine` → `caddy:alpine` (same footprint as Astro) | `node:24-alpine` or `oven/bun` → `caddy:alpine` |
| **Migration effort from current repo** | **Near zero** (delete Tailwind & `@astrojs/mdx`, enable AVIF + `fonts` API, remove dead components) | **High** (rewrite 9 pages, 6 components, 49 content files, JS pipeline, design-check globs) | **Medium–High** (rewrite 9 pages + 6 components to Go templates, add validator, update design-check globs) | **Medium** (rewrite 9 pages + 6 components, assemble CSS/JS/HTML/hash pipeline, update design-check globs) | **Medium–High** (author & test custom SSG + rewrite 9 pages + 6 components) |

---

## 3. Deep-Dive Evaluation by Candidate

### 3.1 Astro (Stripped of Tailwind v4 and `@astrojs/mdx`)

**What stripping actually removes:**
Removing `@astrojs/mdx`, `@tailwindcss/vite`, and `tailwindcss` from `package.json` and `astro.config.mjs` eliminates unused MDX machinery and Tailwind's build step while leaving **298 transitive npm packages** reachable from `astro@7.4.13` (down from 335; `pa11y-ci` accounts for 90 dev packages).

**Priority #1 — End-User Output:**
- **Responsive AVIF & WebP:** Built into `astro:assets` via Sharp (`sharp@0.35.5`). `<Picture formats={['avif', 'webp']} widths={...} sizes={...} />` and `getImage({ format: 'avif' | 'webp' })` emit content-hashed variants into `/_astro/` while automatically preventing upscaling and handling PNG alpha transparency (`defy-gravity-white.png`).
  - *Primary source:* [Astro Docs — Images (`<Picture />` and `getImage()`)](https://docs.astro.build/en/guides/images/).
- **Minification & CSS inlining:** Astro v7 uses Vite 8 / Rolldown for production CSS/JS bundling and minification (`vite.build.minify: true`, `cssMinify: true`). `compressHTML` defaults to `'jsx'` (or can be set to `true` for aggressive HTML whitespace removal), and `build.inlineStylesheets` (`'auto'` at 4 KB threshold, or `'always'`) lets small hand-written CSS ship inline with zero extra round-trip.
  - *Primary source:* [Astro Docs — Configuration Reference (`compressHTML`, `build.inlineStylesheets`)](https://docs.astro.build/en/reference/configuration-reference/).
  - *Repo observation:* `Header.astro` currently uses `<script is:inline>`, which bypasses Vite minification; removing `is:inline` lets Astro bundle and minify it automatically. Conversely, `<script>import "../scripts/subscribe";</script>` on `index.astro` and `contact.astro` currently emits a 32-byte wrapper module importing `/_astro/subscribe.<hash>.js` — a minor 2-hop module waterfall that can be eliminated by importing from a shared layout/component or inlining.
- **Fingerprinting & Fonts:** All bundled CSS, JS, SVGs, and Sharp-processed images already land in `/_astro/<name>.<hash>.<ext>`, matching `Caddyfile`'s `@astro path /_astro/*` immutable cache rule. Moving the 4 Host Grotesk `.woff2` files from `public/fonts/` into `src/assets/fonts/` and registering them via Astro's stabilized top-level `fonts` config (`fontProviders.local()`) + `<Font cssVariable="..." preload />` outputs content-hashed `/_astro/fonts/<hash>.woff2` files and emits `<link rel="preload">` automatically.
  - *Primary source:* [Astro Docs — Fonts (`fontProviders.local()` & `<Font preload />`)](https://docs.astro.build/en/guides/fonts/).
- **Zero framework runtime JS:** Confirmed directly in `dist/`: zero Astro client runtime is emitted on any of the 9 pages.

**Priority #2 — Maintainability & Deploy:**
- **Ergonomics & Content:** `.astro` files keep HTML, typed `interface Props`, and TypeScript data queries cleanly separated; both humans and LLMs write idiomatic `.astro` with minimal syntax errors. `src/content.config.ts` already reads all 49 Markdown+YAML files via `glob()` with Zod validation and zero unwanted routes. *(Note: `src/content.config.ts` line 1 currently imports `z` from `astro:content`; Astro v6+ docs recommend `import { z } from 'astro/zod'`.)*
  - *Primary source:* [Astro Docs — Content Collections (`glob()` & Zod)](https://docs.astro.build/en/guides/content-collections/).
- **Upgrade churn (the main downside):** Astro has shipped three major versions in ~2 years — v5 (Vite 6, Content Layer API), v6 (Vite 7, Node 22+, Zod 4, legacy collections removed), and v7 (Vite 8/Rolldown, stricter Rust `.astro` compiler, Sätteri Markdown engine, `compressHTML: 'jsx'` default). Removing Tailwind v4 and `@astrojs/mdx` removes the two most fragile integration seams, leaving only core static Astro APIs (`astro:assets`, `astro:content`, `fonts`).
  - *Primary sources:* [Astro v5 Upgrade Guide](https://docs.astro.build/en/guides/upgrade-to/v5/), [Astro v6 Upgrade Guide](https://docs.astro.build/en/guides/upgrade-to/v6/), [Astro v7 Upgrade Guide](https://docs.astro.build/en/guides/upgrade-to/v7/).
- **Docker/CI:** Keeps existing `Dockerfile` (`node:24-alpine` → `caddy:alpine`) and `.github/workflows/deploy.yml` unchanged beyond `/beta` removal. `scripts/check-design.mjs` and `.pa11yci.json` work untouched.

---

### 3.2 Zola (Rust Single Binary, Tera Templates, `resize_image`)

**Priority #1 — End-User Output:**
- **Responsive AVIF & WebP:** Zola's built-in `resize_image(path, width, height, op, format, quality, speed)` natively supports both `format="webp"` and `format="avif"` (with configurable `quality` and AVIF `speed`), and outputs deterministic arg-hashed filenames into `static/processed_images/<name>.<hash>.<ext>` (skipping unchanged images across builds). Responsive `<picture>`/`srcset` markup must be written as a Tera macro.
  - *Primary source:* [Zola Docs — Image Processing (`resize_image`)](https://www.getzola.org/documentation/content/image-processing/).
- **Minification gaps:** `minify_html = true` minifies HTML natively, and built-in Sass (`compile_sass = true`, powered by `grass`) compiles and minifies `.scss`/`.sass` files. **However, Zola has no plain-CSS minifier (files in `static/` are copied verbatim) and no JavaScript bundler, TypeScript compiler, or JS minifier.** To transpile and minify the site's 3 TypeScript scripts (`InteractiveDots`, `subscribe.ts`, `partnerships` toggle), you must either hand-port them to unminified JS or bolt on an external bundler like `esbuild` — undermining the single-binary pitch.
  - *Primary sources:* [Zola Docs — Configuration (`minify_html`, `compile_sass`)](https://www.getzola.org/documentation/getting-started/configuration/), [Zola Docs — Sass](https://www.getzola.org/documentation/content/sass/).
- **Fingerprinting friction for Caddy:** While `resize_image` produces hashed filenames under `/processed_images/`, Zola's cache-busting helper `get_url(path="...", cachebust=true)` appends a **query string** (`?h=<sha256>`), not a hashed filename. This creates two issues for immutable Caddy caching: (1) `Caddyfile` must match query parameters (`@hashed query h=*`) rather than an immutable directory prefix, and (2) static CSS `@font-face` rules cannot call Tera's `get_url(..., cachebust=true)`, leaving `fonts/*.woff2` unhashed unless `@font-face` is rendered inside HTML templates.
  - *Primary source:* [Zola Docs — Templates Overview (`get_url`, `get_hash`)](https://www.getzola.org/documentation/templates/overview/).

**Priority #2 — Maintainability & Deploy:**
- **Template ergonomics:** Tera (Jinja2/Twig syntax) is clean and readable for humans and LLMs, though untyped.
- **49 Markdown+YAML files — Disqualifying Friction (verified against official docs):**
  1. Contrary to older assumptions, Zola **does support YAML frontmatter** delimited by `---` (alongside native TOML `+++`).
  2. **However, Zola strictly rejects unknown top-level frontmatter keys.** Any field outside Zola's fixed built-in schema (`title`, `description`, `date`, `weight`, `render`, etc.) throws a build error unless nested inside `extra:`. All 49 files (`authors`, `venue`, `year`, `partner`, `featured`, `order`, `audience`, `duration`, `gets`, `time`, `funding`, `link`, `testimonial`) would have to be rewritten to move custom fields under `extra:`.
  3. **Suppressing 49 standalone routes:** Setting `render = false` on a Zola section (`_index.md`) only prevents rendering the section index page itself — **child pages still render as individual HTML files** unless every single one of the 49 files explicitly sets `render: false` in its frontmatter (or all 49 files are converted into pure YAML/TOML data files read with `load_data()`).
  - *Primary sources:* [Zola Docs — Page Front Matter](https://www.getzola.org/documentation/content/page/), [Zola Docs — Section Front Matter (`render = false`)](https://www.getzola.org/documentation/content/section/).
- **Schema validation:** None for `extra:` fields (explicitly treated as an untyped free-form map).
- **Docker/CI:** Official images live at `ghcr.io/getzola/zola:vX.Y.Z` (no `:latest` tag; distroless with no shell, requiring exec-form `RUN ["zola", "build"]`). Very clean *only* if no external JS/CSS bundler is added.
  - *Primary source:* [Zola Docs — Installation (Docker)](https://www.getzola.org/documentation/getting-started/installation/).

---

### 3.3 Hugo (Go Single Binary, Go Templates, Hugo Pipes)

**Priority #1 — End-User Output (Ties Astro at the Ceiling):**
- **Responsive AVIF & WebP:** Native AVIF encoding/decoding was added in **Hugo v0.162.0**, and as of **Hugo v0.170.0** the separate "Extended" edition was discontinued because standard Hugo builds natively include modern image codecs (WebP and AVIF). Configurable via `[imaging.webp]` and `[imaging.avif]` (`quality`, `encoderSpeed`, `compression`). Requires a small Go `<picture>` partial (~25 lines).
  - *Primary sources:* [Hugo Docs — Image Processing](https://gohugo.io/content-management/image-processing/), [Hugo Docs — Configure Imaging](https://gohugo.io/configuration/imaging/).
- **Full single-binary HTML/CSS/JS minification:**
  - **HTML:** `hugo --minify` runs `tdewolff/minify` over HTML, SVG, JSON, and XML — stricter and tighter than Astro's whitespace-only `compressHTML`.
  - **CSS:** `css.Build` (introduced in Hugo v0.158.0, powered by embedded **esbuild**) recursively bundles `@import`, lowers modern CSS syntax, and minifies plain CSS without Node or Sass.
  - **JS/TS:** `js.Build` (powered by embedded **esbuild**) transpiles TypeScript, tree-shakes, bundles, and minifies all 4 client scripts natively — zero Node in the production build.
  - *Primary sources:* [Hugo Docs — `css.Build`](https://gohugo.io/functions/css/build/), [Hugo Docs — `js.Build`](https://gohugo.io/functions/js/build/), [Hugo Docs — Configure Minify](https://gohugo.io/configuration/minify/).
- **Universal filename fingerprinting:** `| fingerprint "sha256"` works uniformly across CSS, JS, images, SVGs, **and local WOFF2 fonts** (`resources.Get "fonts/..." | fingerprint`), emitting content-hashed filenames plus `.Data.Integrity` SRI hashes. Fonts can be preloaded via `$font.RelPermalink` and interpolated into `fonts.css` via `resources.ExecuteAsTemplate`, allowing 100% immutable Caddy caching on every static asset.
  - *Primary source:* [Hugo Docs — `resources.Fingerprint`](https://gohugo.io/functions/resources/fingerprint/).
- **Zero framework runtime JS:** 100% static HTML + our 4 esbuild-compiled scripts (tiny ones can be inlined via `$js.Content | safeJS`).

**Priority #2 — Maintainability & Deploy:**
- **49 Markdown+YAML files — Zero Edits Needed:** Hugo natively parses YAML frontmatter (`---`), exposes `title`/`description` as built-in fields and all other custom fields as `.Params.*` (no `extra:` nesting needed), and ignores unused Markdown bodies. A single `[[cascade]]` rule in `hugo.toml` setting `build.render = "never"` and `build.list = "local"` for `/research/*`, `/training/*`, and `/partnerships/*` (plus `disableKinds = ["taxonomy", "term"]`) prevents generating 49 unwanted HTML routes while keeping section iteration and `site.GetPage` lookups working.
  - *Primary source:* [Hugo Docs — Build Options (`render`, `list`, `cascade`)](https://gohugo.io/content-management/build-options/).
- **Template ergonomics (the main downside):** Go's `html/template` language (`{{ range }}`, `{{ with }}`, `.` context rebinding requiring `$.`, `dict` maps for passing args to partials, prefix comparisons `eq`/`and`/`not`, `{{- ... -}}` whitespace markers, `safeHTML`/`safeJS` escaping) has noticeably higher friction and error rates for both humans and LLMs than `.astro` or Tera/Nunjucks. The 9-page scope keeps the total template volume small (~900 LOC), so this is survivable, but it is a persistent tax on every future UI edit.
- **Schema validation:** No built-in schema engine like Zod. Must either maintain a `validate-frontmatter.html` partial using `errorf`, `isset`, and `printf "%T"` to fail builds on bad types/missing fields, or run a standalone Node/Zod check alongside `scripts/check-design.mjs`.
  - *Primary source:* [Hugo Docs — `errorf`](https://gohugo.io/functions/errors/errorf/).
- **Docker/CI & supply chain (the main upside):** Single Go binary via `ghcr.io/gohugoio/hugo:vX.Y.Z` → `caddy:alpine`. Sub-second builds, zero `npm ci`, zero Sharp native binary build/download issues, zero JS dependency churn in production.
  - *Primary source:* [Hugo Docs — Installation](https://gohugo.io/installation/).

---

### 3.4 Eleventy (11ty v3 + `@11ty/eleventy-img`)

**Priority #1 — End-User Output:**
- **Responsive AVIF & WebP:** Official `@11ty/eleventy-img` (powered by Sharp) is genuinely excellent — `eleventyImageTransformPlugin` scans rendered HTML `<img>` tags and automatically rewrites them into `<picture>` elements with `avif`, `webp`, and fallback sources, responsive `widths`, and hash-named files (`filenameFormat`, `hashLength`).
  - *Primary source:* [Eleventy Docs — Image Plugin (`@11ty/eleventy-img`)](https://www.11ty.dev/docs/plugins/image/).
- **Everything else is DIY:** Eleventy v3 includes `@11ty/eleventy-plugin-bundle` in core, which collects CSS/JS text blocks but **does not minify, transpile TypeScript, or fingerprint filenames**. Reaching parity with Astro or Hugo requires wiring up:
  - `html-minifier-terser` inside `eleventyConfig.addTransform` (guarding `this.page.outputPath !== false`),
  - `lightningcss` or `esbuild` for CSS bundling/minification and TypeScript compilation of `InteractiveDots`, `subscribe.ts`, and `partnerships`,
  - Custom Node `crypto` content-hashing logic (or Vite) for CSS, JS, and font filenames.
  - *Primary sources:* [Eleventy Docs — Bundle Plugin](https://www.11ty.dev/docs/plugins/bundle/), [Eleventy Docs — Transforms (HTML minification)](https://www.11ty.dev/docs/transforms/), [Eleventy Docs — TypeScript](https://www.11ty.dev/docs/languages/typescript/).

**Priority #2 — Maintainability & Deploy:**
- **49 Markdown+YAML files:** Clean fit — native YAML frontmatter via `gray-matter`, and a single directory data file (e.g., `content/content.json` with `{ "permalink": false }`) suppresses all 49 HTML outputs while keeping them in `collections.*`.
  - *Primary sources:* [Eleventy Docs — Permalinks (`permalink: false`)](https://www.11ty.dev/docs/permalinks/), [Eleventy Docs — Data Cascade](https://www.11ty.dev/docs/data-cascade/).
- **Why it loses to Astro here:** Eleventy v3 has a slower major-version cadence and cleaner ESM core than Astro, **but** it still requires Node + `npm ci` + Sharp in `Dockerfile` (so it does not eliminate the Node Docker stage), requires rewriting all 9 pages and 6 components into Nunjucks/Liquid/WebC, drops built-in Zod validation, and forces this repo to maintain bespoke glue for HTML/CSS/JS minification, TypeScript compilation, and asset hashing that Astro (and Hugo) already provide natively.

---

### 3.5 Minimal Custom Build Script (Node / Bun Sanity Check)

On paper, a 9-page site with 49 YAML files, 3 raster images, and 4 vanilla scripts looks tempting to replace with a ~150-line script using `sharp`, `esbuild`, `lightningcss`, `gray-matter`, `zod`, and template literals.

In practice, once you implement everything required by Priority #1 and Priority #2 cleanly:
1. Reading + Zod-validating 49 YAML files and exposing `getEntry`/`getCollection` (~50 LOC)
2. `sharp` AVIF + WebP resizing with content-hash caching so local rebuilds don't re-encode 20+ AVIF/WebP variants on every edit (~80 LOC)
3. `esbuild` + `lightningcss` bundling/minification + content-hash manifest + rewriting CSS/JS/font/SVG URLs across HTML and CSS (~80 LOC)
4. HTML templating + escaping + layout/component composition + HTML minification (~80 LOC)
5. Local dev server with file watching and live reload for humans/agents + `pa11y-ci` preview server (~70 LOC)

That "150-line script" becomes **350–500 lines of bespoke build infrastructure** that still pulls Node/Bun + `sharp` + `esbuild` + `lightningcss` + `zod` + `gray-matter` into `Dockerfile`, delivers **zero end-user byte advantage** over stripped Astro or Hugo, and forces every future human contributor and AI agent to learn custom build conventions instead of standard documented tools.

---

## 4. Decision Framing for Parent Map `#78`

The decision genuinely narrows to **two viable options** — **Astro (stripped)** vs. **Hugo (≥ v0.170)** — because both hit the exact same Priority #1 end-user output ceiling while Zola, Eleventy, and a custom script each incur avoidable compromises.

### Choose **Astro (stripped)** (Recommended) if:
- You want **zero migration risk** and fastest path to shipping Priority #1 wins (switching `<Image>`/`getImage` to AVIF+WebP `<Picture>`, moving Host Grotesk WOFF2s to Astro's `fonts` API for `/_astro/fonts/` hashing + preload, removing `is:inline` on `Header.astro`, fixing the 32B `subscribe.ts` wrapper chunk, and deleting Tailwind v4 + `@astrojs/mdx` + 3 dead components).
- You value **human & AI-agent template readability** (`.astro` + typed `Props`) and **built-in Zod frontmatter validation** over eliminating Node from the Docker builder stage.
- Accepting ~298 transitive npm packages in the `node:24-alpine` builder stage (zero shipped to users) and occasional Astro major bumps is an acceptable trade-off.

### Choose **Hugo (≥ v0.170)** only if:
- Eliminating Node/`npm ci` from production Docker builds and escaping JS framework major-version churn is a top-order goal.
- You are willing to accept a one-time rewrite of the 9 pages + 6 components into Go `html/template` syntax, live with Go template ergonomics for future edits, and add a small frontmatter validation check (`errorf` partial or standalone Zod script).

---

## Primary Sources Cited

- **Repository files (`carte-uoft/carte-website`, `main` @ `1be4dd4`):** `package.json`, `package-lock.json`, `astro.config.mjs`, `src/content.config.ts`, `src/layouts/BaseLayout.astro`, `src/pages/*.astro`, `src/components/*.astro`, `src/assets/*`, `src/scripts/subscribe.ts`, `src/content/{research,training,partnerships}/*.md`, `Dockerfile`, `Caddyfile`, `.github/workflows/deploy.yml`, `infra/docker-compose.yml`, `.pa11yci.json`, `scripts/check-design.mjs`.
- **Astro:**
  - Images (`<Picture />`, `<Image />`, `getImage()`, Sharp): https://docs.astro.build/en/guides/images/
  - Fonts (`fonts`, `fontProviders.local()`, `<Font preload />`): https://docs.astro.build/en/guides/fonts/
  - Content Collections (`glob()` loader, Zod): https://docs.astro.build/en/guides/content-collections/
  - Configuration Reference (`compressHTML`, `build.inlineStylesheets`): https://docs.astro.build/en/reference/configuration-reference/
  - Upgrade Guides: https://docs.astro.build/en/guides/upgrade-to/v5/ , https://docs.astro.build/en/guides/upgrade-to/v6/ , https://docs.astro.build/en/guides/upgrade-to/v7/
- **Zola:**
  - Page Front Matter (TOML/YAML, `extra`, `render`): https://www.getzola.org/documentation/content/page/
  - Section Front Matter (`render = false` behavior): https://www.getzola.org/documentation/content/section/
  - Image Processing (`resize_image`, WebP/AVIF, `processed_images`): https://www.getzola.org/documentation/content/image-processing/
  - Configuration (`minify_html`, `compile_sass`): https://www.getzola.org/documentation/getting-started/configuration/
  - Sass: https://www.getzola.org/documentation/content/sass/
  - Templates Overview (`get_url` `cachebust`, `get_hash`): https://www.getzola.org/documentation/templates/overview/
  - Installation & Docker (`ghcr.io/getzola/zola`): https://www.getzola.org/documentation/getting-started/installation/
- **Hugo:**
  - Image Processing & Imaging Config (WebP & AVIF, v0.162 / v0.170): https://gohugo.io/content-management/image-processing/ , https://gohugo.io/configuration/imaging/
  - `css.Build` (esbuild CSS bundling/minification): https://gohugo.io/functions/css/build/
  - `js.Build` (esbuild JS/TS bundling/minification): https://gohugo.io/functions/js/build/
  - `resources.Fingerprint`: https://gohugo.io/functions/resources/fingerprint/
  - Minify (`tdewolff/minify`): https://gohugo.io/configuration/minify/
  - Build Options (`render: never`, `list: local`, `cascade`): https://gohugo.io/content-management/build-options/
  - Template Validation (`errorf`): https://gohugo.io/functions/errors/errorf/
  - Installation & Docker (`ghcr.io/gohugoio/hugo`): https://gohugo.io/installation/
- **Eleventy (11ty):**
  - Image Plugin (`@11ty/eleventy-img`, `eleventyImageTransformPlugin`): https://www.11ty.dev/docs/plugins/image/
  - Bundle Plugin: https://www.11ty.dev/docs/plugins/bundle/
  - Permalinks (`permalink: false`) & Data Cascade: https://www.11ty.dev/docs/permalinks/ , https://www.11ty.dev/docs/data-cascade/
  - Transforms (HTML minification): https://www.11ty.dev/docs/transforms/
  - TypeScript Support: https://www.11ty.dev/docs/languages/typescript/
