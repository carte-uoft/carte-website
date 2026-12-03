# CSS Architecture Options on Top of the Carte Design System

> Research for [carte-uoft/carte-website#80](https://github.com/carte-uoft/carte-website/issues/80) (parent map [#78](https://github.com/carte-uoft/carte-website/issues/78)).  
> Snapshot audited: commit `1be4dd4` (`tailwindcss@4.1.17`, `@tailwindcss/vite@4.1.17`, `astro@7.4.13`, `dist/_astro/BaseLayout.DvNOk-iw.css`).

## Executive Summary & Recommendation

1. **Why CSS is currently 71.5 KB raw (13.6 KB gzip / 14.5 KB zstd-3):** `src/styles/global.css` imports `@import "tailwindcss";` with no `source(...)` directive. Tailwind v4's Oxide scanner therefore scans the entire repository root, pulling **196+ phantom utility classes** from non-`src/` files—chiefly `docs/superpowers/` (+172 utilities, +30.1 KB unminified) and `PRODUCT.md` (+2.1 KB from the prose word `"shadow"`). This ships explicitly banned off-brand classes (`bg-indigo-600`, `from-indigo-900`, `via-purple-600`, `bg-gradient-to-br`, `shadow-2xl`, `backdrop-blur-lg`, `bg-[#FDFBF7]`, `border-slate-200`, `border-l-4`) and **69 `@property` rules** (4.4 KB + 1.9 KB `@layer properties` fallback) to every visitor.
2. **What Tailwind is actually doing in `src/`:** Across all 19 `.astro` files (17 active + 2 unused components, `CarouselNav.astro` and `CheckItem.astro`), Tailwind supplies **281 unique utility classes**—73.7% of which are pure **layout & spacing** (207 unique, 804 uses). The single string `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` repeats **34 times**, and `leading-relaxed` repeats **36 times** while 6 of the 10 role classes already defined in `src/styles/carte-type.css` (`carte-lead`, `carte-body`, `carte-small`, `carte-micro`, `carte-mono`, `carte-display`) have **0 uses**. Zero off-brand Tailwind colors, shadows, gradients, or blurs are used anywhere in `src/`.
3. **Top architectural choice — Pure Vanilla CSS + small layout primitives, bundled/minified by LightningCSS (Candidates 1 + 3 combined):**
   - **Smallest payload:** **27.3 KB raw / 6.3 KB gzip / 6.9 KB zstd (-3) / 6.0 KB zstd (-19)** with **0 `@property` rules**—61.8% smaller raw and 53.8% smaller gzip than the current build, and 42.6% smaller raw / 36.9% smaller gzip than even a fully scoped + stripped Tailwind v4 build (47.6 KB raw / 9.9 KB gzip).
   - **Strongest AI-slop resistance:** Off-brand palettes, shadows, gradients, arbitrary hex utilities, and uniform spacing classes **do not exist in the CSS vocabulary**; humans and agents can only compose Carte's semantic tokens, components, and ~15 layout primitives.
   - **100% SSG-portable:** Zero Node/Vite lock-in. Works natively with Astro/Vite, Hugo (`resources.Concat | minify`), Zola (`static/` or `sass/`), or a standalone Rust `lightningcss` binary.
   - **Cleanest design-system sync:** Removes Tailwind-specific `@theme` and `@utility` dialect directives so `theme.css` and `carte-components.css` become standard `:root` CSS matching `../carte-design-system/` and `carte-components/` (which has already drifted).
4. **Best zero-migration interim fix (if deferring markup edits):** Scoping + stripping Tailwind v4 (Candidate 5) with `source(none)` + explicit `@source` on `.astro`/`.ts` directories (excluding `src/content/*.md`, where `particle-filter-systems.md` triggers 13 filter `@property` rules!) and `@theme { --color-*: initial; --shadow-*: initial; --blur-*: initial; --animate-*: initial; }` cuts output to **47.6 KB raw / 9.9 KB gzip** in ~15 lines of CSS, but retains 23 `@property` rules and still permits arbitrary slop (`bg-[#...]`, `shadow-[...]`, `bg-linear-to-r`, `border-l-4`).

---

## 1. Forensic Audit of Current CSS & Class Usage in `src/`

### 1.1 Exact Class Inventory Across All 19 `.astro` Files

Audit of all 19 `.astro` files (`9` pages, `9` components, `1` layout; zero `<style>` blocks exist in any `.astro` file) plus runtime class mutations in `src/scripts/subscribe.ts` (`carte-status--success`, `carte-status--error`) and dynamic template literals (`door--partners`, `door--faculty`, `door--students`):

| Category | Unique Classes | Total Uses | Share of Unique | Representative Classes & Counts |
|---|---:|---:|---:|---|
| **Carte `carte-*` components & type roles** | 16 | 95 | 4.7% | `carte-h2` (19), `carte-h4` (17), `carte-btn-primary` (11), `carte-h1` (8), `carte-check` (8), `carte-label` (7), `carte-card` (5), `carte-input` (5), `carte-h3` (5) |
| **Carte patterns & base classes** | 27 | 79 | 8.0% | `link-arrow` (12), `plain-list` (11), `row` (7), `page-close` (6), `meta` (4), `title` (4), `card-demo` (3), `on-inverse` (3), `record-list` (2), `work-list` (2), `door-row` (1), `home-close` (1), `skip-link` (1) |
| **Custom `@utility` tokens (`utilities.css`)** | 13 | 119 | 3.9% | `text-muted` (40), `border-subtle` (21), `text-body` (18), `text-on-inverse-muted` (17), `text-subtle` (7), `bg-card` (5), `bg-page` (2), `hover:bg-sunken` (2), `hover:bg-info` (2), `text-strong` (2), `bg-inverse` (1) |
| **Subtotal — Carte Design System** | **56** | **293** | **16.6%** | All defined in `src/styles/*.css` |
| **Tailwind: Layout & positioning** | 124 | 420 | 36.8% | `mx-auto` (41), `max-w-7xl` (40), `flex` (25), `items-center` (21), `max-w-3xl` (13), `relative` (12), `overflow-hidden` (12), `hidden` (11), `inline-block` (11), `w-full` (9), `grid` (8), `max-w-2xl` (7), `max-w-[38rem]` (6), `lg:grid-cols-[13rem_1fr]` (2), `-z-10` (1) |
| **Tailwind: Spacing** | 83 | 384 | 24.6% | `px-4` (42), `sm:px-6` (40), `lg:px-8` (39), `mb-3` (23), `mb-8` (21), `mb-5` (14), `mb-4` (11), `mb-6` (11), `lg:py-16` (11), `py-1` (10), `pb-16` (9), `py-14` (8), `py-12` (7), `pt-16` (7), `lg:pt-20` (7), `lg:pb-24` (7) |
| **Tailwind: Typography** | 28 | 146 | 8.3% | `leading-relaxed` (36), `text-sm` (19), `text-lg` (18), `font-bold` (12), `text-xl` (8), `font-semibold` (8), `font-medium` (7), `tabular-nums` (4), `text-xs` (4), `text-base` (3), `underline` (3) |
| **Tailwind: Color, surface, border, radius** | 29 | 103 | 8.6% | `border-t` (15), `hover:text-white` (10), `text-white` (9), `text-secondary-blue` (7), `bg-uoft-blue` (6), `rounded-full` (6), `rounded-lg` (5), `rounded-xl` (5), `hover:text-secondary-blue` (5), `bg-secondary-blue` (3) |
| **Tailwind: Effects, motion, a11y** | 17 | 57 | 5.0% | `transition-colors` (22), `scroll-mt-28` (12), `scroll-mt-24` (2), `sr-only` (2), `pointer-events-none` (2), `translate-x-1`/`8` (3), `scale-x-0`/`100` (2), `origin-left` (1), `disabled:*` (4, unused component) |
| **Subtotal — Tailwind Utilities** | **281** | **1,110** | **83.4%** | **0** off-brand colors, **0** shadows, **0** gradients, **0** backdrop-blurs |
| **Total Extracted Tokens** | **337** | **1,403** | **100%** | Across 19 `.astro` files |

Key structural observations from `src/`:
- **Redundant layout boilerplate:** `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` appears **34 times** verbatim across pages and components—a single `.container` class replaces ~170 utility occurrences immediately.
- **Half-adopted `carte-type.css`:** `src/styles/carte-type.css` defines 10 role classes, but only headings (`carte-h1`–`carte-h4`) are used (`8 + 19 + 5 + 17 = 49` uses). All 6 non-heading roles (`carte-display`, `carte-lead`, `carte-body`, `carte-small`, `carte-micro`, `carte-mono`) have **0 uses**, while pages compose `text-lg text-body leading-relaxed` / `text-xl text-muted leading-relaxed` manually (`36` occurrences of `leading-relaxed`).
- **Orphaned components:** `src/components/CarouselNav.astro` (23 unique static classes, including `disabled:opacity-40`, `disabled:cursor-not-allowed`, `hover:bg-info`) and `src/components/CheckItem.astro` (3 unique static classes) are imported in **0 files**, yet still get scanned into the production bundle.

### 1.2 Why `dist/_astro/BaseLayout.DvNOk-iw.css` Is 71.5 KB

Direct byte-level dissection of `dist/_astro/BaseLayout.DvNOk-iw.css` (`71,506 B` raw, `13,555 B` gzip -9, `11,531 B` brotli -11, `14,462 B` zstd -3, `12,329 B` zstd -19):

| Top-Level Block in `BaseLayout.DvNOk-iw.css` | Raw Bytes | Share | Notes |
|---|---:|---:|---|
| `@layer utilities` | 35,950 B | 50.3% | 481 utility rules (incl. nested `@layer properties` `@supports` fallback: 1,930 B) |
| Unlayered Carte components/patterns (`carte-components.css`, `carte-patterns.css`, `base.css`) | 14,615 B | 20.4% | Carte's own authored rules |
| `@property` declarations | 4,365 B | 6.1% | **69** `--tw-*` `@property` blocks (gradients, shadows, rings, blurs, backdrop filters, transforms) |
| `@layer base` (Tailwind Preflight + `base.css`) | 4,179 B | 5.8% | Preflight reset (`8,380 B` unmin in `node_modules/tailwindcss/preflight.css`) + `base.css` |
| `@layer theme` | 3,652 B | 5.1% | Brand tokens + unused default Tailwind color/shadow/blur variables triggered by phantom classes |
| Unlayered `:root` (`carte-components.css` tokens) | 2,700 B | 3.8% | Primitive + semantic tokens |
| Comments | 1,998 B | 2.8% | Preserved comments |
| `@layer components` (`carte-type.css`, `.plain-list`) | 1,557 B | 2.2% | Layered Carte rules |
| `@font-face` (`fonts.css`) | 1,282 B | 1.8% | Host Grotesk variable font subsets |
| Unlayered `@media` (`carte-patterns.css`, `base.css`) | 1,207 B | 1.7% | Responsive component rules & `prefers-reduced-motion` |
| **Total** | **71,506 B** | **100.0%** | **~24 KB raw (33.5%) is pure non-`src/` doc-scanning bloat** |

#### Forensic Proof via `@tailwindcss/oxide` Scanner

Running the installed `@tailwindcss/oxide` scanner + `@tailwindcss/node` compiler (`v4.1.17`) against each repository directory proves the exact root cause. Per the [Tailwind CSS v4 source detection documentation](https://tailwindcss.com/docs/detecting-classes-in-source-files), `@import "tailwindcss";` without `source(...)` automatically scans the entire repository root, skipping only `.gitignore` entries, lockfiles, and binary files:

| Scan Scope / Non-`src/` Culprit | New Valid Utilities | Unminified Utility Delta | Examples Confirmed in `dist/_astro/BaseLayout.DvNOk-iw.css` |
|---|---:|---:|---|
| `src/**/*.{astro,ts,js}` (true app code) | 300 | 26,678 B (base) | Actual site classes (+ a few prose words in `.astro` comments/text) |
| `src/content/*.md` (43 Markdown entries) | +1 (`filter`) | +1,985 B | `particle-filter-systems.md` triggers `.filter` + **13** `--tw-blur`/`--tw-drop-shadow*` `@property` rules |
| **`docs/`** (`docs/superpowers/{plans,specs}/`) | **+172** | **+30,052 B** | `bg-indigo-600`, `from-indigo-900`, `via-purple-600`, `to-pink-600`, `bg-gradient-to-br`, `shadow-2xl`, `shadow-lg`, `hover:shadow-amber-100/50`, `backdrop-blur-lg`, `bg-[#FDFBF7]`, `bg-[#F2F0EB]`, `border-slate-200`, `border-l-4`, `outline-none` |
| **`PRODUCT.md`** | +3 | +2,060 B | Prose word `"shadow"` triggers `.shadow` + **14** `--tw-shadow*`/`--tw-ring-*` `@property` rules |
| `public/` | +5 | +436 B | `blur`, `collapse`, `left-2`, `top-2`, `truncate` |
| `carte-components/` | +2 | +361 B | `border-collapse`, `uppercase` |
| `DESIGN.md` | +5 | +349 B | `inline`, `outline`, `rounded`, `text-wrap`, `uppercase` |
| `README.md` | +1 | +31 B | `inline` |

> **Subtle trap for `source("../")`:** Even scoping Tailwind to `src/` via `@import "tailwindcss" source("../");` still scans `src/content/*.md`, where a single research paper (`src/content/research/particle-filter-systems.md`) injects `.filter` and **13 `@property` declarations** (+1.2 KB minified). To eliminate markdown false positives in Tailwind v4, you must use `source(none)` + explicit `@source` directives (or `@source not "../content"`).

---

## 2. Candidate-by-Candidate Technical Evaluation

### Candidate 1: Pure Vanilla CSS + Small Layout Primitives

**Architecture:** Author standard CSS using native `@layer reset, tokens, base, components, layout, utilities;` ([MDN `@layer`](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer): Baseline Widely Available since March 2022—Chrome/Edge 99+, Firefox 97+, Safari 15.4+) and native CSS Nesting ([MDN CSS Nesting](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_nesting): Baseline Widely Available—Chrome/Edge 120+, Firefox 117+, Safari 17.2+). Convert `theme.css` from `@theme { ... }` to `:root { ... }`, convert `utilities.css` from `@utility` to plain classes inside `@layer utilities`, add a ~400 B modern reset and ~2.5 KB of layout primitives (`.container`, `.prose-measure`, `.lead-measure`, `.band`, `.stack`, `.cluster`, `.grid-2/3/4`, `.handbook`, `.sr-only`), and move component-specific layout rules (Header, Footer, Hero, SectionIndex, Mitacs funding switch) into component CSS.

- **End-user weight (measured):** Carte's 7 existing CSS files total `34,744 B` raw (`23,706 B` minified). Adding the minimal reset, layout primitives, and migrated component CSS yields **39,199 B raw / 9,644 B gzip / 10,537 B zstd (-3) / 9,164 B zstd (-19)** unminified, with **0 `@property` rules**. When served through Astro/Vite, Hugo (`resources.Concat | minify`), or Zola (`compile_sass = true`), automatic bundling and minification brings this straight down to **~27–29 KB raw / ~6.3–6.8 KB gzip**.
- **AI-slop resistance:** **Highest.** Because no atomic utility generator exists, an LLM or developer *cannot* emit `shadow-lg`, `bg-indigo-600`, `bg-gradient-to-r`, `border-l-4`, `text-slate-600`, or `p-[13px]` in HTML and have it render. Only Carte's semantic classes and ~15 documented layout primitives exist.
- **SSG portability:** **Highest (zero build dependencies).** Works identically in Astro, Hugo ([`resources.Concat`](https://gohugo.io/functions/resources/concat/) + [`resources.Minify`](https://gohugo.io/functions/resources/minify/)), Zola ([`static/` or `sass/`](https://www.getzola.org/documentation/content/sass/)), or plain static HTML with zero Node.js or Vite required.
- **Maintainability:** Eliminates the `@theme` / `@utility` Tailwind dialect split that currently prevents `src/styles/carte-components.css` from being standalone. One-time migration effort is moderate (~17 active `.astro` files, collapsing 34 `.container` strings, adopting unused `carte-type.css` body/lead roles, and extracting ~5 component stylesheets). Without a bundler (Candidate 3), multiple `<link>` tags or `@import` chains must either be concatenated by the SSG or kept to a small number of files.

### Candidate 2: Open Props (Selective Imports Alongside `carte-*`)

**Architecture:** Import selected custom-property modules from [Open Props](https://open-props.style/) ([`argyleink/open-props`](https://github.com/argyleink/open-props)), e.g., `sizes.min.css` or `aspects.min.css`, either vendored as static CSS or tree-shaken via [`postcss-jit-props`](https://www.npmjs.com/package/postcss-jit-props).

- **Critical primary-source mismatch:** Open Props ships **CSS custom properties (`--size-*`, `--radius-*`, `--ease-*`, `--gray-*`, `--shadow-*`, `--gradient-*`), not layout utility classes** (no `.container`, `.stack`, `.grid-*`). Worse, Carte **already defines its own complete primitive & semantic token set** in `src/styles/carte-components.css` (`--space-1`..`--space-28`, `--radius-sm`..`--radius-pill`, `--dur-*`, `--ease-*`, `--shadow-*: none`) and `theme.css` (official U of T palette). Importing Open Props creates a redundant, competing token namespace (`--size-3` vs `--space-3`) while still requiring you to write all Candidate 1 layout primitives by hand.
- **End-user weight:** Per [open-props.style](https://open-props.style/), the full `open-props.min.css` bundle (500+ props) is ~34 KB raw / ~9 KB gzip / 4.0 KB Brotli. Selective imports (`sizes.min.css` + `aspects.min.css`, ~2 KB raw) on top of Candidate 1/3 yield **~29–31 KB minified raw / ~6.8–7.3 KB gzip / ~7.5 KB zstd (-3)** with **0 `@property` rules**. Note: Open Props' `media.min.css` relies on CSS `@custom-media` ([W3C Media Queries Level 5](https://drafts.csswg.org/mediaqueries-5/#custom-mq)), which is **not natively supported in production browsers** (behind a flag in Firefox; unshipped in Chrome/Safari) and requires LightningCSS or PostCSS transpilation.
- **AI-slop resistance:** **Poor if bundled broadly; neutral if strictly selective.** Full `open-props.min.css` ships rainbow color ramps (`--indigo-6`), drop shadows (`--shadow-4`), and gradients (`--gradient-12`)—directly reintroducing the exact slop `DESIGN.md` forbids. Even selective `sizes.min.css` introduces spacing steps outside `DESIGN.md`'s 12-step `--space-*` scale.
- **SSG portability:** Vendored static `.min.css` modules work without Node/Vite (Zola/Hugo compatible), **except** `media.min.css` (`@custom-media`) and `postcss-jit-props` (which require PostCSS/Node or LightningCSS).
- **Maintainability:** Net negative for Carte. Adds an external dependency whose tokens conflict with `../carte-design-system/` and `carte-components/` without reducing migration work by a single line.

### Candidate 3: LightningCSS (Standalone Bundler/Minifier + Vanilla CSS + Layout Primitives)

**Architecture:** The exact same clean vanilla CSS + small layout primitives as Candidate 1, processed through [Lightning CSS](https://lightningcss.dev/) (`--bundle --minify --targets` and optionally `--custom-media`). Lightning CSS is a Rust-based CSS parser, bundler, transformer, and minifier ([`parcel-bundler/lightningcss`](https://github.com/parcel-bundler/lightningcss)) that inlines `@import` chains ([bundling docs](https://lightningcss.dev/bundling.html)), merges adjacent selectors/declarations and reduces shorthands ([minification docs](https://lightningcss.dev/minification.html)), lowers native CSS nesting and `@custom-media` to target browsers, and adds/strips vendor prefixes via Browserslist targets ([transpilation docs](https://lightningcss.dev/transpilation.html)).

- **End-user weight (measured using installed `lightningcss` binary):**
  - Carte's existing 7 CSS files alone: **23,706 B raw / 5,361 B gzip / 5,990 B zstd (-3) / 5,138 B zstd (-19)**.
  - Full Candidate 3 bundle (Carte 7 files + minimal reset + layout primitives + migrated Header/Footer/Hero/SectionIndex/toggle CSS): **27,303 B raw / 6,256 B gzip / 6,944 B zstd (-3) / 5,985 B zstd (-19)**, **0 `@property` rules**.
  - That is **44.2 KB (61.8%) smaller raw** and **7.3 KB (53.8%) smaller gzip** than the current `BaseLayout.DvNOk-iw.css`.
- **AI-slop resistance:** **Highest (identical to Candidate 1).** Zero utility-class generator; off-brand utilities do not exist. Because LightningCSS bundles standard CSS, `scripts/check-design.mjs` can remain focused on copy, a11y, literal hex, and raw CSS property guards (`box-shadow:`, `linear-gradient(`).
- **SSG portability:** **High (no Node.js runtime required).** LightningCSS is written in Rust and compiles to a single standalone CLI binary via `cargo build --release --features cli --locked` (note: prebuilt platform binaries are published via the npm package `lightningcss-cli` rather than direct GitHub Release tarballs, so non-Node Docker/CI images either build/cache the Rust binary via `cargo` or install it in a builder stage). Furthermore, if Astro/Vite is retained, Vite supports LightningCSS natively; if migrating to Hugo or Zola, Hugo's `resources.Concat | minify` or Zola's built-in Rust `grass` Sass compiler can even replace LightningCSS entirely unless `@custom-media` or aggressive nesting lowering is needed.
- **Maintainability:** **Best overall balance.** Developers author modular, readable CSS files (`tokens.css`, `carte-components.css`, `carte-patterns.css`, `carte-type.css`, `layout.css`, `site.css`) with `@import`, `@layer`, and native nesting, and ship a single hyper-minified, single-request CSS bundle. Directly compatible with `../carte-design-system/` and `carte-components/`.

### Candidate 4: UnoCSS (On-Demand Atomic CSS Restricted to Layout/Brand Presets)

**Architecture:** Replace Tailwind v4 with [UnoCSS](https://unocss.dev/) configured in `uno.config.ts` with either `presets: []` + explicit custom layout/spacing [`rules`](https://unocss.dev/config/rules) and Carte [`theme`](https://unocss.dev/config/theme), or a tightly pruned [`@unocss/preset-mini`](https://unocss.dev/presets/mini) paired with UnoCSS's native [`blocklist`](https://unocss.dev/config/blocklist) (note: avoid [`@unocss/preset-wind4`](https://unocss.dev/presets/wind4), which re-introduces Tailwind v4's `properties` `@property` layer!).

- **End-user weight (modeled on exact `src/**/*.{astro,ts,js}` utilities without `@property` + minimal reset + Carte CSS, LightningCSS-minified):** **~41–43 KB raw (~42,963 B measured upper bound) / ~8.5–8.8 KB gzip / ~9.3–9.6 KB zstd (-3) / ~8.0–8.2 KB zstd (-19)**, **0 `@property` rules** (with `presetMini` or custom `rules`). Still ~15 KB raw (~2.5 KB gzip) heavier than Candidate 3 because ~260 individual atomic utility rules + responsive variants carry more selector overhead than ~15 layout primitives.
- **AI-slop resistance:** **High (much stronger than Tailwind v4, slightly below Vanilla CSS).** Unlike Tailwind v4, UnoCSS's `blocklist` natively accepts regexes with custom build-time error/warning messages (e.g., blocking `/^shadow/`, `/^bg-gradient/`, `/slate-/`, arbitrary color values `/^(bg|text|border)-\[#/`), and `presets: []` lets you enforce a **strict allowlist** where unlisted utilities simply do not compile.
- **SSG portability:** **Low (requires Node.js).** Even though [`@unocss/cli`](https://unocss.dev/integrations/cli) decouples UnoCSS from Vite (allowing use with Hugo or Zola via a sidecar CLI step), UnoCSS is TypeScript/Node.js-only with no standalone native binary. Pairing Zola or Hugo with UnoCSS forces a Node.js toolchain back into CI and local dev.
- **Maintainability:** Lowest migration effort for existing `.astro` markup if keeping Tailwind-like class names via `presetMini`, **but** introduces a bespoke `uno.config.ts` DSL that diverges from standard CSS and `../carte-design-system/`. Agents trained heavily on Tailwind defaults also frequently hallucinate utility names blocked by a custom UnoCSS allowlist.

### Candidate 5: Scoped / Stripped Tailwind v4

**Architecture:** Keep Tailwind v4 (`@tailwindcss/vite` or standalone CLI) but fix source scanning and strip default theme ramps inside `src/styles/global.css` using official Tailwind v4 directives ([source detection docs](https://tailwindcss.com/docs/detecting-classes-in-source-files), [theme variables docs](https://tailwindcss.com/docs/theme)):

```css
@import "tailwindcss" source(none);
@source "../pages";
@source "../components";
@source "../layouts";
@source "../scripts";

@theme {
  --color-*: initial;
  --color-white: #ffffff;
  --color-transparent: transparent;
  --color-current: currentColor;
  --shadow-*: initial;
  --inset-shadow-*: initial;
  --drop-shadow-*: initial;
  --blur-*: initial;
  --animate-*: initial;
  --font-*: initial;
}
```

- **End-user weight (measured with installed `@tailwindcss/node@4.1.17` + `lightningcss`):**
  - `source("../")` only (scans `src/content/*.md`): **48,935 B raw / 10,131 B gzip / 10,987 B zstd (-3) / 9,468 B zstd (-19)**, **36 `@property` rules** (13 from `particle-filter-systems.md`!).
  - `source(none)` + `.astro`/`.ts` dirs + stripped `@theme`: **47,590 B raw / 9,912 B gzip / 10,759 B zstd (-3) / 9,262 B zstd (-19)**, **23 `@property` rules** (`--tw-translate-*`, `--tw-scale-*`, `--tw-rotate-*`, `--tw-skew-*`, `--tw-space-*`, `--tw-border-style`, `--tw-leading`, `--tw-font-weight`, `--tw-tracking`, `--tw-ordinal`, `--tw-slashed-zero`, `--tw-numeric-*`, `--tw-duration` = 1,344 B + ~850 B `@layer properties` fallback).
  - Still **20.3 KB (74%) larger raw** and **3.7 KB (58%) larger gzip** than Candidate 3 because Tailwind Preflight (~3.5 KB min), `@property` boilerplate (~2.2 KB min), and ~280 single-purpose atomic utility rules remain.
- **AI-slop resistance (empirically tested against `tailwindcss@4.1.17`):**
  - **Blocked (0 B emitted):** `bg-indigo-600`, `text-slate-600`, `shadow-lg`, `shadow-2xl`, `backdrop-blur-md`, `from-indigo-500`, `to-purple-600`, `animate-bounce`.
  - **Still ALLOWED and compiled:** `bg-gradient-to-r` (+141 B), `bg-linear-to-r` (+255 B), `border-l-4` (+447 B), `focus:outline-none` (+111 B), and **every arbitrary value escape hatch**: `bg-[#ff00ff]` (+59 B), `text-[#64748b]` (+50 B), `shadow-[0_10px_25px_rgba(0,0,0,0.2)]` (+2,203 B, re-injecting all shadow `@property` rules!), `bg-[linear-gradient(90deg,red,blue)]` (+110 B), `rounded-[28px]`, `p-[13px]`.
  - **Verdict:** Significantly narrows default slop, but arbitrary values and structural utilities (`border-l-4`, `focus:outline-none`, brand-color gradients) remain live, so `scripts/check-design.mjs` stays mandatory.
- **SSG portability:** **Medium-High.** Unlike UnoCSS, Tailwind v4 distributes official **standalone native executables** (`tailwindcss-linux-x64`, `tailwindcss-macos-arm64`, etc.) on [GitHub Releases](https://github.com/tailwindlabs/tailwindcss/releases) with zero Node.js runtime needed—so it can run alongside Zola or Hugo as a pre-build step. (Note: Hugo's built-in [`css.TailwindCSS`](https://gohugo.io/functions/css/tailwindcss/) pipe expects npm `@tailwindcss/cli` + Node, whereas invoking the standalone binary directly avoids Node.)
- **Maintainability:** **Zero markup migration today**, making it the lowest-effort immediate patch. However, it preserves the Tailwind dialect (`@theme`, `@utility`) in `src/styles/`, keeps `theme.css` coupled to Tailwind's build step, and keeps 34 repeated `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` strings and unused `carte-type.css` roles in markup.

---

## 3. Side-by-Side Comparison Matrix

| Criterion | Current Baseline (TW v4 root scan) | 1. Pure Vanilla CSS + Primitives | 2. Open Props (selective) + Primitives | 3. LightningCSS + Vanilla CSS + Primitives | 4. UnoCSS (restricted layout/brand) | 5. Scoped + Stripped Tailwind v4 |
|---|---|---|---|---|---|---|
| **Raw CSS bytes** | 71,506 B *(measured)* | 39,199 B unmin *(measured)* / ~28 KB if SSG-minified | ~29–31 KB min *(est. from C3 + 2–4 KB props)* | **27,303 B** *(measured)* | ~41–43 KB min *(modeled: 42,963 B)* | 47,590 B *(measured)* |
| **Gzip (-9)** | 13,555 B | 9,644 B unmin / ~6.5 KB SSG-min | ~6.8–7.3 KB | **6,256 B** | ~8.5–8.8 KB | 9,912 B |
| **Zstd (-3 / -19)** | 14,462 / 12,329 B | 10,537 / 9,164 B unmin | ~7.5 / 6.5 KB | **6,944 / 5,985 B** | ~9.3–9.6 / 8.0–8.2 KB | 10,759 / 9,262 B |
| **`@property` bloat** | 69 rules (4.4 KB + 1.9 KB fallback) | **0 rules** | **0 rules** | **0 rules** | **0 rules** *(with `presetMini` / custom; avoid `presetWind4`)* | 23 rules (1.3 KB + 0.8 KB fallback); 36 if scanning `.md` |
| **AI-slop resistance** | Very low (even banned classes ship via docs!) | **Highest** (off-brand utilities don't exist) | Low (full) / Neutral (selective; adds extra tokens) | **Highest** (off-brand utilities don't exist) | **High** (regex `blocklist` + allowlist `rules`) | **Medium** (blocks named ramps; allows `bg-[#...]`, `shadow-[...]`, `bg-linear-to-r`, `border-l-4`) |
| **SSG portability (Zola / Hugo / Astro)** | Requires Node/Vite (`@tailwindcss/vite`) | **Universal** (zero build tools; native in Zola/Hugo/Astro) | Static `.min.css` universal; `media.min.css` & JIT require PostCSS/LightningCSS | **High** (standalone Rust binary via `cargo` or `lightningcss-cli`; redundant if Hugo/Zola minify) | **Low** (Node.js required even with `@unocss/cli`) | **Medium-High** (standalone binary on GitHub Releases works w/ Zola/Hugo, though Hugo's `css.TailwindCSS` expects Node) |
| **Migration effort** | None | Medium (17 active `.astro` files + ~5 component CSS files; delete 2 dead components) | Medium+ (same as C1 plus reconciling `--size-*` vs `--space-*`) | Medium (same as C1 + 1 CLI/build step) | Low-Medium (`uno.config.ts` + minor class tweaks) | **Trivial** (~15 lines in `src/styles/global.css`) |
| **Design-system & `carte-components/` sync** | Poor (`@theme`/`@utility` dialect split) | **Excellent** (100% standard CSS matching `../carte-design-system/`) | Poor (competing token namespace) | **Excellent** (100% standard CSS, single minified bundle) | Fair (custom JS config duplicates token definitions) | Poor (retains `@theme`/`@utility` dialect split) |

---

## 4. Maintainability & Design-System Sync Findings

1. **`carte-components/` has already drifted from `src/styles/carte-components.css`:**
   - `carte-components/carte-components.css` still defines retired cream canvas (`--color-pale-bg: #FDFBF7`), retired Tailwind slate neutrals (`--color-slate-900`..`050`), retired U of T Blue tints (`--color-uoft-blue-100`/`050`), and `--radius-2xl` (20px) on `.carte-card`.
   - `src/styles/carte-components.css` retired all of those in favor of white canvas + Cool Gray 2 (`--color-cool-gray-25`/`50`) and `--radius-lg` (12px), and moved the palette out to `src/styles/theme.css` (`@theme`) so Tailwind could read it.
   - Moving to **Vanilla CSS + LightningCSS** (Candidates 1/3) lets `src/styles/theme.css` become plain `:root { ... }` matching `../carte-design-system/tokens/colors.css`, allowing `carte-components/carte-components.css` and `src/styles/carte-components.css` to be synced from a single vanilla CSS source without Tailwind-specific `@theme` / `@utility` directives.
2. **Impact on `scripts/check-design.mjs`:**
   - 10 of the 18 rules in `scripts/check-design.mjs` (`no-shadow`, `no-gradient`, `no-body-colour-override`, `no-accent-icons`, `no-accent-wash`, `no-left-rule`, `no-slate-body-copy`, `no-outline-none`, `official-neutrals-only`, `no-blue-wash`) exist primarily to catch Tailwind utility misuse.
   - Under **Vanilla CSS + LightningCSS**, those checks become belt-and-suspenders rather than the primary defense—and should be updated to also guard raw CSS declarations (`box-shadow:` other than `none`, `linear-gradient(`, `radial-gradient(`) and inline `style="..."` hex/shadow escapes, while keeping the copy, a11y (`decorative-svg-hidden`, `no-nested-main`), and `palette-single-source` checks.
3. **Quick wins independent of architecture choice:**
   - Delete unused `src/components/CarouselNav.astro` and `src/components/CheckItem.astro` (0 imports across `src/`).
   - Adopt the 6 unused type roles in `src/styles/carte-type.css` (`carte-lead`, `carte-body`, `carte-small`, etc.) to replace 36 repetitive `leading-relaxed` + `text-lg`/`text-xl`/`text-sm` combinations.
   - If Tailwind v4 remains during an incremental migration, apply the Candidate 5 `source(none)` + explicit `@source` + stripped `@theme` patch immediately to stop shipping 196+ doc-scanned off-brand utilities (~24 KB raw savings in 5 minutes).

---

## Primary Sources

- **Repository files (commit `1be4dd4`):** `src/styles/global.css`, `src/styles/theme.css`, `src/styles/carte-components.css`, `src/styles/carte-patterns.css`, `src/styles/carte-type.css`, `src/styles/base.css`, `src/styles/utilities.css`, `src/styles/fonts.css`, `scripts/check-design.mjs`, `carte-components/carte-components.css`, `carte-components/CLAUDE.md`, `DESIGN.md`, `astro.config.mjs`, `package.json`, `dist/_astro/BaseLayout.DvNOk-iw.css`, and all 19 `.astro` files under `src/`.
- **Tailwind CSS v4 official docs & source (`v4.1.17`):**
  - [Detecting classes in source files](https://tailwindcss.com/docs/detecting-classes-in-source-files) (`source(...)`, `source(none)`, `@source`, `@source not`)
  - [Theme variables](https://tailwindcss.com/docs/theme) (`@theme`, `--color-*: initial`, `--*: initial`)
  - [Tailwind CLI & standalone executables](https://tailwindcss.com/docs/installation/tailwind-cli) and [GitHub Releases](https://github.com/tailwindlabs/tailwindcss/releases)
  - Installed package sources: `node_modules/tailwindcss/{index.css,theme.css,preflight.css,utilities.css}`, `@tailwindcss/oxide`, `@tailwindcss/node`
- **Lightning CSS official docs & repo:**
  - [Lightning CSS documentation](https://lightningcss.dev/) ([Bundling](https://lightningcss.dev/bundling.html), [Minification](https://lightningcss.dev/minification.html), [Transpilation](https://lightningcss.dev/transpilation.html))
  - [`parcel-bundler/lightningcss`](https://github.com/parcel-bundler/lightningcss) (`cli` Cargo feature, `lightningcss-cli`)
- **Open Props official docs & repo:**
  - [Open Props](https://open-props.style/) (`open-props.min.css` 4.0 kB Brotli, modular imports)
  - [`argyleink/open-props`](https://github.com/argyleink/open-props) and [`postcss-jit-props`](https://www.npmjs.com/package/postcss-jit-props)
- **UnoCSS official docs:**
  - [Blocklist](https://unocss.dev/config/blocklist), [Rules](https://unocss.dev/config/rules), [Theme](https://unocss.dev/config/theme), [`@unocss/preset-mini`](https://unocss.dev/presets/mini), [`@unocss/preset-wind4`](https://unocss.dev/presets/wind4), [`@unocss/cli`](https://unocss.dev/integrations/cli)
- **CSS & SSG standards:**
  - MDN: [`@layer`](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer), [CSS Nesting](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_nesting)
  - W3C: [Media Queries Level 5 — Custom Media Queries](https://drafts.csswg.org/mediaqueries-5/#custom-mq)
  - Hugo: [`css.TailwindCSS`](https://gohugo.io/functions/css/tailwindcss/), [`resources.Concat`](https://gohugo.io/functions/resources/concat/), [`resources.Minify`](https://gohugo.io/functions/resources/minify/)
  - Zola: [Sass](https://www.getzola.org/documentation/content/sass/), [Directory Structure (`static/`)](https://www.getzola.org/documentation/getting-started/directory-structure/)
