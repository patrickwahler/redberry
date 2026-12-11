import { defineConfig } from 'astro/config';

const siteUrl =
  process.env.SITE_URL ||
  process.env.CF_PAGES_URL ||
  'https://redberry.bitekenny.com';

export default defineConfig({
  site: siteUrl,
  output: 'static',
  build: {
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});
