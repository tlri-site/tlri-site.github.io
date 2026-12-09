// Download the English captions of each webinar (YouTube's own or automatic) and turn them into
// plain text, so summaries can be drafted from what was actually said.
// Saves to ../TLRI-private/yt/captions/<id>.txt (outside this public repository).
// Usage: node scripts/fetch-webinar-captions.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const OUT = join(ROOT, '..', 'TLRI-private', 'yt', 'captions');
mkdirSync(OUT, { recursive: true });

const ids = readdirSync(join(ROOT, 'src', 'content', 'webinars'))
  .filter((f) => f.endsWith('.md'))
  .map((f) => readFileSync(join(ROOT, 'src', 'content', 'webinars', f), 'utf8').match(/^youtubeId: "([^"]+)"/m)?.[1])
  .filter(Boolean);

// VTT -> plain text. Automatic captions repeat each line as it scrolls, so drop repeats.
function vttToText(vtt) {
  const out = [];
  let last = '';
  for (const raw of vtt.split(/\r?\n/)) {
    const line = raw.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
    if (!line || line === 'WEBVTT' || /^(Kind|Language):/.test(line) || /-->/.test(line) || /^\d+$/.test(line)) continue;
    if (line === last) continue;
    out.push(line);
    last = line;
  }
  return out.join(' ').replace(/\s+/g, ' ').trim();
}

let saved = 0, none = 0, failed = 0;
for (const id of ids) {
  const txt = join(OUT, `${id}.txt`);
  if (existsSync(txt)) { saved++; continue; }
  try {
    execFileSync('python', ['-m', 'yt_dlp', '--no-warnings', '--skip-download', '--write-subs', '--write-auto-subs', '--sub-langs', 'en-orig,en,en-IN,en-GB,en-US', '--sub-format', 'vtt', '-o', join(OUT, '%(id)s.%(ext)s'), `https://www.youtube.com/watch?v=${id}`], { stdio: 'pipe' });
  } catch {
    failed++;
    continue;
  }
  const vtts = readdirSync(OUT).filter((f) => f.startsWith(`${id}.`) && f.endsWith('.vtt'));
  const pick = vtts.find((f) => f.includes('.en-orig.')) ?? vtts.find((f) => /\.en(-\w+)?\.vtt$/.test(f)) ?? vtts[0];
  if (!pick) { none++; continue; }
  writeFileSync(txt, vttToText(readFileSync(join(OUT, pick), 'utf8')));
  for (const f of vtts) rmSync(join(OUT, f));
  saved++;
}
console.log(`Captions: ${saved} saved, ${none} with no English captions, ${failed} failed. Folder: ${OUT}`);
