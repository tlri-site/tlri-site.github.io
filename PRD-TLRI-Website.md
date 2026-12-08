# TLRI Website: Product Requirements Document

| | |
|---|---|
| **Product** | New website for TIPS Learning and Research Institute (TLRI) |
| **Tagline** | Empowering educators, Transforming learning |
| **Version** | v0.4, 8 December 2026 |
| **Owner** | Madan Kumar PC and Tannu Jain, TLRI |
| **First address** | tlri.github.io (GitHub account on tlri@tipse.info) |
| **Final address** | tlriindia.com, pointed to the new site after launch checks |
| **Built with** | Claude Code in VS Code, published through GitHub |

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
Home
CBSE | Cambridge | IB PYP | Early Years | For Every Educator
Webinars
Blog
Work With Us
About
[ Enquire ] button, always visible
```

| Address | Page |
|---|---|
| `/` | Home |
| `/cbse/`, `/cambridge/`, `/ib-pyp/`, `/early-years/`, `/every-educator/` | Curriculum hubs |
| `/resources/` and `/resources/[slug]/` | Full resource library and single resource page |
| `/webinars/` and `/webinars/[slug]/` | Recording library and single recording page |
| `/blog/` | Blog index |
| `/YYYY/MM/DD/slug/` | Single blog post (same addresses as today) |
| `/work-with-us/` | Courses, partnerships, pathways, enquiry |
| `/events/` | Upcoming and past events |
| `/about/` | Story, founder, team |
| `/contact/` | Address, email, WhatsApp |
| `/search/` | Search |
| `/privacy/` | Privacy note |

Checks:
- Every page is reachable from the menu or from a hub in three clicks or fewer.
- The menu works on a small Android phone with one thumb.
- No link anywhere points to wordpress.com or blogspot.com.

### F2. Home page

- Opening line and two buttons: "Explore resources" and "Work with us".
- "Choose your curriculum" block with five cards leading to the hubs.
- Latest additions: newest resource, recording and blog.
- Next event, shown only while its date is in the future.
- Proof strip with the headline number, taken from one settings file.
- Short "Work with us" teaser.
- WhatsApp community and YouTube buttons.

Checks:
- Changing the number in the settings file changes it everywhere on the site.
- An event whose date has passed disappears on its own, without anyone editing the site. (The date check runs in the visitor's browser.)
- No testimonials section and no Facebook icon.

### F3. Curriculum hubs

Each hub page shows, for that curriculum:

1. A short introduction.
2. Resources, grouped by type: lesson plans, activities, ideas, task sheets, templates and rubrics.
3. Filters for stage and subject, using that curriculum's own names.
4. Related recordings.
5. Related blogs.
6. A link to that curriculum's training pathway on the Work With Us page.

| Hub | Stage names |
|---|---|
| CBSE | Primary (Classes 1 to 5), Middle (6 to 8), Secondary (9 and 10), Senior Secondary (11 and 12) |
| Cambridge | Primary, Lower Secondary, IGCSE, AS and A Level |
| IB PYP | Early Years (PYP), Primary Years |
| Early Years | Nursery, Kindergarten |
| For Every Educator | No stage. Themes instead: the six webinar themes (see F5) |

Checks:
- A resource tagged "Cambridge" appears on the Cambridge hub and nowhere else unless it carries a second tag.
- An item tagged "General" appears on "For Every Educator".
- A hub with no resources yet shows its recordings and blogs, plus one friendly line: "Lesson plans and activities for this curriculum are being added." No empty boxes and no dead links.
- Filters work without reloading the page.

### F4. Resource library

The site launches with this section empty. Resources are added as they are approved.

- Library page at `/resources/` with cards and filters: curriculum, stage, subject, type.
- Each resource has its own page: title, short description, learning objective, stage and subject, time needed, how to use it, a preview image of the first page, file type and size, and a Download button.
- Main format is PDF. An editable Word or PowerPoint copy can be attached as a second file.
- A credit line on every resource: who made it, and "Free to use in your classroom. Please credit TLRI."
- Each resource can link to a related recording or blog, and shows up on that page too.

Checks:
- Adding one Markdown file and one PDF, then publishing, makes the resource appear in the library, on the right hub and in search.
- A resource with no file attached fails the build with a clear message, so half-finished items never go live.
- Every download is a direct file link. No form, no email.
- Files above 20 MB are refused with a clear message.

### F5. Webinars

- All existing recordings (45+) from the six YouTube playlists are brought in once, at build time: title, YouTube ID, date, playlist.
- Library page with filters: theme, curriculum, year.
- Themes are the six playlists, same names and order as on YouTube: Curriculum and Planning, Teaching and Learning, Assessment, Technology, Inclusivity and Wellbeing, Self-Development.
- Each recording has its own page with the YouTube video embedded (privacy friendly embed), a short summary, three takeaways and any linked resources.
- Videos stay on YouTube. The site is where people find them.

Checks:
- The count of recordings on the site equals the count across the six playlists on the day of import.
- Each recording carries one theme and at least one curriculum tag (or "General"). Madan or Tannu reviews the tags before launch.
- A new recording is added by giving Claude Code the YouTube link and following the "add a webinar" routine.
- Videos do not load until the visitor presses play, so pages stay fast on mobile data.

### F6. Blog: The Learning Loop

- All posts in Appendix A are moved to the new site in full: text, images, author and date.
- Each post keeps its exact current address, `/YYYY/MM/DD/slug/`. Long or cut-off slugs are left alone, because changing them would break shared links.
- Blog index with filters: curriculum, theme, audience (educators, parents, students).
- Post page: title, author name and role, date, reading time, related posts, share on WhatsApp button.
- Author names follow the single spelling in section 11.

Checks:
- Every address in Appendix A (rows 7 to 45, plus any others confirmed) opens the same post on the new site.
- Every image in every post loads from the new site, not from WordPress.
- Each post has an author, a date, an audience and at least one curriculum or theme tag.
- A new post is added by following the "add a blog" routine and gets an address in the same pattern.

### F7. Work With Us

One page that replaces Courses, the three course pages, Training Nexus and the pathway pages.

- Two paths at the top: "I am an educator" and "I lead a school".
- **Courses:** Early Childhood Development Course (6 months); Re-Imagine Classrooms through Concept-Based Approach (4 weeks online or 2 days onsite); NLP in Action (4 weeks online or 2 days onsite). Each card opens in place to show who it is for, outcomes, duration, mode and certificate.
- **Certificate:** TLRI Professional Learning Certificate, endorsed by TLRI and The Indian Public School.
- **Partnerships:** Term (6 to 12 weeks), Annual, Customised (after a training needs analysis), shown side by side.
- **Pathways:** four tabs for CBSE, IB PYP, Cambridge and Early Years.
- **Enquiry:** one Google Form, plus email and WhatsApp buttons.

Checks:
- Each course, partnership and pathway has its own shareable link (for example `/work-with-us/#nlp-in-action`).
- The old addresses `/courses/`, `/training-nexus/`, `/about-us/` and `/tlri-blogs-the-learning-loop/` each open a short "this page has moved" page that sends the visitor on within a second.
- A pathway with no content yet shows "Details on request" with the enquiry button. It does not show an empty tab.

### F8. Events

- One page listing upcoming events (date, time in IST, mode, speaker, registration link to a Google Form) and past events.
- A past event shows its recording link once one is added.
- Series named on the page: The Learning Edge, Educator Masterclasses, Training Nexus.

Checks:
- An event moves from "upcoming" to "past" on its own when its date passes.
- An event is added by following the "add an event" routine.

### F9. About and contact

- Story of TLRI, its link to The Indian Public School, and "Dive, Strive, Thrive".
- Founder and team as listed in section 11.
- Contact page: address, email, WhatsApp, YouTube and LinkedIn. The full address appears here and in a short footer line only.

Checks:
- Madan's entry links to pcmadankumar.github.io.
- Bharathi's and Kavitha's entries show name, role and photo, with the bio left blank until they send one. A blank bio shows nothing; it does not show filler text.
- Social links go straight to the real page, not through a link shortener.

### F10. Motion and interaction

The site should feel alive, not flashy.

- Sections ease into view as the visitor scrolls.
- Cards lift slightly on hover or tap.
- The proof number counts up once when it first appears.
- Filtered lists rearrange smoothly instead of jumping.
- Pages change with a soft transition.
- Curriculum cards on the home page respond to the pointer.

Checks:
- Visitors who have "reduce motion" switched on in their device see no animation at all.
- No animation delays reading: text is readable within one second of the page opening.
- Motion does not push the mobile speed score below 90.
- Nothing moves on its own in a loop. No carousels that slide by themselves.

### F11. Search

- One search box in the menu, covering resources, recordings, blogs and pages.
- Results grouped by type.

Checks:
- Searching "concept based" returns the course, the related recordings and the related blogs.
- Search works with no server and no paid service.

### F12. Basics for Google and for speed

- Each page has its own title and description.
- A sitemap, and a preview image for links shared on WhatsApp and LinkedIn.
- Mobile speed score of 90 or more on home, a hub, a blog post and a recording page.
- Keyboard use, readable contrast and image descriptions throughout.
- The site is registered with Google Search Console on launch day.

## 6. Screens

| Screen | What is on it |
|---|---|
| Home | Opening line, curriculum cards, latest additions, next event, proof strip, work with us teaser, community buttons |
| Curriculum hub | Introduction, resources by type with stage and subject filters, related recordings, related blogs, pathway link |
| Resource library | Cards, filters |
| Resource page | Details, preview, download, related items |
| Webinar library | Cards, filters by theme, curriculum, year |
| Webinar page | Video, summary, takeaways, linked resources |
| Blog index | Cards, filters by curriculum, theme, audience |
| Blog post | Post, author, related posts, share button |
| Work With Us | Two paths, courses, partnerships, pathways, enquiry |
| Events | Upcoming, past |
| About | Story, founder, team |
| Contact | Address, email, WhatsApp, social |
| Search | Box and grouped results |

Feel: warm and professional, "a staffroom with a great library". Card based, large tap targets, real photos from TLRI events. Colours taken from the TLRI logo.

## 7. Content model

Every item is one Markdown file with a fixed set of fields at the top. Shared tags make the hubs, filters and search work the same way everywhere.

**Shared tags**
- `curriculum`: CBSE, Cambridge, IB PYP, Early Years, General (one or more)
- `stage`: from the table in F3
- `theme`: one of the six webinar themes
- `subject`: free text from a fixed list kept in the settings file

| Type | Fields |
|---|---|
| Resource | title, slug, type (lesson plan, activity, idea, task sheet, template, rubric), description, learningObjective, curriculum, stage, subject, timeNeeded, howToUse, file, editableFile (optional), previewImage, contributor, approvedBy, dateAdded, relatedWebinar (optional), relatedBlog (optional) |
| Webinar | title, slug, date, youtubeId, theme, curriculum, speakers, summary, takeaways, relatedResources |
| Blog post | title, slug, date, author, authorRole, audience, curriculum, theme, coverImage, summary |
| Event | title, series, startDateTime (IST), mode, speakers, registrationLink, recordingLink (optional) |
| Offering | kind (course, partnership, pathway), title, anchor, summary, audience, outcomes, mode, duration, certificate |
| Person | name, role, photo, bio (optional), link (optional) |
| Settings (one file) | headline number, contact details, social links, subject list |

## 8. Tech stack and build setup

| Part | Choice | Why |
|---|---|---|
| Site builder | Astro, producing plain static pages | Fast, good for Google, content kept as Markdown |
| Styling | Tailwind CSS with one small file for colours and fonts | Easy to keep consistent |
| Motion | Motion (motion.dev) with Astro page transitions | Free, light, respects "reduce motion" |
| Search | Pagefind | Free, needs no server |
| Hosting | GitHub Pages | Free; decided |
| Publishing | GitHub Actions builds and publishes on every push to the main branch | No manual upload |
| Forms | Google Forms (linked or embedded) | Already in use; no backend needed |
| Video | YouTube privacy friendly embeds | Videos stay on the TLRI channel |
| Visit counts | Google Search Console at launch; a visit counter is an open question | Free |

**Account and repository**
- GitHub account created on tlri@tipse.info.
- The site appears at `tlri.github.io` only if the username is exactly `tlri` and the repository is named `tlri.github.io`. If that username is taken, pick the nearest free name and name the repository `<username>.github.io`. This stops mattering once tlriindia.com points to the site.
- Madan, Tannu and Niranjan are added as collaborators.

**Connectors and plugins for the Claude Code build**

| Tool | Used for |
|---|---|
| GitHub (gh) | Creating the repository, pushing, checking the publish run |
| Context7 | Looking up current Astro, Tailwind, Pagefind and Motion documentation instead of guessing |
| Playwright | Opening built pages at phone and laptop widths, checking links, taking screenshots for review |
| Motion skill or plugin, if installed | Building the F10 interactions |

**Rules that keep token use low**
- Import blogs and recordings with scripts in `scripts/`. Never convert posts by hand in the chat.
- Never paste a whole blog post or resource into the chat. Work on files.
- Read only the files a task needs.
- Add content from the templates in `templates/`, one file at a time.
- Look up library documentation through Context7, and only the page needed.
- Check pages with Playwright screenshots at two widths, not by reading the built HTML.

**Folder layout**

```
tlri.github.io/
├─ CLAUDE.md
├─ PRD-TLRI-Website.md
├─ astro.config.mjs
├─ public/
│  ├─ files/            resource PDFs and editable copies
│  └─ images/
├─ src/
│  ├─ content/
│  │  ├─ resources/
│  │  ├─ webinars/
│  │  ├─ blog/
│  │  ├─ events/
│  │  ├─ offerings/
│  │  └─ team/
│  ├─ data/site.json    headline number, contacts, links, subject list
│  ├─ components/
│  ├─ layouts/
│  └─ pages/
├─ templates/           one blank file per content type
├─ scripts/             blog import, playlist import, link check
└─ .github/workflows/   build, publish, link check
```

## 9. How content gets onto the site

Collecting and approving happens offline. The site only receives approved items.

1. A contributor (outside educator, TLRI member or TIPS teacher) sends the resource or blog to TLRI.
2. Madan, Tannu or another TLRI team member checks it against this list:
   - It is the contributor's own work.
   - It contains no copied text, question papers or images from Cambridge, IB, CBSE, NCERT or any publisher.
   - It contains no student names, no student photos and no internal TIPS or ISP documents.
   - The contributor agrees to it being public with their name on it.
   - It carries the curriculum, stage, subject and type.
3. The publisher opens the project in VS Code and asks Claude Code to run the matching routine: "add a resource", "add a blog", "add a webinar" or "add an event".
4. Claude Code fills the template, places the file, checks the page locally and pushes. The site updates in a few minutes.

## 10. Phases

| Phase | What is built | Done when |
|---|---|---|
| **1a. Skeleton** | Account, repository, publishing, design, menu, Home, About, Contact, Work With Us | The site is live at the github.io address and works on a phone |
| **1b. Blog** | Import from the WordPress export file, blog index, post pages at the same addresses | Every confirmed address in Appendix A opens on the new site with its images |
| **1c. Webinars** | One-time import of the six playlists, library, recording pages | Counts match YouTube; tags reviewed |
| **1d. Hubs, resources, search** | Five hubs, resource library (empty, ready to fill), events, search, motion | A test resource can be added and removed using the routine |
| **1e. Switch over** | Old page "moved" pages, link check, speed check, point tlriindia.com to the new site, register with Search Console | tlriindia.com shows the new site and no old blog link breaks |
| **Later** | Podcast pages, automatic YouTube updates, author pages, newsletter, Tamil pages | As needed |
| **2. Course platform** | Logins, courses, quizzes, certificates | Built separately, at its own address such as learn.tlriindia.com, so the hub never has to move |

**Before the switch over**
- Take the WordPress export file and copy all blog images while the old site is still live.
- Keep the WordPress.com site reachable at its wordpress.com address for one month as a fallback.
- Leave the Blogspot posts up, each with a "This post has moved" line linking to the new address, so old Blogspot links still lead somewhere. Do not delete Blogspot. *(My suggestion; confirm.)*

## 11. Fixed facts for the site

| Item | Use this everywhere |
|---|---|
| Headline number | 400+ teachers trained thrice a year |
| Founder | Dr. Shivkumar Chinnusamy, Managing Director, TIPS |
| Team | Tannu Jain: Trainer and Core Team member |
| | Madan Kumar PC: Future Pathways Head and Trainer, linked to pcmadankumar.github.io |
| | Bharathi J. R.: Trainer and Core Team member (bio blank for now) |
| | Kavitha Ramesh: Early Years Coordinator and Trainer (bio blank for now) |
| Email | tlri@tipse.info |
| Address | TIPS Learning and Research Institute, The Indian Public School, Senapathypalayam, Chennimalai Road, Goundachipalayam Post, Erode 638112, Tamil Nadu |
| Social | YouTube (@TipsLearningResearchInstitute), LinkedIn, WhatsApp community. No Facebook |
| Removed | Image-only testimonials, the empty Facebook link, the old "2,500+" and "2,000+" lines |

## 12. Open questions

1. **Headline number.** Does "400+ teachers trained thrice a year" fully replace "2,500+ educators across 30+ schools", or should an outside schools figure sit beside it?
2. **Blog rows 1 to 6** (all dated 6 Feb 2025). Real posts or sample posts from the WordPress theme? Until confirmed they are not imported.
3. **Blog row 46** (`?p=1780`). What is the real post?
4. **Blog rows 50 and 51.** Same post twice? Keep one.
5. **Podcast.** Has it started? Until it has, it stays out of the menu.
6. **Google account.** Is tlri@tipse.info a Google account that can own the forms and Search Console?
7. **Cambridge and Early Years pathways.** Who writes the content? Until then they show "Details on request".
8. **Blogspot.** Keep with a "moved" line (suggested) or delete?
9. **Visit counter.** Is Google Search Console enough at launch, or do you want page visit counts too?
10. **Logo and colours.** A high quality logo file is needed before phase 1a.

## 13. Decision log

| Date | Decision |
|---|---|
| 8 Dec 2026 | Fresh TLRI site, housed in a GitHub account on tlri@tipse.info, at tlri.github.io; tlriindia.com to be remapped later |
| 8 Dec 2026 | The site becomes a knowledge hub where lesson plans, activities, ideas and resources are shared per curriculum |
| 8 Dec 2026 | Course platform is phase 2 |
| 8 Dec 2026 | Open to outside schools as well |
| 8 Dec 2026 | All blogs move to the new site |
| 8 Dec 2026 | Content is added by Madan, Niranjan and the TLRI team through Claude Code in VS Code |
| 8 Dec 2026 | Shiv sir and ISP are fine with resources being public |
| 8 Dec 2026 | Resource sections launch empty and are filled later |
| 8 Dec 2026 | Contributors: outside educators, TLRI members, TIPS teachers. All approved by Madan, Tannu or the TLRI team. Sending resources is offline and not part of the site |
| 8 Dec 2026 | Madan and Tannu control tlriindia.com |
| 8 Dec 2026 | Build tools: GitHub, Context7, Playwright, plus motion tools to make the site more interactive |
| 8 Dec 2026 | Headline number: 400+ teachers trained thrice a year |
| 8 Dec 2026 | Names: Dr. Shivkumar Chinnusamy; Tannu Jain. Madan's title: Future Pathways Head, linked to pcmadankumar.github.io |
| 8 Dec 2026 | Loose ends removed (empty Facebook link, image-only testimonials). Bharathi's and Kavitha's bios left empty for now |

---

## Appendix A. Blog inventory

Addresses come from the team's list (51 links). Titles and authors for rows 7 to 45 come from the Learning Loop index on the current site. Rows 1 to 6 and 46 to 51 were not on that index, so their titles are taken from the address and their authors are not yet known.

All addresses begin with `https://tlriindia.com`.

| # | Address | Title | Author | Status |
|---|---|---|---|---|
| 1 | /2025/02/06/adaptive-advantage/ | Adaptive Advantage | ? | Hold: confirm real or sample |
| 2 | /2025/02/06/teamwork-triumphs/ | Teamwork Triumphs | ? | Hold |
| 3 | /2025/02/06/collaboration-magic/ | Collaboration Magic | ? | Hold |
| 4 | /2025/02/06/growth-unlocked/ | Growth Unlocked | ? | Hold |
| 5 | /2025/02/06/beyond-the-obstacle/ | Beyond the Obstacle | ? | Hold |
| 6 | /2025/02/06/the-art-of-connection/ | The Art of Connection | ? | Hold |
| 7 | /2025/07/02/guiding-children-towards-their-careers-when-to-start-and-how-to-help/ | Guiding Children Towards their Careers: When to Start and How to Help | Dr. Shivkumar Chinnusamy | Import |
| 8 | /2025/07/02/your-digital-stuff-is-a-mess-lets-fix-it/ | Your Digital Stuff is a Mess? Let's Fix It! | Madan Kumar PC | Import |
| 9 | /2025/07/09/judging-students-its-just-not-worth-it/ | Judging Students: It's Just Not Worth It! | Atul Runthala | Import |
| 10 | /2025/07/09/the-power-of-we-transforming-classrooms-through-collective-growth/ | The Power of "We": Transforming Classrooms Through Collective Growth | Bharathi J. R. | Import |
| 11 | /2025/07/17/igniting-imagination-5-creative-strategies-for-english-language-learning/ | Igniting Imagination: 5 Creative Strategies for English Language Learning | Pradeep Kumar | Import |
| 12 | /2025/07/17/bringing-books-to-life-how-book-reviews-sparked-expression-analysis-and-joy-in-my-classroom/ | Bringing Books to Life: How Book Reviews Sparked Expression, Analysis, and Joy in My Classroom | Dr. Ajay Vissnu M. Nair | Import |
| 13 | /2025/07/19/from-teaching-facilitating-to-role-modeling-what-future-ready-educators-must-embrace/ | From Teaching, Facilitating to Role Modeling: What Future-Ready Educators Must Embrace | Sreela Sujikumar | Import |
| 14 | /2025/07/30/technology-in-the-classroom-a-double-edged-sword-for-academic-integrity-what-so-what-and-now-what/ | Technology in the Classroom: A Double-Edged Sword for Academic Integrity | Vidhya S | Import |
| 15 | /2025/07/30/the-hidden-keys-to-learning/ | The Hidden Keys to Learning | Kavitha Ramesh | Import |
| 16 | /2025/08/08/ninaivugal-where-every-memory-became-a-story/ | Ninaivugal: Where Every Memory Became a Story | Abhinaya | Import |
| 17 | /2025/08/08/talk-about-it-or-dont-the-good-touch-bad-touch-conundrum/ | Talk about it or don't? The good touch, bad touch conundrum | Sumita Sen Mazumdar | Import |
| 18 | /2025/08/18/the-hidden-pressure-on-children-how-expectations-affect-young-minds/ | The Hidden Pressure on Children: How Expectations Affect Young Minds | Mehala Rajendran | Import |
| 19 | /2025/08/18/one-day-one-victory-the-science-of-daily-discipline/ | One Day, One Victory: The Science of Daily Discipline | Latha Maheshwari | Import |
| 20 | /2025/08/21/through-the-eyes-of-a-storyteller-how-stories-build-connection-with-children/ | Through the Eyes of a Storyteller: How Stories Build Connection with Children | Subhasini N | Import |
| 21 | /2025/08/21/walk-towards-your-passion-not-just-a-profession/ | Walk Towards Your Passion, Not Just a Profession | Amutha A | Import |
| 22 | /2025/08/29/navigating-adolescence-a-teachers-guide-to-connection-empathy-and-growth/ | Navigating Adolescence: A Teacher's Guide to Connection, Empathy, and Growth | Pradeep Sharma | Import |
| 23 | /2025/08/29/beyond-the-classroom-walls-how-outdoor-learning-sparks-joy-and-curiosity/ | Beyond the Classroom Walls: How Outdoor Learning Sparks Joy and Curiosity | Aruna Maheshwari | Import |
| 24 | /2025/09/08/growth-mindset-in-math-life/ | Growth Mindset in Math & Life | Sriram C | Import |
| 25 | /2025/09/08/creative-learning-an-erudition-of-an-education-journey/ | Creative Learning: An Erudition of an Education Journey | Abilashini Anand | Import |
| 26 | /2025/09/12/ai-vs-human-intelligence-are-we-trading-brilliance-for-convenience/ | AI vs. Human Intelligence: Are We Trading Brilliance for Convenience? | Christy Priscilla Tamar | Import |
| 27 | /2025/09/12/consistency-the-habit-behind-every-success/ | Consistency: The Habit Behind Every Success | Atul Runthala | Import |
| 28 | /2025/09/25/foodie-fridays-little-chefs-big-lessons/ | Foodie Fridays: Little Chefs, Big Lessons | Priyadharshini N | Import |
| 29 | /2025/09/25/let-them-play-nurturing-little-explorers-through-joyful-learning/ | Let them play: nurturing little explorers through joyful learning | Dhyan Aparna M | Import |
| 30 | /2025/10/08/bringing-student-agency-to-life-through-inquiry-based-assessment/ | Bringing Student Agency to Life through Inquiry-Based Assessment | C. Suguna Saravanan | Import |
| 31 | /2025/10/13/scrolling-vs-studying-a-short-guide-to-dopamine-detox/ | Scrolling Vs Studying: A short guide to Dopamine Detox | Madan Kumar PC | Import |
| 32 | /2025/10/22/the-power-of-routines-in-early-years-helping-young-children-feel-safe-learn-and-grow/ | The Power of Routines in Early Years | Uma K | Import |
| 33 | /2025/10/22/intellectual-grooming-for-critical-thinking-and-emotional-intelligence/ | Intellectual Grooming for Critical Thinking and Emotional Intelligence | Cynthia Shirley | Import |
| 34 | /2025/10/22/the-heart-of-deep-learning-understanding-structure-of-knowledge-sok-and-structure-of-process-sop/ | The Heart of Deep Learning: Structure of Knowledge (SOK) and Structure of Process (SOP) | Tannu Jain | Import |
| 35 | /2025/10/28/attention-economy-own-your-attention-own-your-life/ | Attention Economy: Own your Attention, Own your Life | VidhyaDevi | Import |
| 36 | /2025/11/06/its-never-too-late-to-start-reading-a-teachers-journey-from-grammar-to-growth/ | It's never too late to start Reading: A Teacher's Journey from Grammar to Growth | Raghavi N | Import |
| 37 | /2025/11/13/habits-dont-define-you-you-define-them/ | Habits Don't Define You, You Define Them | Dr. Shivkumar Chinnusamy | Import |
| 38 | /2025/12/06/building-emotional-resilience-as-an-educator/ | Building Emotional Resilience as an Educator | Shalini Padmanabhan | Import |
| 39 | /2025/12/09/six-powerful-techniques-for-self-discipline/ | Six Powerful Techniques for Self-Discipline | Dr. Shivkumar Chinnusamy | Import |
| 40 | /2025/12/17/hands-on-manipulatives-bringing-learning-to-life-in-early-childhood/ | Hands-On Manipulatives: Bringing Learning to Life in Early Childhood | Dhivya | Import |
| 41 | /2026/01/09/words-that-shape-us-the-silent-power-of-language/ | Words That Shape Us: The Silent Power of Language | Atul Runthala | Import |
| 42 | /2026/01/24/the-joy-of-discovery-a-dictionary-game-with-grades-4-and-5/ | The Joy of Discovery: A Dictionary Game with Grades 4 and 5 | Subhashini M | Import |
| 43 | /2026/02/20/from-lessons-to-journeys-reflection-voice-and-transformati/ | From Lessons to Journeys: Reflection, Voice, and Transformation | Pradeep Kumar | Import (keep the cut-off address) |
| 44 | /2026/02/26/failing-forward-learning-that-lasts/ | Failing Forward: Learning That Lasts | Pradeep Sharma | Import |
| 45 | /2026/03/14/you-are-your-only-competition/ | You Are Your Only Competition | Madan Kumar PC | Import |
| 46 | /?p=1780 | Unknown | ? | Hold: needs the real address |
| 47 | /2026/03/19/are-we-slowly-losing-the-echoes-of-our-past-the-spark-that-started-it-all-voices-of-young-pyp-5-inquirers/ | Are We Slowly Losing the Echoes of Our Past? (title from address) | ? | Import; confirm title and author from the export |
| 48 | /2026/07/28/guiding-with-love-the-power-of-no-a-parent-guardian-guide-to-building-resilience-from-toddlerhood-to-kindergarten/ | Guiding with Love: The Power of No (title from address) | ? | Import; audience: parents |
| 49 | /2026/07/29/built-for-this-a-guide-to-thriving-as-students-what-you-believe-what-you-do-who-you-become/ | Built for This: A Guide to Thriving as Students (title from address) | ? | Import; audience: students |
| 50 | /2026/10/30/when-a-child-repeats-a-shocking-word-what-are-they-really-trying-to-tell-us/ | When a Child Repeats a Shocking Word (title from address) | ? | Import; audience: parents |
| 51 | /2026/10/30/when-a-child-repeats-a-shocking-word-what-are-they-really-trying-to-tell-us-2/ | Same title as row 50 | ? | Hold: likely a copy of row 50 |

**Notes for the import**
- Rows 20 and 42 show two close author names (Subhasini N and Subhashini M). Confirm whether they are one person or two.
- The dates in the addresses (WordPress) differ by a few days from the dates shown on the old index (Blogspot). Use the address date, since the address is what must not change.
- Curriculum, theme and audience tags are added during import and reviewed by Madan or Tannu before launch.
