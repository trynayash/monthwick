// Monthwick web server: the site, the public API, short passport links, preview images and the admin API.
// Run: npm start   (reads .env if present; see .env.example)
import { existsSync, readFileSync } from 'node:fs';
if (existsSync(/*turbopackIgnore: true*/ '.env')) { for (const line of readFileSync(/*turbopackIgnore: true*/ '.env', 'utf8').split('\n')) { const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2'); } }

const { Hono } = await import('hono');
const { serve } = await import('@hono/node-server');
const { serveStatic } = await import('@hono/node-server/serve-static');
const { getConnInfo } = await import('@hono/node-server/conninfo');
const { secureHeaders } = await import('hono/secure-headers');
const { compress } = await import('hono/compress');
const { bodyLimit } = await import('hono/body-limit');
const { timingSafeEqual, createHash } = await import('node:crypto');
const { resolve } = await import('node:path');
const db = await import('./db.js');
const mail = await import('./mail.js');
const og = await import('./og.js');
const R = await import('./render.js');
const { CURS, today: todayDate } = await import('../web/js/core.js');
const { SOURCE_KEY } = await import('../web/js/source.js');
const { tool, CATS } = await import('../web/js/tools.js');
const { THEME_BOOT } = await import('../web/js/theme.js');

const env = process.env;
const PORT = Number(env.PORT || 8787);
const app = new Hono();
const STAGES = ['Idea', 'Pre-seed', 'Seed', 'Series A', 'Bootstrapped'];
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i;
class Bad extends Error { constructor(m, s = 400) { super(m); this.status = s; } }

/* ---------- Middleware ---------- */
// The one inline script allowed is the theme boot (web/js/theme.js), by its hash: it has to run before the
// first paint, so it cannot wait for a file. Everything else still has to come from our own origin.
const THEME_HASH = `'sha256-${createHash('sha256').update(THEME_BOOT).digest('base64')}'`;
app.use('*', secureHeaders({
  contentSecurityPolicy: {
    defaultSrc: ["'self'"], scriptSrc: ["'self'", THEME_HASH], styleSrc: ["'self'", "'unsafe-inline'"], imgSrc: ["'self'", 'data:'],
    fontSrc: ["'self'"], connectSrc: ["'self'"], frameAncestors: ["'none'"], baseUri: ["'self'"], formAction: ["'self'"], objectSrc: ["'none'"]
  },
  referrerPolicy: 'strict-origin-when-cross-origin',
  crossOriginEmbedderPolicy: false
}));
if (!env.VERCEL && !env.MW_EMBEDDED) app.use('*', compress()); // Vercel and Next.js compress responses themselves
app.use('/api/*', bodyLimit({ maxSize: 64 * 1024, onError: c => c.json({ error: 'That request is too large.' }, 413) }));
app.use('/admin/api/*', bodyLimit({ maxSize: 2 * 1024 * 1024, onError: c => c.json({ error: 'That file is too large (2 MB max).' }, 413) }));
// Cross-site requests: browsers send Origin (and Sec-Fetch-Site) with every POST/PUT/PATCH/DELETE. A
// request that a browser marks as coming from another site is refused, so a hostile page cannot make its
// visitors submit our forms, spend our rate limits or call the admin API. Server-to-server callers send
// no Origin and are still covered by the rate limits and the admin token.
const BASE_HOST = (() => { try { return new URL(mail.BASE_URL).host; } catch { return ''; } })();
const WRITE = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
app.use('*', async (c, next) => {
  if (WRITE.has(c.req.method) && (c.req.path.startsWith('/api/') || c.req.path.startsWith('/admin/api/'))) {
    const origin = c.req.header('origin'), site = c.req.header('sec-fetch-site');
    let ok = site !== 'cross-site';
    if (ok && origin) { try { const h = new URL(origin).host; ok = h === (c.req.header('host') || new URL(c.req.url).host) || (!!BASE_HOST && h === BASE_HOST); } catch { ok = false; } }
    if (!ok) return c.json({ error: 'Cross-site requests are not accepted.' }, 403);
  }
  await next();
});
app.onError((e, c) => {
  if (e instanceof Bad) return c.json({ error: e.message }, e.status);
  console.error(e);
  return c.json({ error: 'Something went wrong on our side. Try again in a minute.' }, 500);
});

function ip(c) {
  // Vercel overwrites x-forwarded-for with the real visitor address, so it can be trusted there.
  if (env.TRUST_PROXY === '1' || env.VERCEL) { const f = c.req.header('x-forwarded-for'); if (f) return f.split(',')[0].trim(); }
  try { return getConnInfo(c).remote.address || 'unknown'; } catch { return 'unknown'; }
}
const buckets = new Map();
function limit(c, name, max, windowMs) {
  const key = name + ':' + ip(c), t = Date.now(), b = buckets.get(key);
  if (!b || b.reset < t) { buckets.set(key, { n: 1, reset: t + windowMs }); return; }
  if (++b.n > max) throw new Bad('Too many requests. Wait a few minutes and try again.', 429);
}
setInterval(() => { const t = Date.now(); for (const [k, b] of buckets) if (b.reset < t) buckets.delete(k); }, 60_000).unref();
async function body(c) { try { return await c.req.json(); } catch { throw new Bad('Send JSON.'); } }
const str = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, n);

/* ---------- Static files ---------- */
const cache = secs => async (c, next) => { await next(); if (c.res.status === 200) c.header('Cache-Control', `public, max-age=${secs}`); };
app.use('/fonts/*', cache(31536000), serveStatic({ root: './web' }));
app.use('/css/*', cache(env.NODE_ENV === 'production' ? 3600 : 0), serveStatic({ root: './web' }));
app.use('/js/*', cache(env.NODE_ENV === 'production' ? 3600 : 0), serveStatic({ root: './web' }));

/* ---------- Pages ---------- */
// Pages and files that are the same for every visitor are cached on Vercel's CDN (s-maxage), so a traffic
// spike is served from the edge instead of running this function on every request. A new deploy clears it.
const EDGE = (browser = 0, cdn = 3600) => ({ 'Cache-Control': `public, max-age=${browser}, s-maxage=${cdn}, stale-while-revalidate=86400` });
app.get('/', c => c.html(R.appPage({ path: '/' }), 200, EDGE()));
app.get('/app', c => c.html(R.workbenchPage(), 200, EDGE()));
// Spelled-out names people guess for tools whose id is short.
const TOOL_ALIAS = { 'burn-multiple': 'burnmult', 'default-alive': 'alive' };
app.get('/tools/:id', c => { const id = c.req.param('id'); if (TOOL_ALIAS[id]) return c.redirect('/tools/' + TOOL_ALIAS[id], 301); const t = tool(id); return t ? c.html(R.toolPage(t), 200, EDGE()) : c.html(R.noticePage('That tool does not exist', 'It may have been renamed. All 24 tools are in the workbench.', { status: 'err' }), 404); });
app.get('/p/:slug', async c => {
  const p = await db.getPassport(c.req.param('slug'), true);
  if (!p) return c.html(R.noticePage('Passport not found', 'The link may be mistyped, or the founder took it down.', { status: 'err', cta: ['/tools/passport', 'Make your own passport'] }), 404);
  await db.track('passport_view');
  c.header('Cache-Control', 'no-store');
  return c.html(R.passportPage(p));
});
// A shared wick: /w/9.8-alive. Stateless, so it works with no database.
app.get('/w/:code', async c => {
  const w = R.parseWick(c.req.param('code'));
  if (!w) return c.html(R.noticePage('That link is not a wick', 'It may have been cut short when it was pasted.', { status: 'err', cta: ['/', 'Measure your own'] }), 404);
  await db.track('wick_view');
  return c.html(R.wickPage(w), 200, { 'Cache-Control': 'public, max-age=3600' });
});
// Short, sayable addresses used in posts, emails and ads.
// Short addresses are permanent, so search engines pass their links on to the real page.
for (const [from, to] of [['/sponsor', '/sponsors'], ['/passport', '/tools/passport'], ['/runway', '/tools/runway'], ['/alive', '/tools/alive'], ['/default-alive', '/tools/alive'], ['/safe', '/tools/safe'], ['/burn-multiple', '/tools/burnmult'], ['/methodology/', '/methodology'], ['/stats', '/'], ['/tools/', '/tools']]) app.get(from, c => c.redirect(to, 301));
// These point at a section of a page, so they stay temporary. (Under Next.js, /tools is its own page.)
for (const [from, to] of [['/letter', '/#letter'], ['/tools', '/#tools']]) app.get(from, c => c.redirect(to, 302));
app.get('/site.webmanifest', c => c.json({ name: 'Monthwick', short_name: 'Monthwick', description: 'The free founder workbench', start_url: '/app', display: 'standalone', background_color: '#ffffff', theme_color: '#0a0a0b', icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] }, 200, { 'Content-Type': 'application/manifest+json', ...EDGE(86400, 86400) }));
app.get('/sitemap.xml', c => c.body(R.sitemap(), 200, { 'Content-Type': 'application/xml; charset=utf-8', ...EDGE(3600) }));
app.get('/robots.txt', c => c.text(R.robots(), 200, EDGE(3600)));
// IndexNow ownership file: /<INDEXNOW_KEY>.txt returns the key (scripts/indexnow.js pings engines after a deploy).
const INDEXNOW_KEY = /^[A-Za-z0-9-]{8,128}$/.test(env.INDEXNOW_KEY || '') ? env.INDEXNOW_KEY : '';
if (INDEXNOW_KEY) app.get(`/${INDEXNOW_KEY}.txt`, c => c.text(INDEXNOW_KEY));
const txt = body => c => c.body(body(), 200, { 'Content-Type': 'text/plain; charset=utf-8', ...EDGE(3600) });
app.get('/llms.txt', txt(R.llmsTxt));
app.get('/llms-full.txt', txt(R.llmsFullTxt));

/* ---------- Preview images ---------- */
const pngCache = new Map();
function cachedPng(key, make) {
  if (pngCache.has(key)) return pngCache.get(key);
  const png = make();
  if (pngCache.size > 400) pngCache.delete(pngCache.keys().next().value);
  pngCache.set(key, png); return png;
}
const pngRes = (c, buf, maxAge = 86400) => c.body(buf, 200, { 'Content-Type': 'image/png', ...EDGE(maxAge, maxAge) });
app.get('/og/default.png', c => pngRes(c, cachedPng('default', og.defaultPng)));
app.get('/icon.png', c => pngRes(c, cachedPng('icon', () => og.iconPng(512)), 604800));
// Browsers and crawlers ask for these by fixed names; the one icon serves them all.
for (const f of ['/favicon.ico', '/apple-touch-icon.png', '/apple-touch-icon-precomposed.png']) app.get(f, c => c.redirect('/icon.png', 301));
app.get('/og/w/:file', c => { const w = R.parseWick(c.req.param('file').replace(/\.png$/, '')); if (!w) return c.notFound(); return pngRes(c, cachedPng('w:' + w.code, () => og.wickPng(w.months, w.state)), 604800); });
app.get('/og/tool/:file', c => { const t = tool(c.req.param('file').replace(/\.png$/, '')); if (!t) return c.notFound(); return pngRes(c, cachedPng('tool:' + t.id, () => og.toolPng(t, CATS[t.cat]))); });
app.get('/og/p/:file', async c => {
  const p = await db.getPassport(c.req.param('file').replace(/\.png$/, ''));
  if (!p) return c.notFound();
  return pngRes(c, cachedPng(`p:${p.slug}:${p.updated_at}`, () => og.passportPng(p.data)), 600);
});

/* ---------- Public API ---------- */
app.get('/api/health', c => c.json({ ok: true, storage: db.STORAGE }));
// The Buy Me a Coffee page (or any https tip page). Hidden on the site until it is set.
const COFFEE_URL = /^https:\/\/\S+$/i.test(env.COFFEE_URL || '') ? env.COFFEE_URL : null;
// A booking page (cal.com or similar) for 15-minute reviews. The buttons stay hidden until it is set.
const BOOKING_URL = /^https:\/\/\S+$/i.test(env.BOOKING_URL || '') ? env.BOOKING_URL : null;
app.get('/api/boot', async c => {
  const [sponsors, stats, foundingTaken] = await Promise.all([db.activeSponsors(), db.publicStats(), db.foundingTaken()]);
  // The same for everyone: one database round per minute at most, not one per page view.
  return c.json({ sponsors, stats, coffee: COFFEE_URL, booking: BOOKING_URL, founding: { slots: db.FOUNDING_SLOTS, taken: foundingTaken } }, 200, { 'Cache-Control': 'public, max-age=30, s-maxage=60, stale-while-revalidate=300' });
});

// "You are the 1,284th visitor." A browser's first visit takes the next number and keeps it in its own
// storage; later visits send it back. The server stores only the running total.
const BOT_UA = /bot|crawl|spider|slurp|preview|fetch|monitor|headless|lighthouse|python|curl|wget/i;
app.post('/api/visit', async c => {
  c.header('Cache-Control', 'no-store');
  let b = {}; try { b = JSON.parse(await c.req.text()); } catch { /* an empty body is a first visit */ }
  const total = await db.visitorTotal();
  const n = Number(b?.n);
  if (Number.isInteger(n) && n > 0 && n <= total) {
    let counted = true; try { limit(c, 'visitr', 60, 3600_000); } catch { counted = false; } // repeats from one address are answered, not counted
    if (counted) await db.track('visit_return');
    return c.json({ n, total, coffee: COFFEE_URL });
  }
  if (BOT_UA.test(c.req.header('user-agent') || '')) return c.json({ n: null, total, coffee: COFFEE_URL });
  // Deployment previews and Vercel's own post-deploy checks load *.vercel.app URLs: only the real site counts.
  const host = c.req.header('host') || (() => { try { return new URL(c.req.url).host; } catch { return ''; } })();
  if (/\.vercel\.app$/i.test(host.split(':')[0])) return c.json({ n: null, total, coffee: COFFEE_URL });
  try { limit(c, 'visit', 20, 3600_000); } catch { return c.json({ n: null, total, coffee: COFFEE_URL }); } // stops one address inflating the count
  const next = await db.nextVisitor();
  await db.track('visitor_new');
  return c.json({ n: next, total: next, coffee: COFFEE_URL }, 201);
});

const EVENTS = new Set(['tool_open', 'tool_open_by', 'passport_publish', 'publish_by', 'arrival', 'passport_copy', 'cta', 'palette', 'sample', 'share', 'lead', 'subscribe', 'sponsor_view', 'coffee', 'book']);
const BY_SOURCE = new Set(['arrival', 'tool_open_by', 'publish_by']); // keys are traffic channels (web/js/source.js)
app.post('/api/events', async c => {
  limit(c, 'ev', 240, 60_000);
  let b; try { b = JSON.parse(await c.req.text()); } catch { return c.body(null, 204); }
  if (!EVENTS.has(b?.name)) return c.body(null, 204);
  const key = str(b.key, 60);
  if (b.name === 'tool_open' && !tool(key)) return c.body(null, 204);
  if (BY_SOURCE.has(b.name) && !SOURCE_KEY.test(key)) return c.body(null, 204);
  await db.track(b.name, key);
  if (b.name === 'sponsor_view' && /^\d+$/.test(key)) await db.sponsorImpressions([Number(key)]);
  return c.body(null, 204);
});

function cleanPassport(d) {
  if (!d || typeof d !== 'object') throw new Bad('Missing passport data.');
  const fin = (v, lo, hi) => { const n = Number(v); return isFinite(n) ? Math.min(hi, Math.max(lo, n)) : undefined; };
  const o = { v: 1, n: str(d.n, 60), o: str(d.o, 160), s: STAGES.includes(d.s) ? d.s : 'Idea', c: CURS.includes(d.c) ? d.c : 'USD', t: /^\d{4}-\d{2}-\d{2}$/.test(d.t) ? d.t : todayDate().toISOString().slice(0, 10) };
  if (!o.n) throw new Bad('Add your startup name before publishing.');
  const opt = { r: [0, 1e12], g: [-100, 1000], u: [0, 1e9], w: [-1, 1200], ra: [0, 1e13] };
  for (const [k, [lo, hi]] of Object.entries(opt)) if (d[k] != null) { const v = fin(d[k], lo, hi); if (v !== undefined) o[k] = k === 'u' ? Math.round(v) : v; }
  if (d.a === 1 || d.a === 0) o.a = d.a;
  return o;
}
app.post('/api/passports', async c => {
  limit(c, 'pp', 10, 3600_000);
  const b = await body(c), data = cleanPassport(b.data);
  const { slug, editKey } = await db.createPassport(data);
  return c.json({ slug, editKey, url: `${mail.BASE_URL}/p/${slug}` }, 201);
});
app.put('/api/passports/:slug', async c => {
  limit(c, 'pu', 60, 3600_000);
  const b = await body(c), data = cleanPassport(b.data);
  if (!await db.updatePassport(c.req.param('slug'), str(b.editKey, 64), data)) throw new Bad('This browser cannot edit that passport. Publish a new one instead.', 403);
  return c.json({ ok: true });
});
app.get('/api/passports/:slug', async c => { const p = await db.getPassport(c.req.param('slug')); return p ? c.json({ slug: p.slug, data: p.data, updated_at: p.updated_at }) : c.json({ error: 'Not found' }, 404); });

app.post('/api/leads', async c => {
  limit(c, 'lead', 6, 3600_000);
  const b = await body(c);
  if (b.hp) return c.json({ ok: true });
  const kind = b.kind === 'sponsor' ? 'sponsor' : b.kind === 'client' ? 'client' : null;
  if (!kind) throw new Bad('Unknown form.');
  const email = str(b.email, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) throw new Bad('Check the email address.');
  const name = str(b.name, 100);
  if (!name) throw new Bad('Add your name.');
  let website = str(b.website, 300);
  if (website && !/^https?:\/\//i.test(website)) website = 'https://' + website;
  const lead = { kind, name, email, company: str(b.company, 120), website, topic: str(b.topic, 200), message: str(b.message, 4000), snapshot: str(b.snapshot, 1000), utm: str(b.utm, 200) };
  const id = await db.addLead(lead);
  await db.track('lead', kind);
  await mail.notifyOwner(`New ${kind === 'sponsor' ? 'sponsor' : 'client'} lead: ${lead.company || lead.name}`,
    `${lead.name} <${lead.email}>\n${lead.company || ''} ${lead.website || ''}\nTopic: ${lead.topic}\n\n${lead.message}\n\n${lead.snapshot ? 'Snapshot: ' + lead.snapshot + '\n' : ''}Admin: ${mail.BASE_URL}/admin#leads`);
  return c.json({ ok: true, id }, 201);
});

app.post('/api/subscribe', async c => {
  limit(c, 'sub', 5, 3600_000);
  const b = await body(c);
  if (b.hp) return c.json({ ok: true, confirm: false });
  const email = str(b.email, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) throw new Bad('Check the email address.');
  await db.unsuppress(email, 'unsubscribed');
  const r = await db.addSubscriber(email, str(b.source, 40) || 'site');
  let confirm = false;
  if (mail.mailConfigured()) { try { confirm = await mail.sendConfirm(email, r.token); } catch (e) { console.error('confirm mail failed:', e.message); } }
  else await db.confirmSubscriber(r.token);
  return c.json({ ok: true, confirm });
});
app.get('/s/confirm/:token', async c => await db.confirmSubscriber(c.req.param('token'))
  ? c.html(R.noticePage('You are on the list', 'One email a week: real numbers from the platform and one new tool. Every email has a one-click unsubscribe.'))
  : c.html(R.noticePage('That link has expired', 'Subscribe again from the site and use the newest email.', { status: 'err', cta: ['/#letter', 'Back to the site'] }), 404));
const unsubSub = async c => await db.unsubscribe(c.req.param('token'))
  ? c.html(R.noticePage('Unsubscribed', 'You will not get the weekly letter again. Sorry to see you go.', { cta: ['/', 'Back to the site'] }))
  : c.html(R.noticePage('Link not recognised', 'You may already be unsubscribed.', { status: 'err', cta: ['/', 'Back to the site'] }), 404);
app.get('/s/unsub/:token', unsubSub);
app.post('/s/unsub/:token', unsubSub);
const unsubOutreach = async c => {
  const email = mail.readUnsubToken(c.req.param('token'));
  if (!email) return c.html(R.noticePage('Link not recognised', 'Reply to the email with "unsubscribe" and we will remove you by hand.', { status: 'err', cta: ['/', 'Back to the site'] }), 404);
  await db.suppress(email, 'unsubscribed');
  return c.html(R.noticePage('You will not hear from us again', 'Your address is on our do-not-contact list. Nobody at Monthwick will email you again.', { cta: ['/', 'Back to the site'] }));
};
app.get('/u/:token', unsubOutreach);
app.post('/u/:token', unsubOutreach);

app.get('/go/s/:id', async c => { const url = await db.sponsorClick(Number(c.req.param('id'))); return url && /^https?:\/\//i.test(url) ? c.redirect(url, 302) : c.redirect('/', 302); });

/* ---------- Admin ---------- */
const ADMIN_TOKEN = env.ADMIN_TOKEN || '';
const hash = s => createHash('sha256').update(String(s)).digest();
app.use('/admin/api/*', async (c, next) => {
  if (!ADMIN_TOKEN || ADMIN_TOKEN.length < 16) return c.json({ error: 'Admin is switched off. Set ADMIN_TOKEN (16+ characters) in .env and restart.' }, 503);
  const got = (c.req.header('authorization') || '').replace(/^Bearer\s+/i, '');
  limit(c, 'adm', 600, 60_000);
  if (!got || !timingSafeEqual(hash(got), hash(ADMIN_TOKEN))) { limit(c, 'admfail', 10, 900_000); return c.json({ error: 'Wrong admin token.' }, 401); }
  c.header('Cache-Control', 'no-store');
  await next();
});
const ADMIN_HTML = resolve(/*turbopackIgnore: true*/ 'web/admin/index.html');
app.get('/admin', c => c.html(readFileSync(ADMIN_HTML, 'utf8')));
app.use('/admin/*', serveStatic({ root: './web' }));

const A = new Hono();
const HOSTED = !!env.VERCEL; // serverless: agent runs are started from a computer, not from the admin
A.get('/overview', async c => c.json({ ...(await db.adminOverview()), mail: mail.mailConfigured(), backupTo: mail.ownerAddress(), agent: existsSync(/*turbopackIgnore: true*/ env.AGENT_FILE || 'data/agent.json'), hosted: HOSTED, storage: db.STORAGE }));
A.get('/leads', async c => c.json(await db.listLeads({ status: c.req.query('status'), kind: c.req.query('kind') })));
A.patch('/leads/:id', async c => { const b = await body(c); if (!['new', 'contacted', 'won', 'lost', 'spam'].includes(b.status)) throw new Bad('Unknown status.'); await db.setLeadStatus(Number(c.req.param('id')), b.status); return c.json({ ok: true }); });
A.get('/passports', async c => c.json(await db.listPassports(100)));
// Quote every cell, and defuse cells a spreadsheet would run as a formula (=, +, -, @, tab, CR).
const csvCell = v => { let t = String(v ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
A.get('/subscribers.csv', async c => {
  const rows = await db.listSubscribers({ confirmedOnly: c.req.query('confirmed') === '1' });
  const csv = 'email,source,confirmed,created_at\r\n' + rows.map(r => [r.email, r.source || '', r.confirmed, r.created_at].map(csvCell).join(',')).join('\r\n') + '\r\n';
  return c.body(csv, 200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="monthwick-subscribers.csv"' });
});

// One-click full backup: the whole database as a restorable SQL script.
// The same backup by email, now (the weekly schedule sends it on Mondays: app/api/backup-weekly).
A.post('/backup/email', async c => {
  const { emailBackup } = await import('./backup.js');
  try { return c.json(await emailBackup()); } catch (e) { throw new Bad(e.message, 503); }
});
A.get('/backup.sql', async c => {
  const { sql } = await db.backupSql();
  const day = new Date().toISOString().slice(0, 10);
  return c.body(sql, 200, { 'Content-Type': 'application/sql; charset=utf-8', 'Content-Disposition': `attachment; filename="monthwick-backup-${day}.sql"` });
});

A.get('/drafts', async c => c.json(await db.listDrafts({ status: c.req.query('status') || undefined, channel: c.req.query('channel') || undefined, limit: 200 })));
A.patch('/drafts/:id', async c => {
  const id = Number(c.req.param('id')), d = await db.getDraft(id), b = await body(c);
  if (!d) throw new Bad('Draft not found.', 404);
  if (!['approved', 'rejected', 'pending', 'sent'].includes(b.status)) throw new Bad('Unknown status.');
  if (b.status === 'sent' && d.channel === 'email') throw new Bad('Email drafts are marked sent by sending them.');
  if (d.status === 'sent') throw new Bad('This draft was already sent.');
  await db.setDraftStatus(id, b.status, { body: b.body ? str(b.body, 20000) : undefined, title: b.title ? str(b.title, 300) : undefined });
  return c.json({ ok: true });
});
A.post('/drafts/:id/send', async c => {
  try { const r = await mail.sendDraft(Number(c.req.param('id'))); return c.json({ ok: true, ...r }); }
  catch (e) { throw new Bad(e.message); }
});

A.get('/prospects', async c => c.json(await db.listProspects({ status: c.req.query('status') || undefined, kind: c.req.query('kind') || undefined, limit: 500 })));
A.post('/prospects', async c => {
  const b = await body(c), email = str(b.email, 254).toLowerCase();
  if (email && !EMAIL_RE.test(email)) throw new Bad('Check the email address.');
  if (!email && !b.website) throw new Bad('Add an email or a website.');
  const id = await db.upsertProspect({ kind: ['sponsor', 'partner', 'community', 'press', 'founder'].includes(b.kind) ? b.kind : 'sponsor', name: str(b.name, 100), company: str(b.company, 120), email: email || null, website: str(b.website, 300), role: str(b.role, 100), notes: str(b.notes, 2000), source: 'admin' });
  return c.json({ ok: true, id }, 201);
});
A.post('/prospects/import', async c => {
  const { parseCsv } = await import('../agent/exports.js');
  const rows = parseCsv(await c.req.text());
  if (rows.length < 2) throw new Bad('The file has no rows under the header.');
  const head = rows[0].map(h => h.trim().toLowerCase()), at = k => head.indexOf(k);
  if (at('email') < 0 && at('website') < 0) throw new Bad('The header needs an email or website column.');
  let added = 0, skipped = 0, blocked = 0;
  for (const r of rows.slice(1)) {
    const get = k => at(k) >= 0 ? String(r[at(k)] || '').trim() : '';
    const email = get('email').toLowerCase();
    if ((email && !EMAIL_RE.test(email)) || (!email && !get('website'))) { skipped++; continue; }
    if (email && await db.isSuppressed(email)) { blocked++; continue; }
    const kind = ['sponsor', 'partner', 'community', 'press', 'founder'].includes(get('kind')) ? get('kind') : 'sponsor';
    await db.upsertProspect({ kind, name: get('name'), email: email || null, company: get('company'), website: get('website'), role: get('role'), notes: get('notes'), source: 'import:admin' }); added++;
  }
  return c.json({ ok: true, added, skipped, blocked });
});
A.post('/suppress', async c => { const b = await body(c), email = str(b.email, 254).toLowerCase(); if (!EMAIL_RE.test(email)) throw new Bad('Check the email address.'); await db.suppress(email, 'manual'); return c.json({ ok: true }); });

A.get('/campaigns', async c => c.json(await db.listCampaigns(100)));
A.patch('/campaigns/:id', async c => { const b = await body(c); if (!['draft', 'approved', 'live', 'done'].includes(b.status)) throw new Bad('Unknown status.'); await db.setCampaignStatus(Number(c.req.param('id')), b.status); return c.json({ ok: true }); });
A.get('/campaigns/:id/export', async c => {
  const { campaignCsv } = await import('../agent/exports.js');
  const camp = await db.getCampaign(Number(c.req.param('id')));
  if (!camp) throw new Bad('Campaign not found.', 404);
  let out; try { out = campaignCsv(camp, c.req.query('format') || undefined); } catch (e) { throw new Bad(e.message); }
  return c.body(out.csv, 200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${out.filename.replace(/[^\w.-]/g, '_')}"` });
});

A.get('/sponsors', async c => c.json(await db.listSponsors()));
function cleanSponsor(b, partial) {
  const s = {};
  for (const k of ['name', 'line', 'url', 'placement', 'starts_on', 'ends_on']) if (b[k] !== undefined) s[k] = str(b[k], k === 'line' ? 140 : 300);
  if (b.active !== undefined) s.active = !!b.active;
  if (b.founding !== undefined) s.founding = !!b.founding;
  if (!partial && (!s.name || !s.line || !s.url || !s.placement)) throw new Bad('Name, line, link and placement are required.');
  if (s.url && !/^https:\/\//i.test(s.url)) throw new Bad('The link must start with https://');
  if (s.placement && !/^(headline|cat:(money|raise|grow|you)|tool:[a-z0-9]+)$/.test(s.placement)) throw new Bad('Placement must be headline, cat:<money|raise|grow|you> or tool:<tool id>.');
  if (s.placement?.startsWith('tool:') && !tool(s.placement.slice(5))) throw new Bad('Unknown tool in placement.');
  if (s.founding && s.placement && !s.placement.startsWith('tool:')) throw new Bad('Founding sponsors take a single tool slot.');
  for (const k of ['starts_on', 'ends_on']) if (s[k] && !/^\d{4}-\d{2}-\d{2}$/.test(s[k])) throw new Bad('Dates must look like 2027-01-31.');
  return s;
}
A.post('/sponsors', async c => {
  const s = cleanSponsor(await body(c));
  if (s.founding && await db.foundingTaken() >= db.FOUNDING_SLOTS) throw new Bad(`All ${db.FOUNDING_SLOTS} founding slots are taken. Add this one at the standard price.`);
  return c.json({ ok: true, id: await db.addSponsor(s) }, 201);
});
A.patch('/sponsors/:id', async c => c.json({ ok: await db.updateSponsor(Number(c.req.param('id')), cleanSponsor(await body(c), true)) }));
A.delete('/sponsors/:id', async c => c.json({ ok: await db.deleteSponsor(Number(c.req.param('id'))) }));

A.get('/agent/tasks', async c => {
  const { TASKS } = await import('../agent/run.js');
  return c.json({ ready: !HOSTED && existsSync(/*turbopackIgnore: true*/ env.AGENT_FILE || 'data/agent.json'), hosted: HOSTED, tasks: Object.entries(TASKS).map(([id, t]) => ({ id, title: t.title, description: t.description })) });
});
A.post('/agent/run', async c => {
  if (HOSTED) throw new Bad('On Vercel, start agent runs from your computer: npm run agent -- run content. A run can take up to 30 minutes, longer than Vercel keeps a request open. Drafts still land in this queue.');
  const b = await body(c);
  const { startTask } = await import('../agent/run.js');
  if ((await db.listRuns(5)).some(r => r.status === 'running')) throw new Bad('A run is already in progress. Wait for it to finish.', 409);
  let started; try { started = await startTask(String(b.task || ''), { notes: str(b.notes, 2000) || undefined }); } catch (e) { throw new Bad(e.message); }
  started.done.then(r => { if (r.status !== 'done') console.error(`Agent run ${r.runId} ended: ${r.status} ${r.error || ''}`); });
  return c.json({ ok: true, runId: started.runId }, 202);
});
A.get('/runs', async c => { const { CONSOLE_URL } = await import('../agent/config.js'); return c.json((await db.listRuns(50)).map(r => ({ ...r, console_url: r.session_id ? CONSOLE_URL(r.session_id) : null }))); });
app.route('/admin/api', A);

/* ---------- Not found ---------- */
app.notFound(c => c.req.path.startsWith('/api/') ? c.json({ error: 'Not found' }, 404) : c.html(R.noticePage('Page not found', 'The link may be old or mistyped.', { status: 'err', cta: ['/', 'Back to the site'] }), 404));

export default app;
const { fileURLToPath } = await import('node:url');
if (!env.VERCEL && !env.MW_EMBEDDED && process.argv[1] && fileURLToPath(import.meta.url) === resolve(/*turbopackIgnore: true*/ process.argv[1])) {
  serve({ fetch: app.fetch, port: PORT }, info => {
    console.log(`Monthwick running at http://localhost:${info.port}`);
    if (!ADMIN_TOKEN) console.log('Admin is off. Set ADMIN_TOKEN in .env to use /admin.');
    if (!mail.mailConfigured()) console.log('Email is off. Set SMTP_URL in .env to send confirmations and outreach.');
  });
}
