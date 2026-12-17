import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import site from '../data/site.json';
import { allPosts, postUrl } from '../lib/blog';
import { allWebinars, webinarUrl } from '../lib/webinars';
import { offeringUrl } from '../lib/offerings';

// /llms.txt: a plain Markdown guide to the site for AI tools (https://llmstxt.org).
// Everything here comes from site.json and the content collections, so it stays current.
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();
const linkText = (s: string) => oneLine(s).replace(/([[\]])/g, '\\$1');
const KIND_ORDER = { course: 0, partnership: 1, pathway: 2 } as const;
const KIND_LABEL = { course: 'Course', partnership: 'Partnership', pathway: 'Pathway' } as const;

export async function GET(context: APIContext) {
  if (!context.site) throw new Error('llms.txt: set `site` in astro.config.mjs.');
  const abs = (path: string) => new URL(path, context.site).href;
  const link = (text: string, path: string, note = '') =>
    `- [${linkText(text)}](${abs(path)})${note ? `: ${oneLine(note)}` : ''}`;

  const offerings = (await getCollection('offerings')).sort(
    (a, b) => KIND_ORDER[a.data.kind] - KIND_ORDER[b.data.kind] || a.data.order - b.data.order,
  );
  const posts = await allPosts();

  const lines = [
    `# ${site.name} (${site.shortName})`,
    '',
    `> ${oneLine(site.description)}`,
    '',
    '## Key pages',
    '',
    link('Home', '/', 'Start here: curriculum hubs, latest blog posts, webinars and events.'),
    link('About', '/about/', `Who we are and the team behind ${site.shortName}.`),
    link('Training', '/training/', 'Mastery Miles, The Learning Edge, Training NEXUS, Micro PDs (short courses), curriculum pathways and school partnerships.'),
    link('Enquire', '/enquire/', 'Contact form for courses, pathways and partnerships.'),
    link('Knowledge Hub', '/knowledge-hub/', 'Lesson plans, activities and other resources, curriculum by curriculum.'),
    link('Contact', '/contact/', `Email ${site.email} and the school address.`),
    link('Search', '/search/', 'Search every blog post, resource and webinar.'),
    link('Events', '/events/', 'Upcoming and past TLRI events. Times are in IST.'),
    ...(await getCollection('events'))
      .filter((e) => e.data.page)
      .map((e) => link(e.data.title, e.data.page!, `${e.data.series}. ${e.data.mode}, starts ${e.data.startDateTime} (IST).`)),
    '',
    '## Curriculum hubs',
    '',
    ...site.curricula.map((c) => link(c.name, `/knowledge-hub/#${c.slug}`, c.intro)),
    '',
    '## Courses and training',
    '',
    ...offerings.map((o) => {
      const extra = [o.data.duration, o.data.mode].filter(Boolean).join(', ');
      const note = `${KIND_LABEL[o.data.kind]}. ${o.data.summary}${extra ? ` (${extra})` : ''}`;
      return link(o.data.title, offeringUrl(o), note);
    }),
    '',
    '## Blog: The Learning Loop',
    '',
    ...posts.map((p) => {
      const by = p.data.authorRole ? `${p.data.author}, ${p.data.authorRole}` : p.data.author;
      return link(p.data.title, postUrl(p), `By ${by}${by.endsWith('.') ? '' : '.'} ${p.data.summary}`);
    }),
    '',
    '## Webinars: free recordings',
    '',
    ...(await allWebinars()).map((w) => {
      const parts = [w.data.theme, w.data.series, w.data.speakers.join(', ')].filter(Boolean).join('; ');
      return link(w.data.title, webinarUrl(w), `${parts ? `${parts}. ` : ''}${w.data.approvedSummary || w.data.summary}`.trim());
    }),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
