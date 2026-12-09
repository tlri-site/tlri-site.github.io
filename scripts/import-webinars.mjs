// Step 2 of the webinar import: turn the saved YouTube details into one Markdown file per video.
// Run scripts/fetch-webinars.mjs first. Then: node scripts/import-webinars.mjs
//
// - Theme comes from the six "Pillar" playlists. A video in no pillar gets a suggested theme
//   from its title and description (listed in the report for review).
// - Series comes from the series playlists (Training Nexus, The Learning Edge, Mastery Miles, Our Impact).
// - The summary is the video's own YouTube description, trimmed. Empty descriptions stay empty.
// - Thumbnails are copied onto the site (public/images/webinars/<id>.webp), so pages load nothing
//   from YouTube until the visitor presses play.
// - Approved five-point summaries come from scripts/webinar-key-points.json (keyed by YouTube id).
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

sharp.cache(false);
const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const YT = join(ROOT, '..', 'TLRI-private', 'yt');
const OUT_MD = join(ROOT, 'src', 'content', 'webinars');
const OUT_IMG = join(ROOT, 'public', 'images', 'webinars');
mkdirSync(OUT_MD, { recursive: true });
mkdirSync(OUT_IMG, { recursive: true });

const { playlists, uploads } = JSON.parse(readFileSync(join(YT, 'channel.json'), 'utf8'));
const videoFiles = new Map(readdirSync(join(YT, 'videos')).map((f) => [f.replace(/\.json$/, ''), join(YT, 'videos', f)]));

const THEMES = [
  ['Inclusivity', 'Inclusivity and Wellbeing'],
  ['Assessment', 'Assessment'],
  ['Self-Development', 'Self-Development'],
  ['Teaching and Learning', 'Teaching and Learning'],
  ['Curriculum and Teaching', 'Curriculum and Teaching'],
  ['Technology', 'Technology'],
];
const SERIES = [
  [/training nexus/i, 'Training Nexus'],
  [/learning edge/i, 'The Learning Edge'],
  [/mastery miles|masterclass/i, 'Mastery Miles'],
  [/our impact/i, 'Our Impact'],
];
const themeOf = (title) => THEMES.find(([k]) => title.toLowerCase().includes(k.toLowerCase()))?.[1];
const seriesOf = (title) => SERIES.find(([re]) => re.test(title))?.[1];

// Themes chosen by hand for videos in no pillar playlist (title contains -> theme).
const THEME_OVERRIDES = [
  ["Educator's Toolkit", 'Teaching and Learning'],
  ['Empowered Educator', 'Self-Development'],
];

// Suggested theme for videos in no pillar playlist (for review).
function suggestTheme(text) {
  const t = text.toLowerCase();
  if (/\bai\b|artificial intelligence|tool|digital|tech|canva|geogebra|chatgpt|app\b/.test(t)) return 'Technology';
  if (/assess|rubric|success criteria|feedback|exam|evaluation/.test(t)) return 'Assessment';
  if (/wellbeing|well-being|inclusi|mental|emotion|nlp|mindful|stress|special needs/.test(t)) return 'Inclusivity and Wellbeing';
  if (/leader|habit|mindset|speak|confidence|self|career|personal/.test(t)) return 'Self-Development';
  if (/curriculum|planning|concept|unit plan|framework|nep|ncf/.test(t)) return 'Curriculum and Teaching';
  return 'Teaching and Learning';
}

function curriculaOf(text) {
  const t = text;
  const out = [];
  if (/\bIB\b|\bPYP\b/i.test(t)) out.push('IB PYP');
  if (/cambridge|igcse|a[ -]level/i.test(t)) out.push('Cambridge');
  if (/\bCBSE\b|\bNEP\b|\bNCF\b/i.test(t)) out.push('CBSE');
  if (/early (years|childhood)|kindergarten|\bKG\b|pre-?school|nursery/i.test(t)) out.push('Early Years');
  return out.length ? out : ['General'];
}

function speakersOf(title) {
  // "Topic by Ms Nancy Geetha", "... by Dr. X and Ms Y", "Panel 2 - ..." (none)
  const m = title.match(/\bby\s+(.+)$/i);
  if (!m) return [];
  return m[1]
    .split(/\s*(?:,|&|\band\b)\s*/i)
    .map((s) => s.replace(/^(dr|mr|mrs|ms|prof)\.?\s+/i, (x) => (/^dr/i.test(x) ? 'Dr. ' : '')).replace(/[|–-].*$/, '').trim())
    .filter((s) => /^[A-Z]/.test(s) && s.length <= 40);
}

function summaryOf(description) {
  const clean = (description || '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/#[\w-]+/g, '')
    .replace(/^\s*\d{1,2}:\d{2}.*$/gm, '') // chapter timestamps
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return '';
  const sentences = clean.match(/[^.!?]+[.!?]+(\s|$)/g) || [clean];
  let out = '';
  for (const s of sentences) {
    if ((out + s).length > 320) break;
    out += s;
  }
  out = (out || clean.slice(0, 300)).trim();
  return out.replace(/\s+([.,!?])/g, '$1');
}

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');

const yaml = (v) => JSON.stringify(v);
const readFront = (file) => {
  if (!existsSync(file)) return {};
  const text = readFileSync(file, 'utf8');
  const keep = {};
  for (const key of ['approvedSummary', 'keyPoints']) {
    const line = text.split('\n').find((l) => l.startsWith(`${key}: `));
    if (line) keep[key] = JSON.parse(line.slice(key.length + 2));
  }
  return keep;
};

// Approved five-point summaries (scripts/webinar-key-points.json, written by apply-approved-drafts.py).
const pointsFile = join(here, 'webinar-key-points.json');
const approvedPoints = existsSync(pointsFile) ? JSON.parse(readFileSync(pointsFile, 'utf8')) : {};

const ids = [...new Set([...uploads, ...playlists.flatMap((p) => p.videos)])];
const report = { written: 0, missingDetails: [], suggestedTheme: [], noDescription: 0 };
const used = new Set();

for (const id of ids) {
  const file = videoFiles.get(id);
  if (!file) {
    report.missingDetails.push(id);
    continue;
  }
  const v = JSON.parse(readFileSync(file, 'utf8'));
  const inLists = playlists.filter((p) => p.videos.includes(id));
  const pillar = inLists.map((p) => themeOf(p.title)).find(Boolean);
  const series = inLists.map((p) => seriesOf(p.title)).find(Boolean);
  const isImpact = series === 'Our Impact';
  const override = THEME_OVERRIDES.find(([k]) => v.title.replace(/\s+/g, ' ').includes(k))?.[1];
  const theme = pillar || (isImpact ? undefined : override || suggestTheme(`${v.title} ${v.description}`));
  if (!pillar && !isImpact) report.suggestedTheme.push(`${theme}: ${v.title}`);

  let slug = slugify(v.title) || id.toLowerCase();
  if (used.has(slug)) slug = `${slug}-${id.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  used.add(slug);

  // Thumbnail, copied onto the site.
  const thumb = join(OUT_IMG, `${id}.webp`);
  if (!existsSync(thumb)) {
    for (const size of ['maxresdefault', 'sddefault', 'hqdefault']) {
      const res = await fetch(`https://i.ytimg.com/vi/${id}/${size}.jpg`);
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      const img = await sharp(buf).resize({ width: 960, height: 540, fit: 'cover' }).webp({ quality: 78 }).toBuffer();
      writeFileSync(thumb, img);
      break;
    }
  }

  const date = `${v.upload_date.slice(0, 4)}-${v.upload_date.slice(4, 6)}-${v.upload_date.slice(6, 8)}`;
  const summary = summaryOf(v.description);
  if (!summary) report.noDescription++;
  const mdFile = join(OUT_MD, `${slug}.md`);
  const kept = readFront(mdFile);

  const front = [
    '---',
    `title: ${yaml(v.title.replace(/\s+/g, ' ').replace(/\s+([,:])/g, '$1').replace(/[\s,;:]+$/, '').trim())}`,
    `date: ${date}`,
    `youtubeId: ${yaml(id)}`,
    theme ? `theme: ${yaml(theme)}` : null,
    series ? `series: ${yaml(series)}` : null,
    `curriculum: ${yaml(curriculaOf(`${v.title} ${v.description}`))}`,
    `speakers: ${yaml(speakersOf(v.title))}`,
    `summary: ${yaml(summary)}`,
    kept.approvedSummary ? `approvedSummary: ${yaml(kept.approvedSummary)}` : null,
    `keyPoints: ${yaml(approvedPoints[id] ?? kept.keyPoints ?? [])}`,
    v.duration ? `duration: ${Math.round(v.duration)}` : null,
    `thumbnail: ${yaml(existsSync(thumb) ? `/images/webinars/${id}.webp` : '')}`,
    '---',
    '',
  ].filter((l) => l !== null);
  writeFileSync(mdFile, front.join('\n'));
  report.written++;
}

writeFileSync(join(YT, 'import-report.json'), JSON.stringify(report, null, 2));
console.log(
  `Wrote ${report.written} webinar pages. No YouTube description: ${report.noDescription}. ` +
    `Themes suggested (not in a pillar playlist): ${report.suggestedTheme.length}. Missing details: ${report.missingDetails.length}.`,
);
if (report.missingDetails.length) console.log('Missing details (retry fetch-webinars.mjs later):', report.missingDetails.join(', '));
