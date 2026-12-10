import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://patrickwahler.github.io',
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
