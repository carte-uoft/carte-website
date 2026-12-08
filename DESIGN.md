---
name: Carte
description: The public site of the Centre for Analytics and Artificial Intelligence Engineering at UofT Engineering. A neural network under white paper, in the University's own colours.
colors:
  uoft-blue: "#1e3765"
  uoft-blue-900: "#12244a"
  uoft-blue-500: "#3e5a8f"
  uoft-blue-80: "#4b5f84"
  secondary-blue: "#007894"
  secondary-blue-dark: "#006279"
  white: "#ffffff"
  cool-gray: "#d0d1c9"
  cool-gray-50: "#e7e8e4"
  cool-gray-25: "#f3f4f2"
  accent-yellow: "#f1c500"
  accent-cool-blue: "#6fc7ea"
  accent-teal: "#00a189"
  accent-purple: "#6d247a"
  accent-warm-red: "#dc4633"
  accent-fuchsia: "#ab1368"
  accent-dark-green: "#0d534d"
  accent-light-green: "#8dbf2e"
  success: "#0d6b4c"
  success-bg: "#e6f2e5"
  warning: "#8a4b00"
  warning-bg: "#fcebcc"
  danger: "#dc2626"
  danger-bg: "#fee2e2"
typography:
  display:
    fontFamily: "Host Grotesk, system-ui, sans-serif"
    fontSize: "clamp(44px, 6.2vw, 76px)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Host Grotesk, system-ui, sans-serif"
    fontSize: "clamp(36px, 5vw, 60px)"
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: "-0.025em"
  section:
    fontFamily: "Host Grotesk, system-ui, sans-serif"
    fontSize: "clamp(28px, 3.5vw, 42px)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Host Grotesk, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  subtitle:
    fontFamily: "Host Grotesk, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1.3
  lead:
    fontFamily: "Host Grotesk, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 500
    lineHeight: 1.55
  body:
    fontFamily: "Host Grotesk, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  small:
    fontFamily: "Host Grotesk, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "Host Grotesk, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    letterSpacing: "0.1em"
  meta:
    fontFamily: "Host Grotesk, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  check: "4px"
  chip: "6px"
  input: "8px"
  card: "12px"
  panel: "16px"
  pill: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
  "12": "48px"
  "16": "64px"
  "20": "80px"
  "28": "112px"
components:
  button-primary:
    backgroundColor: "{colors.uoft-blue}"
    textColor: "{colors.white}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "13px 28px"
  button-primary-hover:
    backgroundColor: "{colors.secondary-blue}"
    textColor: "{colors.white}"
  button-primary-active:
    backgroundColor: "{colors.secondary-blue-dark}"
    textColor: "{colors.white}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.uoft-blue}"
    rounded: "{rounded.pill}"
    padding: "11px 26px"
  button-ghost-hover:
    backgroundColor: "{colors.cool-gray-25}"
    textColor: "{colors.uoft-blue}"
  button-ghost-active:
    backgroundColor: "{colors.cool-gray-50}"
    textColor: "{colors.uoft-blue}"
  card:
    backgroundColor: "{colors.white}"
    textColor: "{colors.uoft-blue}"
    rounded: "{rounded.card}"
    padding: "24px"
  panel-quiet:
    backgroundColor: "{colors.cool-gray-25}"
    textColor: "{colors.uoft-blue}"
    rounded: "{rounded.card}"
    padding: "24px"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.uoft-blue-900}"
    typography: "{typography.small}"
    rounded: "{rounded.input}"
    padding: "10px 16px"
  door-title:
    backgroundColor: "{colors.white}"
    textColor: "{colors.uoft-blue}"
    typography: "{typography.title}"
    padding: "20px 20px 0"
  band-inverse:
    backgroundColor: "{colors.uoft-blue}"
    textColor: "{colors.white}"
    padding: "64px 0"
  page-close:
    backgroundColor: "transparent"
    textColor: "{colors.uoft-blue-900}"
    padding: "40px 0 0"
---

# Design System: Carte

## Overview

**Creative North Star: "One Node Lights the Network"**

Carte is the applied AI research centre of UofT Engineering, connecting industry and public-sector partners, faculty across all eight engineering units, and students. The site makes that network visible. Under every page sits a neural network drawn on a 24px lattice, each node seeded with two to four connections to its neighbours. It rests at 6% U of T Blue on white, and wherever the reader's pointer lands, activation spreads outward through the connections, four hops deep, decaying as it goes, then fading. Touch one node and its neighbourhood lights up.

Everything above the network is institutional, plainspoken, and restrained. The colours are the University of Toronto's own: U of T Blue for structure, Secondary Blue for anything that responds, white and Cool Gray 2 for neutrals, and official accents kept to 2px underlines and a single door title. Photography shows Carte's real rooms and people in natural light, never stock or AI-generated imagery. Surfaces are flat white separated by 1px hairlines, chronological ledgers, and occasional full-width bands of U of T Blue or Cool Gray 25; there are no shadows, no gradients, and no blue washes.

The layout stays calm and left-aligned along a 1280px rail. Headings are plain topics in sentence case without slogan punctuation, lists use clean hairline rules or subtle dash markers instead of checkmark icons, and interior pages close quietly with a hairline-topped next step rather than a dark promotional box.

**Key Characteristics:**
- A live neural network under white, U of T Blue at 6%, activated by pointer movement or touch, inverting to U of T Blue on long home scrolls
- U of T Blue structural, Secondary Blue responsive, white and Cool Gray 2 neutral; no cream, no grey ramp, no primary tints below 80%
- Real photography of Carte's rooms and people, framed as flat rounded rectangles in daylight
- Flat white surfaces, 1px Cool Gray 50 hairlines, chronological ledgers for papers and programs, and full-width U of T Blue or Cool Gray 25 bands where needed
- Host Grotesk alone; 800 for display and h1, 700 below; left-aligned sentence-case headings with balanced wrapping
- Accents as 2px underlines and the faculty door title, never as background fills

## Colors

The University of Toronto's palette applied without additions: one structural blue, one responsive blue, the official neutrals, and accents at the scale of punctuation.

### Primary
- **U of T Blue** (uoft-blue, PMS 655): primary buttons, the home recent-work band, the footer, the students door title, and body copy. Present in every composition and never tinted below 80%.
- **U of T Blue 900** (uoft-blue-900): strongest ink for h1 to h4 headings, table row headers, and input values. A shade, not a tint.
- **U of T Blue 500** (uoft-blue-500): muted copy, card descriptions, and lead paragraphs under headings.
- **U of T Blue 80** (uoft-blue-80): the 80% tint, the University's floor for the primary. Metadata, help text, placeholders, and input borders at rest (6.5:1 on white).

### Secondary
- **Secondary Blue** (secondary-blue, PMS 633): the responsive colour. Links, primary button hover, card border hover, active navigation route, focus rings, plain-list dash markers, and the partners door title. **Secondary Blue Dark** (secondary-blue-dark) handles link hover and primary button active press states.

### Tertiary
- **Accent Yellow** (accent-yellow): the 2px underline under each front-door link and the home recent-work archive link.
- **Accent Dark Green** (accent-dark-green): the faculty door title, the one accent used for text.
- **Cool Blue, Teal, Purple, Warm Red, Fuchsia, Light Green**: reserved for charts, callouts, and data visuals, at 80%, 50%, or 25% where a tint is needed.

### Neutral
- **White** (white): the page canvas, cards, and form inputs. Painted on `html` only so the fixed network canvas shows through.
- **Cool Gray 2** (cool-gray, PMS Cool Gray 2): the official neutral for dashed empty states and full-strength dividers.
- **Cool Gray 50** (cool-gray-50): the hairline for card borders, ledger and table rules, section dividers, scrolled header borders, and text selection.
- **Cool Gray 25** (cool-gray-25): quiet panels, table headers, the Mitacs band on Partnerships, and ghost button hover.
- **Feedback** (success, warning, danger and their pale backgrounds): form status and validation states only; kept off marketing surfaces.

### Named Rules
**The Ink Rule.** U of T Blue is the only structural colour. A surface that is not white, Cool Gray 25, or U of T Blue needs a clear functional reason.
**The Eighty Rule.** U of T Blue is never tinted below 80%. Quiet panels use Cool Gray 25, never a blue wash.
**The Pinprick Rule.** Accents stay at the scale of punctuation: 2px underlines and the faculty door title. An accent used as a surface fill is off-brand.
**The Paper Rule.** The page canvas lives on `html`, never on `body`. A background on `body` covers the neural network.

## Typography

**Display Font:** Host Grotesk (with system-ui, sans-serif)
**Body Font:** Host Grotesk (same family)
**Label / Table Head Font:** Host Grotesk or system monospace, 700, uppercase, tracked

**Character:** One grotesk across the entire site, relying on weight and scale rather than paired typefaces. Display and h1 at 800 carry the top of each page; everything below is 700 or lighter. Headings use balanced line wrapping (`text-wrap: balance`), numeric columns and years use tabular figures (`font-variant-numeric: tabular-nums`), and inline links use a 0.18em underline offset.

### Hierarchy
- **Display** (800, clamp(44px, 6.2vw, 76px), 1.02): reserved for full-scale display headers; the home hero uses a responsive 48px–72px scale.
- **Headline** (800, clamp(36px, 5vw, 60px), 1.06): page h1, left-aligned in a 48rem column, plain sentence-case topic without trailing period.
- **Section** (700, clamp(28px, 3.5vw, 42px), 1.15): left-aligned h2 headings across all pages.
- **Title** (700, 24px, 1.25) and **Subtitle** (700, 18px, 1.3): h3 and h4 for sub-sections, card titles, and ledger entries.
- **Lead** (500, 20px, 1.55): hero and section introductions.
- **Body** (400, 16px, 1.65): reading prose capped at 38rem (62–72ch).
- **Small** (500, 14px, 1.5): metadata, form help, and card descriptions; front-door pitch copy sits at 15px/400.
- **Label** (700, 12px, 0.1em, uppercase): table column heads and compact structural labels. The only uppercase on the site.
- **Meta** (500, 13px, 1.5): publication venues, partner credits, and program durations.

### Named Rules
**The Role Class Rule.** Headings are sized by role class (`carte-h1` to `carte-h4`), never by raw HTML tag alone.
**The Plain Topic Rule.** Headings are left-aligned, sentence-case topics without trailing periods, slogans, or rhetorical questions.

## Layout

A single 1280px content rail (`max-w-7xl`) with 16px, 24px, and 32px horizontal gutters across breakpoints. Vertical spacing varies by relationship rather than repeating one uniform padding: hero sections use 64px–80px top padding, related content sections use 48px–64px, and major structural bands use 64px–96px.

Each page uses the layout its content needs rather than a shared template:
- **Home:** split hero (text left, photo right on desktop; photo below the three equal audience doors on mobile), full-bleed U of T Blue band for named recent work and a hairline-separated closing row, then a compact mailing-list strip.
- **Partnerships:** comparison table first, named partner projects ledger, a Cool Gray 25 Mitacs band with the interactive Accelerate and AI Advantage funding breakdown, and a 3-column grid for shorter engagements.
- **Training & Research:** 3-up grid for core formats or selected papers at top, followed by a chronological `.record-list` ledger (year column on left from 640px, title/metadata/summary on right) rather than horizontal carousels.
- **Students & Faculty:** handbook layout with a 13rem sticky section index rail on desktop (horizontal jump row below 1024px) beside a 38rem reading column.
- **Blog:** `/blog` is a dated `.record-list--dated` ledger (full date column, linked title, authors and tags, summary). A post is a page hero (back link, h1, lead summary, byline) over an optional cover image (56rem) and a 38rem `.post-body` reading column, ending with `.page-close`.
- **About & Contact:** left-aligned editorial reading columns (two-column split on Contact pairing direct email/office info with an always-open mailing-list panel).

The header is the only sticky element (96px tall), transparent at scroll top and solid white with a 1px hairline once scrolled.

## Elevation & Depth

Flat. There are no drop shadows anywhere (`--shadow-*` tokens are `none`). Depth comes from the interactive dot network reading through transparent gaps on white, 1px Cool Gray 50 hairlines, and full-width bands in U of T Blue or Cool Gray 25. The scrolled header is opaque white with a hairline so it reads consistently over both the dot field and full-width bands.

### Named Rules
**The Hairline Rule.** Separation is a 1px Cool Gray 50 hairline or whitespace—never a shadow.
**The Band Rule.** Full-width U of T Blue or Cool Gray 25 bands mark structural shifts; two coloured bands never touch directly.

## Shapes

Cards, front doors, photographs, and data tables share a restrained 12px corner radius (`rounded-lg` / `rounded-xl`). Inputs use 8px, checkboxes use 4px squares, radios are circles, and primary/ghost action buttons use full pills (9999px). All photographs—including the home hero image—are flat rounded rectangles with zero organic blob masks or clipping tricks. Borders are 1px Cool Gray 50 by default, with 2px reserved for ghost buttons, focus rings, active nav underlines, and the yellow door-link underline. Links use the text arrow (`→`).

## Components

Institutional, quiet, and direct. Controls rest in U of T Blue and white; Secondary Blue signals hover, focus, active routes, and list punctuation.

### Buttons
- **Shape:** full pill (9999px)
- **Primary:** U of T Blue fill, white text, 700 at 16px, `13px 28px`; hover shifts to Secondary Blue over 300ms; `:active` darkens to Secondary Blue Dark
- **Ghost:** transparent with 2px U of T Blue border, 600 at 16px, `11px 26px`; hover fills Cool Gray 25; `:active` fills Cool Gray 50
- **On inverse (U of T Blue):** white fill with U of T Blue text (hover Cool Gray 25), or ghost with 60% white border (hover 12% white tint)
- **Busy:** stays enabled at 70% opacity with `aria-busy`
- **Focus:** 2px Secondary Blue outline at 3px offset; white outline on U of T Blue surfaces

### Arrow links
- **Style:** 600 at 15px in U of T Blue, text arrow (`→`) after a destination-named label, 24px minimum height; hover Secondary Blue; `:active` Secondary Blue Dark. Pill buttons never carry the arrow.

### Cards / Containers
- **Corner Style:** 12px (`--radius-lg`)
- **Background:** white
- **Shadow Strategy:** none
- **Border:** 1px Cool Gray 50, shifts to Secondary Blue on hover
- **Internal Padding:** 24px
- **Anatomy:** heading, plain metadata line (`audience · duration` or `venue · year · partner`), concise description, optional arrow link. No uppercase pill-badge stacks above headings and no anonymous quote boxes.

### Lists & Chronological Ledgers
- **Plain list (`.plain-list`):** replaces circle-checkmark icons across handbook and detail pages; clean grid rows with a 6px × 1.5px Secondary Blue dash marker and 1.6 line-height.
- **Record list (`.record-list`):** ruled chronological ledger for Research publications and past Training programs. 1px Cool Gray 50 rules, tabular year/cadence column (`4.5rem`) on the left from 640px, title + inline metadata + 62ch summary on the right.
- **Work list (`.work-list`):** used on the home U of T Blue band (white rules at 20% opacity) and light variant on Partnerships (partner-led rows).

### Long-form post body (`.post-body`)
- Styles the bare HTML that Markdown and MDX produce (Markdown cannot add role classes, so this is the one place headings are sized by tag, inside the wrapper): 18px/1.7 body capped at 38rem; h2 24–30px, h3 22px, h4 18px; disc and decimal lists with U of T Blue 80 markers; underlined links; blockquotes with a 3px U of T Yellow rule; code in the system mono stack (inline on Cool Gray 25, blocks on white with a 1px hairline and the `github-light` highlighting theme, which passes WCAG AA only on white); tables with mono uppercase heads; figures with 14px muted captions.
- Each direct child of `.post-body` is capped at 38rem; `.post-wide` lets a figure or chart run to 56rem. No viewport units, so nothing overflows on phones.
- Every table is wrapped at build time in a `.table-scroll` box (`src/lib/table-scroll.mjs`). Tables keep a 34rem minimum width, so on a phone the box scrolls sideways instead of the page; it is focusable and labelled for keyboard users, with the standard focus ring.
- Links: Secondary Blue, Secondary Blue Dark on hover, U of T Blue when pressed. Images and the cover share the 12px radius.
- Charts in interactive posts use the accent colours as keys per the Colors section, read from tokens, never literals.

### Page Close (`.page-close` & `.home-close`)
- **Interior pages (`.page-close`):** left-aligned, 1px Cool Gray 50 top rule, 40px top padding, 700 heading (22px–28px), one concise sentence (max 54ch), and page-specific action button(s). Replaces the retired dark-blue `.inverse-cta` card box.
- **Home page (`.home-close`):** hairline-separated closing row directly inside the U of T Blue recent-work band, two-column on desktop (copy left, inverse primary + ghost pills right).

### Inputs / Fields
- **Style:** white fill, 1px U of T Blue 80 border, 8px radius, 14px text, `10px 16px`, Secondary Blue caret; 14px/600 label in U of T Blue 900 above, 12px help in U of T Blue 80 below
- **Focus:** Secondary Blue border plus 2px Secondary Blue outline at 2px offset
- **Error:** danger border and outline; live status line in `role="status"`

### Navigation
- **Style:** Training, Partnerships, Students, Faculty as 16px/500 U of T Blue links plus a U of T Blue Contact pill; U of T Engineering signature at left (crest below 1280px) beside a vertical hairline and the Carte wordmark
- **Active / hover:** Secondary Blue text with a 2px underline scaling from the left
- **Mobile:** hamburger opens a solid white sheet below the header with the same links and a full-width Contact pill; Escape closes and returns focus

### The Network (signature)
A fixed, viewport-sized canvas behind the page draws the field in page space: 1.5px nodes on a 24px lattice at 6% U of T Blue on white, two to four seeded connections per node within three cells. Pointer or touch proximity within 60px activates nodes, activation spreads up to four hops at 0.55 decay, lines draw up to 18% opacity, and everything fades at 0.08 per frame. The loop idles when nothing changes; under `prefers-reduced-motion` the field stays static. On the home page the field interpolates to U of T Blue with white nodes between 75% and 80% scroll (55%–60% on mobile).

### Doors (signature)
Three equal white cards (`12px` radius) under the home hero, one per audience: the audience title at 22px/700 in its door colour (Secondary Blue for partners, Accent Dark Green for faculty, U of T Blue for students), a concise plain-language summary at 15px/400, and a destination-named arrow link with a 2px Accent Yellow underline.

## Do's and Don'ts

### Do:
- **Do** paint the canvas white on `html` only, so the interactive network stays visible.
- **Do** keep U of T Blue structural and Secondary Blue for everything that responds.
- **Do** take every neutral from white, Cool Gray 2, and its 50% and 25% tints.
- **Do** left-align headings in sentence case with balanced wrapping and plain topic wording.
- **Do** use chronological ledgers (`.record-list`) and plain lists (`.plain-list`) for archives, publications, and requirements.
- **Do** close interior pages with a quiet `.page-close` hairline block tailored to that page's next step.
- **Do** use the text arrow (`→`) for inline links and pills for primary/ghost actions, with `:hover`, `:focus-visible`, and `:active` states.
- **Do** mark decorative inline SVGs `aria-hidden="true"` and pass WCAG 2 AA (`npm run a11y`) on all routes.

### Don't:
- **Don't** tint U of T Blue below 80% or use a blue wash as a surface.
- **Don't** use cream, beige, or Tailwind slate/grey ramps; they are outside the University's palette.
- **Don't** add shadows, gradients, duotone, blur, or organic blob masks on photographs.
- **Don't** use stock or AI-generated imagery; only real Carte rooms and people.
- **Don't** put a background on `body` or any opaque layer between the network and the content.
- **Don't** use horizontal carousels for publication or program archives, circle-checkmark icons for ordinary lists, or dark-blue rounded CTA boxes on every page.
- **Don't** stack uppercase pill badges above card titles, or display unverified stat tiles or anonymous quotes.
- **Don't** use exclamation marks, emoji, slogan periods on headings, or decorative bolding inside prose.
