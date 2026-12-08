// The Google Ads plan (marketing/google-ads/plan.js) must import cleanly into Google Ads Editor and
// send every click to a real page with a ref tag the admin can count (web/js/source.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAMPAIGNS, NEGATIVES, SITE } from '../marketing/google-ads/plan.js';
import { files, finalUrl } from '../scripts/google-ads.js';
import { TOOLS } from '../web/js/tools.js';
import { classify } from '../web/js/source.js';

const groups = CAMPAIGNS.flatMap(c => c.groups.map(g => ({ c, g })));
const BANNED = /guarantee|#1|number one|best\b|risk[- ]free|get funded|approved/i;

test('ad copy fits Google limits and makes no promises', () => {
  for (const { g } of groups) {
    assert.ok(g.headlines.length >= 3 && g.headlines.length <= 15, `${g.name}: 3–15 headlines`);
    assert.ok(g.descriptions.length >= 2 && g.descriptions.length <= 4, `${g.name}: 2–4 descriptions`);
    for (const h of g.headlines) assert.ok(h.length <= 30, `${g.name} headline "${h}" is ${h.length} chars`);
    for (const d of g.descriptions) assert.ok(d.length <= 90, `${g.name} description "${d}" is ${d.length} chars`);
    for (const p of g.paths) assert.ok(p.length <= 15 && /^[a-z0-9-]+$/.test(p), `${g.name} path "${p}"`);
    assert.equal(new Set(g.headlines).size, g.headlines.length, `${g.name}: duplicate headline`);
    for (const t of [...g.headlines, ...g.descriptions]) assert.doesNotMatch(t, BANNED, `${g.name}: "${t}"`);
  }
});

test('every final URL is a real page and is counted as its ad group', () => {
  const pages = new Set(['/', ...TOOLS.map(t => `/tools/${t.id}`)]);
  const refs = new Set();
  for (const { g } of groups) {
    assert.ok(pages.has(g.path), `${g.name} lands on ${g.path}`);
    assert.ok(finalUrl(g).startsWith(SITE + g.path + '?ref='));
    assert.equal(classify('https://www.google.com/', '?ref=' + g.ref, 'www.monthwick.cv'), `ad:${g.ref}`);
    assert.ok(!refs.has(g.ref), `ref ${g.ref} reused`); refs.add(g.ref);
  }
});

test('no keyword is bought twice, and negatives do not block our own keywords', () => {
  const seen = new Set();
  for (const { c, g } of groups) for (const [k, m] of g.keywords) {
    assert.ok(['Exact', 'Phrase', 'Broad'].includes(m));
    const id = `${k}|${m}`; assert.ok(!seen.has(id), `${k} (${m}) appears twice (${c.name} / ${g.name})`); seen.add(id);
    for (const n of NEGATIVES) assert.ok(!` ${k} `.includes(` ${n} `), `negative "${n}" blocks keyword "${k}"`);
  }
});

test('the exported CSV files are current and every row is paused', () => {
  for (const [name, body] of Object.entries(files())) {
    assert.equal(readFileSync(new URL(`../marketing/google-ads/${name}`, import.meta.url), 'utf8'), body, `${name} is stale: run npm run ads:export`);
  }
  const f = files();
  for (const name of ['campaigns.csv', 'ad-groups.csv', 'ads.csv']) for (const line of f[name].trim().split('\n').slice(1)) assert.match(line, /,Paused,/, `${name}: ${line.slice(0, 60)}`);
});
