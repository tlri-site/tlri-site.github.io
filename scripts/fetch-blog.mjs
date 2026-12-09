// Step 1 of the blog import: download each post from the live WordPress site, one by one.
// Raw copies go to ../TLRI-private/wp/raw/ (outside this public repository).
// Usage: node scripts/fetch-blog.mjs            fetch posts not yet saved
//        node scripts/fetch-blog.mjs --refresh  fetch every post again
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const RAW = join(here, '..', '..', 'TLRI-private', 'wp', 'raw');
const API = 'https://public-api.wordpress.com/rest/v1.1/sites/tlriindia.com/posts/slug:';
const FIELDS = 'ID,date,modified,title,URL,excerpt,content,featured_image,tags,categories';
const refresh = process.argv.includes('--refresh');

mkdirSync(RAW, { recursive: true });
const posts = JSON.parse(readFileSync(join(here, 'blog-posts.json'), 'utf8'));
let fetched = 0, skipped = 0, failed = 0;

for (const post of posts) {
  const slug = post.source || post.address.split("/").filter(Boolean).pop();
  const file = join(RAW, `${slug}.json`);
  if (existsSync(file) && !refresh) { skipped++; continue; }
  const res = await fetch(`${API}${encodeURIComponent(slug)}?fields=${FIELDS}`);
  const data = await res.json();
  if (!res.ok || data.error) {
    console.error(`FAILED row ${post.row}: ${slug} (${data.error || res.status})`);
    failed++;
    continue;
  }
  if (!data.URL.endsWith(post.address)) console.warn(`NOTE row ${post.row}: live address is ${data.URL}`);
  writeFileSync(file, JSON.stringify(data, null, 1));
  fetched++;
  await new Promise((r) => setTimeout(r, 300)); // be gentle with the old site
}
console.log(`Fetched ${fetched}, already saved ${skipped}, failed ${failed}. Raw files: ${RAW}`);
if (failed) process.exit(1);
