// One-time setup, run by Madan from this folder:  node set-secrets.mjs
// Reads the /shortlinks/ password from C:\Claude_Projects\TLRI-private\shortlinks-settings.json ("admin_password"),
// which is outside this public repository, then stores in Cloudflare:
//   ADMIN_PASSWORD  the password itself (checked on every change)
//   VIEWER_KEY      the AES key the list page is encrypted with: PBKDF2-SHA256(password, VIEWER_SALT, VIEWER_ITERATIONS)
// Nothing is printed or written to disk. GITHUB_TOKEN is set separately (see README.md).
// Run it again after changing the password, then ask Claude Code to run `rebuild`.
import { webcrypto as crypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SETTINGS = new URL('../../../TLRI-private/shortlinks-settings.json', import.meta.url);
const HERE = fileURLToPath(new URL('.', import.meta.url));

let settings;
try {
  settings = JSON.parse(readFileSync(SETTINGS, 'utf8'));
} catch (e) {
  console.error(`Cannot read ${fileURLToPath(SETTINGS)}: ${e.message}`);
  process.exit(1);
}
const password = String(settings.admin_password || '');
if (!password || password === 'CHANGE-ME') {
  console.error('Choose a password first: put it in "admin_password" in ' + fileURLToPath(SETTINGS));
  process.exit(1);
}
if (password.length < 12) {
  console.error('Use a longer password (at least 12 characters; four unrelated words work well).');
  process.exit(1);
}

const toml = readFileSync(new URL('./wrangler.toml', import.meta.url), 'utf8');
const salt = toml.match(/^VIEWER_SALT = "([^"]+)"/m)[1];
const iterations = Number(toml.match(/^VIEWER_ITERATIONS = "(\d+)"/m)[1]);

const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: Buffer.from(salt, 'base64'), iterations, hash: 'SHA-256' }, base, 256);
const viewerKey = Buffer.from(bits).toString('base64');

for (const [name, value] of [['ADMIN_PASSWORD', password], ['VIEWER_KEY', viewerKey]]) {
  const r = spawnSync('npx', ['wrangler', 'secret', 'put', name], { cwd: HERE, input: value, stdio: ['pipe', 'inherit', 'inherit'], shell: true });
  if (r.status !== 0) process.exit(r.status || 1);
}
console.log('\nADMIN_PASSWORD and VIEWER_KEY are set for the tlri-shortlinks worker.');
