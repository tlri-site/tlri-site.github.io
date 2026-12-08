# TLRI Website: instructions for Claude Code

This is the website of TIPS Learning and Research Institute (TLRI). It is a curriculum-wise knowledge hub for teachers. The full requirements are in `PRD-TLRI-Website.md`. Read the section you need, not the whole file.

## Ground rules

1. **Time.** Before any reference to today's date or time, run `TZ=Asia/Kolkata date`. Never guess the time. All dates on the site are IST.
2. **Public repository.** Everything here is visible to anyone. Never add drafts, internal TIPS or ISP documents, student names, student photos, passwords or keys.
3. **Free tools only.** No paid services.
4. **Blog addresses never change.** Posts live at `/YYYY/MM/DD/slug/`. Do not shorten, fix or rename an existing slug.
5. **One source for facts.** The headline number, contact details, social links and subject list live in `src/data/site.json`. Never type them into a page.
6. **Names.** Dr. Shivkumar Chinnusamy. Tannu Jain. Madan Kumar PC. Use these spellings everywhere.
7. **Plain English** in all site text. Short sentences. No filler text in empty fields: an empty bio shows nothing.
8. **Motion** must switch off fully when the visitor's device asks for reduced motion.

## Stack

Astro (static), Tailwind CSS, Motion, Pagefind, GitHub Pages, GitHub Actions. Forms are Google Forms. Videos are YouTube privacy friendly embeds.

## Tools and how to keep token use low

- **Context7:** look up Astro, Tailwind, Pagefind and Motion documentation before writing code against them. Fetch only the page needed.
- **Playwright:** check pages by screenshot at 390 px and 1280 px wide. Do not read built HTML to check layout.
- **GitHub (gh):** push, and confirm the publish run passed.
- Use the scripts in `scripts/` for imports. Never convert posts by hand in the chat.
- Never print a whole post or resource into the chat. Work on files.
- Read only the files the task needs.

## Routines

Each routine ends the same way: run the build, check the new page with Playwright at both widths, run the link check, commit with a clear message, push, and confirm the publish run passed.

### Add a blog
Ask for: title, author name and role, audience (educators, parents, students), curriculum, theme, the text, images.
1. Run the date command. Copy `templates/blog.md` to `src/content/blog/YYYY-MM-DD-slug.md`.
2. Fill the fields. Put images in `public/images/blog/slug/` with a description for each.
3. Confirm the page opens at `/YYYY/MM/DD/slug/`.

### Add a resource
Ask for: the file (PDF), optional editable copy, title, type (lesson plan, activity, idea, task sheet, template, rubric), curriculum, stage, subject, time needed, how to use it, contributor name, and who approved it.
1. Stop if "approved by" is missing. Only approved items are published.
2. Stop if the file is above 20 MB.
3. Put files in `public/files/`. Copy `templates/resource.md` to `src/content/resources/slug.md` and fill it.
4. Make a preview image of the first page.
5. Confirm it appears in the library, on the right hub and in search.

### Add a webinar
Ask for: the YouTube link, theme (one of the six playlists), curriculum, speakers, a short summary and three takeaways.
1. Copy `templates/webinar.md` to `src/content/webinars/slug.md` and fill it.
2. Confirm the video loads only after play is pressed.

### Add an event
Ask for: title, series, date and time in IST, mode, speakers, Google Form link.
1. Copy `templates/event.md` to `src/content/events/YYYY-MM-DD-slug.md` and fill it.
2. Past events need no removal. They move to "past" on their own. Add the recording link later if there is one.

### Change a fact
Edit `src/data/site.json` only.

## When unsure

Ask one short question. Do not guess a curriculum, stage, author name or approval.
