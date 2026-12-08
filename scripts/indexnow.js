// Tells IndexNow search engines (Bing, Yandex, Seznam, Naver and others) that the site's pages changed.
// Run after a deploy, from a computer with INDEXNOW_KEY and BASE_URL set the same as production:
//   INDEXNOW_KEY=... BASE_URL=https://www.monthwick.cv npm run indexnow            (every sitemap URL)
//   INDEXNOW_KEY=... BASE_URL=https://www.monthwick.cv npm run indexnow -- /guides  (only these paths)
// Add --dry-run to print the request without sending it.
// The key must already be live at <BASE_URL>/<INDEXNOW_KEY>.txt (served by server/index.js), or engines ignore it.
import { sitemap } from '../server/render.js';

export const KEY_RE = /^[A-Za-z0-9-]{8,128}$/;

export function payload(base, key, paths) {
  const host = new URL(base).host;
  const all = [...sitemap().matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  const urlList = paths.length ? paths.map(p => new URL(p, base).href) : all;
  return { host, key, keyLocation: `${base.replace(/\/$/, '')}/${key}.txt`, urlList };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const key = process.env.INDEXNOW_KEY || '', base = process.env.BASE_URL || '';
  const args = process.argv.slice(2), dry = args.includes('--dry-run'), paths = args.filter(a => a !== '--dry-run');
  if (!KEY_RE.test(key)) { console.error('Set INDEXNOW_KEY: 8 to 128 letters, digits or dashes (e.g. from `openssl rand -hex 16`).'); process.exit(1); }
  if (!/^https:\/\//.test(base)) { console.error('Set BASE_URL to the live https address, e.g. https://www.monthwick.cv'); process.exit(1); }
  const body = payload(base, key, paths);
  if (dry) { console.log(JSON.stringify(body, null, 2)); process.exit(0); }
  const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });
  console.log(`IndexNow: ${r.status} ${r.statusText} for ${body.urlList.length} URLs`);
  if (r.status === 403) console.log(`The key file was not found or did not match. Check ${body.keyLocation} returns the key.`);
  process.exit(r.ok ? 0 : 1);
}
