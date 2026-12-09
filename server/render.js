// Server-rendered HTML: the app shell with per-page meta tags, public passport pages, and small notice pages.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { passCard, CONFIG, needG, BLANK, RAISE_DAYS_DEFAULT } from '../web/js/core.js';
import { TOOLS, CATS } from '../web/js/tools.js';
import { GUIDES } from '../web/js/guides.js';
import { THEME_BOOT, THEME_TOGGLE_HTML } from '../web/js/theme.js';

// Before anything paints: the saved or system theme on <html> (web/js/theme.js), and the switch's styles.
const THEME_HEAD = `<script>${THEME_BOOT}</script>`;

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

/** The date the tool guides were last reviewed. Shown on each page and used as the sitemap lastmod. */
export const GUIDES_UPDATED = '2026-12-08';

export function appPage({ path = '/', title, description, image = '/og/default.png', extra = '', robots = '', body = '' } = {}) {
  let h = indexHtml()
    .replace('<html lang="en">', `<html lang="en" data-server="1" data-contact="${esc(CONTACT())}">`)
    .replace('<head>', '<head>' + THEME_HEAD)
    .replace(/(href|src)="(css|js|fonts)\//g, '$1="/$2/')
    .replace('<!--HEAD-->', `<link rel="canonical" href="${esc(BASE() + path)}">\n<meta property="og:url" content="${esc(BASE() + path)}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n${robots ? `<meta name="robots" content="${robots}">\n` : ''}${path === '/' ? homeLd() : extra}`)
    .replace(/content="\/og\/default\.png"/, `content="${esc(BASE() + image)}"`);
  if (title) h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`).replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`);
  if (description) h = h.replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`).replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`);
  if (path !== '/') {
    // Workbench routes open straight into the app, so the old landing markup (#site) is left out entirely: no
    // flash before the script runs, no duplicate copy of the landing page, a smaller page. Until the script
    // draws the workbench, #app holds a skeleton of it, so the first paint already has the final layout. The
    // skeleton is hidden from screen readers and, without JavaScript, from everyone: those readers get the guide.
    const start = h.indexOf('<div id="site">'), end = h.indexOf('<div id="app" hidden></div>');
    if (start < 0 || end < start) throw new Error('index.html no longer has #site followed by #app');
    h = h.slice(0, start) + `<div id="app">${skeleton()}<noscript><style>.shell.boot{display:none}</style></noscript></div>` + body + h.slice(end + '<div id="app" hidden></div>'.length);
    h = h.replace('<a class="skip" href="#main">', '<a class="skip" href="#app">');
  }
  return h;
}

// The workbench's outline in grey blocks: sidebar, top bar, a heading, four figures and a chart. The script
// replaces it on its first render (web/js/app.js renderApp). Widths vary so it reads as text, not a grid.
let skel = '';
const skeleton = () => skel || (skel = (() => {
  const sk = (w, h = 10, x = '') => `<i class="sk${x}" style="width:${w};height:${h}px"></i>`;
  const links = [62, 48, 70, 55, 66, 44, 58, 72, 50, 64, 46, 60].map(w => sk(w + '%', 10, ' sl')).join('');
  return `<div class="shell boot" aria-hidden="true"><aside class="side"><div class="head"><span class="brand">${MARK_SVG}Monthwick</span></div>`
    + `<div class="ws"><span class="av sk"></span><div>${sk('70%', 10)}${sk('45%', 8)}</div></div><nav>${links}</nav></aside>`
    + `<div class="main"><div class="top">${sk('140px', 10)}</div><div class="page">`
    + `<div class="ph"><div style="flex:1;width:100%">${sk('90px', 9)}${sk('min(380px,70%)', 26, ' gap')}${sk('min(520px,90%)', 11, ' gap')}</div></div>`
    + `<div class="sk-grid">${('<div class="sk-card">' + sk('40%', 9) + sk('60%', 22, ' gap') + '</div>').repeat(4)}</div>`
    + `<div class="sk-card sk-chart">${sk('30%', 10)}<i class="sk sk-area"></i></div></div></div></div>`;
})());

const cleanTitle = t => t.replace(/ · Monthwick$/, '');
const p = s => `<p>${esc(s)}</p>`;

/** The readable half of a tool page: what it does, how it is calculated, an example, and questions. */
export function guideHtml(t) {
  const g = GUIDES[t.id]; if (!g) return '';
  const url = `/tools/${t.id}`;
  const sec = (id, h, inner) => inner ? `<section aria-labelledby="g-${id}"><h2 id="g-${id}">${esc(h)}</h2>${inner}</section>` : '';
  const dl = rows => `<dl class="g-dl">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  const related = (g.related || []).map(id => TOOLS.find(x => x.id === id)).filter(Boolean);
  return `<article class="guide" id="guide" data-tool="${esc(t.id)}" aria-labelledby="g-title">
<nav class="g-crumbs" aria-label="Breadcrumb"><a href="/">Monthwick</a><i>/</i><a href="/tools">Tools</a><i>/</i><span>${esc(CATS[t.cat])}</span><i>/</i><b aria-current="page">${esc(t.short)}</b></nav>
<header><span class="eyebrow"><span class="dot"></span>Free ${esc(CATS[t.cat].toLowerCase())} tool · No sign-up</span><h1 id="g-title">${esc(g.h1)}</h1>${p(g.lead)}
<noscript><p class="g-note">The calculator needs JavaScript. The method and a worked example are below.</p></noscript></header>
${sec('how', g.formula ? 'How it is calculated' : 'What you get', dl(g.formula || g.steps || []))}
${g.example ? sec('ex', 'Worked example', `<p class="g-setup"><b>${esc(EXAMPLE_LABEL)}:</b> ${esc(g.example.setup)}</p><ol>${g.example.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ol><p class="g-take">${esc(g.example.takeaway)}</p>`) : ''}
${g.read && g.read.length ? sec('read', 'How to read the result', dl(g.read)) : ''}
${sec('faq', 'Questions', g.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary>${p(a)}</details>`).join(''))}
${sec('rel', 'Uses the same numbers', `<p>Enter your numbers once and every Monthwick tool picks them up. These are the closest to ${esc(t.short.toLowerCase())}:</p><ul class="g-rel">${related.map(r => `<li><a href="/tools/${r.id}"><b>${esc(r.name)}</b><span>${esc(r.desc)}</span></a></li>`).join('')}</ul><p><a href="/tools">All 24 free founder tools <span class="ar">→</span></a></p>`)}
${g.reading ? sec('more', 'Further reading', `<ul>${g.reading.map(([n, u]) => `<li><a href="${esc(u)}">${esc(n)}</a></li>`).join('')}</ul>`) : ''}
<footer class="g-foot">${g.sources.length ? `<p><b>Sources:</b> ${g.sources.map(([n, u]) => `<a href="${esc(u)}" rel="noopener">${esc(n)}</a>`).join('; ')}.</p>` : ''}
<p>Monthwick is a free planning tool, not financial, legal or tax advice. Your numbers stay in your browser. <a href="/methodology#${esc(t.id)}">Methodology</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · Reviewed ${esc(fmtDay(GUIDES_UPDATED))} · <a href="${esc(url)}">${esc(BASE().replace(/^https?:\/\//, '') + url)}</a></p></footer>
</article>`;
}
const EXAMPLE_LABEL = 'Example';
const fmtDay = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function toolPage(t) {
  const g = GUIDES[t.id], url = `${BASE()}/tools/${t.id}`;
  const title = g ? `${g.title} | Monthwick` : `${t.name}: free founder tool · Monthwick`;
  const description = g ? g.desc : `${t.desc} Free, no sign-up, runs in your browser. Part of Monthwick's 24 connected founder tools.`;
  const graph = [
    { ...appLd({ name: g ? cleanTitle(g.h1) : t.name, url, description: g ? g.lead : t.desc }), '@id': url + '#app', applicationSubCategory: CATS[t.cat] + ' calculator', inLanguage: 'en', dateModified: GUIDES_UPDATED, ...(g ? { keywords: g.kw } : {}) },
    { '@type': 'BreadcrumbList', itemListElement: [['Monthwick', BASE() + '/'], ['Tools', BASE() + '/tools'], [t.name, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    ...(g ? [{ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : [])
  ];
  return appPage({ path: `/tools/${t.id}`, title, description, image: `/og/tool/${t.id}.png`, body: guideHtml(t),
    extra: ld({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Organization', '@id': BASE() + '/#org', name: 'Monthwick', url: BASE() + '/', logo: BASE() + '/icon.png' }, ...graph] }) });
}

/** The workbench itself is an app screen, not a landing page: crawlers follow its links but do not index it. */
export function workbenchPage() {
  return appPage({ path: '/app', title: 'Workbench · Monthwick', robots: 'noindex, follow' });
}

const MARK_SVG = '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="5" fill="#0a0a0b"/><path d="M12 11.6v6.9M7.5 18.5h9" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="square"/><rect x="10.1" y="5.1" width="3.8" height="3.8" rx=".6" fill="#ff4f00" transform="rotate(45 12 7)"/></svg>';
function shell({ title, description = '', image, path, body, noindex = false }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website"><meta property="og:site_name" content="Monthwick"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
${image ? `<meta property="og:image" content="${esc(BASE() + image)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">` : ''}
${path ? `<meta property="og:url" content="${esc(BASE() + path)}"><link rel="canonical" href="${esc(BASE() + path)}">` : ''}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect x='1' y='1' width='22' height='22' rx='5' fill='%230a0a0b'/%3E%3Cpath d='M12 11.6v6.9M7.5 18.5h9' stroke='%23fff' stroke-width='2.2' fill='none'/%3E%3Crect x='10.1' y='5.1' width='3.8' height='3.8' fill='%23ff4f00' transform='rotate(45 12 7)'/%3E%3C/svg%3E">
<link rel="apple-touch-icon" href="/icon.png"><link rel="stylesheet" href="/css/site.css"><link rel="stylesheet" href="/css/theme.css">${THEME_HEAD}<script type="module" src="/js/theme-init.js"></script></head><body class="sv-page"><header class="sv-top"><div class="sv-wrap"><a class="brand" href="/" aria-label="Monthwick home">${MARK_SVG}Monthwick</a><nav><a class="sv-link" href="/tools">Tools</a><a class="sv-link" href="/guides">Guides</a>${THEME_TOGGLE_HTML}<a class="btn sm" href="/app">Open workbench <span class="ar">→</span></a></nav></div></header>
<main class="pview sv-main"><div class="inner">${body}</div></main>
<footer class="sv-foot"><div class="sv-wrap"><span>Monthwick, the free founder workbench.</span><span class="sv-legal"><a href="/tools">Tools</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><span>© ${new Date().getFullYear()} Monthwick</span></span></div></footer></body></html>`;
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

/** Indexable pages. The workbench (/app), passports (/p/) and shared wicks (/w/) are left out on purpose. */
const PAGES = [['/', '2026-12-08'], ['/tools', GUIDES_UPDATED], ['/methodology', GUIDES_UPDATED], ['/about', '2026-12-08'], ['/compare/runway-spreadsheet', '2026-12-08'], ['/guides', '2026-12-08'], ['/guides/runway-cost-of-a-hire', '2026-12-08'], ['/guides/growth-needed-to-be-default-alive', '2026-12-08'], ['/guides/when-to-start-fundraising', '2026-12-08'], ['/guides/startup-runway-india', '2026-12-08'], ['/guides/safe-dilution', '2026-12-09'], ['/guides/good-burn-multiple', '2026-12-09'], ['/guides/how-much-to-raise', '2026-12-09'], ['/guides/cac-payback-period', '2026-12-09'], ['/guides/break-even-customers', '2026-12-09'], ['/guides/option-pool-shuffle', '2026-12-09'], ['/glossary', '2026-12-08'], ['/sponsors', '2026-12-08'], ['/work', '2026-12-08'], ['/privacy', '2026-12-08'], ['/terms', '2026-12-08']];
export function sitemap() {
  const urls = [...PAGES, ...TOOLS.map(t => [`/tools/${t.id}`, GUIDES_UPDATED])];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `  <url><loc>${esc(BASE() + u)}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`;
}

// Search and AI-answer crawlers are welcome on public pages: being cited by AI assistants is part of how
// founders find Monthwick. Private and transactional paths are closed to every crawler.
// Passports (/p/) and wicks (/w/) stay crawlable: they carry noindex, and crawlers must fetch a page to see that.
const CLOSED = ['/admin', '/api/', '/go/', '/s/', '/u/'];
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'DuckAssistBot', 'MistralAI-User', 'Meta-ExternalAgent', 'Amazonbot'];
export const robots = () => [
  ['User-agent: *', ...AI_BOTS.map(b => `User-agent: ${b}`)].join('\n'),
  'Allow: /', ...CLOSED.map(p => `Disallow: ${p}`), '', `Sitemap: ${BASE()}/sitemap.xml`, ''
].join('\n');

/** llms.txt (llmstxt.org): a short, plain map of the site for AI assistants. */
export function llmsTxt() {
  const B = BASE();
  return `# Monthwick

> Monthwick (monthwick.cv) is a free, no-sign-up web workbench for startup founders. You enter cash, monthly spending, monthly revenue and growth once, and 24 connected tools use the same numbers: runway and zero-cash date, Paul Graham's default alive test, when to start fundraising, how much to raise, dilution, post-money SAFE conversion, unit economics, burn multiple, investor updates, a shareable Startup Passport, and growth and founder-wellbeing tools. Numbers stay in the user's browser. Supports USD, INR (lakh and crore), EUR and GBP.

Key facts:
- Free, with no account, sign-up or trial. Paid for by clearly labelled sponsor slots and optional hands-on work for founders; no data is sold.
- A planning tool, not financial, legal or tax advice.
- Every tool page explains its formula and a worked example; the methodology page lists all formulas and sources.
- The name is "Monthwick" (month + wick), not "Monkwick".

## Tools
${TOOLS.map(t => `- [${t.name}](${B}/tools/${t.id}): ${t.desc}`).join('\n')}

## About
- [All tools](${B}/tools): the 24 tools grouped by money, fundraising, customers and founder.
- [Methodology](${B}/methodology): every formula, the shared assumptions and the sources (Paul Graham, David Sacks, David Skok, Y Combinator, Christoph Janz, Carta via Seedforge).
- [About Monthwick](${B}/about): what it is, how it is paid for, how data is handled.
- [Runway spreadsheet vs Monthwick](${B}/compare/runway-spreadsheet): when to use each, with spreadsheet formulas.

## Guides
- [How much runway does a hire cost?](${B}/guides/runway-cost-of-a-hire): one hire uses loaded cost ÷ (net burn + loaded cost) of runway, whatever the cash; tables in USD and INR.
- [How much growth do you need to be default alive?](${B}/guides/growth-needed-to-be-default-alive): monthly revenue growth needed to reach profit before cash runs out, by months of runway and the share of spending revenue covers; independent of company size.
- [When should you start fundraising?](${B}/guides/when-to-start-fundraising): start when runway equals round length plus cushion; 7.7 months with Carta's 142-day median seed round (via Seedforge) and a 3-month cushion.
- [Startup runway in India](${B}/guides/startup-runway-india): runway and the latest date to start raising in lakh and crore, by cash and net burn.
- [SAFE dilution table](${B}/guides/safe-dilution): a post-money SAFE converts to about amount ÷ post-money cap; ownership by amount and cap, stacked SAFEs, cap versus discount.
- [What is a good burn multiple?](${B}/guides/good-burn-multiple): net burn ÷ net new ARR, David Sacks's bands, and the new MRR a given burn has to buy each month.
- [How much to raise](${B}/guides/how-much-to-raise): round size for 12, 18 or 24 months by monthly spending and by revenue growth, with a 20% buffer.
- [CAC payback period and LTV:CAC](${B}/guides/cac-payback-period): payback by CAC and price; LTV:CAC = customer lifetime ÷ payback, so 3× with 12-month payback needs churn of about 2.8% a month or less.
- [Customers to break even](${B}/guides/break-even-customers): customers needed = monthly spending ÷ revenue per customer, by spending and price; months to break even by revenue coverage and growth.
- [Option pool shuffle](${B}/guides/option-pool-shuffle): a pre-money pool top-up dilutes only existing holders; top-up and founder ownership by pool and stake, and the effective pre-money valuation.
- [All guides](${B}/guides)
- [Glossary](${B}/glossary): plain definitions of runway, burn rate, net burn, default alive, burn multiple, LTV, CAC, dilution, SAFE, valuation cap and more, each with its formula.

## Optional
- [Full text of every tool guide](${B}/llms-full.txt)
- [Sponsor a tool](${B}/sponsors)
- [Work with us](${B}/work)
`;
}

/** llms-full.txt: every guide in full, as plain text, for assistants that want the details in one request. */
export function llmsFullTxt() {
  const B = BASE();
  const out = [`# Monthwick: tool guides in full\n\nSource: ${B}/methodology · Reviewed ${GUIDES_UPDATED}. Monthwick is a free planning tool, not financial, legal or tax advice.\n`];
  for (const t of TOOLS) {
    const g = GUIDES[t.id]; if (!g) continue;
    out.push(`## ${g.h1}\nURL: ${B}/tools/${t.id}\nCategory: ${CATS[t.cat]}\n\n${g.lead}\n`);
    const rows = g.formula || g.steps;
    if (rows) out.push(`### ${g.formula ? 'How it is calculated' : 'What you get'}\n${rows.map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n`);
    if (g.example) out.push(`### Worked example\n${g.example.setup}\n${g.example.lines.map(l => `- ${l}`).join('\n')}\n${g.example.takeaway}\n`);
    if (g.read && g.read.length) out.push(`### How to read the result\n${g.read.map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n`);
    out.push(`### Questions\n${g.faq.map(([q, a]) => `Q: ${q}\nA: ${a}`).join('\n\n')}\n`);
    if (g.sources.length) out.push(`Sources: ${g.sources.map(([n, u]) => `${n} (${u})`).join('; ')}\n`);
  }
  out.push(guidesFullTxt(B));
  return out.join('\n');
}

/* The /guides articles in plain text, with their main tables. The numbers come from the same model as the tools;
   test/guides.test.js checks them against lib/research.ts, which the article pages use. */
export const guideFacts = {
  share: (net, salary) => { const c = salary * 1.25 / 12; return c / (net + c); },
  alive: (cover, runway) => { const burn = 100000, mrr = cover * burn; return needG({ ...BLANK, cash: runway * (burn - mrr), burn, mrr }); },
  toStart: (days, cushion) => days / 30.4375 + cushion,
  daysLeft: (runway, days, cushion) => Math.round(runway * 30.4375 - days - cushion * 30.4375),
  safeOwn: (amount, cap) => amount / cap,
  burnMult: (net, newMrr) => net / (newMrr * 12),
  raise: (spend, mrr, g, months, buf = 0.2) => { let t = 0, r = mrr; for (let i = 0; i < months; i++) { t += Math.max(0, spend - r); r *= 1 + g; } return t * (1 + buf); },
  payback: (cac, arpa, gm) => cac / (arpa * gm),
  ltvCac: (churn, payback) => Math.min(1 / churn, 60) / payback,
  breakEven: (spend, arpa) => Math.ceil(spend / arpa),
  monthsToBreakEven: (cover, g) => Math.log(1 / cover) / Math.log(1 + g),
  poolTopUp: (stake, existing, target) => Math.max(0, (target - existing * (1 - stake)) / (1 - existing)),
};
function guidesFullTxt(B) {
  const F = guideFacts, D = RAISE_DAYS_DEFAULT, pc = v => `${Math.round(v * 100)}%`, k = v => `$${v / 1000}k`;
  const tbl = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map(r => `| ${r.join(' | ')} |`)].join('\n');
  const burns = [25000, 50000, 100000, 200000], sal = [80000, 120000, 160000, 200000], cov = [0.1, 0.25, 0.5, 0.75, 0.9], run = [6, 9, 12, 18, 24];
  const late = d => (d > 0 ? `${d} days to start` : `${-d} days late`);
  const m = v => (v >= 1e6 ? `$${+(v / 1e6).toFixed(2)}M` : `$${Math.round(v / 1e3)}k`);
  const safeAmts = [250000, 500000, 1000000, 2000000], safeCaps = [5e6, 1e7, 1.5e7, 2e7, 3e7], bmBurns = [50000, 100000, 250000, 500000], rSpends = [50000, 100000, 200000, 400000];
  const inCash = [5e6, 1e7, 2e7, 5e7], inNet = [5e5, 1e6, 2e6, 4e6], inr = v => (v >= 1e7 ? `₹${+(v / 1e7).toFixed(2)} crore` : `₹${+(v / 1e5).toFixed(1)} lakh`);
  return `# Guides: original analysis

## How much runway does a hire cost?
URL: ${B}/guides/runway-cost-of-a-hire

The share of runway one hire uses is its fully loaded monthly cost divided by (net burn + that cost). It does not depend on cash in the bank. Loaded cost assumes 25% on-costs on top of salary; revenue held flat.

${tbl(['Net burn a month', ...sal.map(s => `${k(s)} salary`)], burns.map(b => [k(b), ...sal.map(s => pc(F.share(b, s)))]))}

## How much growth do you need to be default alive?
URL: ${B}/guides/growth-needed-to-be-default-alive

Monthly revenue growth needed to reach profit before cash runs out, with spending held flat (Paul Graham's default alive test). It depends only on months of runway at flat revenue and the share of spending revenue covers, not on company size or currency.

${tbl(['Revenue covers', ...run.map(r => `${r} months runway`)], cov.map(c => [`${pc(c)} of spending`, ...run.map(r => `${F.alive(c, r).toFixed(1)}%`)]))}

## When should you start fundraising?
URL: ${B}/guides/when-to-start-fundraising

Start raising when runway at flat revenue equals the time a round takes plus the cash cushion you want at close. Round length: ${D} days, Carta's median seed round as cited by Seedforge (2026). With a 3-month cushion the line is ${F.toStart(D, 3).toFixed(1)} months of runway.

${tbl(['Runway today', '3-month cushion', '6-month cushion'], run.map(r => [`${r} months`, late(F.daysLeft(r, D, 3)), late(F.daysLeft(r, D, 6))]))}

## Startup runway in India (lakh and crore)
URL: ${B}/guides/startup-runway-india

Runway = cash ÷ net burn (monthly spending − monthly revenue), revenue held flat. 1 lakh = ₹1,00,000; 1 crore = 100 lakh = ₹1,00,00,000. Months of runway:

${tbl(['Net burn a month', ...inCash.map(inr)], inNet.map(n => [inr(n), ...inCash.map(c => (c / n).toFixed(1))]))}

## SAFE dilution table
URL: ${B}/guides/safe-dilution

With Y Combinator's post-money SAFE, the holder converts into roughly the amount invested ÷ the lower of the post-money valuation cap and the discounted next-round valuation. Where the cap sets it: amount ÷ cap. Each post-money SAFE converts on its own cap, so stakes add up. Before the priced round's own dilution:

${tbl(['SAFE amount', ...safeCaps.map(c => `${m(c)} cap`)], safeAmts.map(a => [m(a), ...safeCaps.map(c => `${(F.safeOwn(a, c) * 100).toFixed(1)}%`)]))}

## What is a good burn multiple?
URL: ${B}/guides/good-burn-multiple

Burn multiple = net burn ÷ net new ARR (net new MRR × 12). David Sacks's bands (2020): under 1× amazing, 1–1.5× great, 1.5–2× good, 2–3× suspect, 3× or more bad. Net new MRR needed each month to reach each band edge:

${tbl(['Net burn a month', '1×', '1.5×', '2×', '3×'], bmBurns.map(b => [k(b), ...[1, 1.5, 2, 3].map(x => `$${(b / (12 * x) / 1000).toFixed(1)}k`)]))}

## How much to raise
URL: ${B}/guides/how-much-to-raise

Round size = sum of monthly net burn (spending after the round − revenue, never below 0) over the runway target × 1.2 buffer − cash in the bank. Before revenue:

${tbl(['Spending a month', '12 months', '18 months', '24 months'], rSpends.map(sp => [k(sp), ...[12, 18, 24].map(mo => m(F.raise(sp, 0, 0, mo)))]))}

With $150k a month of spending and $30k MRR today: ${[0, 0.05, 0.1].map(g => `${g * 100}% monthly growth needs ${m(F.raise(150000, 30000, g, 24))} for 24 months`).join('; ')}.

## CAC payback period and LTV:CAC
URL: ${B}/guides/cac-payback-period

CAC payback = CAC ÷ (monthly revenue per customer × gross margin). Customer lifetime = 1 ÷ monthly churn, capped at 60 months. LTV:CAC = lifetime ÷ payback. Rule of thumb (David Skok): LTV:CAC of 3× or more with payback under 12 months, which needs monthly churn of 1 ÷ 36 ≈ 2.8% or less. LTV:CAC by churn and payback:

${tbl(['Monthly churn', ...[3, 6, 12, 18, 24].map(p => `${p}-mo payback`)], [0.01, 0.02, 0.03, 0.05, 0.08].map(c => [`${c * 100}%`, ...[3, 6, 12, 18, 24].map(p => `${F.ltvCac(c, p).toFixed(1)}×`)]))}

## How many customers do you need to break even?
URL: ${B}/guides/break-even-customers

Customers to break even = monthly spending ÷ monthly revenue per customer, rounded up. Months to break even = log(spending ÷ revenue) ÷ log(1 + monthly growth), with spending held flat. Example: 200 customers at $100 against $70k of spending need 700 customers, 500 more; at 5% monthly growth that takes about 26 months, and a 20% price rise lowers the target to 584. Customers needed:

${tbl(['Monthly spending', ...[25, 50, 100, 250, 1000].map(a => `$${a}/mo`)], [20000, 50000, 100000, 200000].map(sp => [k(sp), ...[25, 50, 100, 250, 1000].map(a => F.breakEven(sp, a).toLocaleString('en-US'))]))}

Months to break even by revenue as a share of spending and monthly growth:

${tbl(['Revenue covers', ...[3, 5, 10, 15, 20].map(g => `${g}%/mo`)], [0.1, 0.25, 0.5, 0.75].map(c => [pc(c), ...[0.03, 0.05, 0.1, 0.15, 0.2].map(g => F.monthsToBreakEven(c, g).toFixed(1))]))}

## Option pool shuffle
URL: ${B}/guides/option-pool-shuffle

When the option pool is topped up before the money goes in (counted in the pre-money valuation), only existing holders are diluted by it. Investor stake = raise ÷ post-money. Top-up = (target − existing × (1 − stake)) ÷ (1 − existing). Founders after = founders before × (1 − stake − top-up); founders who hold everything outside the pool end with 1 − stake − target. Effective pre-money = pre-money − top-up × post-money. Example: $1.5M at $8M pre-money, founders 85%, pool 5% topped up to 10%: investors 15.8%, top-up 6.1 points, founders 66.4%, effective pre-money $7.42M. Term from Venture Hacks, The Option Pool Shuffle (2007). Top-up in points with investors buying 20%:

${tbl(['Existing pool', ...[5, 10, 15, 20].map(t => `${t}% target`)], [0, 0.05, 0.1].map(e => [pc(e), ...[0.05, 0.1, 0.15, 0.2].map(t => (F.poolTopUp(0.2, e, t) * 100).toFixed(1))]))}
`;
}

export { TOOLS, CATS };
