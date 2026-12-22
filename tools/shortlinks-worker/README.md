# Short links for the TLRI website (Cloudflare Worker `tlri-shortlinks`)

This is the one place TLRI short links are made (15 Dec 2026). A short link looks like
https://www.tlriindia.com/webinar-ai/ and goes straight to its destination: no card, no wait.
It is a copy of the helper on Madan's portfolio, with its own worker and its own storage.

There are two ways in, and both use this helper:

- **The page:** https://www.tlriindia.com/shortlinks/ . Unlock it with the password, then use
  "+ Make a short link", "Change destination" or "Delete".
- **Claude Code:** `/shortlink`, which runs `tools/shortlinks.py` (`list`, `add`, `set-url`, `delete`, `rebuild`).

The helper keeps the master list in Cloudflare KV storage. For each change it writes `public/<slug>/index.html`
(the page that sends visitors on) and `public/shortlinks/index.html` (the list page), and commits both to the
site repository in one commit. GitHub Actions then builds and publishes the site, which takes about two minutes.
Because the helper commits on GitHub, run `git pull` before committing other work.

## One-time setup (Madan)

1. **GitHub key.** Sign in to github.com as **tlri-site**. Go to Settings → Developer settings →
   Personal access tokens → Fine-grained tokens → Generate new token.
   - Name: `tlri-shortlinks`. Expiration: your choice (the helper stops working when it expires; make a new one then).
   - Repository access: *Only select repositories* → `tlri-site/tlri-site.github.io`.
   - Permissions → Repository permissions → **Contents: Read and write**. Nothing else.
   - Generate it and copy it. Do not save it in any file.
2. **Password.** Open `C:\Claude_Projects\TLRI-private\shortlinks-settings.json` and replace `CHANGE-ME` with a long
   password: four or more unrelated words, at least 12 characters. The list page is public and locked with this
   password, so a short password could be guessed.
3. In PowerShell:
   ```
   cd C:\Claude_Projects\TLRI-Website\tools\shortlinks-worker
   node set-secrets.mjs
   npx wrangler secret put GITHUB_TOKEN
   ```
   `set-secrets.mjs` reads the password from the private settings file and stores `ADMIN_PASSWORD` and
   `VIEWER_KEY` in Cloudflare. The last command asks you to paste the GitHub key.
4. Tell Claude Code it is done. It runs `python -I tools/shortlinks.py rebuild` and checks the page.

## Changing things

- **New password:** change `admin_password` in the private settings file, run `node set-secrets.mjs` again, then
  `rebuild` (the list page is locked again with the new password).
- **Site address changes** (it moved from tlri-site.github.io to www.tlriindia.com on 22 Dec 2026): change `SITE_URL` and `ALLOWED_ORIGIN` in `wrangler.toml`, run `npx wrangler deploy`, then `rebuild`.
- **Lost device or leaked key:** delete the GitHub key on github.com, make a new one (step 1), then
  `npx wrangler secret put GITHUB_TOKEN`.
- **Code change here:** `npx wrangler deploy` from this folder. Secrets stay as they are.

## What is private and what is not

- Private: the password, the GitHub key and the notes. The password and key are Cloudflare secrets only; notes are
  only inside the locked list.
- Public: each short name and where it goes. They are in the public repository and anyone can open the link.

## Safety

- The password is checked on every change. 8 wrong tries from one address lock it out for 15 minutes.
- Browser calls are only accepted from the addresses in `ALLOWED_ORIGIN` (https://www.tlriindia.com and https://tlriindia.com).
- The helper refuses short names the site uses (every page, the old tlriindia.com addresses, the curriculum hubs,
  years such as 2026, and anything already in `public/` or `src/pages/`), and destinations that do not start with
  https://. It also refuses wordpress.com and blogspot.com links, which the site's link check does not allow.
- Link pages are `noindex`, are not in the sitemap and are not in the site search.
- Nothing secret is in this folder. It is in the public repository.

## Files

- `worker.js`: the helper. `templates.js`: the link page and the list page.
- `wrangler.toml`: settings (no secrets). `set-secrets.mjs`: stores the password secrets.
- `make-page.mjs`: writes the first, empty list page (used once, before setup).
