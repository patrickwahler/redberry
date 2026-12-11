import { defineConfig } from 'astro/config';

const siteUrl =
  process.env.SITE_URL ||
  'https://redberry.com.de';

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
