---
description: Make (or change, list or delete) a short link on tlri-site.github.io. Every link goes straight to its destination.
argument-hint: "[destination URL] [slug]"
---

Make a short link on tlri-site.github.io. Arguments, if any: $ARGUMENTS

Every link is made by the `tlri-shortlinks` Cloudflare Worker (see `tools/shortlinks-worker/README.md`). The commands
below call it from the project folder. The password comes from `C:\Claude_Projects\TLRI-private\shortlinks-settings.json`;
never print it or copy it into the repository.

1. If no destination was given, ask for it. It must start with https://.
2. Use the short name (slug) Madan gives, or suggest a short one and ask him to confirm it: 2 to 40 lowercase letters,
   numbers and single dashes. The helper refuses names the site uses (training, blog, webinars, cbse, a year such as
   2026, and so on) and names already taken; if it refuses, suggest another.
3. Run `python -I tools/shortlinks.py add <slug> <url> --note "<what it is for>"`. The note is private (only people with
   the password see it). The helper commits the link's page and the updated list page to the site repository; GitHub
   Actions then publishes the site.
4. Wait about a minute, then check every 30 seconds, for up to 5 minutes, until
   `curl -s -o /dev/null -w "%{http_code}" https://tlri-site.github.io/<slug>/` returns 200.
   If it does not, look at the publish run with `gh run list -R tlri-site/tlri-site.github.io -L 3` and tell Madan.
5. Reply with the short link `https://tlri-site.github.io/<slug>/` and where it goes.

Other jobs:
- List every short link ("show my short links"): `python -I tools/shortlinks.py list`, and show Madan the result.
- Change where a link goes: `python -I tools/shortlinks.py set-url <slug> <https://url>` (the short name never changes).
- Delete a link: `python -I tools/shortlinks.py delete <slug>`, only after Madan asks for it.
- After setup, a password change or a change of site address: `python -I tools/shortlinks.py rebuild`.

The helper's commits land on `main` on GitHub, so run `git pull` before committing other work.
Madan can do all of this himself at https://tlri-site.github.io/shortlinks/ with the password.
