// Link check for the built site (run after `npm run build`).
// - Every internal link and image must point to a file in dist/.
// - Every #anchor on an internal link must exist on the target page.
// - No link may point to wordpress.com or blogspot.com (PRD F1).
// Exit code 1 if anything is broken.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const FORBIDDEN = /(^|\.)(wordpress\.com|blogspot\.com)$/i;

if (!existsSync(DIST)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const htmlFiles = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html')) htmlFiles.push(p);
  }
})(DIST);

const idCache = new Map();
const idsOf = (file) => {
  if (!idCache.has(file)) {
    const html = readFileSync(file, 'utf8');
    idCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idCache.get(file);
};

const resolveTarget = (pathname) => {
  const clean = decodeURIComponent(pathname).replace(/^\//, '');
  const direct = join(DIST, clean);
  if (clean === '' || clean.endsWith('/')) {
    const idx = join(DIST, clean, 'index.html');
    return existsSync(idx) ? idx : null;
  }
  if (existsSync(direct) && statSync(direct).isFile()) return direct;
  const idx = join(DIST, clean, 'index.html');
  return existsSync(idx) ? idx : null;
};

const problems = [];
let checked = 0;

for (const file of htmlFiles) {
  const page = '/' + relative(DIST, file).split(sep).join('/').replace(/index\.html$/, '');
  const html = readFileSync(file, 'utf8');
  const refs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  const srcsets = [...html.matchAll(/\ssrcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(/\s+/)[0]));
  for (const raw of [...refs, ...srcsets]) {
    const ref = raw.replace(/&amp;/g, '&');
    if (/^(mailto:|tel:|data:|javascript:)/i.test(ref)) continue;
    let url;
    try {
      url = new URL(ref, `https://local.test${page}`);
    } catch {
      problems.push(`${page}: cannot read link "${ref}"`);
      continue;
    }
    if (url.hostname !== 'local.test') {
      if (FORBIDDEN.test(url.hostname)) problems.push(`${page}: links to ${url.hostname} (${ref})`);
      continue;
    }
    checked++;
    const target = resolveTarget(url.pathname);
    if (!target) {
      problems.push(`${page}: broken link ${url.pathname}`);
      continue;
    }
    if (url.hash && target.endsWith('.html')) {
      const id = decodeURIComponent(url.hash.slice(1));
      if (id && !idsOf(target).has(id)) problems.push(`${page}: missing anchor ${url.pathname}#${id}`);
    }
  }
}

if (problems.length) {
  console.error(`Link check failed: ${problems.length} problem(s) in ${htmlFiles.length} pages.`);
  for (const p of [...new Set(problems)]) console.error('  ' + p);
  process.exit(1);
}
console.log(`Link check passed: ${checked} internal links in ${htmlFiles.length} pages, no wordpress.com or blogspot.com links.`);
