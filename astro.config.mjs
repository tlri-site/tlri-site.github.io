// @ts-check
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import moved from './src/data/moved.json' with { type: 'json' };

// The site lives at https://www.tlriindia.com (since 22 Dec 2026). tlriindia.com and tlri-site.github.io forward here.
// The custom domain is set in the repository's Settings → Pages (the publish workflow needs no CNAME file).
const SITE = 'https://www.tlriindia.com';
const movedUrls = new Set(moved.pages.map((p) => `${SITE}/${p.from}/`));
// Hidden pages: reachable by their address only, never listed (they are also noindex). The badge page is sent by email.
const hiddenUrls = new Set([`${SITE}/learningedgealternate/`, `${SITE}/learningedgebadge/`]);

// Sitemap update dates for blog posts only, from each post's `date:`.
// The config cannot use astro:content, so this reads the front matter directly.
// It finds the same files as the blog collection (**/[^_]*.md) and builds the
// address the same way as postParts() in src/lib/blog.ts (UTC date parts).
function blogLastmod() {
  const dir = fileURLToPath(new URL('./src/content/blog/', import.meta.url));
  /** @type {Map<string, string>} */
  const map = new Map();
  const files = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter(
    (f) => f.endsWith('.md') && !basename(f).startsWith('_'),
  );
  for (const file of files) {
    const text = readFileSync(join(dir, file), 'utf8').replace(/\r/g, '');
    const front = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    const dateRaw = front.match(/^date:\s*(.+)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
    const slugRaw = front.match(/^slug:\s*(.+)$/m)?.[1].trim();
    if (!dateRaw || !slugRaw) throw new Error(`Blog post ${file} has no date or slug in its front matter.`);
    const slug = slugRaw.startsWith('"') ? JSON.parse(slugRaw) : slugRaw.replace(/^'|'$/g, '');
    const d = new Date(dateRaw);
    if (Number.isNaN(+d)) throw new Error(`Blog post ${file} has a date that cannot be read: ${dateRaw}`);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    map.set(`${SITE}/${y}/${m}/${day}/${slug}/`, d.toISOString().slice(0, 10));
  }
  return map;
}
const postDates = blogLastmod();

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !movedUrls.has(page) && !hiddenUrls.has(page) && !page.endsWith('/404/'),
      serialize: (item) => {
        const lastmod = postDates.get(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
