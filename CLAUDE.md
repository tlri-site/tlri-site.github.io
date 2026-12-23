# TLRI Website: instructions for Claude Code

This is the website of TIPS Learning and Research Institute (TLRI): a knowledge hub and training site for teachers. The requirements are in `PRD-TLRI-Website.md` (v0.5). Read the section you need, not the whole file.

Live at https://www.tlriindia.com since 22 Dec 2026 (tlriindia.com and the old https://tlri-site.github.io forward there). GitHub account `tlri-site`, repository `tlri-site.github.io`; the custom domain is set in the repository's Settings → Pages (needs the `tlri-site` account). Madan pushes from the `pcmadankumar` account as a collaborator.

## Ground rules

1. **Time.** Before any reference to today's date or time, run `TZ=Asia/Kolkata date` (on this Windows machine use `node -e` with `Intl.DateTimeFormat` and `timeZone: 'Asia/Kolkata'`). Never guess the time. All dates on the site are IST.
2. **Public repository.** Everything here is visible to anyone, and it must stay public (GitHub Pages on a free account only publishes public repositories). Never add drafts, internal TIPS or ISP documents, passwords or keys. Drafts live in `drafts/` (ignored by git). Raw copies of the old site, YouTube data, captions and Madan's Excel sheets live outside the repository in `C:\Claude_Projects\TLRI-private\`.
3. **Approval first.** Text Claude drafts (summaries, key points, image descriptions, FAQ answers) goes on the site only after Madan approves it in an Excel workbook. See "Approvals" below.
4. **Free tools only.** No paid services.
5. **Blog addresses never change.** Posts live at `/YYYY/MM/DD/slug/`. Do not shorten, fix or rename an existing slug.
6. **One source for facts.** Headline number, contact details, social links, curricula, themes, subjects and the Web3Forms key live in `src/data/site.json`. Never type them into a page.
7. **Names.** Dr. Shivkumar Chinnusamy. Tannu Jain. Madan Kumar PC. Kavitha Ramesh. Use these spellings. Use "Primary Years Programme" (not "Primary Year Programme").
8. **Plain English** in all site text. Short sentences. No filler text in empty fields: an empty bio, role or summary shows nothing.
9. **Motion** must switch off fully when the visitor's device asks for reduced motion.
10. **Both modes.** The site has a light and a dark mode. Use the colour tokens (`bg-surface`, `bg-paper`, `text-ink`, `text-muted`, `border-line`, `navy-*`, `ember-*`, `leaf-*`), never `bg-white` or fixed colours, and check new pages in both modes.
11. **Do not get round sign-ins.** If YouTube, LinkedIn or any site asks for a sign-in, stop and ask Madan; never work around it.

## Stack

Astro 7 (static), Tailwind CSS 4, Motion, Pagefind, GitHub Pages, GitHub Actions. Enquiries: Web3Forms (free; the access key is public and goes in `site.json`). Videos: YouTube privacy-friendly embeds that load only on play. YouTube data: `yt-dlp` (free, no API key). Images: `sharp`.

## Site structure

- Menu: **Resources** (Webinars, Blogs, Podcasts, Knowledge Hub), **Training**, **About**; then search, **Enquire** and the light/dark switch.
- `/` home: hero, Resources cards, latest additions, next event, 400+ strip, Training cards, TLRI story, founder and team, community buttons.
- `/resources/` overview. `/knowledge-hub/` resources with a search box, three categories (Curriculum, Projects, Skills based) and tag buttons (`?q=`, `?category=`, `?tag=`; old `#cbse` style links open that tag). `/resources/<slug>/` one page per resource. `/webinars/` and `/webinars/<slug>/`. `/blog/` and `/YYYY/MM/DD/slug/`. `/podcasts/` (coming soon).
- `/training/` (five cards, partnerships, FAQ), `/training/mastery-miles/`, `/training/learning-edge/`, `/training/training-nexus/`, `/training/micro-pds/`, `/training/curriculum-pathways/`. Links to a course, pathway or partnership come from `offeringUrl()` in `src/lib/offerings.ts`.
- `/enquire/` contact form (`?interest=micro-pd|pathway|partnership|events|other` pre-selects). `/about/`, `/contact/`, `/events/` (lists the events collection; an event with `page:` gets a Details button), `/search/`, `/privacy/`, `/sitemap/`.
- Event landing pages: `/events/learning-edge-3/` (site colours) and the hidden `/learningedgealternate/` (the event's own colours: noindex, left out of the sitemap, site search, llms.txt and menus). Both come from `src/components/events/LearningEdge3.astro`; text in `src/data/learning-edge-3.json`, date and form link in the event file. Speaker photos: `public/images/events/learning-edge-3/` and the `photo` field. Styles shared by both: `src/styles/le3.css`. Badge maker: the hidden `/learningedgebadge/` (site colours; noindex, out of the sitemap; its link goes out in the registration email from Madan's Make.com automation). Visitors add a photo, name, role and school and download a 1080×1080 PNG; it is drawn in the browser and nothing is uploaded. Text: `badge` in `learning-edge-3.json`.
- Short links: `/<slug>/` redirect pages in `public/`, made only by the `tlri-shortlinks` Cloudflare Worker (`tools/shortlinks-worker/`). Admin page `/shortlinks/` (password). Every link goes straight through.
- Machine files: `/sitemap-index.xml`, `/rss.xml`, `/llms.txt`, structured data (JSON-LD) on every page.
- Old addresses forward: `src/data/moved.json` (old tlriindia.com pages, `/cbse/` and the other hubs) and `src/pages/work-with-us.astro` (maps `#anchors` to the Training pages).

## Tools and how to keep token use low

- **Context7:** look up Astro, Tailwind, Pagefind, Motion and Web3Forms documentation before writing code against them. Fetch only the page needed.
- **Playwright:** check pages by screenshot at 390 px and 1280 px wide, in light and dark mode (set `localStorage` `tlri-theme` to `dark` or `light`). Save screenshots only in `.playwright-mcp/` (ignored by git). Do not read built HTML to check layout.
- **GitHub (gh):** push, and confirm the publish run passed.
- Use the scripts in `scripts/` for imports. Never convert posts by hand in the chat, and never print a whole post, caption file or resource into the chat. Work on files.
- Large or parallel work (image descriptions, summaries, separate page groups) can go to helper agents with clear file boundaries; only one process builds at a time.

## Checks before every publish

`git pull` first (the short-link helper commits to `main`) → `npx astro check` (0 errors) → `npm run build` → `npm run check:links` → Playwright at 390 and 1280 px, light and dark → commit with a clear message → push → confirm the publish run passed. When others are editing files, commit only the finished files and build that commit in a clean `git worktree` first.

## Approvals (Excel workbooks in `TLRI-private`)

| What | Make the sheet | Apply what Madan approved |
|---|---|---|
| Blog author roles | `python scripts/blog-review-sheet.py` → `TLRI-Blog-Authors.xlsx` | `python scripts/apply-author-roles.py`, then `node scripts/import-blog.mjs` |
| Image descriptions, "In short", Work With Us FAQ | `python scripts/drafts-approval-sheet.py` → `TLRI-Drafts-For-Approval.xlsx` | `python scripts/apply-approved-drafts.py`, then `node scripts/import-blog.mjs` |
| Webinar key points (five per video) | `python scripts/webinar-points-sheet.py` → `TLRI-Webinar-Key-Points-For-Approval.xlsx` | `python scripts/apply-webinar-points.py`, then `node scripts/import-webinars.mjs` |

Rows say Yes by default; Madan changes them to No or types his own version. A cleared image description on an author portrait means "use the author's name": that photo is shown small beside the author's name, not in the post. Open the workbook for Madan (`Invoke-Item`) when it is ready.

## Routines

Each routine ends with the checks above.

### Add a blog
Ask for: title, author name and role, audience (educators, parents, students), curriculum, theme, the text, images, and an author photo if there is one.
1. Run the date command. Copy `templates/blog.md` to `src/content/blog/YYYY-MM-DD-slug.md`.
2. Fill the fields (`seoTitle` if the title is over 60 characters; `authorPhoto` for the small photo). Put images in `public/images/blog/slug/` as WebP with a description for each.
3. Draft the "In short" for approval before adding it. Confirm the page opens at `/YYYY/MM/DD/slug/`.

The 43 posts from the old site were imported with `node scripts/fetch-blog.mjs` and `node scripts/import-blog.mjs` (list in `scripts/blog-posts.json`). Re-running the import rebuilds those files from the saved copies.

### Add a resource (Knowledge Hub)
Ask for: the file (PDF), optional editable copy, title, category (Curriculum, Projects or Skills based), tags (for example CBSE, Grade 5, Mathematics, Lesson plan), a short description, time needed, how to use it, contributor name, and who approved it.
1. Stop if "approved by" is missing. Only approved items are published.
2. Stop if the file is above 20 MB.
3. Put files in `public/files/`. Copy `templates/resource.md` to `src/content/resources/slug.md` and fill it.
4. Make a preview image of the first page.
5. Confirm it appears in the Knowledge Hub (search, its category and its tags), at `/resources/<slug>/`, and in site search. The build stops if the file is missing or over 20 MB.

### Add or refresh webinars
1. `node scripts/fetch-webinars.mjs` (new videos only) then `node scripts/import-webinars.mjs`. Themes come from the six "Pillar" playlists; series from the series playlists.
2. For key points: `node scripts/fetch-webinar-captions.mjs`, draft five points per video from the captions into `drafts/webinar-key-points-*.json`, make the approval sheet, apply after approval.
3. Confirm the video loads only after play is pressed.

### Add an event
Ask for: title, series (Mastery Miles, The Learning Edge, Training Nexus, Other), date and time in IST, mode, speakers, Google Form link.
1. Copy `templates/event.md` to `src/content/events/YYYY-MM-DD-slug.md` and fill it.
2. It shows on the home page, the Events page and its series page, and moves to "past" on its own. Add the recording link later if there is one.

### Change a fact
Edit `src/data/site.json` only. Team members: `src/content/team/*.md` (photo in `src/assets/team/`, links: Website, LinkedIn, Instagram).

### Make a short link
Use `/shortlink` (or `python -I tools/shortlinks.py add <slug> <https-url> --note "..."`). Every link goes straight to its destination. Names used by site pages are refused. The helper commits to `main`; the link works in about two minutes. Madan can also use https://www.tlriindia.com/shortlinks/ with the password. Setup and keys: `tools/shortlinks-worker/README.md` (the GitHub key belongs to the `tlri-site` account; secrets live only in Cloudflare and `TLRI-private`).

### Enquiry form
On since 9 Dec 2026: the Web3Forms key for tlri@tipse.info is in `web3formsAccessKey` in `site.json` (public by design). Enquiries arrive by email at tlri@tipse.info. If the key is ever removed, `/enquire/` falls back to email and WhatsApp buttons. Do not send test enquiries without asking Madan.

## When unsure

Ask one short question. Do not guess a curriculum, stage, author name, role or approval.
