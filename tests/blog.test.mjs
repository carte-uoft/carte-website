// Builds the site twice (published only, and with drafts) into temp folders
// and checks the blog output. Run with `npm test`.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const ASTRO = join(ROOT, 'node_modules', '.bin', 'astro');

let published;
let drafts;

function build(env) {
  const outDir = mkdtempSync(join(tmpdir(), 'carte-blog-'));
  execFileSync(ASTRO, ['build', '--outDir', outDir], {
    cwd: ROOT,
    env: { ...process.env, ...env },
    stdio: 'pipe',
  });
  return outDir;
}

const read = (dir, path) => readFileSync(join(dir, path), 'utf8');

before(() => {
  // '0' rather than '': a false-looking value must not switch drafts on.
  published = build({ SHOW_DRAFTS: '0' });
  drafts = build({ SHOW_DRAFTS: '1' });
});

after(() => {
  for (const dir of [published, drafts]) if (dir) rmSync(dir, { recursive: true, force: true });
});

test('published build: blog index and feed exist without draft posts', () => {
  const index = read(published, 'blog/index.html');
  const feed = read(published, 'blog/rss.xml');
  assert.doesNotMatch(index, /example-plain-post|example-interactive-post/);
  assert.doesNotMatch(feed, /example-plain-post|example-interactive-post/);
  const blogDir = readdirSync(join(published, 'blog'));
  assert.ok(!blogDir.some((name) => name.startsWith('example-')), `draft pages built: ${blogDir}`);
});

test('published build: CMS admin files are shipped', () => {
  assert.ok(existsSync(join(published, 'admin/index.html')));
  assert.ok(existsSync(join(published, 'admin/config.yml')));
});

test('drafts build: index lists both examples, newest first', () => {
  const index = read(drafts, 'blog/index.html');
  const plain = index.indexOf('/blog/example-plain-post');
  const interactive = index.indexOf('/blog/example-interactive-post');
  assert.ok(plain > -1 && interactive > -1, 'both examples listed');
  assert.ok(interactive < plain, 'interactive example (newer) comes first');
});

test('drafts build: plain post renders as an article', () => {
  const page = read(drafts, 'blog/example-plain-post/index.html');
  assert.match(page, /<h1[^>]*>How to write a Carte blog post<\/h1>/);
  assert.match(page, /<meta property="og:type" content="article"/);
  assert.match(page, /<link rel="alternate" type="application\/rss\+xml"[^>]*href="\/blog\/rss\.xml"/);
  assert.match(page, /class="post-body"/);
  for (const tag of ['<h2', '<blockquote', '<pre', '<table', '<img']) {
    assert.ok(page.includes(tag), `body renders ${tag}`);
  }
});

test('drafts build: cover and body images are optimised, with alt text', () => {
  const page = read(drafts, 'blog/example-plain-post/index.html');
  // Cover: from the nested `cover: { src, alt }` frontmatter
  assert.match(page, /<figure class="post-cover">\s*<img src="\/_astro\/cover\.[^"]+\.webp"[^>]*alt="A laptop on a lectern/);
  // Body: a bare filename (as the CMS writes it) still resolves to an optimised asset
  const body = page.slice(page.indexOf('class="post-body"'));
  assert.match(body, /<img alt="[^"]+"[^>]*src="\/_astro\/cover\.[^"]+\.webp"/);
});

test('drafts build: interactive post contains the chart and its script', () => {
  const page = read(drafts, 'blog/example-interactive-post/index.html');
  assert.match(page, /data-papers-by-year/);
  assert.match(page, /<figure class="post-wide"/);
  assert.match(page, /<figcaption>/);
  assert.match(page, /<script type="module"[^>]*src="\/_astro\/[^"]+\.js"/);
});

test('drafts build: every chart list is readable without JavaScript', () => {
  const page = read(drafts, 'blog/example-interactive-post/index.html');
  const lists = page.match(/<div class="pby-list[^"]*"[^>]*>/g) ?? [];
  assert.ok(lists.length > 1, 'one list per year');
  for (const list of lists) assert.doesNotMatch(list, /\shidden/, `hidden in static HTML: ${list}`);
});

test('drafts build: feed has absolute post links', () => {
  const feed = read(drafts, 'blog/rss.xml');
  assert.match(feed, /<link>https:\/\/carte\.utoronto\.ca\/blog\/example-plain-post\/?<\/link>/);
  assert.match(feed, /<link>https:\/\/carte\.utoronto\.ca\/blog\/example-interactive-post\/?<\/link>/);
});

test('CMS config: site-wide media folder set and only .md posts editable', () => {
  const config = readFileSync(join(ROOT, 'public/admin/config.yml'), 'utf8');
  // Sveltia refuses to start without a top-level media folder.
  assert.match(config, /^media_folder: \S+/m);
  // Interactive .mdx posts must never open in the editor.
  assert.match(config, /^\s+extension: md$/m);
  assert.match(config, /^\s+folder: src\/content\/blog$/m);
});

test('CMS config: GitHub sign-in through our cms-auth service, token as fallback', () => {
  const config = readFileSync(join(ROOT, 'public/admin/config.yml'), 'utf8');
  assert.match(config, /^\s+base_url: https:\/\/carte\.utoronto\.ca\/cms-auth$/m);
  assert.match(config, /^\s+auth_methods: \[oauth, token\]$/m);
});

test('drafts build: every post table sits in a focusable, labelled scroll box', () => {
  const page = read(drafts, 'blog/example-plain-post/index.html');
  const tables = page.match(/<table/g) ?? [];
  const wrapped = page.match(/<div class="table-scroll" tabindex="0" role="region" aria-label="Table, scrolls sideways"><table/g) ?? [];
  assert.ok(tables.length > 0, 'template has a table');
  assert.equal(wrapped.length, tables.length);
});
