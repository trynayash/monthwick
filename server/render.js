// Server-rendered HTML: the app shell with per-page meta tags, public passport pages, and small notice pages.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { passCard, CONFIG } from '../web/js/core.js';
import { TOOLS, CATS } from '../web/js/tools.js';

const WEB = resolve(/*turbopackIgnore: true*/ 'web') + '/'; // relative to the project root, so it also works when bundled
const DEV = process.env.NODE_ENV !== 'production';
let indexCache = null;
const indexHtml = () => (DEV || !indexCache) ? (indexCache = readFileSync(WEB + 'index.html', 'utf8')) : indexCache;
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CONTACT = () => process.env.CONTACT_EMAIL || CONFIG.contactEmail;
const BASE = () => (process.env.BASE_URL || 'http://localhost:8787').replace(/\/$/, '');

/** The app page with server mode switched on and meta tags for the given route. */
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const FAQ_RE = /<details><summary>([^<]+)<\/summary><p>([^<]+)<\/p><\/details>/g;
function homeLd() {
  const faq = [...indexHtml().matchAll(FAQ_RE)].map(m => ({ '@type': 'Question', name: m[1], acceptedAnswer: { '@type': 'Answer', text: m[2] } }));
  return ld({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': BASE() + '/#org', name: 'Monthwick', url: BASE() + '/', logo: BASE() + '/icon.png' },
    { '@type': 'WebSite', '@id': BASE() + '/#site', name: 'Monthwick', url: BASE() + '/', publisher: { '@id': BASE() + '/#org' } },
    appLd({ name: 'Monthwick', url: BASE() + '/', description: 'A free workbench for founders: 24 tools on one set of numbers. Runway, default alive, round planning and a shareable Startup Passport.' }),
    ...(faq.length ? [{ '@type': 'FAQPage', mainEntity: faq }] : [])
  ] });
}
const appLd = ({ name, url, description }) => ({ '@type': 'WebApplication', name, url, description, applicationCategory: 'BusinessApplication', operatingSystem: 'Any (web browser)', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, isAccessibleForFree: true, publisher: { '@id': BASE() + '/#org' } });

export function appPage({ path = '/', title, description, image = '/og/default.png', extra = '' } = {}) {
  let h = indexHtml()
    .replace('<html lang="en">', `<html lang="en" data-server="1" data-contact="${esc(CONTACT())}">`)
    .replace(/(href|src)="(css|js|fonts)\//g, '$1="/$2/')
    .replace('<!--HEAD-->', `<link rel="canonical" href="${esc(BASE() + path)}">\n<meta property="og:url" content="${esc(BASE() + path)}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n${path === '/' ? homeLd() : extra}`)
    .replace(/content="\/og\/default\.png"/, `content="${esc(BASE() + image)}"`);
  if (title) h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`).replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`);
  if (description) h = h.replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`).replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`);
  return h;
}
export function toolPage(t) {
  return appPage({ path: `/tools/${t.id}`, title: `${t.name}: free founder tool · Monthwick`, description: `${t.desc} Free, no sign-up, runs in your browser. Part of Monthwick's 24 connected founder tools.`, image: `/og/tool/${t.id}.png`,
    extra: ld({ '@context': 'https://schema.org', ...appLd({ name: `${t.name} · Monthwick`, url: `${BASE()}/tools/${t.id}`, description: t.desc }), publisher: { '@type': 'Organization', name: 'Monthwick', url: BASE() + '/' } }) });
}

const MARK_SVG = '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="5" fill="#0a0a0b"/><path d="M12 11.6v6.9M7.5 18.5h9" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="square"/><rect x="10.1" y="5.1" width="3.8" height="3.8" rx=".6" fill="#ff4f00" transform="rotate(45 12 7)"/></svg>';
function shell({ title, description = '', image, path, body, noindex = false }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website"><meta property="og:site_name" content="Monthwick"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
${image ? `<meta property="og:image" content="${esc(BASE() + image)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">` : ''}
${path ? `<meta property="og:url" content="${esc(BASE() + path)}"><link rel="canonical" href="${esc(BASE() + path)}">` : ''}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect x='1' y='1' width='22' height='22' rx='5' fill='%230a0a0b'/%3E%3Cpath d='M12 11.6v6.9M7.5 18.5h9' stroke='%23fff' stroke-width='2.2' fill='none'/%3E%3Crect x='10.1' y='5.1' width='3.8' height='3.8' fill='%23ff4f00' transform='rotate(45 12 7)'/%3E%3C/svg%3E">
<link rel="apple-touch-icon" href="/icon.png"><link rel="stylesheet" href="/css/site.css"></head><body><div class="pview" style="position:static;min-height:100vh"><div class="inner"><div class="row"><a class="brand" href="/">${MARK_SVG}Monthwick</a><a class="btn sm ghost" href="/app">Open the workbench</a></div>${body}</div></div></body></html>`;
}

export function passportPage(p) {
  const d = p.data, name = d.n || 'A startup';
  const desc = [d.o, d.a === 1 ? 'Default alive.' : d.a === 0 ? null : null].filter(Boolean).join(' ') || 'Startup Passport on Monthwick.';
  return shell({
    title: `${name} · Startup Passport`, description: desc, image: `/og/p/${p.slug}.png?v=${encodeURIComponent(p.updated_at)}`, path: `/p/${p.slug}`, noindex: true,
    body: `${passCard(d)}<div class="panel cta"><h3>Founders: make yours in sixty seconds.</h3><p>Monthwick is a free founder workbench: runway, default alive, round planning, outreach and a passport like this one. No sign-up. Your numbers stay in your browser.</p><a class="btn acc" href="/tools/passport">Build my passport, free <span class="ar">→</span></a></div><p class="mut small" style="text-align:center">Numbers are shared by the founder and not checked by Monthwick. Viewed ${Number(p.views || 0) + 1} times.</p>`
  });
}

/** A shared "wick": months of runway and the verdict, with no other numbers. The link carries everything; nothing is stored. */
export function parseWick(code) {
  const m = /^(\d{1,2}(?:\.\d)?|inf)-(alive|dead)$/.exec(String(code || ''));
  if (!m || (m[1] === 'inf' && m[2] === 'dead')) return null;
  return { code: m[0], months: m[1] === 'inf' ? Infinity : Number(m[1]), state: m[2] };
}
export function wickPage(w) {
  const inf = w.months === Infinity, alive = w.state === 'alive';
  const head = inf ? 'Not burning cash' : `${w.months.toFixed(1)} months of wick`;
  const verdict = inf ? 'Profitable' : alive ? 'Default alive' : 'Default dead';
  const line = inf ? 'Revenue covers spend. This founder raises when it suits them, not when the bank says so.' : alive ? 'At today\'s growth, revenue passes spend before the cash runs out.' : 'At today\'s growth, the cash runs out before revenue catches spend. There is still time to change it.';
  return shell({
    title: `${head}. ${verdict}. · Monthwick`, description: `A founder shared their runway: ${head.toLowerCase()}, ${verdict.toLowerCase()}. How many months are on yours? Free, no sign-up.`, image: `/og/w/${w.code}.png`, path: `/w/${w.code}`, noindex: true,
    body: `<div class="wcard ${w.state}"><span class="eyebrow"><span class="dot"></span>A founder's runway</span><b>${esc(inf ? 'Not burning' : w.months.toFixed(1))}</b>${inf ? '' : '<span>months of wick left</span>'}<i class="stamp ${w.state}"><i></i>${esc(verdict)}</i><p>${line}</p></div>
<div class="panel cta"><h3>How many months are on yours?</h3><p>Type four numbers and Monthwick shows your runway, whether you are default alive, the date to start raising and your next three moves. Free, no sign-up, and your numbers stay in your browser.</p><a class="btn acc" href="/?ref=wick">Measure my wick <span class="ar">→</span></a></div><p class="mut small" style="text-align:center">Shared by a founder. This link holds only the two figures above.</p>`
  });
}

export function noticePage(title, text, { status = 'ok', cta = ['/app', 'Open the workbench'] } = {}) {
  return shell({ title: `${title} · Monthwick`, noindex: true, body: `<div class="panel cta"><span class="tag ${status === 'ok' ? 'alive' : 'dead'}"><i></i>${status === 'ok' ? 'Done' : 'Not found'}</span><h3 style="margin-top:14px">${esc(title)}</h3><p>${text}</p><a class="btn" href="${esc(cta[0])}">${esc(cta[1])} <span class="ar">→</span></a></div>` });
}

export function sitemap() {
  const urls = ['/', '/app', '/sponsors', '/work', '/stats', ...TOOLS.map(t => `/tools/${t.id}`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${esc(BASE() + u)}</loc><changefreq>${u === '/' ? 'daily' : 'weekly'}</changefreq><priority>${u === '/' ? '1.0' : u === '/app' ? '0.6' : '0.8'}</priority></url>`).join('\n')}\n</urlset>\n`;
}
export const robots = () => `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /p/\nSitemap: ${BASE()}/sitemap.xml\n`;
export { TOOLS, CATS };
