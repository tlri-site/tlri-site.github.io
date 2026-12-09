import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

// Posts keep their old address exactly: /YYYY/MM/DD/slug/ (PRD F6, CLAUDE.md rule 4).
export function postParts(post: Post) {
  const d = post.data.date;
  return {
    year: String(d.getUTCFullYear()),
    month: String(d.getUTCMonth() + 1).padStart(2, '0'),
    day: String(d.getUTCDate()).padStart(2, '0'),
    slug: post.data.slug,
  };
}

export function postUrl(post: Post) {
  const p = postParts(post);
  return `/${p.year}/${p.month}/${p.day}/${p.slug}/`;
}

export function postDate(post: Post) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(post.data.date);
}

export function readingMinutes(post: Post) {
  const words = (post.body ?? '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export async function allPosts() {
  return (await getCollection('blog')).sort((a, b) => +b.data.date - +a.data.date);
}

// Related posts: shared theme counts most, then shared curriculum, then the newest.
export function relatedPosts(post: Post, all: Post[], count = 3) {
  return all
    .filter((p) => p.id !== post.id)
    .map((p) => {
      const theme = p.data.theme.filter((t) => post.data.theme.includes(t)).length;
      const cur = p.data.curriculum.filter((c) => c !== 'General' && post.data.curriculum.includes(c)).length;
      const aud = p.data.audience.filter((a) => post.data.audience.includes(a)).length;
      return { p, score: theme * 3 + cur * 2 + aud };
    })
    .sort((a, b) => b.score - a.score || +b.p.data.date - +a.p.data.date)
    .slice(0, count)
    .map((x) => x.p);
}
