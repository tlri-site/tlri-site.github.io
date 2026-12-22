// Short links for www.tlriindia.com (15 Dec 2026). The single place TLRI short links are made.
// Every link goes straight through to its destination: no cards, no types.
//
// GET  /health                                              -> { ok, configured }
// POST /v1/list      { password }                           -> { links }
// POST /v1/create    { password, slug, destination, note? } -> { link, url }
// POST /v1/update    { password, slug, destination?, note? } -> { link }     (the short name never changes)
// POST /v1/delete    { password, slug }                     -> { deleted }
// POST /v1/rebuild   { password }                           -> { pages }
//
// The master list lives in KV ("links"). Each change is one GitHub commit holding the link's page
// (public/<slug>/index.html) and the password-protected list page (public/shortlinks/index.html). Astro copies
// public/ into the built site as it is. The list in that page is AES-GCM encrypted with VIEWER_KEY
// (PBKDF2 of the password and VIEWER_SALT, made once on Madan's laptop by set-secrets.mjs).
// Notes are private: they go only into the encrypted list, never into a commit message or a link page.
import { redirectPage, adminPage } from './templates.js';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const YEAR_RE = /^\d{4}$/; // /2025/, /2026/ ... are the blog's date folders
// Every top-level address the site uses or forwards (src/pages, public/, src/data/moved.json), plus a few kept back.
const RESERVED = new Set([
  // pages
  'shortlinks', 'training', 'blog', 'webinars', 'resources', 'knowledge-hub', 'podcasts', 'enquire', 'about', 'contact',
  'events', 'search', 'privacy', 'sitemap', 'work-with-us', '404', 'index',
  // files and folders made by the build or kept in public/
  'images', 'files', '_astro', 'pagefind', 'rss.xml', 'llms.txt', 'sitemap-index.xml', 'sitemap-0.xml', 'robots.txt',
  'favicon', 'favicon-32', 'favicon-180', 'favicon-512', 'og-default', 'cname',
  // old tlriindia.com addresses and curriculum hubs that forward (src/data/moved.json)
  'cbse', 'cambridge', 'ib-pyp', 'early-years', 'every-educator', 'courses', 'training-course', 'tlri-long-course',
  'nlp-in-action', 'ai-for-educators', 'cbse-training-ecosystem', 'ib-pyp-training-pathways', 'ib-pyp-foundation-course',
  'training-nexus', 'virtual-conference', 'masterclass-series', 'about-us', 'tlri-blogs-the-learning-loop',
  'tlri-blogs-the-learning-loop-2',
  // Training page names, so a short link is never mistaken for one of them
  'mastery-miles', 'learning-edge', 'micro-pds', 'curriculum-pathways',
  // kept back for later
  'api', 'admin', 'assets', 'css', 'js', 'fonts', 'static', 'feed', 'rss', 'llms', 'tools', 'links', 'well-known',
  'home', 'tlri', 'webinar', 'podcast', 'event', 'resource', 'enquiry', 'knowledge', 'hub',
]);
const FORBIDDEN_HOST = /(^|\.)(wordpress\.com|blogspot\.com)$/i; // scripts/check-links.mjs fails the build on these
const MAX_FAILS = 8; // wrong passwords per address per 15 minutes

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    if (origin && !allowedOrigins(env).includes(origin)) return json({ error: 'forbidden_origin' }, 403);
    env = { ...env, CORS_ORIGIN: origin || allowedOrigins(env)[0] || '' };
    if (request.method === 'OPTIONS') return cors(env, new Response(null, { status: 204 }));
    if (request.method === 'GET' && url.pathname === '/health')
      return cors(env, json({ ok: true, service: 'tlri-shortlinks', configured: configured(env) }));
    if (request.method !== 'POST' || !url.pathname.startsWith('/v1/')) return cors(env, json({ error: 'not_found' }, 404));
    try {
      let body;
      try { body = await request.json(); } catch { return cors(env, json({ error: 'bad_request' }, 400)); }
      if (!body || typeof body !== 'object') return cors(env, json({ error: 'bad_request' }, 400));
      if (typeof body.password !== 'string' || !body.password) return cors(env, json({ error: 'no_password', message: 'Send the password.' }, 400));
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const auth = await checkPassword(env, ip, body.password);
      if (auth) return cors(env, auth);
      switch (url.pathname) {
        case '/v1/list': return cors(env, json({ links: await getLinks(env) }));
        case '/v1/create': return cors(env, await create(env, body));
        case '/v1/update': return cors(env, await update(env, body));
        case '/v1/delete': return cors(env, await remove(env, body));
        case '/v1/rebuild': return cors(env, await rebuild(env));
        default: return cors(env, json({ error: 'not_found' }, 404));
      }
    } catch (e) {
      return cors(env, json({ error: 'server_error', detail: String((e && e.message) || e).slice(0, 300) }, 500));
    }
  },
};

// ---------------------------------------------------------------- auth
function configured(env) {
  return !!(env.ADMIN_PASSWORD && env.VIEWER_KEY && env.GITHUB_TOKEN);
}
async function sha256(s) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s))));
}
async function checkPassword(env, ip, password) {
  if (!configured(env)) return json({ error: 'not_configured', message: 'The short-link helper is not set up yet.' }, 503);
  const key = 'fail:' + ip;
  const fails = Number((await env.DB.get(key)) || 0);
  if (fails >= MAX_FAILS) return json({ error: 'too_many_attempts', message: 'Too many wrong tries. Wait 15 minutes.' }, 429);
  const a = await sha256(password), b = await sha256(env.ADMIN_PASSWORD);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  if (diff !== 0) {
    await env.DB.put(key, String(fails + 1), { expirationTtl: 900 });
    return json({ error: 'wrong_password', message: 'The password did not work.' }, 401);
  }
  return null;
}

// ---------------------------------------------------------------- data
async function getLinks(env) {
  return JSON.parse((await env.DB.get('links')) || '[]');
}
function istToday() {
  return new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}
// ALLOWED_ORIGIN is a comma-separated list of the pages that may call this worker.
function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);
}
function siteUrl(env) {
  return String(env.SITE_URL || 'https://www.tlriindia.com/').replace(/\/?$/, '/');
}
function checkDestination(env, d, slug) {
  const bad = (message) => json({ error: 'bad_destination', message }, 400);
  if (typeof d !== 'string' || !d.startsWith('https://')) return bad('The address must start with https://');
  if (d.length > 2000 || /\s/.test(d)) return bad('That address cannot be used (too long, or it has spaces).');
  let u;
  try { u = new URL(d); } catch { return bad('That is not a web address.'); }
  if (u.protocol !== 'https:' || !u.hostname || u.username || u.password) return bad('That address cannot be used.');
  if (FORBIDDEN_HOST.test(u.hostname)) return bad('Links to wordpress.com or blogspot.com are not allowed on this site.');
  const own = new URL(siteUrl(env));
  if (u.hostname === own.hostname && u.pathname.replace(/\/?$/, '/') === `/${slug}/`) return bad('A short link cannot point to itself.');
  return null;
}
async function checkSlug(env, slug, links) {
  if (slug.length < 2 || slug.length > 40 || !SLUG_RE.test(slug))
    return json({ error: 'bad_slug', message: 'Short name: 2 to 40 lowercase letters, numbers and single dashes.' }, 400);
  if (RESERVED.has(slug) || YEAR_RE.test(slug))
    return json({ error: 'slug_reserved', message: `"${slug}" is used by the site. Pick another name.` }, 409);
  if (links.some((l) => l.slug === slug))
    return json({ error: 'slug_taken', message: `"${slug}" is already a short link. Pick another name.` }, 409);
  if (await usedInRepo(env, slug))
    return json({ error: 'slug_reserved', message: `"${slug}" is used by the site. Pick another name.` }, 409);
  return null;
}

async function create(env, body) {
  const slug = String(body.slug || '').trim().toLowerCase();
  const destination = String(body.destination || '').trim();
  const note = String(body.note || '').trim().slice(0, 200);
  if (slug.length < 2 || slug.length > 40 || !SLUG_RE.test(slug))
    return json({ error: 'bad_slug', message: 'Short name: 2 to 40 lowercase letters, numbers and single dashes.' }, 400);
  const badDest = checkDestination(env, destination, slug);
  if (badDest) return badDest;
  const links = await getLinks(env);
  const badSlug = await checkSlug(env, slug, links);
  if (badSlug) return badSlug;
  const link = { slug, destination, created: istToday() };
  if (note) link.note = note;
  const next = [...links, link];
  await commit(env, `Short link: /${slug}/ -> ${destination}`, [
    { path: `public/${slug}/index.html`, content: redirectPage(link) },
    { path: 'public/shortlinks/index.html', content: await renderAdmin(env, next) },
  ]);
  await env.DB.put('links', JSON.stringify(next));
  return json({ link, url: `${siteUrl(env)}${slug}/` });
}

async function update(env, body) {
  const slug = String(body.slug || '').trim().toLowerCase();
  const links = await getLinks(env);
  const link = links.find((l) => l.slug === slug);
  if (!link) return json({ error: 'not_found', message: `There is no short link "${slug}".` }, 404);
  let moved = false, renoted = false;
  if (body.destination !== undefined) {
    const d = String(body.destination).trim();
    const bad = checkDestination(env, d, slug);
    if (bad) return bad;
    if (d !== link.destination) { link.destination = d; moved = true; }
  }
  if (body.note !== undefined) {
    const n = String(body.note).trim().slice(0, 200);
    if (n !== (link.note || '')) { if (n) link.note = n; else delete link.note; renoted = true; }
  }
  if (!moved && !renoted) return json({ link });
  link.updated = istToday();
  const files = [{ path: 'public/shortlinks/index.html', content: await renderAdmin(env, links) }];
  if (moved) files.unshift({ path: `public/${slug}/index.html`, content: redirectPage(link) });
  await commit(env, moved ? `Short link: /${slug}/ now -> ${link.destination}` : 'Short links: update the list', files);
  await env.DB.put('links', JSON.stringify(links));
  return json({ link });
}

async function remove(env, body) {
  const slug = String(body.slug || '').trim().toLowerCase();
  const links = await getLinks(env);
  if (!links.some((l) => l.slug === slug)) return json({ error: 'not_found', message: `There is no short link "${slug}".` }, 404);
  const next = links.filter((l) => l.slug !== slug);
  await commit(env, `Short link: /${slug}/ deleted`, [
    { path: `public/${slug}/index.html`, remove: true },
    { path: 'public/shortlinks/index.html', content: await renderAdmin(env, next) },
  ]);
  await env.DB.put('links', JSON.stringify(next));
  return json({ deleted: slug });
}

async function rebuild(env) {
  const links = await getLinks(env);
  const files = links.map((l) => ({ path: `public/${l.slug}/index.html`, content: redirectPage(l) }));
  files.push({ path: 'public/shortlinks/index.html', content: await renderAdmin(env, links) });
  await commit(env, 'Short links: rebuild pages', files);
  return json({ pages: files.map((f) => f.path) });
}

// ---------------------------------------------------------------- rendering
async function renderAdmin(env, links) {
  const rows = [...links]
    .sort((a, b) => (b.created + b.slug).localeCompare(a.created + a.slug))
    .map(({ slug, destination, note, created, updated }) => ({ slug, destination, note, created, updated }));
  const raw = Uint8Array.from(atob(env.VIEWER_KEY), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(rows))));
  const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
  return adminPage({
    data: { salt: env.VIEWER_SALT, iv: b64(iv), iterations: Number(env.VIEWER_ITERATIONS), ct: b64(ct) },
    api: env.API_URL,
    base: siteUrl(env),
  });
}

// ---------------------------------------------------------------- GitHub
function gh(env, path, init = {}) {
  return fetch(`https://api.github.com/repos/${env.SITE_REPO}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'tlri-shortlinks',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
}
async function ghJson(env, path, init) {
  const r = await gh(env, path, init);
  if (!r.ok) throw new Error(`GitHub ${(init && init.method) || 'GET'} ${path.split('?')[0]}: ${r.status} ${(await r.text()).slice(0, 160)}`);
  return r.json();
}
// Top-level names in a repo folder, without file extensions ("about.astro" -> "about").
async function namesIn(env, dir) {
  const r = await gh(env, `/contents/${dir}?ref=${encodeURIComponent(env.SITE_BRANCH)}`);
  if (r.status === 404) return new Set();
  if (!r.ok) throw new Error(`GitHub check of ${dir}/: ${r.status}`);
  const list = await r.json();
  const names = new Set();
  for (const e of Array.isArray(list) ? list : []) {
    const n = String(e.name || '').toLowerCase();
    names.add(n);
    names.add(n.replace(/\.[a-z0-9]+$/, ''));
  }
  return names;
}
// True if public/<slug>, src/pages/<slug>(.astro|.ts|...) or a forwarded old address already uses the name.
async function usedInRepo(env, slug) {
  const [pub, pages] = await Promise.all([namesIn(env, 'public'), namesIn(env, 'src/pages')]);
  if (pub.has(slug) || pages.has(slug)) return true;
  const r = await gh(env, `/contents/src/data/moved.json?ref=${encodeURIComponent(env.SITE_BRANCH)}`);
  if (r.status === 404) return false;
  if (!r.ok) throw new Error(`GitHub check of moved.json: ${r.status}`);
  const meta = await r.json();
  try {
    const bytes = Uint8Array.from(atob(String(meta.content || '').replace(/\s/g, '')), (c) => c.charCodeAt(0));
    const moved = JSON.parse(new TextDecoder().decode(bytes));
    return (moved.pages || []).some((p) => String(p.from || '').split('/')[0].toLowerCase() === slug);
  } catch {
    return false;
  }
}
async function commit(env, message, files) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = await ghJson(env, `/git/ref/heads/${env.SITE_BRANCH}`);
    const parent = await ghJson(env, `/git/commits/${ref.object.sha}`);
    const tree = await ghJson(env, '/git/trees', {
      method: 'POST',
      body: JSON.stringify({
        base_tree: parent.tree.sha,
        tree: files.map((f) => (f.remove
          ? { path: f.path, mode: '100644', type: 'blob', sha: null }
          : { path: f.path, mode: '100644', type: 'blob', content: f.content })),
      }),
    });
    const c = await ghJson(env, '/git/commits', {
      method: 'POST',
      body: JSON.stringify({ message: `${message}\n\nMade with the TLRI short-links helper (tlri-shortlinks worker).`, tree: tree.sha, parents: [ref.object.sha] }),
    });
    const upd = await gh(env, `/git/refs/heads/${env.SITE_BRANCH}`, { method: 'PATCH', body: JSON.stringify({ sha: c.sha, force: false }) });
    if (upd.ok) return c.sha;
    if (upd.status !== 422) throw new Error(`GitHub update ref: ${upd.status}`);
  }
  throw new Error('GitHub kept changing while saving; try again');
}

// ---------------------------------------------------------------- http
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
function cors(env, res) {
  const h = new Headers(res.headers);
  h.set('Access-Control-Allow-Origin', env.CORS_ORIGIN || '');
  h.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  h.set('Access-Control-Allow-Headers', 'Content-Type');
  h.set('Access-Control-Max-Age', '600');
  h.set('Vary', 'Origin');
  h.set('Cache-Control', 'no-store');
  h.set('X-Content-Type-Options', 'nosniff');
  return new Response(res.body, { status: res.status, headers: h });
}
