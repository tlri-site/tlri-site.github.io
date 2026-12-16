// HTML for TLRI short-link pages (15 Dec 2026). Used by worker.js, and by make-page.mjs for the first, empty list page.
// No cards: every short link goes straight through to its destination.

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
}
// A JavaScript string literal that is safe inside a <script> element.
const jsStr = (s) => JSON.stringify(s).replace(/</g, '\\u003c'); // U+2028/2029 are legal in JS strings since ES2019
function siteName(url) {
  try { const h = new URL(url).hostname; return h.startsWith('www.') ? h.slice(4) : h; } catch { return url; }
}

// The page at /<slug>/: leaves at once (refresh 0 and location.replace, so Back does not return here).
export function redirectPage(link) {
  const d = esc(link.destination), site = esc(siteName(link.destination));
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <!-- Short link /${link.slug}/. Made by the tlri-shortlinks worker (tools/shortlinks-worker); do not hand-edit. -->
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Opening ${site}</title>
  <meta name="robots" content="noindex, nofollow">
  <meta http-equiv="refresh" content="0; url=${d}">
  <link rel="canonical" href="${d}">
  <script>location.replace(${jsStr(link.destination)});</script>
  <style>
    body{margin:0;padding:32px 20px;font:17px/1.5 Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#113A50;background:#fff}
    a{color:#113A50;font-weight:600;overflow-wrap:anywhere}
    @media (prefers-color-scheme:dark){body{color:#eaf1f4;background:#0b1f2a}a{color:#A8CE57}}
  </style>
</head>
<body>
  <p>Continue to <a href="${d}">${site}</a></p>
</body>
</html>
`;
}

// The page at /shortlinks/. `data` is the encrypted list ({ salt, iv, iterations, ct }), or null before the helper is
// set up: then the page asks the helper for the list instead.
export function adminPage({ data, api, base }) {
  return ADMIN.replace('__DATA__', () => (data ? JSON.stringify(data) : 'null'))
    .replace('__API__', () => jsStr(String(api || '').replace(/\/+$/, '')))
    .replace('__BASE__', () => jsStr(base))
    .split('__HOST__').join(esc(String(base).replace(/^https:\/\//, '').replace(/\/+$/, '')));
}

const ADMIN = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <!-- /shortlinks/: TLRI's short links, unlocked with a password in the browser. Made by the tlri-shortlinks worker
       (tools/shortlinks-worker); do not hand-edit. The list below is encrypted (AES-GCM, key from the password by
       PBKDF2); the password is not in this file. -->
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Short links · TLRI</title>
  <meta name="robots" content="noindex, nofollow, noarchive">
  <meta name="referrer" content="no-referrer">
  <script>(function(){var t=null;try{t=localStorage.getItem('tlri-theme')}catch(e){}if(t!=='dark'&&t!=='light'){t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t)})();</script>
  <style>
    :root{--bg:#f4f7f8;--card:#fff;--soft:#eef3f5;--text:#14242d;--head:#113A50;--muted:#4f6370;--line:#d5dfe4;
      --main:#B4531C;--on-main:#fff;--accent:#A8CE57;--link:#113A50;--bad:#b3261e;--ok:#2f6b12}
    [data-theme=dark]{--bg:#0b1f2a;--card:#113A50;--soft:#0e2f42;--text:#eaf1f4;--head:#fff;--muted:#b4c6cf;--line:#2a5269;
      --main:#B4531C;--on-main:#fff;--accent:#A8CE57;--link:#A8CE57;--bad:#ffb4ab;--ok:#A8CE57}
    *{box-sizing:border-box}
    html{-webkit-text-size-adjust:100%}
    body{margin:0;background:var(--bg);color:var(--text);font:16px/1.5 Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
    main{max-width:880px;margin:0 auto;padding:24px 16px 56px}
    h1{font-size:1.6rem;line-height:1.25;margin:0 0 4px;color:var(--head)}
    .sub{color:var(--muted);margin:0 0 20px}
    .brand{display:inline-block;font-size:.8rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);
      border-bottom:3px solid var(--accent);padding-bottom:2px;margin:0 0 12px}
    .lock{max-width:380px;margin:10vh auto 0;background:var(--card);border:1px solid var(--line);border-top:4px solid var(--accent);
      border-radius:14px;padding:24px 20px}
    label,.lbl{display:block;font-weight:600;margin:0 0 6px}
    .lock label{margin-top:16px}
    input{font:inherit;color:var(--text);background:var(--soft);border:1.5px solid var(--line);border-radius:10px;
      padding:10px 12px;width:100%;min-height:48px}
    input:focus{border-color:var(--head)}
    button{font:inherit;cursor:pointer}
    .btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:10px 20px;border-radius:10px;
      border:0;background:var(--main);color:var(--on-main);font-weight:700;text-decoration:none}
    .btn:hover{filter:brightness(1.08)}
    .btn[disabled]{opacity:.65;cursor:wait}
    .lock .btn{width:100%;margin-top:16px}
    .ghost{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;border-radius:10px;
      background:transparent;color:var(--head);border:1.5px solid var(--line);font-weight:600}
    .ghost:hover{border-color:var(--head)}
    .danger{color:var(--bad)}
    .danger:hover{border-color:var(--bad)}
    .msg{min-height:1.5em;margin:10px 0 0;color:var(--bad);font-size:.95rem}
    .msg:empty{min-height:0;margin:0}
    .ok{color:var(--ok)}
    .top{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;justify-content:space-between}
    .new{margin:0 0 22px}
    .new>summary{list-style:none;display:inline-flex}
    .new>summary::-webkit-details-marker{display:none}
    .new[open]>summary{margin-bottom:14px}
    .panel{background:var(--card);border:1px solid var(--line);border-top:4px solid var(--accent);border-radius:14px;padding:18px 16px}
    .panel form{display:grid;gap:16px}
    .hint{color:var(--muted);font-size:.88rem;margin:6px 0 0}
    .slugrow{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
    .slugrow span{color:var(--muted);font-size:.95rem}
    .slugrow input{flex:1 1 160px;min-width:0}
    .result{border:1.5px solid var(--ok);border-radius:10px;padding:12px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
    .result a{color:var(--text);font-weight:700;overflow-wrap:anywhere}
    .bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 12px}
    .bar input{flex:1 1 220px;background:var(--card)}
    .count{color:var(--muted);font-size:.95rem;margin:0 0 12px}
    ul{list-style:none;margin:0;padding:0;display:grid;gap:12px}
    li{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:12px;padding:14px 16px;min-width:0}
    .slug{display:inline-flex;align-items:center;min-height:44px;font-weight:700;font-size:1.1rem;color:var(--head);text-decoration:none;overflow-wrap:anywhere;max-width:100%}
    .slug:hover{text-decoration:underline}
    .meta{color:var(--muted);font-size:.88rem;margin:0 0 8px}
    .dest{margin:0 0 6px;overflow-wrap:anywhere}
    .dest a{color:var(--link)}
    .note{color:var(--muted);font-size:.92rem;margin:0 0 6px;overflow-wrap:anywhere}
    .actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
    .edit{display:grid;gap:10px;border-top:1px dashed var(--line);padding-top:12px;margin-top:12px}
    .empty{color:var(--muted);background:var(--card);border:1px dashed var(--line);border-radius:12px;padding:18px 16px;margin:0}
    :focus-visible{outline:3px solid var(--accent);outline-offset:2px}
    [hidden]{display:none!important}
  </style>
</head>
<body>
  <main>
    <form class="lock" id="lock" autocomplete="off">
      <span class="brand">TLRI</span>
      <h1>Short links</h1>
      <p class="sub" style="margin:0">For the TLRI team. Enter the password to see and change short links.</p>
      <label for="pin">Password</label>
      <input id="pin" type="password" maxlength="200" autocomplete="current-password" required autofocus>
      <button class="btn" type="submit" id="open">Open short links</button>
      <p class="msg" id="msg" role="alert"></p>
      <noscript><p class="msg">This page needs JavaScript.</p></noscript>
    </form>

    <section id="list" hidden>
      <div class="top">
        <div>
          <span class="brand">TLRI</span>
          <h1>Short links</h1>
          <p class="sub">Every short link on __HOST__, newest first. Each one goes straight to its address.</p>
        </div>
        <button class="ghost" type="button" id="relock">Lock</button>
      </div>

      <details class="new" id="newbox">
        <summary class="btn">+ Make a short link</summary>
        <div class="panel">
          <form id="newform" novalidate>
            <div>
              <label for="dest">Where should it go?</label>
              <input id="dest" type="url" inputmode="url" placeholder="https://" required>
              <p class="hint">The full address. It must start with https://</p>
            </div>
            <div>
              <label for="slug">Short name</label>
              <div class="slugrow"><span>__HOST__/</span><input id="slug" required maxlength="40" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="webinar-ai"></div>
              <p class="hint">2 to 40 lowercase letters, numbers and dashes. Names the site already uses are refused.</p>
            </div>
            <div>
              <label for="note">Note for the team (optional)</label>
              <input id="note" maxlength="200" placeholder="What is this link for?">
              <p class="hint">Only people with the password see the note.</p>
            </div>
            <div><button class="btn" type="submit" id="make">Make short link</button></div>
            <p class="msg" id="newmsg" role="alert"></p>
            <div class="result" id="result" hidden></div>
          </form>
        </div>
      </details>

      <div class="bar">
        <input type="search" id="q" placeholder="Search by name, address or note" aria-label="Search short links">
      </div>
      <p class="count" id="count" aria-live="polite"></p>
      <ul id="items"></ul>
    </section>
  </main>
  <script>
    (function () {
      var DATA = __DATA__, API = __API__, BASE = __BASE__;
      var LIVE = 'It works in about two minutes, once the site has published.';
      var $ = function (id) { return document.getElementById(id); };
      var form = $('lock'), pin = $('pin'), msg = $('msg'), list = $('list'), items = $('items'), q = $('q'), count = $('count'), btn = $('open');
      var links = [], password = '', flash = {};
      var M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      var ERR = { wrong_password: 'That password did not work. Try again.', too_many_attempts: 'Too many wrong tries. Wait 15 minutes.',
        not_configured: 'The short-link helper is not set up yet. Ask Claude Code to finish the setup.' };
      function b64(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
      function fmt(d) { var p = String(d || '').split('-'); return p.length === 3 ? (+p[2]) + ' ' + M[+p[1] - 1] + ' ' + p[0] : ''; }
      function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
      function isHttps(u) { if (u.indexOf('https://') !== 0) return false; try { return !!new URL(u).hostname; } catch (e) { return false; } }
      async function decrypt(p) {
        var enc = new TextEncoder();
        var base = await crypto.subtle.importKey('raw', enc.encode(p), 'PBKDF2', false, ['deriveKey']);
        var key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(DATA.salt), iterations: DATA.iterations, hash: 'SHA-256' },
          base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        var pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(DATA.iv) }, key, b64(DATA.ct));
        return JSON.parse(new TextDecoder().decode(pt));
      }
      async function call(path, body) {
        body.password = password;
        var r;
        try { r = await fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
        catch (e) { throw new Error('Could not reach the short-link helper. Check the internet connection and try again.'); }
        var j = {}; try { j = await r.json(); } catch (e) {}
        if (!r.ok) throw new Error(j.message || ERR[j.error] || ('Something went wrong (' + (j.error || r.status) + '). Try again.'));
        return j;
      }
      function copyBtn(url) {
        var b = el('button', 'ghost', 'Copy link'); b.type = 'button';
        b.setAttribute('aria-label', 'Copy ' + url);
        b.addEventListener('click', function () {
          (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () {
            b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy link'; }, 1600);
          }, function () { window.prompt('Copy this link', url); });
        });
        return b;
      }
      function openChange(li, l, opener) {
        if (li.querySelector('.edit')) return;
        opener.hidden = true;
        var f = el('form', 'edit'); f.noValidate = true;
        var id = 'to-' + l.slug;
        var lab = el('label', null, 'New address for /' + l.slug + '/'); lab.htmlFor = id;
        var di = el('input'); di.id = id; di.type = 'url'; di.inputMode = 'url'; di.value = l.destination;
        var row = el('div', 'actions');
        var save = el('button', 'btn', 'Save'); save.type = 'submit';
        var cancel = el('button', 'ghost', 'Cancel'); cancel.type = 'button';
        var st = el('p', 'msg'); st.setAttribute('role', 'alert');
        row.appendChild(save); row.appendChild(cancel);
        f.appendChild(lab); f.appendChild(di); f.appendChild(row); f.appendChild(st);
        li.appendChild(f); di.focus(); di.select();
        function close() { f.remove(); opener.hidden = false; opener.focus(); }
        cancel.addEventListener('click', close);
        f.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
        f.addEventListener('submit', async function (e) {
          e.preventDefault(); st.textContent = '';
          var nd = di.value.trim();
          if (!isHttps(nd)) { st.textContent = 'The address must start with https://'; di.focus(); return; }
          if (nd === l.destination) { close(); return; }
          save.disabled = true; save.textContent = 'Saving…';
          try {
            var j = await call('/v1/update', { slug: l.slug, destination: nd });
            l.destination = j.link.destination; l.updated = j.link.updated;
            flash[l.slug] = 'Saved. ' + LIVE; render();
          } catch (err) { st.textContent = err.message; save.disabled = false; save.textContent = 'Save'; }
        });
      }
      function render() {
        var words = q.value.trim().toLowerCase().split(' ').filter(Boolean);
        items.textContent = '';
        var shown = 0;
        links.forEach(function (l) {
          var hay = (l.slug + ' ' + l.destination + ' ' + (l.note || '')).toLowerCase();
          if (!words.every(function (w) { return hay.indexOf(w) >= 0; })) return;
          shown++;
          var url = BASE + l.slug + '/';
          var li = el('li');
          var a = el('a', 'slug', '/' + l.slug + '/'); a.href = url; a.target = '_blank'; a.rel = 'noopener';
          var meta = el('p', 'meta', 'Made ' + fmt(l.created) + (l.updated && l.updated !== l.created ? ' · changed ' + fmt(l.updated) : ''));
          var dest = el('p', 'dest'); dest.appendChild(document.createTextNode('Goes to '));
          var da = el('a', null, l.destination); da.href = l.destination; da.target = '_blank'; da.rel = 'noopener noreferrer'; dest.appendChild(da);
          li.appendChild(a); li.appendChild(meta); li.appendChild(dest);
          if (l.note) li.appendChild(el('p', 'note', l.note));
          var acts = el('div', 'actions');
          acts.appendChild(copyBtn(url));
          var ch = el('button', 'ghost', 'Change destination'); ch.type = 'button';
          ch.setAttribute('aria-label', 'Change where /' + l.slug + '/ goes');
          ch.addEventListener('click', function () { openChange(li, l, ch); });
          var del = el('button', 'ghost danger', 'Delete'); del.type = 'button';
          del.setAttribute('aria-label', 'Delete /' + l.slug + '/');
          var st = el('p', 'msg'); st.setAttribute('role', 'alert');
          del.addEventListener('click', async function () {
            if (!window.confirm('Delete /' + l.slug + '/? Anyone who opens it will get "page not found".')) return;
            del.disabled = true; st.textContent = '';
            try { await call('/v1/delete', { slug: l.slug }); links = links.filter(function (x) { return x.slug !== l.slug; }); render(); }
            catch (err) { st.textContent = err.message; del.disabled = false; }
          });
          acts.appendChild(ch); acts.appendChild(del);
          li.appendChild(acts); li.appendChild(st);
          if (flash[l.slug]) { li.appendChild(el('p', 'note ok', flash[l.slug])); delete flash[l.slug]; }
          items.appendChild(li);
        });
        count.textContent = links.length === 0 ? '' : shown === links.length
          ? links.length + ' short link' + (links.length === 1 ? '' : 's')
          : shown + ' of ' + links.length + ' match';
        if (!links.length) items.appendChild(el('li', 'empty', 'No short links yet. Use “+ Make a short link” to add the first one.'));
        else if (!shown) items.appendChild(el('li', 'empty', 'Nothing matches that search.'));
      }
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        if (!pin.value) { msg.textContent = 'Enter the password.'; pin.focus(); return; }
        btn.disabled = true; btn.textContent = 'Checking…'; msg.textContent = '';
        try {
          if (DATA) { links = await decrypt(pin.value); password = pin.value; }
          else { password = pin.value; links = (await call('/v1/list', {})).links || []; }
          pin.value = '';
          form.hidden = true; list.hidden = false; render(); q.focus();
        } catch (err) {
          password = '';
          await new Promise(function (r) { setTimeout(r, 900); });
          msg.textContent = DATA ? ERR.wrong_password : err.message;
          pin.select();
        }
        btn.disabled = false; btn.textContent = 'Open short links';
      });
      q.addEventListener('input', render);
      $('relock').addEventListener('click', function () {
        links = []; password = ''; items.textContent = ''; q.value = ''; list.hidden = true; form.hidden = false; $('newbox').open = false; pin.focus();
      });
      // Suggest a short name from the address until one is typed.
      var slugTouched = false, timer = null;
      $('slug').addEventListener('input', function () { slugTouched = true; });
      $('dest').addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(suggest, 350); });
      $('dest').addEventListener('change', suggest);
      function suggest() {
        if (slugTouched) return;
        try {
          var u = new URL($('dest').value.trim());
          var w = (u.pathname.split('/').filter(Boolean).pop() || u.hostname.replace(/^www[.]/, '').split('.')[0]).toLowerCase()
            .replace(/[.][a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30).replace(/-+$/, '');
          $('slug').value = (w.length >= 2 && !/^[a-z0-9]{16,}$/.test(w)) ? w : ''; // skip long random ids such as Google Doc keys
        } catch (e) { $('slug').value = ''; }
      }
      $('newform').addEventListener('submit', async function (e) {
        e.preventDefault();
        var nm = $('newmsg'), res = $('result'), mk = $('make'), self = this;
        nm.textContent = ''; res.hidden = true;
        var dest = $('dest').value.trim(), slug = $('slug').value.trim().toLowerCase();
        if (!isHttps(dest)) { nm.textContent = 'The address must start with https://'; $('dest').focus(); return; }
        if (slug.length < 2 || slug.length > 40 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
          nm.textContent = 'Short name: 2 to 40 lowercase letters, numbers and single dashes.'; $('slug').focus(); return; }
        if (links.some(function (l) { return l.slug === slug; })) { nm.textContent = 'That short name is already a short link.'; $('slug').focus(); return; }
        mk.disabled = true; mk.textContent = 'Making…';
        try {
          var j = await call('/v1/create', { slug: slug, destination: dest, note: $('note').value.trim() });
          links.unshift(j.link); render();
          res.textContent = '';
          var a = el('a', null, j.url); a.href = j.url; a.target = '_blank'; a.rel = 'noopener';
          var txt = el('div'); txt.appendChild(a); txt.appendChild(el('div', 'ok', 'Made. ' + LIVE));
          res.appendChild(txt); res.appendChild(copyBtn(j.url)); res.hidden = false;
          self.reset(); slugTouched = false;
        } catch (err) { nm.textContent = err.message; }
        mk.disabled = false; mk.textContent = 'Make short link';
      });
    })();
  </script>
</body>
</html>
`;
