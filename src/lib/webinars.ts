import { getCollection, type CollectionEntry } from 'astro:content';

export type Webinar = CollectionEntry<'webinars'>;

export const webinarUrl = (w: Webinar) => `/webinars/${w.id}/`;

export async function allWebinars() {
  return (await getCollection('webinars')).sort((a, b) => +b.data.date - +a.data.date);
}

export function webinarDate(w: Webinar) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(w.data.date);
}

// "1 hr 5 min", "48 min"
export function durationLabel(seconds?: number) {
  if (!seconds) return '';
  const m = Math.round(seconds / 60);
  return m >= 60 ? `${Math.floor(m / 60)} hr ${m % 60} min` : `${m} min`;
}

// ISO 8601 duration for structured data, e.g. PT48M10S
export function isoDuration(seconds?: number) {
  if (!seconds) return undefined;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.round(seconds % 60);
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s ? `${s}S` : ''}` || 'PT0S';
}

export const watchUrl = (w: Webinar) => `https://www.youtube.com/watch?v=${w.data.youtubeId}`;

export function relatedWebinars(w: Webinar, all: Webinar[], count = 3) {
  return all
    .filter((x) => x.id !== w.id)
    .map((x) => ({
      x,
      score: (x.data.theme && x.data.theme === w.data.theme ? 3 : 0) + (x.data.series && x.data.series === w.data.series ? 2 : 0),
    }))
    .sort((a, b) => b.score - a.score || +b.x.data.date - +a.x.data.date)
    .slice(0, count)
    .map((r) => r.x);
}
