import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://riyooho.github.io',
  devToolbar: {
    enabled: false,
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
