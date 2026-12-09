// Step 1 of the webinar import: read the TLRI YouTube channel with yt-dlp (free, no API key).
// Saves raw details to ../TLRI-private/yt/ (outside this public repository).
// Usage: node scripts/fetch-webinars.mjs            (videos already saved are skipped)
//        node scripts/fetch-webinars.mjs --refresh  (fetch everything again)
// Needs: python -m pip install --user yt-dlp
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, '..', '..', 'TLRI-private', 'yt');
const VIDEOS = join(OUT, 'videos');
const CHANNEL = 'https://www.youtube.com/@TipsLearningResearchInstitute';
const refresh = process.argv.includes('--refresh');
mkdirSync(VIDEOS, { recursive: true });

const ytdlp = (args) =>
  execFileSync('python', ['-m', 'yt_dlp', '--no-warnings', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

// 1. Playlists and the videos in each.
const playlistsTab = JSON.parse(ytdlp(['-J', '--flat-playlist', `${CHANNEL}/playlists`]));
const playlists = [];
for (const p of playlistsTab.entries) {
  const pl = JSON.parse(ytdlp(['-J', '--flat-playlist', `https://www.youtube.com/playlist?list=${p.id}`]));
  playlists.push({ id: p.id, title: p.title, videos: pl.entries.map((e) => e.id) });
  console.log(`Playlist: ${p.title} (${pl.entries.length})`);
}

// 2. Every public upload on the channel.
const uploads = JSON.parse(ytdlp(['-J', '--flat-playlist', `${CHANNEL}/videos`])).entries.map((e) => e.id);
writeFileSync(join(OUT, 'channel.json'), JSON.stringify({ playlists, uploads }, null, 1));

// 3. Details of each video (title, date, description, length).
const ids = [...new Set([...uploads, ...playlists.flatMap((p) => p.videos)])];
let fetched = 0, skipped = 0, failed = 0;
for (const id of ids) {
  const file = join(VIDEOS, `${id}.json`);
  if (existsSync(file) && !refresh) { skipped++; continue; }
  try {
    const v = JSON.parse(ytdlp(['-j', '--skip-download', `https://www.youtube.com/watch?v=${id}`]));
    const keep = { id: v.id, title: v.title, upload_date: v.upload_date, description: v.description, duration: v.duration, chapters: v.chapters ?? null, availability: v.availability };
    writeFileSync(file, JSON.stringify(keep, null, 1));
    fetched++;
  } catch (e) {
    console.error(`FAILED ${id}: ${String(e.message).split('\n')[0]}`);
    failed++;
  }
}
console.log(`Videos: ${ids.length} (fetched ${fetched}, already saved ${skipped}, failed ${failed}). Saved to ${OUT}`);
