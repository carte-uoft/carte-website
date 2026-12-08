#!/usr/bin/env node
// Design-system conformance check for carte.utoronto.ca.
// Zero external dependencies. Scans .astro and .css files in src/.
// Source of truth: docs/adr/0001-stripped-astro-and-vanilla-css.md and
// ../carte-design-system/project/readme.md.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
// src/content/blog holds interactive posts (.mdx) and their components
// (.astro). Every rule applies there except the <style>-block ban: a post's
// own component may carry scoped styles (docs/adr/0002-blog-mdx-and-sveltia-cms.md).
const SCAN = ['src/pages', 'src/components', 'src/layouts', 'src/styles', 'src/content/blog'];
const STYLES = /src\/(?:styles|content\/blog)\//;
const MARKUP = /src\/(?:pages|components|layouts|content\/blog)\//;

const TAILWIND_REMNANT_PATTERNS = [
  /\b(?:sm|md|lg|xl|2xl|hover|focus):/,
  /\b(?:px|py|pt|pb|pl|pr|mx|my|mt|mb|ml|mr|gap|space-[xy]|scroll-mt)-\d/,
  /\b(?:max-w-|min-h-|min-w-|rounded(?:-|\b)|border-[tblr](?:-\d|\b)|w-\d|h-\d)/,
  /\btext-(?:xs|sm|base|lg|xl|[2-9]xl)\b/,
  /\bfont-(?:medium|semibold|bold|extrabold)\b/,
  /\bleading-(?:none|tight|snug|normal|relaxed|loose)\b/,
  /\b(?:flex-col|flex-row|items-center|items-start|justify-between|shrink-0|flex-shrink-0|inset-0)\b/,
];

const RULES = [
  // Raw-CSS guards
  { id: 'no-box-shadow', re: /\bbox-shadow\s*:\s*(?!none\b)/i, only: STYLES, why: 'No drop shadows. Depth = border + surface + spacing.' },
  { id: 'no-gradient', re: /\b(?:linear|radial|conic)-gradient\s*\(/i, only: STYLES, why: 'No CSS gradients.' },
  { id: 'no-backdrop-filter', re: /\bbackdrop-filter\s*:/i, only: STYLES, why: 'No backdrop-filter blur/glassmorphism.' },
  { id: 'no-outline-none', re: /\boutline\s*:\s*(?:none|0)\b/i, only: STYLES, why: 'Keep the global :focus-visible ring; never remove the outline.' },
  { id: 'no-tailwind-directives', re: /@(?:theme|utility|source|custom-variant)\b|@import\s+["']tailwindcss["']/, only: STYLES, why: 'Pure vanilla CSS only; no Tailwind directives or imports.' },

  // Markup hard bans
  { id: 'no-inline-style', re: /\bstyle\s*=/, only: MARKUP, skip: /^\s*(\/\/|\*)/, why: 'No inline style= attributes; 100% of CSS lives in src/styles/.' },
  { id: 'no-component-style-block', re: /<style\b/i, only: /src\/(?:pages|components|layouts)\//, why: 'No per-component <style> blocks; 100% of CSS lives in src/styles/.' },

  // Single-source colour guards
  { id: 'no-literal-hex', re: /(?<![\w-%])#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/, skipFile: /src\/styles\/theme\.css$/, skip: /^\s*(\/\/|\*)/, why: 'Colours come from tokens (var(--…)) declared in src/styles/theme.css, not literals.' },
  { id: 'official-neutrals-only', re: /\bslate-\d{2,3}\b|--color-slate|pale-bg|warm-bg|#fdfbf7|#f2f0eb/i, why: 'Neutrals are white, Cool Gray 2 and its 50%/25% tints (theme.css). No Tailwind slate, no cream.' },
  { id: 'no-blue-wash', re: /uoft-blue-(?:100|050)\b|bg-blue-100/, why: 'U of T Blue is never tinted below 80%. Quiet panels use --surface-sunken (Cool Gray 2 at 25%).' },

  // Retained semantic, copy, and a11y guards
  { id: 'no-exclamation-feedback', re: /subscribed!/, why: 'No exclamation marks in UX copy.' },
  { id: 'no-title-case-buttons', re: />(Partner With Us|Build AI Skills|Get in Touch|Explore Training|Contact Us|View All Training Programs|Subscribe to Mailing List|Submit Your CV|Learn More About Mitacs|Get Funding Support|Explore Available Projects)</, why: 'Buttons are sentence case and imperative.' },
  { id: 'no-title-case-stats', re: /class="lbl">(Professionals Trained|Sectors Served|Student Community|Applied AI Projects)</, why: 'Labels are sentence case.' },
  { id: 'no-arrow-on-pill', re: /<slot \/> →/, why: 'The → arrow belongs to .link-arrow, not pill buttons.' },
  { id: 'no-nested-main', re: /<main\b/, only: /src\/(?:components|content\/blog)\//, why: 'One <main> landmark per page; it lives in BaseLayout.' },
  { id: 'decorative-svg-hidden', re: /<svg(?![^>]*aria-hidden)(?![^>]*role=)/, only: /src\/(?:pages|components|content\/blog)\//, why: 'Inline icons are decorative: add aria-hidden="true"; the adjacent text carries the meaning.' },
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(astro|css|mdx)$/.test(name)) out.push(p);
  }
  return out;
}

function lineNumberAt(text, index) {
  return text.slice(0, index).split('\n').length;
}

// Extract class="..." and class:list={...} attribute values from Astro markup
// so no-tailwind-remnants checks class names without false positives in prose.
function checkTailwindRemnants(file, content, findings) {
  const rel = relative(ROOT, file);
  const attrRe = /\bclass(?::list)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([\s\S]*?)\})/g;
  for (const match of content.matchAll(attrRe)) {
    const value = match[1] ?? match[2] ?? match[3] ?? '';
    for (const re of TAILWIND_REMNANT_PATTERNS) {
      if (re.test(value)) {
        findings.push({
          file: rel,
          line: lineNumberAt(content, match.index),
          id: 'no-tailwind-remnants',
          why: 'No Tailwind utility classes; use semantic classes from src/styles/.',
        });
        break;
      }
    }
  }
}

// Palette single-source check: no --color-* hex token declared in theme.css
// may be redeclared (with any value) in any other CSS file under src/styles/.
const paletteHexTokens = (filePath) =>
  Object.fromEntries(
    [...readFileSync(filePath, 'utf8').matchAll(/(--color-[\w-]+)\s*:\s*(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}))\b/g)].map(
      ([, k, v]) => [k, v.toLowerCase()]
    )
  );

const declaredColorTokens = (filePath) =>
  Object.fromEntries(
    [...readFileSync(filePath, 'utf8').matchAll(/(--color-[\w-]+)\s*:\s*([^;]+);/g)].map(
      ([, k, v]) => [k, v.trim()]
    )
  );

const themePath = join(ROOT, 'src/styles/theme.css');
const themeColours = paletteHexTokens(themePath);

const files = SCAN.flatMap((d) => walk(join(ROOT, d)));
const findings = [];

for (const file of files) {
  const content = readFileSync(file, 'utf8');
  const lines = content.split('\n');

  lines.forEach((line, i) => {
    for (const rule of RULES) {
      if (rule.only && !rule.only.test(file)) continue;
      if (rule.skipFile && rule.skipFile.test(file)) continue;
      if (rule.skip && rule.skip.test(line)) continue;
      if (rule.re.test(line)) {
        findings.push({ file: relative(ROOT, file), line: i + 1, id: rule.id, why: rule.why });
      }
    }
  });

  if (MARKUP.test(file) && /\.(astro|mdx)$/.test(file)) {
    checkTailwindRemnants(file, content, findings);
  }

  if (/src\/styles\//.test(file) && file.endsWith('.css') && file !== themePath) {
    const otherColours = declaredColorTokens(file);
    for (const k of Object.keys(themeColours)) {
      if (k in otherColours) {
        findings.push({
          file: relative(ROOT, file),
          line: 0,
          id: 'palette-single-source',
          why: `${k} is redeclared in ${relative(ROOT, file)} (${otherColours[k]}); src/styles/theme.css is the only source.`,
        });
      }
    }
  }
}

if (findings.length) {
  const byRule = {};
  for (const f of findings) (byRule[f.id] ||= []).push(f);
  for (const [id, list] of Object.entries(byRule)) {
    console.log(`\n[${id}] ${list[0].why}`);
    for (const f of list.slice(0, 8)) console.log(`  ${f.file}:${f.line}`);
    if (list.length > 8) console.log(`  … ${list.length - 8} more`);
  }
  console.log(`\n${findings.length} finding(s) across ${Object.keys(byRule).length} rule(s).`);
  process.exit(1);
}
console.log(`Design check passed: ${files.length} files, ${RULES.length + 2} rules.`);
