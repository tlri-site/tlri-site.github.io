// Writes the first /shortlinks/ page (public/shortlinks/index.html) before the helper is set up: no list inside it,
// so after the password it asks the helper. The worker's `rebuild` replaces it with the encrypted list.
// Run from this folder:  node make-page.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { adminPage } from './templates.js';

const toml = readFileSync(new URL('./wrangler.toml', import.meta.url), 'utf8');
const v = (name) => toml.match(new RegExp(`^${name} = "([^"]+)"`, 'm'))[1];
const out = new URL('../../public/shortlinks/index.html', import.meta.url);
mkdirSync(new URL('.', out), { recursive: true });
writeFileSync(out, adminPage({ data: null, api: v('API_URL'), base: v('SITE_URL').replace(/\/?$/, '/') }));
console.log('Wrote public/shortlinks/index.html (no list yet).');
