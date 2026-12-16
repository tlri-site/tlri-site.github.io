# TLRI Website: Product Requirements Document

| | |
|---|---|
| **Product** | Website for TIPS Learning and Research Institute (TLRI) |
| **Tagline** | Empowering educators, Transforming learning |
| **Version** | v0.5, 9 December 2026 (v0.4 was 8 December 2026) |
| **Owner** | Madan Kumar PC and Tannu Jain, TLRI |
| **Live address** | https://tlri-site.github.io (GitHub account `tlri-site`, repository `tlri-site.github.io`) |
| **Final address** | tlriindia.com, pointed to the new site after launch checks (phase 1e) |
| **Built with** | Claude Code in VS Code, published through GitHub |

## What changed from v0.4

v0.4 was the plan. v0.5 describes the site as built on 8 and 9 December 2026, with Madan's later decisions.

| Area | v0.4 | v0.5 (built) |
|---|---|---|
| Menu | Five curriculum links, Webinars, Blog, Work With Us, About | **Resources** (Webinars, Blogs, Podcasts, Knowledge Hub), **Training**, **About**; search, Enquire, light/dark switch |
| Curriculum hubs | Five hub pages (/cbse/ and others) | One **Knowledge Hub** page with a tab per curriculum; the hub addresses forward to their tab |
| Work With Us | One page | **Training** section: five cards (Mastery Miles, The Learning Edge, Training NEXUS, Micro PDs, Curriculum Pathways), partnerships and FAQ; /work-with-us/ forwards |
| Home | Curriculum cards first | Resources cards, Training cards, then the TLRI story, founder and team |
| Enquiry | One Google Form | A contact form on /enquire/ (Web3Forms, emails tlri@tipse.info); email and WhatsApp until the key is added |
| Webinars | Summary and three takeaways | YouTube description as summary; **five key points** drafted from captions and approved by Madan; small Watch/Share buttons (LinkedIn, WhatsApp) |
| Blog | Post page as planned | Adds "In short" box, author photo beside the name, author roles, 6 or 12 posts per page |
| Look | Light only | **Light and dark mode** switch |
| Search and AI | Titles, descriptions, sitemap | Adds structured data on every page, RSS feed, llms.txt, a visitor sitemap page |
| Podcasts | Later | A "coming soon" page in the Resources menu |
| Content approval | Checklist | Excel approval workbooks; only approved rows are published |

## What changed from v0.3

| Area | v0.3 | v0.4 |
|---|---|---|
| Purpose | Resource hub sorted by content type (webinars, podcast, blog, task sheets) | Knowledge hub sorted by curriculum first. Lesson plans, activities, ideas and resources sit inside each curriculum |
| Hosting | Open choice (Cloudflare, Netlify, GitHub Pages, or stay on WordPress) | Decided: GitHub Pages |
| Editing | Browser editor with staff logins | Removed. Content is added through Claude Code using fixed routines |
| Redirects | 301 redirects for every old address | Not possible on GitHub Pages. Blog addresses are kept exactly as they are; other old pages get a "this page has moved" page |
| Downloads | Some behind an email form | All open |
| Registration | Forms built into the site, reminder emails | Google Forms stay, linked from the site |
| Podcast, newsletter, author pages | Launch items | Moved to later |
| Course platform | "Phase 4, maybe" | Confirmed as Phase 2, on its own address |
| Numbers and names | 2,500+ and 2,000+ both used; names spelled several ways | One headline number and one spelling for each name (see section 11) |
| Motion | Not covered | Added (feature F10) |
| Build setup | Not covered | Added (section 8) |

---

## 1. Problem and who it is for

TLRI is the teacher training wing of The Indian Public School (TIPS), Erode. It trains teachers and school leaders in CBSE, Cambridge, IB PYP and Early Years.

The current site is a WordPress.com site that describes TLRI but holds very little a teacher can use. Recordings live on YouTube, registrations in Google Forms, and the inner pages still link to a second address (tipslearningandresearchinstitute.wordpress.com). There is no search and no way to find things by curriculum.

**The new site is a knowledge hub.** A teacher picks a curriculum and finds lesson plans, activities, ideas and resources for it, along with the recordings and blogs that go with them.

**Who it is for**

| Visitor | What they come for |
|---|---|
| Classroom teacher (CBSE, Cambridge, IB PYP, Early Years), from TIPS or any other school | Ready to use lesson plans, activities and ideas; recordings; blogs |
| Coordinator or head of department | Planning templates, assessment tools, training options |
| Principal or school leader | Training pathways and partnership options for the whole school |
| Parent or student | A few blogs written for them |
| TLRI team | A simple, repeatable way to add content |

## 2. Goals and what success looks like

1. A teacher can reach any resource for their curriculum in three clicks or fewer.
2. Every blog, recording and resource has its own page that Google can find.
3. No old blog link breaks. Links already shared on WhatsApp and LinkedIn keep working.
4. Anyone on the TLRI team can add a blog or a resource in under ten minutes by following a fixed routine in Claude Code.
5. A school leader finds one clear page on how to work with TLRI, with one enquiry route.
6. The site costs nothing to run beyond the domain name.
7. Nothing in phase 1 blocks the course platform in phase 2.

Success at six months: all content pages indexed by Google, steady growth in visits and enquiries, and resources being added every month. Targets are set once a baseline is taken from the current site.

## 3. Out of scope for phase 1

- Logins, quizzes, certificates and anything else that belongs to the course platform (phase 2).
- A way to submit resources through the site. Resources are collected and approved offline.
- A browser editor for staff.
- Email newsletter, email capture and gated downloads.
- Podcast pages (added when the podcast is live).
- Author pages, comments, ratings, bundles, "save for later".
- Online payments.
- Tamil or Hindi pages.
- Reminder emails for events.

## 4. Users and roles

The site has no logins. Every visitor sees everything.

| Role | Who | What they do |
|---|---|---|
| Visitor | Any teacher, leader, parent or student | Browse, search, download, enquire |
| Contributor | Outside educators, TLRI members, TIPS teachers | Send resources and blogs to TLRI offline (email or in person) |
| Approver | Madan, Tannu or another TLRI team member | Check each item before it is published (checklist in section 9) |
| Publisher | Madan, Niranjan or a TLRI team member | Add approved content through Claude Code in VS Code |
| Account owners | Madan and Tannu | Hold the GitHub account and the tlriindia.com domain settings |

The GitHub repository is public on a free account. **Nothing confidential, and no unapproved draft, goes into it.**

## 5. Features and acceptance checks

### F1. Navigation and site structure

```
[TLRI logo]  Resources ▾  Training  About     Search  [Enquire]  [light/dark]
              Webinars
              Blogs
              Podcasts
              Knowledge Hub
```

| Address | Page |
|---|---|
| `/` | Home |
| `/resources/` | Resources overview (four cards) |
| `/knowledge-hub/` | Resources by curriculum, one tab each: `#cbse`, `#cambridge`, `#ib-pyp`, `#early-years`, `#every-educator` |
| `/resources/[slug]/` | Single resource page (phase 1d) |
| `/webinars/` and `/webinars/[slug]/` | Recording library and single recording page |
| `/blog/` and `/YYYY/MM/DD/slug/` | Blog index and single post (same addresses as the old site) |
| `/podcasts/` | Coming soon |
| `/training/` | Five training cards, partnerships, FAQ |
| `/training/mastery-miles/`, `/training/learning-edge/`, `/training/training-nexus/` | Series pages with upcoming events and recordings |
| `/training/micro-pds/` | Short certified courses |
| `/training/curriculum-pathways/` | CBSE, IB PYP, Cambridge and Early Years pathways (tabs) |
| `/enquire/` | Contact form (`?interest=` pre-selects the topic) |
| `/about/`, `/contact/`, `/events/`, `/search/`, `/privacy/`, `/sitemap/` | About, contact, events, search, privacy, sitemap for people |

Checks:
- Every page is reachable from the menu, the footer or a card in three clicks or fewer.
- The menu works on a small Android phone with one thumb; the Resources dropdown works by mouse, touch and keyboard (Escape closes it).
- No link anywhere points to wordpress.com or blogspot.com (the link check fails the build if one does).
- Old addresses still work: the old tlriindia.com pages, /cbse/ and the other hubs, and /work-with-us/ (including its #anchors) forward to the new pages.

### F2. Home page

- Opening line and two buttons: "Explore resources" and "Explore training".
- Resources cards: Knowledge Hub, Webinars, Blogs, Podcasts, with live counts.
- Latest additions (newest resource, recording, blog) and the next event, shown only while it is in the future.
- Proof strip with the headline number from `site.json`.
- Training cards: Mastery Miles, The Learning Edge, Training NEXUS, Micro PDs, Curriculum Pathways.
- The TLRI story, founder and team (the same component as /about/), then WhatsApp, YouTube and LinkedIn buttons.

Checks:
- Changing the number in `site.json` changes it everywhere.
- An event whose date has passed disappears on its own (the date check runs in the visitor's browser).
- No testimonials section.

### F3. Knowledge Hub

Resources only (lesson plans, activities, projects and skill resources). Like the blog on pcmadankumar.github.io: one search box (title, description and tags, word by word), category buttons (All, Curriculum, Projects, Skills based, with counts), tag buttons (most used first; one tag at a time), clickable tags on each card, 12 per page, and "Clear". Curriculum names, subjects, stages and resource types are tags. Filters stay in the address (`?q=`, `?category=`, `?tag=`); old links such as /knowledge-hub/#cbse open with that tag.

Checks:
- A resource tagged "CBSE" appears when the CBSE tag is chosen; search finds it by any word in its title, description or tags.
- With no resources yet, the page shows "Lesson plans, activities, projects and skill resources are being added." No empty boxes.
- Filters work without reloading the page and by keyboard; no sideways scroll at 390 px in either mode.

### F4. Resources (phase 1d)

The Knowledge Hub launches empty. Each resource will have its own page: title, short description, learning objective, stage and subject, time needed, how to use it, a preview of the first page, file type and size, and a Download button. PDF first, with an optional editable copy. Credit line: who made it, and "Free to use in your classroom. Please credit TLRI."

Checks:
- Adding one Markdown file and one PDF makes the resource appear in its Knowledge Hub tab and in search.
- A resource without "approved by" fails the build. Files above 20 MB are refused. Every download is a direct link: no form, no email.

### F5. Webinars

- 63 public recordings from the TLRI YouTube channel, brought in with `yt-dlp` (no API key). Three more videos ask YouTube viewers to sign in and are left out until their settings are checked.
- Themes are the six "Pillar" playlists: Curriculum and Teaching, Teaching and Learning, Assessment, Technology, Inclusivity and Wellbeing, Self-Development. Series come from the series playlists: Mastery Miles, The Learning Edge, Training Nexus, Our Impact.
- Library: theme buttons with counts, filters (theme, series, curriculum, year), 12 or 24 per page.
- Recording page: title, speaker, date, length, tags; the video (loads only when play is pressed, youtube-nocookie); small buttons: Watch on YouTube, Share on LinkedIn, Share on WhatsApp, Copy link; "About this session" (the YouTube description) and then "Key points" (five, approved by Madan; drafted from the captions); related recordings. Recordings without a description or approved points show nothing there.
- Thumbnails are stored on the site.

Checks:
- No video or YouTube image loads before play is pressed.
- Each recording page has VideoObject structured data.

### F6. Blog: The Learning Loop

- 43 posts moved from the old site at their exact addresses, with all images copied onto the site (WebP, with sizes set). Rows 1 to 6 (WordPress sample posts) and row 46 (private) are not imported; row 51 (a copy of row 50) forwards to row 50.
- Blog index: filters (curriculum, theme, audience), 6 or 12 posts per page (Madan's choice), shareable filter links.
- Post page: title, author and role, a small author photo beside the name (only when there is one), date, reading time, topic tags, an "In short" box (approved), the post, share buttons (LinkedIn, WhatsApp, Copy link), a "Learn with TLRI" link to the matching course or pathway, and related posts.
- Author roles come from Madan's sheet; image descriptions and "In short" texts were approved in the drafts workbook.

Checks:
- Every address in Appendix A that is marked Import opens the same post. No image loads from WordPress.
- Each post has an author, a date, an audience and at least one curriculum or theme tag.

### F7. Training

- /training/: five cards (Mastery Miles, The Learning Edge, Training NEXUS, Micro PDs, Curriculum Pathways), then Partnerships (Term 6 to 12 weeks or longer on request, Annual, Customised), the FAQ (approved) and an Enquire button.
- Series pages: a short description, upcoming events of the series, and its recordings.
- Micro PDs: Early Childhood Development Course (6 months), Re-Imagine Classrooms through Concept-Based Approach, NLP in Action. Each opens in place to show who it is for, outcomes, duration, mode and certificate (TLRI Professional Learning Certificate, endorsed by TLRI and The Indian Public School).
- Curriculum Pathways: tabs for CBSE, IB PYP, Cambridge (from the TLRI Cambridge PD plan; Level 2 is four or more years; "registration" / "becoming a Cambridge school") and Early Years ("Details on request").

Checks:
- Each course, pathway and partnership has its own link (for example /training/micro-pds/#nlp-in-action, /training/curriculum-pathways/#cambridge-pathway).
- Old links such as /work-with-us/#nlp-in-action and /courses/ forward to the right place.

### F8. Events

- One page listing upcoming and past events (date, time in IST, mode, speaker, Google Form link). Upcoming events also show on the home page and on their series page.
- Series: Mastery Miles, The Learning Edge, Training Nexus.

Checks:
- An event moves from "upcoming" to "past" on its own. A past event shows its recording link once one is added.

### F9. About and contact

- The TLRI story, founder and team appear on /about/ and on the home page.
- Team: Tannu Jain, Madan Kumar PC, Kavitha Ramesh (Bharathi J. R. removed from the team list on 9 Dec 2026). Each person's links show as round icons (website, LinkedIn, Instagram).
- Contact page: address, email, WhatsApp community, YouTube and LinkedIn. The full address appears there and in a short footer line only.

Checks:
- A blank bio shows nothing. Social links go straight to the real page.

### F10. Motion and interaction

Sections ease into view, cards lift on hover, the proof number counts up once, filtered lists rearrange smoothly, pages change with a soft fade. Nothing moves on its own in a loop.

Checks:
- With "reduce motion" switched on, there is no animation at all.
- Text is readable within one second of the page opening.

### F11. Search

One search (Pagefind, no server) covering resources, recordings, blogs and pages.

Checks:
- Searching "concept based" returns the course and the related recordings and blogs.

### F12. Google, AI answer engines and speed

- Each page has its own title (short search titles where the full title is long) and a description of about 155 characters.
- Structured data on every page: organisation, website, breadcrumbs, blog posts, courses, recordings and the FAQ.
- XML sitemap with update dates for posts, RSS feed (/rss.xml), /llms.txt for AI tools, a sitemap page for people.
- Link previews for WhatsApp and LinkedIn.

Checks:
- Mobile Lighthouse: performance 90 or more; accessibility, best practices and SEO 100 (measured 9 Dec 2026: 99 / 100 / 100 / 100 on home, a hub, a post and the blog).
- Keyboard use, readable contrast (WCAG AA in both modes) and image descriptions throughout.
- The site is registered with Google Search Console on switch-over day.

### F13. Enquire

- /enquire/ has a form: name, email, phone or WhatsApp, school or organisation, "I am", "I am interested in", message. Each enquiry is emailed to tlri@tipse.info through Web3Forms (free, up to 250 a month).
- The form is on (key added 9 Dec 2026). Without a key the page would show email and WhatsApp buttons instead.

Checks:
- An empty form is not sent; success and error messages are announced to screen readers; the visitor's text is kept if sending fails.

### F14. Light and dark mode

A light-bulb button after Enquire switches modes. The site follows the device setting until the visitor chooses, then remembers the choice on that device.

Checks:
- No flash of the wrong mode on page load; every text and background pair meets WCAG AA in both modes.

### F15. Short links

- Short addresses such as tlri-site.github.io/<name>/ (later tlriindia.com/<name>/) that go straight to any https address. No cards.
- Made only by the free `tlri-shortlinks` Cloudflare Worker: from the password-protected /shortlinks/ page or with `/shortlink` in Claude Code. The worker keeps the list, writes the redirect page and commits it to the repository.
- One-time setup by Madan: a fine-grained GitHub key on the tlri-site account (this repository, Contents read and write), a password, then `set-secrets.mjs` and `wrangler secret put GITHUB_TOKEN` (see tools/shortlinks-worker/README.md).

Checks:
- Names used by site pages (training, blog, cbse and others) and years are refused; only https:// destinations.
- Eight wrong passwords lock the page for 15 minutes; only the TLRI site can call the worker.
- Redirect pages are not in the sitemap or search; the link check still passes.

## 6. Screens

| Screen | What is on it |
|---|---|
| Home | Opening line, Resources cards, latest additions, next event, proof strip, Training cards, story, founder, team, community buttons |
| Resources | Four cards |
| Knowledge Hub | Curriculum tabs: introduction, stages, resources by type, recordings, blogs, pathway link |
| Webinars | Theme buttons, filters, cards, pages |
| Webinar page | Video, About this session, Key points, Watch and share buttons, related recordings |
| Blog index | Filters, posts per page, cards, pages |
| Blog post | In short, post, author and photo, share buttons, Learn with TLRI, related posts |
| Training | Five cards, partnerships, FAQ, Enquire |
| Series, Micro PDs, Pathways | As in F7 |
| Enquire | Form (or email and WhatsApp), other ways to reach us |
| About, Contact, Events, Search, Podcasts, Privacy, Sitemap | As named |

Feel: warm and professional, "a staffroom with a great library". Card based, large tap targets, real photos from TLRI events. Colours from the TLRI logo (navy #113A50, orange #DC6E32, green #A8CE57); headings in Source Serif 4, body in Inter.

## 7. Content model

Every item is one Markdown file with a fixed set of fields at the top (`src/content.config.ts` checks them at build time).

| Type | Fields |
|---|---|
| Resource | title, category (Curriculum, Projects, Skills based), tags, description, learningObjective, timeNeeded, howToUse, file, editableFile, previewImage, contributor, approvedBy, dateAdded, relatedWebinar, relatedBlog |
| Webinar | title, date, youtubeId, theme (optional for Our Impact), series, curriculum, speakers, summary, approvedSummary, keyPoints (up to 5, approved), duration, thumbnail |
| Blog post | title, seoTitle, slug, date, author, authorRole, authorPhoto, audience, curriculum, theme, coverImage, coverAlt, summary, inShort (approved), importedFrom |
| Event | title, series (Mastery Miles, The Learning Edge, Training Nexus, Other), startDateTime (IST, +05:30), mode, speakers, registrationLink, recordingLink |
| Offering | kind (course, partnership, pathway), title, anchor, order, summary, audience, outcomes, mode, duration, certificate, trainer, includes, detailsOnRequest |
| Person | name, role, photo, photoAlt, links (Website, LinkedIn, Instagram), founder, order; bio in the body |
| Settings (`site.json`) | headline number, contact details, postal address, social links, curricula, themes, theme playlists, resource types, subject list, Web3Forms key |
| Other data | `training.json` (series descriptions), `faq-work-with-us.json` (approved FAQ), `moved.json` (old addresses) |

## 8. Tech stack and build setup

| Part | Choice |
|---|---|
| Site builder | Astro 7, plain static pages |
| Styling | Tailwind CSS 4 with design tokens in `src/styles/global.css` (light and dark) |
| Motion | Motion (motion.dev) and Astro page transitions |
| Search | Pagefind |
| Hosting | GitHub Pages (the repository must stay public on a free account) |
| Publishing | GitHub Actions builds, runs the link check and publishes on every push to main |
| Enquiries | Web3Forms (free) |
| Video | YouTube privacy-friendly embeds; data and captions through yt-dlp |
| Images | sharp (WebP, resized) |

Scripts (`scripts/`): `fetch-blog.mjs`, `import-blog.mjs`, `fetch-webinars.mjs`, `import-webinars.mjs`, `fetch-webinar-captions.mjs`, `check-links.mjs`, and the approval scripts (`blog-review-sheet.py`, `apply-author-roles.py`, `drafts-approval-sheet.py`, `apply-approved-drafts.py`, `webinar-points-sheet.py`, `apply-webinar-points.py`).

Private folder (`C:\Claude_Projects\TLRI-private\`, never in the repository): raw WordPress posts, YouTube data and captions, and the Excel workbooks.

## 9. How content gets onto the site

1. A contributor sends a resource or blog to TLRI. Madan, Tannu or another TLRI team member checks it: own work; no copied text, question papers or images from Cambridge, IB, CBSE, NCERT or any publisher; no internal TIPS or ISP documents; the contributor agrees to it being public with their name; curriculum, stage, subject and type given.
2. The publisher asks Claude Code to run the matching routine in CLAUDE.md.
3. Text that Claude drafts (summaries, key points, image descriptions, FAQ answers) goes into an Excel workbook. Madan approves, edits or rejects each row; a script publishes only approved rows.
4. Claude Code checks the pages at phone and laptop width in both modes, runs the link check, pushes and confirms the publish run.

Decision (8 Dec 2026): images in the old blog posts, including student photos, are kept, because they were already public.

## 10. Phases

| Phase | What is built | Status (9 Dec 2026) |
|---|---|---|
| **1a. Skeleton** | Account, repository, publishing, design, menu, Home, About, Contact, Training | Done |
| **1b. Blog** | Import, blog index, post pages at the same addresses | Done (43 posts) |
| **1c. Webinars** | Import, library, recording pages, key points | Done (63 recordings, 53 with key points) |
| **Extra** | SEO and AI search, dark mode, new menu, Knowledge Hub, Training section, Enquire form | Done |
| **1d. Resources and events** | Resource pages, first resources, events content | Next |
| **1e. Switch over** | Speed and link checks, point tlriindia.com to the new site, Search Console | To do |
| **Later** | Podcast episodes, author pages, newsletter, Tamil pages | As needed |
| **2. Course platform** | Logins, courses, quizzes, certificates, at its own address (for example learn.tlriindia.com) | Separate |

Before the switch over: keep the WordPress.com site reachable at its wordpress.com address for one month; leave the Blogspot posts up with a "This post has moved" line.

## 11. Fixed facts for the site

| Item | Use this everywhere |
|---|---|
| Headline number | 1500+ teachers trained in a year (changed 11 Dec 2026; was 400+ teachers trained thrice a year) |
| Founder | Dr. Shivkumar Chinnusamy, Managing Director, The Indian Public School - Erode, Salem and Trichy Campuses |
| Team | Tannu Jain: Professional Learning Programme Coordinator (website, LinkedIn, Instagram) |
| | Madan Kumar PC: Professional Learning Programme Lead; Future Pathways Head (two lines on the team card; on the TLRI site only) (pcmadankumar.github.io, LinkedIn, Instagram @pcmadankumar) |
| | Kavitha Ramesh: Early Years Coordinator and Trainer (LinkedIn) |
| Email | tlri@tipse.info |
| Address | TIPS Learning and Research Institute, The Indian Public School, Senapathypalayam, Chennimalai Road, Goundachipalayam Post, Erode 638112, Tamil Nadu |
| Social | YouTube (@TipsLearningResearchInstitute), LinkedIn (showcase page), WhatsApp community, Facebook community page (added 11 Dec 2026) |
| Themes | Curriculum and Teaching, Teaching and Learning, Assessment, Technology, Inclusivity and Wellbeing, Self-Development |
| Wording | "Primary Years Programme" (not "Primary Year Programme") |

## 12. Open questions

1. ~~**Web3Forms key.**~~ Done 9 Dec 2026: the enquiry form is on; a test enquiry was sent successfully.
2. **Three YouTube videos** (8fZwUuNYfac, AVWi7XQ5Cn8, _i7V8B0FKQM) ask viewers to sign in. Check their settings in YouTube Studio.
3. **Row 47 images.** The 23 images of the Grade 5 PYP post were saved on the author's computer, not online. Send them if available.
4. ~~**Headline number.**~~ Decided 11 Dec 2026: 1500+ teachers trained in a year.
5. **Google account.** Is tlri@tipse.info a Google account that can own the forms and Search Console?
6. **Blogspot.** Keep with a "moved" line (suggested) or delete?
7. **Visit counter.** Is Google Search Console enough at launch?
8. **Logo.** A high-quality logo file (the site uses the logo from the old site for now).
9. **Early Years pathway** content (shows "Details on request").

## 13. Decision log

| Date | Decision |
|---|---|
| 8 Dec 2026 | Fresh TLRI site on GitHub Pages; tlriindia.com remapped later. Knowledge hub per curriculum. Course platform is phase 2. Open to outside schools. All blogs move. Content added through Claude Code. Resources launch empty. Headline number: 400+ teachers trained thrice a year. |
| 8 Dec 2026 | GitHub account `tlri-site`; repository public (needed for free Pages). Keep the old blog images, including student photos, because they were public. Unknown author roles left blank for Madan to fill. |
| 8 Dec 2026 | Colours from the logo; Source Serif 4 and Inter. Events in the menu. Theme "Curriculum and Teaching" (the YouTube name). Term partnership 6 to 12 weeks, or longer on request. Google may index the github.io site now. |
| 9 Dec 2026 | Blog: 6 or 12 posts per page. Author roles from Madan's sheet. Image descriptions, "In short" and FAQ approved; author portraits named after the author and shown small beside the name. |
| 9 Dec 2026 | Webinars: every public video gets its own page with the YouTube description; five key points drafted from captions and approved (some series videos left without by choice); "About this session" above "Key points"; small share buttons with LinkedIn. |
| 9 Dec 2026 | Cambridge pathway from the TLRI Cambridge PD plan: includes AS and A Level, uses "registration" / "becoming a Cambridge school", Level 2 is four or more years. |
| 9 Dec 2026 | SEO and AI search: structured data, RSS, llms.txt, sitemap page. Light and dark mode switch. Curriculum strip removed from the header. |
| 9 Dec 2026 | The About content also appears on the home page. Bharathi J. R. removed from the team list (role on her blog post updated). Team links as icons. |
| 9 Dec 2026 | New menu: Resources (Webinars, Blogs, Podcasts, Knowledge Hub), Training, About. Training has five cards with partnerships and FAQ on the same page. Podcasts "coming soon". Enquiry form on the site through Web3Forms. Home shows Resources and Training cards instead of curriculum cards. |
| 9 Dec 2026 | Roles on the team cards and on their blog posts: Dr. Shivkumar Chinnusamy, Managing Director, The Indian Public School - Erode, Salem and Trichy Campuses; Madan Kumar PC, Professional Learning Programme Lead and Future Pathways Head (TLRI site only); Tannu Jain, Professional Learning Programme Coordinator. |
| 16 Dec 2026 | Knowledge Hub rebuilt: three categories (Curriculum, Projects, Skills based) and tags, with a search box like the portfolio blog; resources only; a page per resource. Short links added (portfolio method, every link straight through), waiting for Madan's GitHub key and password. |
| 11 Dec 2026 | Headline number changed to 1500+ teachers trained in a year (`site.json`). Facebook community page added to the social links. Kavitha Ramesh's bio added. |

---

## Appendix A. Blog inventory

Addresses come from the team's list (51 links). Titles and authors for rows 7 to 45 come from the Learning Loop index on the current site. Rows 1 to 6 and 46 to 51 were not on that index, so their titles are taken from the address and their authors are not yet known.

All addresses begin with `https://tlriindia.com`.

| # | Address | Title | Author | Status |
|---|---|---|---|---|
| 1 | /2025/02/06/adaptive-advantage/ | Adaptive Advantage | ? | Not imported: WordPress sample post |
| 2 | /2025/02/06/teamwork-triumphs/ | Teamwork Triumphs | ? | Not imported: WordPress sample post |
| 3 | /2025/02/06/collaboration-magic/ | Collaboration Magic | ? | Not imported: WordPress sample post |
| 4 | /2025/02/06/growth-unlocked/ | Growth Unlocked | ? | Not imported: WordPress sample post |
| 5 | /2025/02/06/beyond-the-obstacle/ | Beyond the Obstacle | ? | Not imported: WordPress sample post |
| 6 | /2025/02/06/the-art-of-connection/ | The Art of Connection | ? | Not imported: WordPress sample post |
| 7 | /2025/07/02/guiding-children-towards-their-careers-when-to-start-and-how-to-help/ | Guiding Children Towards their Careers: When to Start and How to Help | Dr. Shivkumar Chinnusamy | Imported |
| 8 | /2025/07/02/your-digital-stuff-is-a-mess-lets-fix-it/ | Your Digital Stuff is a Mess? Let's Fix It! | Madan Kumar PC | Imported |
| 9 | /2025/07/09/judging-students-its-just-not-worth-it/ | Judging Students: It's Just Not Worth It! | Atul Runthala | Imported |
| 10 | /2025/07/09/the-power-of-we-transforming-classrooms-through-collective-growth/ | The Power of "We": Transforming Classrooms Through Collective Growth | Bharathi J. R. | Imported |
| 11 | /2025/07/17/igniting-imagination-5-creative-strategies-for-english-language-learning/ | Igniting Imagination: 5 Creative Strategies for English Language Learning | Pradeep Kumar | Imported |
| 12 | /2025/07/17/bringing-books-to-life-how-book-reviews-sparked-expression-analysis-and-joy-in-my-classroom/ | Bringing Books to Life: How Book Reviews Sparked Expression, Analysis, and Joy in My Classroom | Dr. Ajay Vissnu M. Nair | Imported |
| 13 | /2025/07/19/from-teaching-facilitating-to-role-modeling-what-future-ready-educators-must-embrace/ | From Teaching, Facilitating to Role Modeling: What Future-Ready Educators Must Embrace | Sreela Sujikumar | Imported |
| 14 | /2025/07/30/technology-in-the-classroom-a-double-edged-sword-for-academic-integrity-what-so-what-and-now-what/ | Technology in the Classroom: A Double-Edged Sword for Academic Integrity | Vidhya S | Imported |
| 15 | /2025/07/30/the-hidden-keys-to-learning/ | The Hidden Keys to Learning | Kavitha Ramesh | Imported |
| 16 | /2025/08/08/ninaivugal-where-every-memory-became-a-story/ | Ninaivugal: Where Every Memory Became a Story | Abhinaya | Imported |
| 17 | /2025/08/08/talk-about-it-or-dont-the-good-touch-bad-touch-conundrum/ | Talk about it or don't? The good touch, bad touch conundrum | Sumita Sen Mazumdar | Imported |
| 18 | /2025/08/18/the-hidden-pressure-on-children-how-expectations-affect-young-minds/ | The Hidden Pressure on Children: How Expectations Affect Young Minds | Mehala Rajendran | Imported |
| 19 | /2025/08/18/one-day-one-victory-the-science-of-daily-discipline/ | One Day, One Victory: The Science of Daily Discipline | Latha Maheshwari | Imported |
| 20 | /2025/08/21/through-the-eyes-of-a-storyteller-how-stories-build-connection-with-children/ | Through the Eyes of a Storyteller: How Stories Build Connection with Children | Subhasini N | Imported |
| 21 | /2025/08/21/walk-towards-your-passion-not-just-a-profession/ | Walk Towards Your Passion, Not Just a Profession | Amutha A | Imported |
| 22 | /2025/08/29/navigating-adolescence-a-teachers-guide-to-connection-empathy-and-growth/ | Navigating Adolescence: A Teacher's Guide to Connection, Empathy, and Growth | Pradeep Sharma | Imported |
| 23 | /2025/08/29/beyond-the-classroom-walls-how-outdoor-learning-sparks-joy-and-curiosity/ | Beyond the Classroom Walls: How Outdoor Learning Sparks Joy and Curiosity | Aruna Maheshwari | Imported |
| 24 | /2025/09/08/growth-mindset-in-math-life/ | Growth Mindset in Math & Life | Sriram C | Imported |
| 25 | /2025/09/08/creative-learning-an-erudition-of-an-education-journey/ | Creative Learning: An Erudition of an Education Journey | Abilashini Anand | Imported |
| 26 | /2025/09/12/ai-vs-human-intelligence-are-we-trading-brilliance-for-convenience/ | AI vs. Human Intelligence: Are We Trading Brilliance for Convenience? | Christy Priscilla Tamar | Imported |
| 27 | /2025/09/12/consistency-the-habit-behind-every-success/ | Consistency: The Habit Behind Every Success | Atul Runthala | Imported |
| 28 | /2025/09/25/foodie-fridays-little-chefs-big-lessons/ | Foodie Fridays: Little Chefs, Big Lessons | Priyadharshini N | Imported |
| 29 | /2025/09/25/let-them-play-nurturing-little-explorers-through-joyful-learning/ | Let them play: nurturing little explorers through joyful learning | Dhyan Aparna M | Imported |
| 30 | /2025/10/08/bringing-student-agency-to-life-through-inquiry-based-assessment/ | Bringing Student Agency to Life through Inquiry-Based Assessment | C. Suguna Saravanan | Imported |
| 31 | /2025/10/13/scrolling-vs-studying-a-short-guide-to-dopamine-detox/ | Scrolling Vs Studying: A short guide to Dopamine Detox | Madan Kumar PC | Imported |
| 32 | /2025/10/22/the-power-of-routines-in-early-years-helping-young-children-feel-safe-learn-and-grow/ | The Power of Routines in Early Years | Uma K | Imported |
| 33 | /2025/10/22/intellectual-grooming-for-critical-thinking-and-emotional-intelligence/ | Intellectual Grooming for Critical Thinking and Emotional Intelligence | Cynthia Shirley | Imported |
| 34 | /2025/10/22/the-heart-of-deep-learning-understanding-structure-of-knowledge-sok-and-structure-of-process-sop/ | The Heart of Deep Learning: Structure of Knowledge (SOK) and Structure of Process (SOP) | Tannu Jain | Imported |
| 35 | /2025/10/28/attention-economy-own-your-attention-own-your-life/ | Attention Economy: Own your Attention, Own your Life | VidhyaDevi | Imported |
| 36 | /2025/11/06/its-never-too-late-to-start-reading-a-teachers-journey-from-grammar-to-growth/ | It's never too late to start Reading: A Teacher's Journey from Grammar to Growth | Raghavi N | Imported |
| 37 | /2025/11/13/habits-dont-define-you-you-define-them/ | Habits Don't Define You, You Define Them | Dr. Shivkumar Chinnusamy | Imported |
| 38 | /2025/12/06/building-emotional-resilience-as-an-educator/ | Building Emotional Resilience as an Educator | Shalini Padmanabhan | Imported |
| 39 | /2025/12/09/six-powerful-techniques-for-self-discipline/ | Six Powerful Techniques for Self-Discipline | Dr. Shivkumar Chinnusamy | Imported |
| 40 | /2025/12/17/hands-on-manipulatives-bringing-learning-to-life-in-early-childhood/ | Hands-On Manipulatives: Bringing Learning to Life in Early Childhood | Dhivya | Imported |
| 41 | /2026/01/09/words-that-shape-us-the-silent-power-of-language/ | Words That Shape Us: The Silent Power of Language | Atul Runthala | Imported |
| 42 | /2026/01/24/the-joy-of-discovery-a-dictionary-game-with-grades-4-and-5/ | The Joy of Discovery: A Dictionary Game with Grades 4 and 5 | Subhashini M | Imported |
| 43 | /2026/02/20/from-lessons-to-journeys-reflection-voice-and-transformati/ | From Lessons to Journeys: Reflection, Voice, and Transformation | Pradeep Kumar | Imported (cut-off address kept) |
| 44 | /2026/02/26/failing-forward-learning-that-lasts/ | Failing Forward: Learning That Lasts | Pradeep Sharma | Imported |
| 45 | /2026/03/14/you-are-your-only-competition/ | You Are Your Only Competition | Madan Kumar PC | Imported |
| 46 | /?p=1780 | Unknown | ? | Not imported: private on WordPress |
| 47 | /2026/03/19/are-we-slowly-losing-the-echoes-of-our-past-the-spark-that-started-it-all-voices-of-young-pyp-5-inquirers/ | Are We Slowly Losing the Echoes of Our Past? | Grade 5 Primary Years Programme students | Imported (images were never online) |
| 48 | /2026/07/28/guiding-with-love-the-power-of-no-a-parent-guardian-guide-to-building-resilience-from-toddlerhood-to-kindergarten/ | Guiding with Love: The Power of No | Sumita Sen Mazumdar | Imported; audience: parents |
| 49 | /2026/07/29/built-for-this-a-guide-to-thriving-as-students-what-you-believe-what-you-do-who-you-become/ | Built for This: A Guide to Thriving as Students | Madan Kumar PC | Imported; audience: students |
| 50 | /2026/10/30/when-a-child-repeats-a-shocking-word-what-are-they-really-trying-to-tell-us/ | When a Child Repeats a Shocking Word | Subhasini N | Imported; audience: parents |
| 51 | /2026/10/30/when-a-child-repeats-a-shocking-word-what-are-they-really-trying-to-tell-us-2/ | Same title as row 50 | ? | Forwards to row 50 (its corrected copy is used for row 50) |

**Notes for the import**
- Rows 20 and 42: Subhasini N and Subhashini M are two different people (confirmed 8 Dec 2026).
- The dates in the addresses (WordPress) differ by a few days from the dates shown on the old index (Blogspot). Use the address date, since the address is what must not change.
- Curriculum, theme and audience tags are added during import and reviewed by Madan or Tannu before launch.
