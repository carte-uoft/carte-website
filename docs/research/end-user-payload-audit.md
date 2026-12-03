# Research: End-User Payload, Caddy Delivery, and Client-JS Audit

**Issue:** [#79](https://github.com/carte-uoft/carte-website/issues/79) (parent map: [#78](https://github.com/carte-uoft/carte-website/issues/78))  
**Measured baseline:** Commit `1be4dd4` (`main`), Astro `7.4.13`, Tailwind CSS `4.1.17`, Sharp `0.35.5`, Caddy (`caddy:alpine`)  
**Scope:** All 9 production routes of `carte.utoronto.ca`, `dist/` build artifacts, `Caddyfile` / `Caddyfile.internal` / `infra/docker-compose.yml`, image/SVG assets, and client-side JavaScript.

---

## Executive Summary & Prioritized Impact

Today, a cold desktop visit (`1440px @ 2x DPR`) to `https://carte.utoronto.ca/` transfers **319.9 KB across 12 requests** (and **171.2–191.7 KB** across the other 8 routes), while the background dot canvas runs an **unbounded 60–120 FPS `requestAnimationFrame` loop whenever the user's cursor sits anywhere over the viewport**.

Combining purely **zero-visual-change** optimizations reduces desktop `/` cold-load transfer from **319.9 KB → 93.7–109.0 KB (-65.9% to -70.7%)**, reduces the other 8 routes by **58%–65%**, enables real HTTP/3, fixes repeat-visit font caching, and cuts idle page CPU from continuous 60–120 FPS (~165k+ canvas calls/sec) to **0%**.

| Priority | Zero-Visual-Change Optimization | Measured Savings / Impact | Effort |
| :--- | :--- | :--- | :--- |
| **1** | **Add HTTP compression in `Caddyfile`** (`encode zstd gzip` + optional build-time `.br`/`.zst`/`.gz` with `file_server { precompressed }`) | **-112.3 KB to -118.8 KB** on `/` (-35.1% to -37.1%); **-107.8 KB to -123.1 KB** (-58.2% to -67.0%) on all other 8 routes | 1–5 lines |
| **2** | **Fix desktop double-download of hero image on `/`** (`src/pages/index.astro` mobile `<Image>` has `loading="eager"` inside `lg:hidden` with no `<picture>` guard) | **-67,854 B** (-67.9 KB) and **-1 request** on every desktop `/` load | ~5 lines |
| **3** | **Fix `InteractiveDots.astro` rAF loop + batch inactive dots + deduplicate initial `ResizeObserver`** | Idle CPU/GPU from **60–120 FPS forever (~165k–330k canvas draw calls/sec)** → **0 FPS / 0% CPU** once cursor stops moving; eliminates double 20 MB canvas init on load | Small refactor |
| **4** | **Serve AVIF hero (with WebP fallback) at `quality: 50–60`** (avoiding `quality: 80` trap!) | **-16.0 KB to -31.3 KB** on desktop `/` (1280w); **-10.2 KB to -19.0 KB** on mobile `/` (800w) | ~10 lines |
| **5** | **Cache-Control for `/fonts/*` & HTML + UDP 443 in `docker-compose.yml` + HSTS** | Eliminates repeat-visit font revalidation (20.2 KB hot path), fixes broken HTTP/3 QUIC advertised by `Alt-Svc`, eliminates HTTP→HTTPS redirect on repeat visits | ~10 lines |
| **6** | **Reuse single UofT Engineering SVG in footer (`brightness-0 invert`) + `loading="lazy"`** | **-26,323 B raw / -9,496 B gzip / -8,205 B br11** and **-1 request** on desktop (`>= 1280px`); defers below-fold fetch on mobile/tablet | ~3 lines |
| **7** | **Size `/about` headshot (`width`/`widths`), remove `is:inline` on `Header.astro`, eliminate 32 B subscribe shim waterfall, delete dead `CarouselNav.astro`** | **-5.5 KB to -12.9 KB** on `/about`; removes 2,520 B raw unminified inline JS duplicated in all 9 HTML files; removes 1 sequential JS round-trip on `/` & `/contact` | Small cleanup |

---

## 1. Full Byte Inventory (`dist/`)

All measurements below were taken directly from the production build output in `dist/` (commit `1be4dd4`, Astro `7.4.13`) using system `gzip` (`-6`, `-9`), `zstd` (`-3` matching Caddy's default level, `-19` for static precompression), and `brotli` (`-q 5`, `-q 11`).

### 1.1 Per-File Asset Inventory

#### HTML Routes (9 routes)

| Route | Built File | Raw (B) | Gzip-6 (B) | Gzip-9 (B) | Zstd-3 (B) | Zstd-19 (B) | Br-5 (B) | Br-11 (B) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | `index.html` | 23,524 | 7,405 | 7,399 | 7,895 | 7,195 | 6,933 | 6,066 |
| `/about` | `about/index.html` | 22,452 | 6,606 | 6,600 | 7,078 | 6,426 | 6,107 | 5,395 |
| `/contact` | `contact/index.html` | 26,543 | 6,716 | 6,708 | 7,134 | 6,491 | 6,203 | 5,422 |
| `/faculty` | `faculty/index.html` | 21,481 | 6,509 | 6,507 | 6,976 | 6,359 | 6,048 | 5,324 |
| `/mitacs-project-explorer` | `mitacs-project-explorer/index.html` | 17,474 | 5,333 | 5,331 | 5,693 | 5,213 | 4,939 | 4,379 |
| `/partnerships` | `partnerships/index.html` | 27,551 | 8,422 | 8,414 | 9,006 | 8,177 | 7,891 | 6,899 |
| `/research` | `research/index.html` | 30,070 | 9,491 | 9,479 | 10,002 | 9,197 | 8,842 | 7,618 |
| `/students` | `students/index.html` | 24,222 | 7,179 | 7,174 | 7,722 | 6,999 | 6,719 | 5,913 |
| `/training` | `training/index.html` | 23,609 | 7,045 | 7,040 | 7,504 | 6,860 | 6,530 | 5,724 |

*Note:* Every HTML file currently embeds a 2,520-byte unminified `<script>` from `Header.astro` (`is:inline`). `partnerships/index.html` also embeds a 999-byte minified `<script type="module">` for the Mitacs funding toggle.

#### Shared CSS, JS, SVG, and Font Assets

| Asset | Type | Raw (B) | Gzip-6 (B) | Zstd-3 (B) | Zstd-19 (B) | Br-5 (B) | Br-11 (B) | Loaded On |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `_astro/BaseLayout.DvNOk-iw.css` | CSS | 71,506 | 13,641 | 14,462 | 12,329 | 12,691 | 11,531 | All 9 routes |
| `_astro/InteractiveDots...DLb8TK2A.js` | JS | 4,786 | 2,162 | 2,268 | 2,147 | 2,054 | 1,950 | All 9 routes |
| `_astro/subscribe.BWf3nrXY.js` | JS | 1,283 | 689 | 713 | 705 | 593 | 553 | `/`, `/contact` |
| `_astro/index...DpwX3LCh.js` | JS shim | 32 | —* | —* | —* | —* | —* | `/` (`import"./subscribe...js";`) |
| `_astro/contact...DpwX3LCh.js` | JS shim | 32 | —* | —* | —* | —* | —* | `/contact` (`import"./subscribe...js";`) |
| `_astro/uoft-eng-blue.w5uh9geO.svg` | SVG | 28,391 | 10,094 | 10,329 | 9,435 | 9,799 | 8,680 | All 9 routes (`>= 1280px`) |
| `_astro/uoft-eng-white.CbOAEcl6.svg` | SVG | 26,323 | 9,496 | 9,755 | 8,923 | 9,225 | 8,205 | All 9 routes (footer, eager!) |
| `_astro/uoft-crest.C7Td0ndT.svg` | SVG | 3,824 | 1,715 | 1,770 | 1,672 | 1,683 | 1,507 | All 9 routes (`< 1280px`) |
| `favicon.svg` (`?v=6`) | SVG | 403 | —* | —* | —* | —* | —* | All 9 routes |
| `fonts/hostgrotesk-normal-latin.woff2` | WOFF2 | 20,196 | —† | —† | —† | —† | —† | All 9 routes (preloaded) |
| `fonts/hostgrotesk-normal-latin-ext.woff2` | WOFF2 | 11,840 | —† | —† | —† | —† | —† | None (0 Latin-Ext glyphs used) |
| `fonts/hostgrotesk-italic-latin.woff2` | WOFF2 | 22,012 | —† | —† | —† | —† | —† | None (0 italic text used) |
| `fonts/hostgrotesk-italic-latin-ext.woff2` | WOFF2 | 12,896 | —† | —† | —† | —† | —† | None (0 italic/Latin-Ext used) |

\* Below Caddy `encode`'s default `minimum_length` of 512 bytes (sent uncompressed).  
† Already Brotli-compressed inside WOFF2 container; Caddy's default compressible MIME matcher skips `font/woff2` (recompressing adds 13–28 B overhead).

#### Responsive Raster Images (`dist/_astro/*.webp` & `public/hero-image.jpg`)

| Asset | Dimensions | Raw (B) | Source / Used On |
| :--- | :--- | ---: | :--- |
| `_astro/hero-image.B25neY_S_ZK20yr.webp` | 400×267 | 17,384 | `/` mobile `<Image>` `400w` |
| `_astro/hero-image.B25neY_S_Udmjg.webp` | 640×426 | 31,834 | `/` desktop `Hero.astro` `640w` |
| `_astro/hero-image.B25neY_S_2eL8uo.webp` | 800×533 | 42,834 | `/` mobile `<Image>` `800w` |
| `_astro/hero-image.B25neY_S_Z2ehWRD.webp` | 960×640 | 51,560 | `/` desktop `Hero.astro` `960w` |
| `_astro/hero-image.B25neY_S_WT9WH.webp` | 1200×800 | 67,854 | `/` mobile `<Image>` `1200w` (**also eagerly fetched on desktop!**) |
| `_astro/hero-image.B25neY_S_ZH1b4Q.webp` | 1280×853 | 73,468 | `/` desktop `Hero.astro` `1280w` & `src` fallback |
| `_astro/hero-image.B25neY_S_1yClm.webp` | 1600×1066 | 93,522 | `/` desktop `Hero.astro` `1600w` & mobile `src` fallback |
| `_astro/alex-headshot.DsTjbudh_Z1baL5a.webp` | 400×400 | 15,466 | `/about` (unbounded `<Image>`, rendered in 160×160 CSS box) |
| `_astro/alex-headshot.DsTjbudh_1UHmyE.webp` | 128×128 | 1,888 | `/contact` (`width={128} height={128}`, rendered in 64×64 CSS box) |
| `_astro/defy-gravity-white.ee5cNFt8_1yfuIf.webp` | 60×32 | 968 | Footer (`1x`, `loading="lazy"`) |
| `_astro/defy-gravity-white.ee5cNFt8_Zbc0jd.webp` | 120×64 | 2,140 | Footer (`2x`, `loading="lazy"`) |
| `_astro/defy-gravity-white.ee5cNFt8_2mOtBg.webp` | 180×96 | 3,244 | Footer (`3x`, `loading="lazy"`) |
| `hero-image.jpg` (in `public/`) | 1600×1066 | 285,570 | `og:image` / `twitter:image` meta tags only (not fetched by browsers) |

*Ancillary `public/` assets not loaded by the 9 site routes:* `public/email/` (7 PNGs, 1,033,432 B raw) for email newsletters, and `public/materials/` (14 Quarto HTML/Bootstrap/Popper/Tippy files, 950,019 B raw) for standalone workshop handouts.

### 1.2 Cold-Load End-User Transfer Totals per Route

Totals below include HTML, `BaseLayout.css`, `InteractiveDots.js`, preloaded `hostgrotesk-normal-latin.woff2`, `favicon.svg`, header logo (`uoft-eng-blue.svg` on desktop `>= 1280px`; `uoft-crest.svg` on mobile), footer `uoft-eng-white.svg`, lazy footer `defy-gravity-white` (`2x` = 2,140 B), and route-specific JS/images. On `/mitacs-project-explorer`, the third-party Retool `<iframe>` (`loading="lazy"`) is excluded from first-party bytes. Compression applies only to compressible MIME types `>= 512 B` (matching Caddy's behavior).

#### Desktop Cold Load (`1440px @ 2x DPR`)

| Route | Reqs | Today Raw (B) | + Caddy `gzip` (B) | + Caddy `zstd` (B) | + Precomp `br -11` (B) | Gzip Savings |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 12 | **319,906** | 207,580 | 209,515 | 201,078 | -35.1% (-112.3 KB) |
| `/about` | 9 | **191,663** | 80,204 | 82,097 | 73,966 | -58.2% (-111.5 KB) |
| `/contact` | 11 | **183,491** | 67,457 | 69,320 | 61,000 | -63.2% (-116.0 KB) |
| `/faculty` | 8 | **175,226** | 64,641 | 66,529 | 58,429 | -63.1% (-110.6 KB) |
| `/mitacs-project-explorer` | 8 | **171,219** | 63,465 | 65,246 | 57,484 | -62.9% (-107.8 KB) |
| `/partnerships` | 8 | **181,296** | 66,554 | 68,559 | 60,004 | -63.3% (-114.7 KB) |
| `/research` | 8 | **183,815** | 67,623 | 69,555 | 60,723 | -63.2% (-116.2 KB) |
| `/students` | 8 | **177,967** | 65,311 | 67,275 | 59,018 | -63.3% (-112.7 KB) |
| `/training` | 8 | **177,354** | 65,177 | 67,057 | 58,829 | -63.3% (-112.2 KB) |

#### Mobile Cold Load (`390px @ 2x DPR`)

| Route | Reqs | Today Raw (B) | + Caddy `gzip` (B) | + Caddy `zstd` (B) | + Precomp `br -11` (B) | Gzip Savings |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 11 | **196,851** | 100,713 | 102,468 | 95,417 | -48.8% (-96.1 KB) |
| `/about` | 9 | **167,096** | 71,825 | 73,538 | 66,793 | -57.0% (-95.3 KB) |
| `/contact` | 11 | **158,924** | 59,078 | 60,761 | 53,827 | -62.8% (-99.8 KB) |
| `/faculty` | 8 | **150,659** | 56,262 | 57,970 | 51,256 | -62.7% (-94.4 KB) |
| `/mitacs-project-explorer` | 8 | **146,652** | 55,086 | 56,687 | 50,311 | -62.4% (-91.6 KB) |
| `/partnerships` | 8 | **156,729** | 58,175 | 60,000 | 52,831 | -62.9% (-98.6 KB) |
| `/research` | 8 | **159,248** | 59,244 | 60,996 | 53,550 | -62.8% (-100.0 KB) |
| `/students` | 8 | **153,400** | 56,932 | 58,716 | 51,845 | -62.9% (-96.5 KB) |
| `/training` | 8 | **152,787** | 56,798 | 58,498 | 51,656 | -62.8% (-96.0 KB) |

*Font usage verification:* Programmatic inspection of all 9 built HTML files and `BaseLayout.DvNOk-iw.css` confirms zero Latin-Extended characters (`U+0100–U+02BA`, `U+1E00–U+1EFF`) and zero italic elements or utility classes (`<em>`, `<i>`, `.italic`; only `.not-italic` on `<address>`). Because `src/styles/fonts.css` splits subsets with `unicode-range` and browsers only download `@font-face` faces matching rendered characters and styles ([CSS Fonts Module Level 4](https://www.w3.org/TR/css-fonts-4/#font-face-loading)), only `hostgrotesk-normal-latin.woff2` (20,196 B, preloaded via `<link rel="preload" as="font" crossorigin>`) is fetched on page load.

---

## 2. Caddy Delivery & Infrastructure Audit

Audited files: `Caddyfile`, `Caddyfile.internal`, `Dockerfile`, and `infra/docker-compose.yml`.

### 2.1 Compression Is Completely Disabled Today

- **Primary source:** Per the official [Caddy `encode` directive documentation](https://caddyserver.com/docs/caddyfile/directives/encode), **Caddy does not enable HTTP compression by default** — compression is only active when the `encode` directive (or `file_server { precompressed }`) is explicitly present in the Caddyfile.
- **Current state:** Neither `Caddyfile` nor `Caddyfile.internal` includes `encode` or `precompressed`. Consequently, `BaseLayout.DvNOk-iw.css` (71.5 KB), all 9 HTML documents (17.5–30.1 KB), `uoft-eng-*.svg` (28.4 KB + 26.3 KB), and `InteractiveDots...js` (4.8 KB) are all served raw over the wire.
- **Built-in behavior of `encode`:**
  - Writing `encode` (or equivalently `encode zstd gzip`) enables `zstd` (preferred, default level ~3) and `gzip` (default level 5), negotiates via `Accept-Encoding`, uses a default `minimum_length` of **512 bytes**, and applies Caddy's default compressible `Content-Type` matcher ([`modules/caddyhttp/encode/encode.go`](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/encode/encode.go)), which includes `text/*` (`text/html`, `text/css`), `application/javascript*`, `application/json*`, and `image/svg+xml*`, while excluding already-compressed binary formats (`image/webp`, `image/avif`, `font/woff2`).
  - Note from our measurements: default dynamic `zstd` (level 3) is ~1.8–2.0 KB *larger* per route than `gzip -6` (though faster to encode/decode). Native on-the-fly Brotli (`encode br`) is not bundled in stock `caddy:alpine`.
- **Best-in-class static option (zero Caddy plugins, zero runtime CPU):**
  - Per the official [Caddy `file_server` documentation](https://caddyserver.com/docs/caddyfile/directives/file_server), stock Caddy natively supports `file_server { precompressed br zstd gzip }` (or bare `precompressed`, which defaults to `br zstd gzip` in that order), looking up `.br`, `.zst`, and `.gz` sidecar files on disk alongside the uncompressed file.
  - Because `dist/` has only ~20 compressible site files, precompressing them in the `Dockerfile` builder stage (`brotli -q 11`, `zstd -19`, `gzip -9`) takes <1 second at build time, gives **Brotli-11** (-6.5 KB/route vs. dynamic gzip, -8.4 KB/route vs. dynamic zstd-3) with **0% runtime compression CPU**, and keeping `encode zstd gzip` handles any non-precompressed or proxied responses (`/api/subscribe`, `/beta/*`, `/neighbourhoods/*`).

### 2.2 `Cache-Control` Coverage Gaps

- **Primary source:** Caddy's [`file_server` directive](https://caddyserver.com/docs/caddyfile/directives/file_server) automatically sets `ETag` and `Last-Modified` and handles `If-None-Match` / `If-Modified-Since` (`304 Not Modified`), but **does not set `Cache-Control`**. Without `Cache-Control`, browsers fall back to heuristic freshness lifetimes ([RFC 9111 §4.2.2](https://httpwg.org/specs/rfc9111.html#heuristic.freshness)) or issue conditional validation requests on every navigation.
- **Current coverage in `Caddyfile` (lines 42–43) and `Caddyfile.internal` (lines 6–7):**
  - `@astro path /_astro/*` → `Cache-Control "public, max-age=31536000, immutable"` ([RFC 8246](https://httpwg.org/specs/rfc8246.html)). This correctly covers CSS, JS, WebP images, and `uoft-*.svg` (all content-hashed by Astro/Vite).
- **Missing coverage:**
  1. **`/fonts/*` (high priority — 20.2 KB hot path on every route):** Self-hosted variable WOFF2 files have no `Cache-Control`. Adding `@fonts path /fonts/*` → `header @fonts Cache-Control "public, max-age=31536000, immutable"` eliminates revalidation stalls on repeat visits (rename filename if font ever updates).
  2. **HTML documents (`/` and `/*/index.html`):** No explicit `Cache-Control`. Without it, a browser can heuristically cache an HTML page (typically 10% of age since `Last-Modified`) and serve stale HTML pointing to deleted `/_astro/*` hashes after a deploy! Setting `Cache-Control "public, max-age=0, must-revalidate"` (or `no-cache`) on HTML guarantees instant `304 Not Modified` ETag validation while always picking up new deploys immediately.
  3. **Root static & public assets (`/favicon.svg`, `/hero-image.jpg`, `/email/*`, `/materials/*`):** Currently have no `Cache-Control`. `favicon.svg` is already query-versioned (`?v=6`), so `public, max-age=604800` (7 days) or `max-age=86400` for unhashed public files is safe and prevents unnecessary 304 round-trips.

### 2.3 HTTP/2 & HTTP/3 (QUIC) — Broken UDP 443 Mapping in Docker Compose

- **Primary sources:**
  - Caddy enables **HTTP/2 and HTTP/3 (QUIC) by default** for all Automatic HTTPS sites (since Caddy 2.6), binding TCP 443 and UDP 443 and emitting `Alt-Svc: h3=":443"; ma=2592000` ([Caddy Automatic HTTPS](https://caddyserver.com/docs/automatic-https) / [Global Options `servers.protocols`](https://caddyserver.com/docs/caddyfile/options#protocols)).
  - Per the [Docker Compose `ports` specification](https://docs.docker.com/reference/compose-file/services/#ports), short-syntax port mappings (`"443:443"`) default to **`tcp` only**; UDP must be published explicitly as `"443:443/udp"`.
- **Current gap in `infra/docker-compose.yml` (lines 8–10):**
  ```yaml
  ports:
    - "80:80"
    - "443:443"
  ```
  Because `"443:443/udp"` is omitted, Caddy inside the container advertises `Alt-Svc: h3=":443"`, browsers attempt QUIC over UDP 443, packets are dropped at the Docker host, and clients must fall back to HTTP/2 over TCP.
- **Fix:** Add `- "443:443/udp"` to `infra/docker-compose.yml` (and ensure host firewall / UofT network security group permits inbound UDP 443; if UDP 443 is blocked upstream by campus networking, disable `h3` via global `servers { protocols h1 h2 }` so Caddy stops sending a broken `Alt-Svc` header).

### 2.4 Security Headers & Minor `Caddyfile` Notes

- **Present globally (`Caddyfile` lines 49–53):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`. (Minor typo in comment on line 48: `gloasbal`.)
- **Missing `Strict-Transport-Security` (HSTS):** Caddy intentionally omits HSTS by default to prevent accidental lockout during TLS rollout ([Caddy Automatic HTTPS docs](https://caddyserver.com/docs/automatic-https)). Adding `Strict-Transport-Security "max-age=31536000"` (without `includeSubDomains`/`preload` initially unless all subdomains use HTTPS) is both a security upgrade and a latency win — eliminating the port-80 → 443 redirect RTT on repeat typed visits.
- **Missing `Permissions-Policy`:** Adding `Permissions-Policy "camera=(), microphone=(), geolocation=()"` is zero-risk for a static site.
- **Sub-site parity:** `Caddyfile.internal` (used by the `/beta` container) shares the same missing `encode` and `/fonts/*` caching gaps; keeping it aligned prevents performance regressions in staging/beta testing.

---

## 3. Image & SVG Optimization Opportunities

### 3.1 High-Impact Bug: Desktop Double-Downloads the Hero Image on `/` (-67.9 KB)

Inspecting `dist/index.html` reveals an asymmetry between the desktop and mobile hero markup:

1. **Desktop hero (`src/components/Hero.astro`, lines 45–58):** Correctly wraps the `<img>` in `<picture>` with `<source media="(max-width: 1023px)" srcset={BLANK_GIF} />`, preventing mobile browsers from fetching the desktop hero.
2. **Mobile hero (`src/pages/index.astro`, lines 61–71):** Places a bare Astro `<Image>` with `loading="eager"` inside `<div class="lg:hidden">` (`display: none` at `>= 1024px`) — **with no `<picture>` media guard**:
   ```html
   <div class="lg:hidden ...">
     <img src="/_astro/hero-image.B25neY_S_1yClm.webp"
          srcset="...400w, ...800w, ...1200w"
          sizes="calc(100vw - 2rem)"
          loading="eager" decoding="async" width="1600" height="1066">
   </div>
   ```
- **Why this wastes 67.9 KB on desktop:** Per the [HTML Living Standard (`img` fetching / preload scanner)](https://html.spec.whatwg.org/multipage/images.html#updating-the-image-data), `loading="eager"` images are fetched regardless of CSS `display: none` (and the HTML preload scanner starts the download before stylesheets even apply). On a `1440px` desktop (`1x` or `2x`), `sizes="calc(100vw - 2rem)"` evaluates to `1408px`, selecting the **`1200w` WebP (`67,854 B`)** — downloaded invisibly alongside the visible desktop hero (`31,834 B` at 1x, `73,468 B` at 2x)!
- **Zero-visual-change fix:** Wrap the mobile hero in `<picture>` with `<source media="(min-width: 1024px)" srcset={BLANK_GIF} />` (exact mirror of `Hero.astro`). That immediately removes **67,854 B** and **1 HTTP request** from every desktop `/` visit (and also prevents mobile-hidden eager contention with the desktop LCP image).

### 3.2 AVIF vs. WebP — Empirical Benchmark Using This Repo's `sharp 0.35.5`

- **Browser support:** AVIF is Baseline widely supported across all major engines: Chrome 85+, Edge 121+, Firefox 93+, Safari 16.1+ / iOS 16+ ([MDN Image File Type Guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types#avif_image)). Pairing `<source type="image/avif">` with a `<source type="image/webp">` fallback inside `<picture>` preserves 100% legacy compatibility.
- **Measured byte comparison** against `src/assets/hero-image.jpg` (1600×1066, 285,570 B) and `src/assets/alex-headshot.jpg` (400×400, 36,772 B) using the exact `sharp@0.35.5` installed in this repo:

| Image & Width | WebP `q=80` (current) | AVIF `q=50` (Sharp default) | AVIF `q=60` | AVIF `q=65` | AVIF `q=80` ⚠️ |
| :--- | ---: | ---: | ---: | ---: | ---: |
| `hero-image` `400w` | 17,646 B | 9,548 B (**-45.9%**) | 13,279 B (**-24.7%**) | 14,945 B (-15.3%) | 22,676 B (+28.5%) |
| `hero-image` `640w` | 31,834 B | 18,163 B (**-42.9%**) | 24,853 B (**-21.9%**) | 27,729 B (-12.9%) | 41,956 B (+31.8%) |
| `hero-image` `800w` | 42,834 B | 23,799 B (**-44.4%**) | 32,664 B (**-23.7%**) | 36,343 B (-15.2%) | 56,895 B (+32.8%) |
| `hero-image` `960w` | 52,438 B | 29,216 B (**-44.3%**) | 40,379 B (**-23.0%**) | 44,833 B (-14.5%) | 69,458 B (+32.5%) |
| `hero-image` `1200w` | 67,872 B | 38,400 B (**-43.4%**) | 52,570 B (**-22.5%**) | 58,502 B (-13.8%) | 92,561 B (+36.4%) |
| `hero-image` `1280w` | 73,538 B | 42,181 B (**-42.6%**) | 57,496 B (**-21.8%**) | 64,075 B (-12.9%) | 100,762 B (+37.0%) |
| `hero-image` `1600w` | 93,522 B | 54,990 B (**-41.2%**) | 76,532 B (**-18.2%**) | 85,725 B (-8.3%) | 142,307 B (+52.2%) |
| `alex-headshot` `160×160` | 2,602 B | — | 2,196 B (**-15.6%**) | — | — |
| `alex-headshot` `320×320` | 10,004 B | — | 7,717 B (**-22.9%**) | — | — |

- **Critical quality-scale gotcha (verified in `node_modules/sharp/lib/index.d.ts` & `node_modules/astro/dist/assets/services/sharp.js`):**
  - Sharp's default quality is **`80` for WebP** (`WebpOptions.quality`) but **`50` for AVIF** (`AvifOptions.quality`), because libavif's quality curve maps roughly `q50–60 ≈ WebP q80` visually.
  - Passing Astro's `quality="high"` (`80`) to AVIF **bloats files by +28% to +52% over WebP**. Omit `quality` (uses Sharp's `50` default, saving **~43%** / **31.3 KB** on desktop 1280w) or set `quality={60}` (conservative perceptual margin, saving **~22%** / **16.0 KB** on desktop 1280w).

### 3.3 Responsive Widths, `fetchpriority` / Preload, and `/about` Headshot

- **Hero `fetchpriority` & preload:** `Hero.astro` already sets `loading="eager" decoding="async" fetchpriority="high"` and accurate `sizes="min(calc(50vw - 5rem), 560px)"`. In `dist/index.html`, the desktop `<picture>` begins at byte 10,502 of 23,511 (44.7%) — once HTML is compressed (7.4 KB gzip / 6.1 KB br), the entire document arrives in a single initial TCP window (~14 KB), so the browser's HTML preload scanner discovers `<picture>` almost instantaneously. Adding `<link rel="preload" as="image" imagesrcset="..." imagesizes="..." media="(min-width: 1024px)" fetchpriority="high">` in `<head>` is optional and low-leverage (~1–3 ms) compared to fixing compression and removing the double hero download.
- **Hero width ladder:** Desktop `Hero.astro` caps CSS width at `560px` (`560px` @ 1x, `1120px` @ 2x), yet its `srcset` steps are `[640, 960, 1280, 1600]` (forcing 2x desktops to fetch `1280w` instead of `1120w`), while mobile `index.astro` generates a disjoint `[400, 800, 1200]` ladder (7 WebP variants total in `dist/_astro/`). Using a shared ladder aligned to the slot (e.g., `[400, 640, 800, 1120]`, or `[400, 640, 960, 1120]`) trims ~10–15% on 2x desktop and reduces build artifacts.
- **`/about` oversized headshot (`src/pages/about.astro`, line 93):**
  - Renders `<Image src={alexHeadshot} alt="Alex Olson" class="w-full h-full object-cover" />` with no `width` or `widths`, serving the full 400×400 WebP (**15,466 B**) into a `w-40 h-40` (`160×160` CSS px) container.
  - Setting `width={160} height={160} densities={[1, 2]}` serves **2,602 B** (`1x`) or **10,004 B** (`2x`) WebP (or **2,196 B / 7,717 B** AVIF q60), saving **5.5–12.9 KB** on `/about`. (`src/pages/contact.astro` already sets `width={128} height={128}` = 1,888 B for its `64×64` slot.)

### 3.4 UofT SVGs: Why SVGO Saves ~0%, and Where the Real 26 KB Win Is

Inspecting `src/assets/uoft-crest.svg` (3,824 B), `uoft-eng-blue.svg` (28,391 B), and `uoft-eng-white.svg` (26,323 B) shows:

- **Already SVGO-optimized:** All three files have **0 comments, 0 IDs, 0 classes, 0 `<style>` tags, 0 coordinates with >1 decimal place**, and compact relative `m`/`q`/`h`/`v` path commands (`uoft-crest.svg`: 3 `<path>`, `uoft-eng-blue.svg`: 14 `<path>`, `uoft-eng-white.svg`: 17 `<path>`). Running SVGO again with default lossless settings yields negligible savings (~0–2%); their weight comes from outlined serif letterforms in the institutional signature.
- **Real SVG savings (three levers):**
  1. **HTTP compression (`Caddyfile`):** Cuts `uoft-eng-blue.svg` from 28,391 B → **10,094 B gzip / 8,680 B br11** (-64.4% to -69.4%) and `uoft-eng-white.svg` from 26,323 B → **9,496 B gzip / 8,205 B br11**.
  2. **Monochrome deduplication (zero visual change):** Both `uoft-eng-blue.svg` (single fill `#002a5c`, `366×63`) and `uoft-eng-white.svg` (single fill `#fff`, `366×63`) are strictly monochrome versions of the same institutional mark. Currently every desktop (`>= 1280px`) visitor downloads **both** on every cold load (54.7 KB raw / 19.6 KB gzip / 16.9 KB br11). Reusing `uoft-eng-blue.svg` in `Footer.astro` with Tailwind `brightness-0 invert` (`filter: brightness(0) invert(1)`, converting `#002a5c` to pure `#ffffff`) eliminates the second SVG download entirely on desktop (`-26,323 B raw / -9,496 B gzip / -8,205 B br11`, **-1 HTTP request**).
  3. **Below-the-fold lazy loading:** `Footer.astro` (line 48) renders `<img src={uoftEngWhite.src} ...>` **without `loading="lazy"`**, unlike `defy-gravity-white.png` directly below it (which uses `<Image>` and defaults to `loading="lazy"`). Adding `loading="lazy" decoding="async"` prevents mobile/tablet (`< 1280px`) loads from eagerly fetching a 26.3 KB footer SVG before the user scrolls.

---

## 4. Client JS & Runtime Cost Audit

### 4.1 `src/components/InteractiveDots.astro` (4,786 B raw / 2,162 B gzip / 1,950 B br11 — All 9 Routes)

**What it already does well:**
- Viewport-sized `<canvas>` (`viewportW * dpr × viewportH * dpr`) rather than full-document height, capped at `MAX_DPR = 2` (~19.8 MB RGBA backing store at `1440×900 @ 2x DPR`).
- Pauses on `document.hidden` (`visibilitychange`), respects `prefers-reduced-motion: reduce`, uses passive pointer/scroll listeners, and only writes `container.style.backgroundColor` when `bgCss !== lastBg`.

**Four high-impact runtime bugs/inefficiencies found in source (`src/components/InteractiveDots.astro`):**

1. **Unbounded 60–120 FPS `requestAnimationFrame` loop whenever the pointer is anywhere inside the viewport (largest CPU/battery issue):**
   - `draw()` calls `calculateActivations(mouseX, mouseY + scrollY)` on every frame (line 261). Because `GRID_SIZE = 24` and `ACTIVATION_RADIUS = 60`, the maximum distance from any point inside the viewport to the nearest dot is `12√2 ≈ 16.97 px < 60 px`. Thus `anyActivation` is **unconditionally `true`** whenever the cursor sits anywhere over the page (`mouseX >= 0 && mouseY >= 0`).
   - Line 306 continues the loop with:
     ```ts
     if (anyActivation || stillFading || currentScrollT !== targetT) {
       animationId = requestAnimationFrame(draw);
     }
     ```
   - Result: **The comment on lines 5–7 ("stops when the page is idle") is currently broken on desktop.** Whenever a user reads a page with their mouse resting inside the window, `draw()` runs continuously at 60–120 FPS forever!
   - Even after removing `anyActivation` from line 306, line 271 (`dot.currentActivation += (dot.targetActivation - dot.currentActivation) * 0.08`) only snaps values `< 0.001` to `0` (line 272) — it does **not** snap `Math.abs(dot.targetActivation - dot.currentActivation) < 0.001` to `dot.targetActivation`, causing dots converging toward positive targets to keep `stillFading = true` until floating-point underflow stalls!

2. **~2,745 unbatched canvas draw calls per frame + full-document O(N) work every frame:**
   - On a `1440×900` viewport, `cols = 61` and visible rows (including `±72px` cull margin) `≈ 45`, totaling **~2,745 visible dots**. On a long page like `/research` (~4,800px tall), `dots.length ≈ 12,261`.
   - Every single frame:
     - `calculateActivations()` loops over **all 6,000–12,000 dots** to reset `targetActivation = 0` (line 167), allocates a fresh `Map` and BFS `queue`, and recomputes identical activations even when `(mouseX, mouseY, scrollY)` did not change.
     - The fade loop (lines 269–274) iterates over **all 6,000–12,000 dots** in the document, though only ~30–80 dots have non-zero activation.
     - Lines 295–303 execute `ctx.beginPath()`, `ctx.arc(...)`, template-string `ctx.fillStyle = \`rgba(...)\``, and `ctx.fill()` **separately for every visible dot** (~2,745 draw calls/frame = **165,000–330,000 draw calls/sec** at 60–120 Hz!), even though ~95% of visible dots have `currentActivation === 0` and share the exact same `baseOpacity`!

3. **Double initialization on page load:**
   - `init()` calls `resize()` directly on line 374 **after** calling `observer.observe(document.body)` on line 372. Per the [W3C ResizeObserver specification](https://www.w3.org/TR/resize-observer/#resize-observer-interface), `observe()` schedules an immediate initial observation callback, which fires `requestAnimationFrame(resize)` on the very next frame — reallocating the ~19.8 MB canvas backing store and regenerating all 6,000–12,000 dot objects + seeded graph edges **twice** during initial page load.
   - Furthermore, `isMobile = window.innerWidth < 640` (line 62) is evaluated once at load and never refreshed on resize.

4. **Runs on `/mitacs-project-explorer` behind a full-viewport `<iframe>`:**
   - `BaseLayout.astro` mounts `InteractiveDots` unconditionally on all 9 routes, including `/mitacs-project-explorer`, where a `h-[calc(100vh-6rem)]` Retool iframe occludes nearly the entire viewport.

**Zero-visual-change optimizations for `InteractiveDots.astro`:**
- **Stop rAF on idle:** Remove `anyActivation` from the continuation check (`if (stillFading || currentScrollT !== targetT)`), and snap `if (Math.abs(diff) < 0.001) dot.currentActivation = dot.targetActivation` so the loop terminates cleanly ~0.7 s after the pointer stops moving (**0% idle CPU**).
- **Dirty-flag BFS & track active set:** Only call `calculateActivations()` when `(mouseX, mouseY, scrollY)` changed since the previous frame, and keep a `Set<number>` of dots with non-zero `currentActivation` or `targetActivation` (~30–80 dots) instead of iterating all 6,000–12,000 dots every frame.
- **Batch inactive dots into 1 draw call:** Draw all visible dots with `currentActivation === 0` in a single `ctx.beginPath()` + `ctx.moveTo(x + r, y); ctx.arc(...)` + single `ctx.fill()` (or fill a pre-rendered `24×24` CSS-px offscreen tile via `ctx.createPattern` in **1 `fillRect` call**), and only draw individual `arc`s for the ~30–80 active dots. Cuts per-frame canvas calls by **~97%**.
- **Deduplicate `ResizeObserver`:** Track `(lastViewportW, lastViewportH, lastDocH)` and skip `canvas.width`/`height` reallocation if viewport size is unchanged, and skip `generateDots()` if `(viewportW, docH)` are unchanged.
- **Defer startup off the critical path:** Schedule initial `resize()` inside `requestAnimationFrame` (or `requestIdleCallback` with a short timeout) so dot graph construction does not compete with First Contentful Paint / LCP on lower-end mobile CPUs.

### 4.2 `src/components/Header.astro` (`<script is:inline>`, 2,520 B raw / 790 B gzip per HTML file)

- **Duplicated unminified inline JS:** Because line 117 uses `<script is:inline>`, Astro bypasses bundling and minification ([Astro Client-Side Scripts docs](https://docs.astro.build/en/guides/client-side-scripts/#opting-out-of-processing)), embedding 2,520 bytes of commented, indented source into **every one of the 9 HTML files** (22,680 B raw across the site).
- **Zero-visual-change fix:** Remove `is:inline` (and the redundant `DOMContentLoaded` wrapper, since module scripts are deferred by HTML spec and run after DOM parsing). Astro will minify and bundle it once into a single immutable `/_astro/*.js` file (~800 B raw / ~400 B gzip), cached across all 9 routes.
- **Minor scroll handler polish:** Currently `update()` runs 4 `classList.toggle(...)` calls on every scroll event; caching `let wasScrolled: boolean | null = null` and returning early when `scrolled === wasScrolled` eliminates redundant DOM writes during scrolling.

### 4.3 `src/components/CarouselNav.astro` (Dead Code)

- `CarouselNav.astro` is **not imported by any page or component** (left over from PR #75 `feat/carousel-cleanup`). Astro excludes its `<script>` from `dist/_astro/`, so it adds **0 B of JS** at runtime.
- However, a residual `[data-at-start]` / `[data-at-end]` CSS rule in `src/styles/carte-patterns.css` (line 256) still compiles into `BaseLayout.DvNOk-iw.css`. Deleting `CarouselNav.astro` and its orphaned CSS rule is a safe zero-visual-change cleanup.

### 4.4 `src/scripts/subscribe.ts` (1,283 B raw / 689 B gzip / 553 B br11) & Waterfall Shims

- Clean, dependency-free form handler used on `/` and `/contact`. Zero runtime overhead until form submission.
- **Sequential JS waterfall quirk:** Both `src/pages/index.astro` (lines 121–123) and `src/pages/contact.astro` (lines 157–159) use:
  ```astro
  <script>
    import "../scripts/subscribe";
  </script>
  ```
  Astro/Vite compiles each page's `<script>` into a separate **32-byte entry shim** (`index.astro_...DpwX3LCh.js` and `contact.astro_...DpwX3LCh.js`, each containing only `import"./subscribe.BWf3nrXY.js";`) with no `<link rel="modulepreload">` in `<head>`. This forces a 2-RTT sequential fetch (HTML → 32 B shim → 1,283 B `subscribe.js`) and breaks cross-page cache sharing of the entry URL between `/` and `/contact`. Moving the script into a shared component (or importing directly via a single shared entry) eliminates the 32 B shim and extra round-trip.

### 4.5 `src/pages/partnerships.astro` Funding Toggle (999 B minified inline module)

- Astro automatically inlined the `<script>` (lines 234–265) directly into `dist/partnerships/index.html` as `<script type="module">` (1,030 B including tags, 0 extra HTTP requests). It binds a single click listener to `#funding-toggle`. Negligible weight and runtime cost — no change needed.

---

## 5. Projected Cumulative Impact on `/` (Desktop `1440px @ 2x DPR`)

| Stage (cumulative, zero visual change) | Total Transfer (B) | Reqs | Reduction vs. Today |
| :--- | ---: | ---: | ---: |
| **Today (measured baseline, no compression)** | **319,906** | 12 | — |
| + Caddy dynamic `encode zstd gzip` (gzip-6) | 207,580 | 12 | -35.1% (-112.3 KB) |
| + Build-time precompressed `.br` (`file_server { precompressed }`) | 201,078 | 12 | -37.1% (-118.8 KB) |
| + Fix desktop hidden-mobile-hero double download (`index.astro`) | 133,224 | 11 | -58.4% (-186.7 KB) |
| + Hero AVIF `q=60` (with WebP fallback) | 117,252 | 11 | -63.3% (-202.7 KB) |
| + Reuse single UofT SVG in footer (`brightness-0 invert`) | 109,047 | 10 | **-65.9% (-210.9 KB)** |
| *(With AVIF `q=50` Sharp default instead of `q=60`)* | *93,732* | *10* | ***-70.7% (-226.2 KB)*** |

---

## Primary Sources Cited

- **Repository files (commit `1be4dd4`):** `Caddyfile`, `Caddyfile.internal`, `Dockerfile`, `infra/docker-compose.yml`, `src/layouts/BaseLayout.astro`, `src/components/InteractiveDots.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/Hero.astro`, `src/components/CarouselNav.astro`, `src/scripts/subscribe.ts`, `src/pages/index.astro`, `src/pages/about.astro`, `src/pages/contact.astro`, `src/pages/partnerships.astro`, `src/styles/fonts.css`, `dist/` build artifacts, `node_modules/astro/dist/assets/services/sharp.js`, `node_modules/sharp/lib/index.d.ts`.
- **Caddy v2 official docs & source:**
  - `encode` directive: https://caddyserver.com/docs/caddyfile/directives/encode
  - `file_server` directive (`precompressed`, `ETag`, `Last-Modified`): https://caddyserver.com/docs/caddyfile/directives/file_server
  - Automatic HTTPS (HSTS default, HTTP/3): https://caddyserver.com/docs/automatic-https
  - Global `servers.protocols`: https://caddyserver.com/docs/caddyfile/options#protocols
  - Default compressible MIME types (`encode.go`): https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/encode/encode.go
- **Docker Compose specification:** `ports` short/long syntax TCP default — https://docs.docker.com/reference/compose-file/services/#ports
- **Web Platform & IETF specifications:**
  - WHATWG HTML Living Standard (image fetching & `loading="lazy"`): https://html.spec.whatwg.org/multipage/images.html
  - W3C CSS Fonts Module Level 4 (`unicode-range` lazy loading): https://www.w3.org/TR/css-fonts-4/#font-face-loading
  - W3C ResizeObserver specification: https://www.w3.org/TR/resize-observer/
  - IETF RFC 9111 (HTTP Caching / heuristic freshness): https://httpwg.org/specs/rfc9111.html
  - IETF RFC 8246 (`Cache-Control: immutable`): https://httpwg.org/specs/rfc8246.html
  - IETF RFC 8878 (Zstandard): https://datatracker.ietf.org/doc/html/rfc8878
  - MDN Image File Type Guide (AVIF support): https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types#avif_image
  - Astro Client-Side Scripts (`is:inline` vs. bundled modules): https://docs.astro.build/en/guides/client-side-scripts/
