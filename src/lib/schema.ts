// Structured data (schema.org JSON-LD) for search engines and AI answer engines.
// Facts come from src/data/site.json only (CLAUDE.md rule 5).
import site from '../data/site.json';
import { offeringUrl } from './offerings';

type Node = Record<string, unknown>;

export const abs = (path: string, base: URL | string) => new URL(path, base).href;

export function organization(base: URL): Node {
  return {
    '@type': 'EducationalOrganization',
    '@id': abs('/#organization', base),
    name: site.name,
    alternateName: site.shortName,
    slogan: site.tagline,
    description: site.description,
    url: abs('/', base),
    logo: { '@type': 'ImageObject', url: abs('/favicon-512.png', base), width: 512, height: 512 },
    image: abs('/og-default.png', base),
    email: site.email,
    address: { '@type': 'PostalAddress', ...site.postalAddress },
    parentOrganization: { '@type': 'EducationalOrganization', name: site.parentOrganization },
    founder: { '@type': 'Person', name: site.founder },
    knowsAbout: [...site.curricula.filter((c) => c.tag !== 'General').map((c) => `${c.name} teaching`), ...site.themes],
    sameAs: [site.social.youtube, site.social.linkedin, site.social.facebook].filter(Boolean),
  };
}

export function website(base: URL): Node {
  return {
    '@type': 'WebSite',
    '@id': abs('/#website', base),
    url: abs('/', base),
    name: site.name,
    inLanguage: 'en-IN',
    publisher: { '@id': abs('/#organization', base) },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: abs('/search/', base) + '?q={search_term_string}' },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function breadcrumbs(items: { name: string; href: string }[], base: URL): Node {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: abs(item.href, base) })),
  };
}

export function blogPosting(
  p: {
    url: string;
    title: string;
    summary: string;
    date: Date;
    author: string;
    authorRole?: string;
    image?: string;
    keywords: string[];
    words: number;
  },
  base: URL,
): Node {
  const iso = p.date.toISOString().slice(0, 10);
  return {
    '@type': 'BlogPosting',
    '@id': abs(p.url, base) + '#article',
    headline: p.title,
    description: p.summary,
    datePublished: iso,
    dateModified: iso,
    author: { '@type': 'Person', name: p.author, ...(p.authorRole ? { jobTitle: p.authorRole } : {}) },
    publisher: { '@id': abs('/#organization', base) },
    image: p.image ? [abs(p.image, base)] : [abs('/og-default.png', base)],
    mainEntityOfPage: abs(p.url, base),
    isPartOf: { '@type': 'Blog', '@id': abs('/blog/#blog', base), name: 'The Learning Loop', url: abs('/blog/', base) },
    keywords: p.keywords.join(', '),
    wordCount: p.words,
    inLanguage: 'en-IN',
  };
}

export function blog(base: URL): Node {
  return {
    '@type': 'Blog',
    '@id': abs('/blog/#blog', base),
    name: 'The Learning Loop',
    description: 'Blogs by educators, for educators, with posts for parents and students too.',
    url: abs('/blog/', base),
    publisher: { '@id': abs('/#organization', base) },
    inLanguage: 'en-IN',
  };
}

export function course(
  c: { title: string; summary: string; anchor: string; mode?: string; duration?: string; certificate?: string; trainer?: string },
  base: URL,
): Node {
  const online = /online/i.test(c.mode ?? '');
  const onsite = /onsite|in person/i.test(c.mode ?? '');
  return {
    '@type': 'Course',
    '@id': abs(offeringUrl({ kind: 'course', anchor: c.anchor }), base),
    name: c.title,
    description: c.summary,
    url: abs(offeringUrl({ kind: 'course', anchor: c.anchor }), base),
    provider: { '@id': abs('/#organization', base) },
    ...(c.certificate ? { educationalCredentialAwarded: c.certificate } : {}),
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: [online && 'Online', onsite && 'Onsite'].filter(Boolean),
      ...(c.trainer ? { instructor: { '@type': 'Person', name: c.trainer } } : {}),
    },
    inLanguage: 'en-IN',
  };
}

export function faqPage(items: { q: string; a: string }[]): Node {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  };
}

export function learningResource(
  r: {
    url: string;
    title: string;
    description: string;
    category: string;
    tags: string[];
    file: string;
    fileType: string;
    contributor: string;
    dateAdded: Date;
    timeNeeded?: string;
    learningObjective?: string;
    image?: string;
  },
  base: URL,
): Node {
  return {
    '@type': 'LearningResource',
    '@id': abs(r.url, base) + '#resource',
    name: r.title,
    description: r.description,
    url: abs(r.url, base),
    learningResourceType: r.category,
    keywords: r.tags.join(', '),
    ...(r.learningObjective ? { teaches: r.learningObjective } : {}),
    ...(r.image ? { image: abs(r.image, base) } : {}),
    audience: { '@type': 'EducationalAudience', educationalRole: 'teacher' },
    author: { '@type': 'Person', name: r.contributor },
    publisher: { '@id': abs('/#organization', base) },
    datePublished: r.dateAdded.toISOString().slice(0, 10),
    isAccessibleForFree: true,
    encoding: { '@type': 'MediaObject', contentUrl: abs(r.file, base), encodingFormat: r.fileType },
    inLanguage: 'en-IN',
  };
}

// Safe to place inside a <script> tag.
export const toJsonLd = (graph: Node[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');

/** An online event, for its own page (for example The Learning Edge 3.0). */
export function event(
  e: {
    name: string;
    description: string;
    path: string;
    start: string;
    end?: string;
    registrationLink?: string;
    performers?: string[];
    free?: boolean;
    image?: string;
  },
  base: URL,
): Node {
  return {
    '@type': 'EducationEvent',
    '@id': abs(e.path, base) + '#event',
    name: e.name,
    description: e.description,
    url: abs(e.path, base),
    startDate: e.start,
    ...(e.end ? { endDate: e.end } : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
    location: { '@type': 'VirtualLocation', url: e.registrationLink ?? abs(e.path, base) },
    image: abs(e.image ?? '/og-default.png', base),
    organizer: { '@id': abs('/#organization', base) },
    ...(e.performers?.length ? { performer: e.performers.map((name) => ({ '@type': 'Person', name })) } : {}),
    ...(e.free
      ? {
          isAccessibleForFree: true,
          offers: {
            '@type': 'Offer',
            price: 0,
            priceCurrency: 'INR',
            availability: 'https://schema.org/InStock',
            url: e.registrationLink ?? abs(e.path, base),
          },
        }
      : {}),
    inLanguage: 'en-IN',
  };
}
