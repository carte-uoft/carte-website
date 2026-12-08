// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import tableScroll from './src/lib/table-scroll.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://carte.utoronto.ca',
  compressHTML: true,
  // MDX is for interactive blog posts only (docs/adr/0002-blog-mdx-and-sveltia-cms.md).
  integrations: [
    mdx(),
    // Adds a plugin to Astro's built-in Markdown processor (Sätteri) without
    // importing it: wide tables get a sideways-scrolling box on phones.
    {
      name: 'carte-table-scroll',
      hooks: {
        'astro:config:setup': ({ config }) => {
          config.markdown.processor.options.hastPlugins.push(tableScroll);
        },
      },
    },
  ],
  // Light code theme: post code blocks sit on white (WCAG AA checked).
  markdown: { shikiConfig: { theme: 'github-light' } },
  vite: {
    css: { transformer: 'lightningcss' },
    build: {
      cssMinify: 'lightningcss',
      // Keep bundled component scripts external so Header and SubscribeForm
      // are cached once under /_astro/*.js instead of duplicated in HTML.
      assetsInlineLimit: (filePath) => (filePath.endsWith('.js') ? false : undefined),
    },
  },
});
