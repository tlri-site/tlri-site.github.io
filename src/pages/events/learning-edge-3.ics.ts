// "Add to calendar" file for The Learning Edge 3.0 (works with Google, Outlook and Apple calendars).
import { getEntry } from 'astro:content';
import type { APIContext } from 'astro';
import le from '../../data/learning-edge-3.json';
import site from '../../data/site.json';

const utc = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
// Calendar text: escape \ ; , and new lines, and fold lines at 75 characters.
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const fold = (line: string) => line.match(/.{1,73}/g)!.join('\r\n ');

export async function GET(context: APIContext) {
  const ev = await getEntry('events', '2027-01-23-learning-edge-3');
  if (!ev?.data.endDateTime) throw new Error('learning-edge-3.ics: the event file needs startDateTime and endDateTime.');
  const page = new URL('/events/learning-edge-3/', context.site).href;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${site.shortName}//Events//EN`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:learning-edge-3-2027@${new URL(context.site!).hostname}`,
    `DTSTAMP:${utc('2026-12-17T00:00:00Z')}`,
    `DTSTART:${utc(ev.data.startDateTime)}`,
    `DTEND:${utc(ev.data.endDateTime)}`,
    `SUMMARY:${esc(`${le.name} ${le.edition}: ${le.tagline}`)}`,
    `DESCRIPTION:${esc(`${le.theme}. Free online conference on Microsoft Teams. Register: ${ev.data.registrationLink ?? page}  Details: ${page}`)}`,
    `LOCATION:${esc(le.modeText)}`,
    `URL:${page}`,
    `ORGANIZER;CN=${esc(site.name)}:mailto:${site.email}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].map(fold);
  return new Response(lines.join('\r\n') + '\r\n', {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
}
