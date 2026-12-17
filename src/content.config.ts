import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import site from './data/site.json';

// Shared tags (PRD section 7). The lists live in src/data/site.json.
const curriculum = z.enum(['CBSE', 'Cambridge', 'IB PYP', 'Early Years', 'General']);
const theme = z.enum(site.themes as [string, ...string[]]);

const resources = defineCollection({
  loader: glob({ base: './src/content/resources', pattern: '**/[^_]*.md' }),
  schema: z.object({
    title: z.string(),
    // Exactly one of the three Knowledge Hub categories.
    category: z.enum(['Curriculum', 'Projects', 'Skills based']),
    // Free tags: curriculum (CBSE, Cambridge, IB PYP, Early Years), subject, stage, resource type, topics.
    tags: z.array(z.string().trim().min(1)).min(1, 'Give the resource at least one tag.'),
    description: z.string(),
    learningObjective: z.string().optional(),
    timeNeeded: z.string().optional(),
    howToUse: z.string().optional(),
    // Path inside public/, for example /files/my-resource.pdf. The build fails if the file is missing or above 20 MB.
    file: z.string().startsWith('/files/'),
    editableFile: z.string().startsWith('/files/').optional(),
    previewImage: z.string().optional(),
    contributor: z.string().min(1),
    approvedBy: z.string().trim().min(1, 'Only approved resources are published.'),
    dateAdded: z.coerce.date(),
    relatedWebinar: z.string().optional(),
    relatedBlog: z.string().optional(),
  }),
});

const webinars = defineCollection({
  loader: glob({ base: './src/content/webinars', pattern: '**/[^_]*.md' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    youtubeId: z.string().regex(/^[\w-]{11}$/),
    // One of the six themes. Empty for "Our Impact" videos.
    theme: theme.optional(),
    series: z.string().optional(),
    curriculum: z.array(curriculum).min(1),
    speakers: z.array(z.string()).default([]),
    // The video's own YouTube description, trimmed. Empty when YouTube has none.
    summary: z.string().default(''),
    // Added only after approval: a fuller summary and up to five key points.
    approvedSummary: z.string().optional(),
    keyPoints: z.array(z.string()).max(5).default([]),
    duration: z.number().optional(), // seconds
    thumbnail: z.string().default(''),
    relatedResources: z.array(z.string()).default([]),
  }),
});

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/[^_]*.md' }),
  schema: z.object({
    title: z.string(),
    // The slug is the last part of the old address and must never change.
    slug: z.string(),
    date: z.coerce.date(),
    author: z.string(),
    authorRole: z.string().default(''),
    // Small photo shown beside the author's name (an author portrait from the post).
    authorPhoto: z.string().optional(),
    audience: z.array(z.enum(['educators', 'parents', 'students'])).min(1),
    curriculum: z.array(curriculum).default([]),
    theme: z.array(theme).default([]),
    coverImage: z.string().optional(),
    coverAlt: z.string().optional(),
    summary: z.string(),
    // Optional short search title, used when the full title is too long for Google (about 60 characters).
    seoTitle: z.string().max(65).optional(),
    // "In short" box at the top of the post: 2 or 3 sentences, approved before publishing.
    inShort: z.string().optional(),
    // The old address on tlriindia.com, kept for reference.
    importedFrom: z.url().optional(),
  }),
});

const events = defineCollection({
  loader: glob({ base: './src/content/events', pattern: '**/[^_]*.md' }),
  schema: z.object({
    title: z.string(),
    series: z.enum(['Mastery Miles', 'The Learning Edge', 'Training Nexus', 'Other']),
    // Write it with the IST offset, for example 2027-01-16T18:00:00+05:30
    startDateTime: z.string().regex(/\+05:30$/, 'Write the time in IST with +05:30 at the end.'),
    endDateTime: z.string().regex(/\+05:30$/, 'Write the time in IST with +05:30 at the end.').optional(),
    mode: z.enum(['Online', 'Onsite', 'Online and onsite']),
    speakers: z.array(z.string()).default([]),
    registrationLink: z.url().optional(),
    recordingLink: z.url().optional(),
    /** The event's own page on this site, for example /events/learning-edge-3/ */
    page: z.string().regex(/^\/[a-z0-9/-]+\/$/, 'Write a site address such as /events/learning-edge-3/').optional(),
  }),
});

const offerings = defineCollection({
  loader: glob({ base: './src/content/offerings', pattern: '**/[^_]*.md' }),
  schema: z.object({
    kind: z.enum(['course', 'partnership', 'pathway']),
    title: z.string(),
    anchor: z.string().regex(/^[a-z0-9-]+$/),
    order: z.number(),
    summary: z.string(),
    audience: z.array(z.string()).default([]),
    outcomes: z.array(z.string()).default([]),
    mode: z.string().optional(),
    duration: z.string().optional(),
    certificate: z.string().optional(),
    trainer: z.string().optional(),
    includes: z.array(z.string()).default([]),
    // A pathway with no content yet shows "Details on request".
    detailsOnRequest: z.boolean().default(false),
  }),
});

const team = defineCollection({
  loader: glob({ base: './src/content/team', pattern: '**/[^_]*.md' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      // One line, or several lines (shown one under the other).
      role: z.union([z.string(), z.array(z.string()).min(1)]),
      photo: image(),
      photoAlt: z.string(),
      link: z.url().optional(),
      // Profile links shown under the bio, e.g. Website, LinkedIn, Instagram.
      links: z.array(z.object({ label: z.enum(['Website', 'LinkedIn', 'Instagram']), url: z.url() })).default([]),
      founder: z.boolean().default(false),
      order: z.number(),
    }),
});

export const collections = { resources, webinars, blog, events, offerings, team };
