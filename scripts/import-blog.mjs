// Step 2 of the blog import: turn the saved WordPress posts into Markdown files for the new site.
// Run scripts/fetch-blog.mjs first. Then: node scripts/import-blog.mjs
//
// For each post in scripts/blog-posts.json it:
// - keeps the exact old address (/YYYY/MM/DD/slug/) by writing the date and slug from the address,
// - copies every image onto the new site (public/images/blog/<slug>/), resized and saved as WebP,
// - converts the text to Markdown,
// - writes src/content/blog/YYYY-MM-DD-slug.md.
// A report goes to ../TLRI-private/wp/import-report.json. Nothing is printed from the posts themselves.
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { parseHTML } from 'linkedom';
import TurndownService from 'turndown';
import { strikethrough } from 'turndown-plugin-gfm';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const PRIVATE = join(ROOT, '..', 'TLRI-private', 'wp');
const RAW = join(PRIVATE, 'raw');
const CACHE = join(PRIVATE, 'img-cache');
const OUT_MD = join(ROOT, 'src', 'content', 'blog');
const OUT_IMG = join(ROOT, 'public', 'images', 'blog');
const MAX_WIDTH = 1400;

mkdirSync(CACHE, { recursive: true });
mkdirSync(OUT_MD, { recursive: true });

const posts = JSON.parse(readFileSync(join(here, 'blog-posts.json'), 'utf8'));
// Approved by Madan or Tannu (drafts wait in drafts/ until then). Both files are optional.
const readJson = (name) => (existsSync(join(here, name)) ? JSON.parse(readFileSync(join(here, name), 'utf8')) : {});
const imageDescriptions = readJson('blog-image-descriptions.json'); // { "/images/blog/<slug>/01.webp": "..." }
const inShort = readJson('blog-in-short.json'); // { "<slug>": "..." }
const portraitList = existsSync(join(here, 'blog-author-portraits.json')) ? JSON.parse(readFileSync(join(here, 'blog-author-portraits.json'), 'utf8')) : [];
const portraits = new Set(portraitList); // author photos: shown beside the name, not in the post
const only = process.argv.find((a) => a.startsWith('--row='))?.slice(6);

// ---------- helpers ----------
const NAMED = { nbsp: ' ', amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', hellip: '…', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' };
const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (m, name) => NAMED[name.toLowerCase()] ?? m);
const tidyTitle = (s) =>
  decode(s)
    .replace(/\s+([:!?])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
const yaml = (v) => JSON.stringify(v); // JSON strings and arrays are valid YAML

function originalImageUrl(src) {
  let u = src.trim().replace(/&amp;/g, '&');
  // Jetpack image proxy: https://i0.wp.com/<host>/<path>?resize=... -> https://<host>/<path>
  const proxy = u.match(/^https?:\/\/i\d\.wp\.com\/(.+)$/);
  if (proxy) u = 'https://' + proxy[1].replace(/\?.*$/, '');
  if (/blogger\.googleusercontent\.com|bp\.blogspot\.com/.test(u)) {
    // Ask Blogger for the large original instead of the small thumbnail.
    u = u.replace(/\/(s\d+(-[a-z0-9-]+)?|w\d+-h\d+(-[a-z0-9-]+)?)\//, '/s1600/').replace(/=(s|w)\d+[^/]*$/, '=s1600');
  }
  if (/tlriindia\.com\/wp-content\/uploads\//.test(u)) u = u.replace(/\?.*$/, '');
  return u;
}

async function getImageBytes(src) {
  // Embedded image whose "data:" prefix WordPress removed.
  const b64 = src.match(/^(?:data:)?image\/[a-z]+;base64,(.+)$/i);
  if (b64) return { bytes: Buffer.from(b64[1], 'base64'), from: 'embedded' };
  if (!/^https?:\/\//.test(src)) return { error: 'not on the web (points to a file on the author\'s computer)' };
  const tries = [...new Set([originalImageUrl(src), src.replace(/&amp;/g, '&')])];
  for (const url of tries) {
    const key = createHash('sha1').update(url).digest('hex');
    const cached = join(CACHE, key);
    if (existsSync(cached)) return { bytes: readFileSync(cached), from: url };
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (TLRI site import)' } });
      if (!res.ok) continue;
      const bytes = Buffer.from(await res.arrayBuffer());
      writeFileSync(cached, bytes);
      return { bytes, from: url };
    } catch {
      /* try the next address */
    }
  }
  return { error: 'download failed' };
}

// Work in memory only: on Windows, files sharp has opened stay locked.
sharp.cache(false);
async function toWebp(bytes) {
  const img = sharp(bytes, { failOn: 'none' }).rotate();
  const meta = await img.metadata();
  const width = Math.min(meta.width || MAX_WIDTH, MAX_WIDTH);
  return img.resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
}
async function saveWebp(bytes, file) {
  const out = await toWebp(bytes);
  writeFileSync(file, out);
  const meta = await sharp(out).metadata();
  return { width: meta.width, height: meta.height };
}

const usefulAlt = (s) => {
  const t = (s || '').trim();
  if (!t || t.length < 4) return '';
  if (/\.(jpe?g|png|gif|webp)$/i.test(t) || /^(img|image|dsc|wps|screenshot)[-_ ]?\d*/i.test(t)) return '';
  return t;
};

function newAddress(href) {
  try {
    const u = new URL(href, 'https://tlriindia.com');
    if (!/(^|\.)tlriindia\.com$|tipslearningandresearchinstitute\.wordpress\.com$/.test(u.hostname)) return null;
    return u.pathname.endsWith('/') ? u.pathname : u.pathname + '/';
  } catch {
    return null;
  }
}

// ---------- Markdown converter ----------
const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', emDelimiter: '*', strongDelimiter: '**', hr: '---' });
td.use(strikethrough); // not the table rule: tables stay as clean HTML
td.remove(['script', 'style', 'noscript', 'iframe', 'form', 'button']);
td.keep(['table']);
td.addRule('image', {
  filter: 'img',
  replacement: (_c, node) => {
    const src = node.getAttribute('src');
    if (!src) return '';
    // HTML rather than ![](), so the width and height are kept (no layout shift while loading).
    const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const alt = esc(node.getAttribute('alt') || '');
    const size = node.getAttribute('width') ? ` width="${node.getAttribute('width')}" height="${node.getAttribute('height')}"` : '';
    return `\n\n<img src="${src}" alt="${alt}"${size} loading="lazy" decoding="async" />\n\n`;
  },
});

// ---------- main ----------
const report = [];
for (const post of posts) {
  if (only && String(post.row) !== only) continue;
  const [, y, m, d, slug] = post.address.match(/^\/(\d{4})\/(\d{2})\/(\d{2})\/([^/]+)\/$/);
  const raw = JSON.parse(readFileSync(join(RAW, `${post.source || slug}.json`), "utf8"));
  const title = post.title || tidyTitle(raw.title);
  const r = { row: post.row, address: post.address, title, images: 0, embedded: 0, dropped: 0, failed: 0, altFallback: 0, linksRewritten: 0, outsideLinks: [] };

  const imgDir = join(OUT_IMG, slug);
  rmSync(imgDir, { recursive: true, force: true });
  mkdirSync(imgDir, { recursive: true });

  const { document } = parseHTML(`<!doctype html><html><body><div id="post">${raw.content}</div></body></html>`);
  const root = document.getElementById('post');

  // Tables often hold whole paragraphs, which Markdown tables cannot. Keep them as clean HTML:
  // no styles or classes, no <span> wrappers.
  root.querySelectorAll('table').forEach((table) => {
    table.querySelectorAll('span, font').forEach((s) => s.replaceWith(...s.childNodes));
    table.querySelectorAll('colgroup, col').forEach((c) => c.remove());
    for (const el of [table, ...table.querySelectorAll('*')]) {
      for (const a of [...el.attributes]) if (!['colspan', 'rowspan'].includes(a.name)) el.removeAttribute(a.name);
    }
    // Drop columns that are empty in every row (simple tables only).
    const rows = [...table.querySelectorAll('tr')];
    if (rows.length && !table.querySelector('[colspan], [rowspan]')) {
      const width = Math.max(...rows.map((r) => r.children.length));
      for (let c = width - 1; c >= 0; c--) {
        if (rows.every((r) => !r.children[c] || !r.children[c].textContent.trim())) rows.forEach((r) => r.children[c]?.remove());
      }
    }
  });

  // Bold-only paragraphs that act as section titles become real headings, so search engines and
  // AI tools can see the structure. Names, sign-offs and lead-in sentences are left alone.
  {
    const level = root.querySelector('h2') ? 'h3' : 'h2';
    let signedOff = false;
    for (const p of [...root.querySelectorAll('p')]) {
      const text = p.textContent.replace(/\s+/g, ' ').trim();
      if (/^(written|blog)\s*by\b/i.test(text)) signedOff = true;
      if (signedOff) continue;
      const onlyBold = p.children.length > 0 && [...p.childNodes].every((n) => (n.nodeType === 3 ? !n.textContent.trim() : ['B', 'STRONG'].includes(n.tagName) || n.tagName === 'BR'));
      if (!onlyBold) continue;
      if (text.length < 8 || text.length > 90 || /[.,;]$/.test(text)) continue;
      if (/^(ms|mr|mrs|dr|prof)\.?\s/i.test(text) || /^(reference|references|source|sources)\b/i.test(text)) continue;
      if (/:$/.test(text) && text.split(' ').length > 6) continue;
      const h = document.createElement(level);
      h.textContent = text.replace(/:$/, '');
      p.replaceWith(h);
    }
  }

  // Headings: the page title is the only h1.
  root.querySelectorAll('h1').forEach((h) => {
    const h2 = document.createElement('h2');
    h2.innerHTML = h.innerHTML;
    h.replaceWith(h2);
  });

  // Links that only wrap an image (lightbox links) are removed; the image stays.
  root.querySelectorAll('a').forEach((a) => {
    const href = a.getAttribute('href') || '';
    const toImageFile = /wp-content\/uploads\//.test(href) || /\.(jpe?g|png|gif|webp)(\?|$)/i.test(href);
    if (toImageFile || (a.querySelector('img') && /i\d\.wp\.com|googleusercontent|blogspot/.test(href))) {
      a.replaceWith(...a.childNodes);
      return;
    }
    const local = newAddress(href);
    if (local) {
      a.setAttribute('href', local);
      r.linksRewritten++;
    } else if (/^https?:/.test(href)) {
      r.outsideLinks.push(href);
    }
  });

  // Images: copy each one onto the new site.
  let n = 0;
  let authorPhoto = '';
  for (const img of [...root.querySelectorAll('img')]) {
    const src = img.getAttribute('src') || '';
    const got = await getImageBytes(src);
    if (got.error) {
      if (got.error.startsWith('not on the web')) r.dropped++;
      else r.failed++;
      img.remove();
      continue;
    }
    n++;
    const name = `${String(n).padStart(2, '0')}.webp`;
    let size;
    try {
      size = await saveWebp(got.bytes, join(imgDir, name));
    } catch {
      r.failed++;
      img.remove();
      n--;
      continue;
    }
    if (got.from === 'embedded') r.embedded++;
    let alt = imageDescriptions[`/images/blog/${slug}/${name}`] || usefulAlt(img.getAttribute('alt')) || usefulAlt(img.getAttribute('title'));
    if (!alt) {
      alt = `Image from the post: ${title}`;
      r.altFallback++;
    }
    for (const a of [...img.attributes]) img.removeAttribute(a.name);
    img.setAttribute('src', `/images/blog/${slug}/${name}`);
    img.setAttribute('alt', alt);
    if (portraits.has(`/images/blog/${slug}/${name}`)) {
      // The author's photo: keep the file, show it small in the post header instead.
      if (!authorPhoto) authorPhoto = `/images/blog/${slug}/${name}`;
      const parent = img.parentElement;
      img.remove();
      if (parent && parent !== root && !parent.textContent.trim() && !parent.querySelector('img')) parent.remove();
      r.images++;
      continue;
    }
    if (size?.width) {
      img.setAttribute('width', String(size.width));
      img.setAttribute('height', String(size.height));
    }
    r.images++;
  }

  // Cover image for cards and link previews.
  let coverImage = '';
  if (raw.featured_image) {
    const got = await getImageBytes(raw.featured_image);
    if (!got.error) {
      const cover = await toWebp(got.bytes);
      const first = join(imgDir, '01.webp');
      if (existsSync(first) && readFileSync(first).equals(cover)) {
        // The cover is the same picture as the first image in the post: reuse that file.
        coverImage = `/images/blog/${slug}/01.webp`;
      } else {
        writeFileSync(join(imgDir, 'cover.webp'), cover);
        coverImage = `/images/blog/${slug}/cover.webp`;
      }
    }
  }
  if (!coverImage && r.images) coverImage = `/images/blog/${slug}/01.webp`;
  if (!r.images && !coverImage) rmSync(imgDir, { recursive: true, force: true });

  let body = td
    .turndown(root.innerHTML)
    .replace(/ /g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/^#{1,6}[ \t]*$/gm, '') // empty headings
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const summaryText = decode(raw.excerpt.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/\[…\]|\[&hellip;\]|…$/g, '').trim();
  const sentences = summaryText.match(/[^.!?]+[.!?]+/g) || [summaryText];
  let summary = '';
  for (const s of sentences) {
    if ((summary + s).length > 220) break;
    summary += s;
  }
  summary = (summary || summaryText.slice(0, 200) + '…').trim();

  const front = [
    '---',
    `title: ${yaml(title)}`,
    post.seoTitle ? `seoTitle: ${yaml(post.seoTitle)}` : null,
    `slug: ${yaml(slug)}`,
    `date: ${y}-${m}-${d}`,
    `author: ${yaml(post.author)}`,
    authorPhoto ? `authorPhoto: ${yaml(authorPhoto)}` : null,
    `authorRole: ${yaml(post.authorRole || '')}`,
    `audience: ${yaml(post.audience)}`,
    `curriculum: ${yaml(post.curriculum)}`,
    `theme: ${yaml(post.theme)}`,
    coverImage ? `coverImage: ${yaml(coverImage)}` : null,
    coverImage ? `coverAlt: ${yaml(imageDescriptions[coverImage] || `Cover image for the post: ${title}`)}` : null,
    inShort[slug] ? `inShort: ${yaml(inShort[slug])}` : null,
    `summary: ${yaml(summary)}`,
    `importedFrom: ${yaml('https://tlriindia.com' + post.address)}`,
    '---',
    '',
  ]
    .filter((l) => l !== null)
    .join('\n');

  writeFileSync(join(OUT_MD, `${y}-${m}-${d}-${slug}.md`), front + body + '\n');
  report.push(r);
  const flags = [r.dropped && `${r.dropped} dropped`, r.failed && `${r.failed} failed`, r.embedded && `${r.embedded} rebuilt`].filter(Boolean).join(', ');
  console.log(`row ${String(r.row).padStart(2)}: ${r.images} images${flags ? ` (${flags})` : ''}`);
}

writeFileSync(join(PRIVATE, 'import-report.json'), JSON.stringify(report, null, 2));
const sum = (k) => report.reduce((a, r) => a + r[k], 0);
console.log(
  `\nImported ${report.length} posts. Images copied: ${sum('images')}, rebuilt from embedded data: ${sum('embedded')}, ` +
    `dropped (file on author's computer): ${sum('dropped')}, failed: ${sum('failed')}, need a description: ${sum('altFallback')}. ` +
    `Links moved to new addresses: ${sum('linksRewritten')}. Report: ${join(PRIVATE, 'import-report.json')}`,
);
