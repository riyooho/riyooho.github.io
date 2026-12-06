import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  site: 'https://riyooho.github.io',
  integrations: [
    tailwind({ applyBaseStyles: false }), // global.css already has the @tailwind directives
  ],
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
