// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://carte.utoronto.ca',
  compressHTML: true,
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
