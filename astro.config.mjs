// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://niloy.is-a.dev',
  integrations: [sitemap({ filter: (page) => !page.endsWith('/404/') })],
  // Emit scripts as files instead of inlining them, so the CSP in vercel.json can stay script-src 'self'.
  vite: { build: { assetsInlineLimit: 0 } },
});
