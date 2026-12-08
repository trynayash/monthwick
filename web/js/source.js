// Where a visit came from, as a coarse channel: "search:google", "ai:chatgpt", "ad:g-runway", "social:x",
// "ref:badge", "site:example.com" or "direct". Only this label is counted, as a daily total: no full
// referrer URLs, no cookies, no identifiers. Shared by the Next pages and the workbench.
const RULES = [
  // AI assistants first: some live on search-engine domains.
  [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, 'ai:chatgpt'], [/(^|\.)perplexity\.ai$/, 'ai:perplexity'], [/(^|\.)claude\.ai$/, 'ai:claude'],
  [/^gemini\.google\.com$/, 'ai:gemini'], [/^(copilot\.microsoft\.com|copilot\.cloud\.microsoft)$/, 'ai:copilot'], [/(^|\.)you\.com$/, 'ai:you'],
  [/(^|\.)phind\.com$/, 'ai:phind'], [/(^|\.)deepseek\.com$/, 'ai:deepseek'], [/(^|\.)meta\.ai$/, 'ai:meta'],
  [/(^|\.)google\.[a-z.]+$/, 'search:google'], [/(^|\.)bing\.com$/, 'search:bing'], [/(^|\.)duckduckgo\.com$/, 'search:duckduckgo'],
  [/^search\.brave\.com$/, 'search:brave'], [/(^|\.)yahoo\.[a-z.]+$/, 'search:yahoo'], [/(^|\.)yandex\.[a-z.]+$/, 'search:yandex'],
  [/(^|\.)ecosia\.org$/, 'search:ecosia'], [/(^|\.)baidu\.com$/, 'search:baidu'], [/(^|\.)naver\.com$/, 'search:naver'],
  [/(^|\.)(x\.com|twitter\.com|t\.co)$/, 'social:x'], [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'social:linkedin'], [/(^|\.)reddit\.com$/, 'social:reddit'],
  [/^news\.ycombinator\.com$/, 'social:hn'], [/(^|\.)(facebook\.com|fb\.com|instagram\.com|threads\.net)$/, 'social:meta'],
  [/(^|\.)producthunt\.com$/, 'social:producthunt'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'social:youtube'], [/(^|\.)bsky\.app$/, 'social:bluesky'],
  [/(^|\.)indiehackers\.com$/, 'social:indiehackers'],
];
const TAG = /^[a-z0-9][a-z0-9._-]{0,39}$/;
export const SOURCE_KEY = /^(direct|(search|ai|social|ad|ref|site):[a-z0-9._-]{1,50})$/;

/** @param {string} referrer document.referrer @param {string} search location.search @param {string} ownHost location.hostname */
export function classify(referrer, search, ownHost) {
  const q = new URLSearchParams(search || '');
  const ref = (q.get('ref') || '').toLowerCase(), utm = (q.get('utm_source') || '').toLowerCase().replace(/^www\./, '');
  if (TAG.test(ref)) return /^g-/.test(ref) ? `ad:${ref}` : `ref:${ref}`;
  if (q.has('gclid') || q.has('gbraid') || q.has('wbraid')) return 'ad:google';
  if (q.has('msclkid')) return 'ad:bing';
  // ChatGPT and some other assistants add utm_source to the links they cite.
  if (utm) { const hit = RULES.find(([re]) => re.test(utm)); if (hit) return hit[1]; if (TAG.test(utm)) return `ref:${utm}`; }
  let host = '';
  try { host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, ''); } catch (e) { return 'direct'; }
  if (!host || host === String(ownHost || '').toLowerCase().replace(/^www\./, '')) return null; // a page view inside the site
  const hit = RULES.find(([re]) => re.test(host));
  return hit ? hit[1] : `site:${host.slice(0, 50)}`;
}

const SS = 'mw.src';
/** Counts the arrival once per browser tab, and returns the tab's channel for later events. */
export function arrival(send) {
  let src = null;
  try { src = sessionStorage.getItem(SS); } catch (e) {}
  if (src) return src;
  src = classify(document.referrer, location.search, location.hostname);
  if (src === null) return 'direct'; // arrived from our own pages before storage worked: do not count twice
  try { sessionStorage.setItem(SS, src); } catch (e) {}
  send('arrival', src);
  return src;
}
export function currentSource() {
  try { return sessionStorage.getItem(SS) || 'direct'; } catch (e) { return 'direct'; }
}
