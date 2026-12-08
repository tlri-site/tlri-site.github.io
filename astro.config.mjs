// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import moved from './src/data/moved.json' with { type: 'json' };

// The site lives at https://tlri-site.github.io until tlriindia.com is pointed here.
// When the domain moves: change `site`, add public/CNAME, and update public/robots.txt.
const SITE = 'https://tlri-site.github.io';
const movedUrls = new Set(moved.pages.map((p) => `${SITE}/${p.from}/`));

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap({ filter: (page) => !movedUrls.has(page) && !page.endsWith('/404/') })],
  vite: { plugins: [tailwindcss()] },
});
