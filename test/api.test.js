// Tests for the web server: pages, passports, forms, events, unsubscribe links and the admin API.
// Runs the Hono app in-process against a throwaway database. No network, no email is sent.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'mw-api-'));
Object.assign(process.env, { DB_PATH: join(dir, 'test.db'), ADMIN_TOKEN: 'test-admin-token-0123456789', BASE_URL: 'https://monthwick.test', APP_SECRET: 'test-secret', NODE_ENV: 'test', COFFEE_URL: 'https://buymeacoffee.com/example', BOOKING_URL: 'https://cal.com/example/15min', INDEXNOW_KEY: 'test0123indexnowkey' });
for (const k of ['SMTP_URL', 'SMTP_HOST', 'MAIL_TRANSPORT', 'OWNER_EMAIL']) delete process.env[k];

let app, db, mail;
before(async () => {
  app = (await import('../server/index.js')).default;
  db = await import('../server/db.js');
  mail = await import('../server/mail.js');
});

const req = (path, { method = 'GET', body, headers = {} } = {}) => app.fetch(new Request('http://localhost' + path, {
  method, headers: { ...(body !== undefined && typeof body !== 'string' ? { 'content-type': 'application/json' } : {}), ...headers },
  body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body)
}));
const admin = (path, opts = {}) => req('/admin/api' + path, { ...opts, headers: { authorization: 'Bearer ' + process.env.ADMIN_TOKEN, ...opts.headers } });
const passport = over => ({ n: 'Counterly', o: 'Billing for hardware stores', s: 'Seed', c: 'USD', r: 14500, g: 7, w: 9.5, a: 0, ...over });

test('home, workbench and tool pages render in server mode with meta tags', async () => {
  const home = await req('/');
  assert.equal(home.status, 200);
  const h = await home.text();
  assert.match(h, /data-server="1"/);
  assert.match(h, /<link rel="canonical" href="https:\/\/monthwick\.test\/">/);
  assert.match(home.headers.get('content-security-policy'), /script-src 'self'/);
  const t = await (await req('/tools/runway')).text();
  assert.match(t, /<title>Startup Runway Calculator: [^<]* \| Monthwick<\/title>/);
  assert.match(t, /og\/tool\/runway\.png/);
  // The tool's own content is in the HTML for crawlers that do not run JavaScript, and the old landing is not.
  assert.equal((t.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(t, /<h1 id="g-title">Startup runway calculator<\/h1>/);
  assert.match(t, /Worked example/);
  assert.doesNotMatch(t, /id="site"|Default<\/span>|id="letterForm"/); // no copy of the old landing page
  assert.ok(t.length < 16000, `tool page is ${t.length} bytes`);
  assert.match(t, /href="\/tools\/alive"/);
  const app = await (await req('/app')).text();
  assert.match(app, /<meta name="robots" content="noindex, follow">/);
  assert.equal((await req('/tools/nope')).status, 404);
});

test('a shared wick renders from the link alone, with its own preview image', async () => {
  const r = await req('/w/9.8-alive');
  assert.equal(r.status, 200);
  const h = await r.text();
  assert.match(h, /9\.8 months of wick/);
  assert.match(h, /Default alive/);
  assert.match(h, /og\/w\/9\.8-alive\.png/);
  assert.match(h, /noindex/);
  assert.match(await (await req('/w/inf-alive')).text(), /Not burning/);
  assert.match(await (await req('/w/3.2-dead')).text(), /Default dead/);
  for (const bad of ['/w/abc', '/w/9.8-happy', '/w/inf-dead', '/w/123.4-alive', '/w/9.8-alive<script>']) assert.equal((await req(bad)).status, 404, bad);
  const img = await req('/og/w/3.2-dead.png');
  assert.equal(img.headers.get('content-type'), 'image/png');
  assert.deepEqual([...new Uint8Array(await img.arrayBuffer()).slice(0, 4)], [0x89, 0x50, 0x4e, 0x47]);
  assert.equal((await req('/og/w/nope.png')).status, 404);
});

test('short addresses redirect, and the home page carries structured data and an icon', async () => {
  for (const [from, to] of [['/sponsor', '/sponsors'], ['/runway', '/tools/runway'], ['/passport', '/tools/passport']]) {
    const r = await req(from);
    assert.equal(r.status, 301, from);
    assert.equal(r.headers.get('location'), to);
  }
  const h = await (await req('/')).text();
  const ld = JSON.parse(h.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  const types = ld['@graph'].map(n => n['@type']);
  for (const t of ['Organization', 'WebSite', 'WebApplication', 'FAQPage']) assert.ok(types.includes(t), t);
  assert.ok(ld['@graph'].find(n => n['@type'] === 'FAQPage').mainEntity.length >= 5);
  const tool = await (await req('/tools/safe')).text();
  const tl = JSON.parse(tool.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
  for (const t of ['WebApplication', 'BreadcrumbList', 'FAQPage']) assert.ok(tl.some(n => n['@type'] === t), t);
  assert.equal((await req('/icon.png')).headers.get('content-type'), 'image/png');
  assert.equal((await (await req('/site.webmanifest')).json()).name, 'Monthwick');
});

test('sitemap lists the site pages and every tool, and robots keeps private paths out', async () => {
  const sm = await (await req('/sitemap.xml')).text();
  assert.equal((sm.match(/<url>/g) || []).length, 45); // 21 site pages and 24 tools
  assert.doesNotMatch(sm, /\/stats</);
  const { ARTICLES } = await import('../lib/articles.ts');
  const llms = await (await req('/llms.txt')).text();
  for (const a of ARTICLES) { // server/render.js keeps its own list; it must not drift from lib/articles.ts
    assert.ok(sm.includes(`https://monthwick.test${a.path}</loc>`), `sitemap lists ${a.path}`);
    assert.ok(llms.includes(`${a.path})`), `llms.txt lists ${a.path}`);
    assert.ok(a.title.length <= 58, `${a.path} title is ${a.title.length} chars`);
    assert.ok(a.description.length >= 110 && a.description.length <= 170, `${a.path} description is ${a.description.length} chars`);
  }
  assert.match(sm, /<loc>https:\/\/monthwick\.test\/tools\/safe<\/loc><lastmod>\d{4}-\d\d-\d\d<\/lastmod>/);
  assert.doesNotMatch(sm, /\/app</); // the workbench is noindex, so it is not in the sitemap
  const rb = await (await req('/robots.txt')).text();
  for (const p of ['/admin', '/api/', '/go/']) assert.match(rb, new RegExp(`Disallow: ${p}`));
  assert.doesNotMatch(rb, /Disallow: \/p\//); // passports are noindex; crawlers must be able to read that
  assert.match(rb, /User-agent: GPTBot/); assert.match(rb, /Sitemap: https:\/\/monthwick\.test\/sitemap\.xml/);
});

test('llms.txt and llms-full.txt describe every tool for AI assistants', async () => {
  const r = await req('/llms.txt');
  assert.equal(r.status, 200); assert.match(r.headers.get('content-type'), /text\/plain/);
  const t = await r.text();
  assert.match(t, /^# Monthwick\n\n> /);
  assert.equal((t.match(/\]\(https:\/\/monthwick\.test\/tools\/[a-z0-9]+\)/g) || []).length, 24);
  const full = await (await req('/llms-full.txt')).text();
  assert.match(full, /## Post-money SAFE converter/); assert.match(full, /Worked example/);
});

test('passport: publish, read, update with the key, refuse without it', async () => {
  const r = await req('/api/passports', { method: 'POST', body: { data: passport() } });
  assert.equal(r.status, 201);
  const { slug, editKey, url } = await r.json();
  assert.match(slug, /^[\w-]{6,}$/);
  assert.equal(url, `https://monthwick.test/p/${slug}`);

  const got = await (await req('/api/passports/' + slug)).json();
  assert.equal(got.data.n, 'Counterly');

  assert.equal((await req('/api/passports/' + slug, { method: 'PUT', body: { editKey, data: passport({ r: 20000 }) } })).status, 200);
  assert.equal((await (await req('/api/passports/' + slug)).json()).data.r, 20000);
  assert.equal((await req('/api/passports/' + slug, { method: 'PUT', body: { editKey: 'wrong', data: passport() } })).status, 403);

  const page = await req('/p/' + slug);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /Counterly · Startup Passport/);
  assert.match(html, /noindex/);
  assert.match(html, /not checked by Monthwick/);
});

test('passport input is cleaned: no name is refused, numbers are clamped, junk dropped', async () => {
  assert.equal((await req('/api/passports', { method: 'POST', body: { data: passport({ n: '  ' }) } })).status, 400);
  const r = await (await req('/api/passports', { method: 'POST', body: { data: passport({ g: 99999, s: 'Unicorn', c: 'XXX', evil: '<script>' }) } })).json();
  const d = (await (await req('/api/passports/' + r.slug)).json()).data;
  assert.equal(d.g, 1000);
  assert.equal(d.s, 'Idea');
  assert.equal(d.c, 'USD');
  assert.ok(!('evil' in d));
});

test('passport names are escaped on the public page', async () => {
  const r = await (await req('/api/passports', { method: 'POST', body: { data: passport({ n: '<img src=x onerror=alert(1)>' }) } })).json();
  const html = await (await req('/p/' + r.slug)).text();
  assert.ok(!html.includes('<img src=x'));
  assert.match(html, /&lt;img src=x/);
});

test('passport preview image is a PNG', async () => {
  const { slug } = await (await req('/api/passports', { method: 'POST', body: { data: passport() } })).json();
  const r = await req(`/og/p/${slug}.png`);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('content-type'), 'image/png');
  const b = new Uint8Array(await r.arrayBuffer());
  assert.deepEqual([...b.slice(1, 4)], [80, 78, 71]); // "PNG"
});

test('sponsor and client leads are saved; bad email and bots are handled', async () => {
  assert.equal((await req('/api/leads', { method: 'POST', body: { kind: 'sponsor', name: 'Ana', email: 'ana@finbase.example', company: 'Finbase', topic: 'Category slot' } })).status, 201);
  assert.equal((await req('/api/leads', { method: 'POST', body: { kind: 'sponsor', name: 'Ana', email: 'not-an-email' } })).status, 400);
  const bot = await req('/api/leads', { method: 'POST', body: { kind: 'client', name: 'Bot', email: 'bot@spam.example', hp: 'filled' } });
  assert.equal(bot.status, 200);
  const leads = await db.listLeads();
  assert.ok(leads.some(l => l.company === 'Finbase'));
  assert.ok(!leads.some(l => l.email === 'bot@spam.example'));
});

test('weekly letter: subscribe is confirmed straight away when email is off, and unsubscribe works', async () => {
  const r = await (await req('/api/subscribe', { method: 'POST', body: { email: 'Reader@Example.com' } })).json();
  assert.equal(r.ok, true);
  const row = await db.getSubscriber('reader@example.com');
  assert.equal(row.confirmed, 1);
  assert.equal((await req('/s/unsub/' + row.token, { method: 'POST' })).status, 200);
  assert.ok((await db.getSubscriber('reader@example.com')).unsubscribed_at);
});

test('outreach unsubscribe link puts the address on the do-not-contact list', async () => {
  const t = mail.unsubToken('owner@prospect.example');
  assert.equal((await req('/u/' + t)).status, 200);
  assert.equal((await db.isSuppressed('owner@prospect.example')), true);
  assert.equal((await req('/u/forged-token')).status, 404);
});

test('events: only known events and real tools are counted', async () => {
  const before = (await db.topKeys('tool_open', 1, 50)).find(k => k.key === 'runway')?.n || 0;
  assert.equal((await req('/api/events', { method: 'POST', body: { name: 'tool_open', key: 'runway' } })).status, 204);
  await req('/api/events', { method: 'POST', body: { name: 'tool_open', key: 'not-a-tool' } });
  await req('/api/events', { method: 'POST', body: { name: 'drop_table', key: 'x' } });
  const after = await db.topKeys('tool_open', 1, 50);
  assert.equal(after.find(k => k.key === 'runway').n, before + 1);
  assert.ok(!after.some(k => k.key === 'not-a-tool'));
});

test('visitor numbers: a first visit takes the next number, a return keeps it, bots and junk get none', async () => {
  const first = await (await req('/api/visit', { method: 'POST', body: {} })).json();
  assert.ok(Number.isInteger(first.n) && first.n >= 1);
  assert.equal(first.coffee, 'https://buymeacoffee.com/example');
  const second = await (await req('/api/visit', { method: 'POST', body: '' })).json();
  assert.equal(second.n, first.n + 1);
  const back = await (await req('/api/visit', { method: 'POST', body: { n: first.n } })).json();
  assert.equal(back.n, first.n); // a returning browser keeps its number
  assert.equal(back.total, second.n);
  const made = await (await req('/api/visit', { method: 'POST', body: { n: 999999 } })).json();
  assert.equal(made.n, second.n + 1); // a number higher than the total is not believed: treated as new
  const bot = await (await req('/api/visit', { method: 'POST', body: {}, headers: { 'user-agent': 'Googlebot/2.1' } })).json();
  assert.equal(bot.n, null);
  const preview = await (await req('/api/visit', { method: 'POST', body: {}, headers: { host: 'monthwick-abc123-team.vercel.app' } })).json();
  assert.equal(preview.n, null); // deployment URLs and post-deploy checks are not visitors
  assert.equal(await db.visitorTotal(), made.n);
  const o = await (await admin('/overview')).json();
  assert.equal(o.visitors, made.n);
  assert.equal(o.events30d.visitor_new, 3);
  assert.equal(o.events30d.visit_return, 1);
  // Hammering the return path from one address keeps answering but stops counting after 60 an hour.
  for (let i = 0; i < 70; i++) assert.equal((await (await req('/api/visit', { method: 'POST', body: { n: first.n } })).json()).n, first.n);
  assert.equal((await (await admin('/overview')).json()).events30d.visit_return, 60);
});

test('the coffee link is served on boot and its clicks are counted by place', async () => {
  assert.equal((await (await req('/api/boot')).json()).coffee, 'https://buymeacoffee.com/example');
  assert.equal((await req('/api/events', { method: 'POST', body: { name: 'coffee', key: 'share' } })).status, 204);
  const o = await (await admin('/overview')).json();
  assert.deepEqual(o.coffeeByPlace, [{ key: 'share', n: 1 }]);
});

test('sponsor clicks redirect only to the saved link and are counted', async () => {
  const id = await db.addSponsor({ name: 'Finbase', line: 'Banking for founders.', url: 'https://finbase.example/?ref=ly', placement: 'cat:raise' });
  const r = await req('/go/s/' + id);
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('location'), 'https://finbase.example/?ref=ly');
  assert.equal((await db.listSponsors()).find(s => s.id === id).clicks, 1);
  const boot = await (await req('/api/boot')).json();
  assert.ok(boot.sponsors.some(s => s.id === id));
});

test('admin API needs the token', async () => {
  assert.equal((await req('/admin/api/overview')).status, 401);
  assert.equal((await req('/admin/api/overview', { headers: { authorization: 'Bearer nope' } })).status, 401);
  const r = await admin('/overview');
  assert.equal(r.status, 200);
  const o = await r.json();
  assert.equal(o.mail, false);
  assert.ok(o.passports >= 1);
});

test('admin: approve a draft; email drafts cannot be faked as sent and will not send without a postal address', async () => {
  const pid = await db.upsertProspect({ kind: 'sponsor', name: 'Priya', company: 'Ledgerline', email: 'priya@ledgerline.example', source: 'test' });
  const did = await db.addDraft({ channel: 'email', kind: 'sponsor_pitch', body: 'Hi Priya', prospect_id: pid, meta: { subject: 'Hello' } });
  assert.equal((await admin('/drafts/' + did, { method: 'PATCH', body: { status: 'approved', body: 'Hi Priya, edited' } })).status, 200);
  assert.equal((await db.getDraft(did)).body, 'Hi Priya, edited');
  assert.equal((await admin('/drafts/' + did, { method: 'PATCH', body: { status: 'sent' } })).status, 400);
  const send = await admin(`/drafts/${did}/send`, { method: 'POST', body: {} });
  assert.equal(send.status, 400);
  assert.equal((await db.getDraft(did)).status, 'approved');
});

test('admin: social drafts can be marked posted after approval', async () => {
  const did = await db.addDraft({ channel: 'x', kind: 'post', body: 'A post' });
  await admin('/drafts/' + did, { method: 'PATCH', body: { status: 'approved' } });
  assert.equal((await admin('/drafts/' + did, { method: 'PATCH', body: { status: 'sent' } })).status, 200);
  assert.equal((await db.getDraft(did)).status, 'sent');
  assert.equal((await admin('/drafts/' + did, { method: 'PATCH', body: { status: 'pending' } })).status, 400);
});

test('admin: CSV import skips bad rows and anyone who opted out', async () => {
  await db.suppress('gone@example.com', 'manual');
  const csv = 'name,email,company,kind\nA,a@one.example,One,sponsor\nB,not-an-email,Two,partner\nC,gone@example.com,Three,sponsor\n';
  const r = await (await admin('/prospects/import', { method: 'POST', body: csv, headers: { 'content-type': 'text/csv' } })).json();
  assert.deepEqual({ added: r.added, skipped: r.skipped, blocked: r.blocked }, { added: 1, skipped: 1, blocked: 1 });
});

test('admin: sponsor placements are validated', async () => {
  assert.equal((await admin('/sponsors', { method: 'POST', body: { name: 'X', line: 'Y', url: 'http://insecure.example', placement: 'headline' } })).status, 400);
  assert.equal((await admin('/sponsors', { method: 'POST', body: { name: 'X', line: 'Y', url: 'https://ok.example', placement: 'tool:nope' } })).status, 400);
  assert.equal((await admin('/sponsors', { method: 'POST', body: { name: 'X', line: 'Y', url: 'https://ok.example', placement: 'tool:runway' } })).status, 201);
});

test('admin: subscriber export is a CSV download', async () => {
  const r = await admin('/subscribers.csv');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/csv/);
  assert.match(await r.text(), /^email,source,confirmed,created_at/);
});

test('unknown API paths return JSON 404, pages return HTML 404', async () => {
  const a = await req('/api/nope');
  assert.equal(a.status, 404);
  assert.deepEqual(await a.json(), { error: 'Not found' });
  const p = await req('/nope');
  assert.equal(p.status, 404);
  assert.match(await p.text(), /Page not found/);
});

test('the old public stats address sends visitors home', async () => {
  const r = await req('/stats');
  assert.equal(r.status, 301);
  assert.equal(new URL(r.headers.get('location'), 'http://x').pathname, '/');
  assert.equal((await req('/api/stats')).status, 404);
});

test('booking link is served on boot and its clicks are counted', async () => {
  const b = await (await req('/api/boot')).json();
  assert.equal(b.booking, 'https://cal.com/example/15min');
  assert.equal((await req('/api/events', { method: 'POST', body: { name: 'book', key: 'tool-runway' } })).status, 204);
});

test('founding sponsors: tool slots only, five at most, counted on boot', async () => {
  const add = over => admin('/sponsors', { method: 'POST', body: { name: 'Acme', line: 'A line', url: 'https://acme.test', placement: 'tool:runway', founding: true, ...over } });
  assert.equal((await add({ placement: 'headline' })).status, 400);
  const before = (await (await req('/api/boot')).json()).founding;
  assert.deepEqual(before, { slots: 5, taken: 0 });
  const ids = [];
  for (const t of ['runway', 'alive', 'unit', 'burnmult', 'breakeven']) { const r = await add({ placement: 'tool:' + t }); assert.equal(r.status, 201); ids.push((await r.json()).id); }
  assert.equal((await (await req('/api/boot')).json()).founding.taken, 5);
  const sixth = await add({ placement: 'tool:pricing' });
  assert.equal(sixth.status, 400);
  assert.match((await sixth.json()).error, /founding slots are taken/);
  assert.equal((await add({ placement: 'tool:pricing', founding: false })).status, 201); // the standard price still works
  for (const id of ids) await admin('/sponsors/' + id, { method: 'DELETE' });
  assert.equal((await (await req('/api/boot')).json()).founding.taken, 0);
});

test('traffic channels: only coarse channel labels are accepted, and the admin groups them', async () => {
  for (const key of ['search:google', 'ai:chatgpt', 'ad:g-runway']) await req('/api/events', { method: 'POST', body: { name: 'arrival', key } });
  await req('/api/events', { method: 'POST', body: { name: 'tool_open_by', key: 'ai:chatgpt' } });
  await req('/api/events', { method: 'POST', body: { name: 'publish_by', key: 'ai:chatgpt' } });
  for (const key of ['https://chatgpt.com/c/123', 'ai:chat gpt', 'person@example.com', 'x'.repeat(80)]) await req('/api/events', { method: 'POST', body: { name: 'arrival', key } });
  const o = await (await admin('/overview')).json();
  const chat = o.sources.find(r => r.key === 'ai:chatgpt');
  assert.deepEqual({ a: chat.arrivals, o: chat.opens, p: chat.publishes, g: chat.group }, { a: 1, o: 1, p: 1, g: 'ai' });
  assert.ok(o.sources.some(r => r.key === 'ad:g-runway'));
  assert.ok(o.sources.every(r => /^(direct|(search|ai|social|ad|ref|site):[a-z0-9._-]{1,50})$/.test(r.key)), 'no URLs or free text stored');
});

test('IndexNow: the key file is served, other .txt names are not, and the ping lists every sitemap URL', async () => {
  const r = await req('/test0123indexnowkey.txt');
  assert.equal(r.status, 200); assert.equal(await r.text(), 'test0123indexnowkey');
  assert.notEqual((await req('/someotherkey1234.txt')).status, 200);
  const { payload } = await import('../scripts/indexnow.js');
  const all = payload('https://monthwick.test', 'test0123indexnowkey', []);
  assert.equal(all.host, 'monthwick.test'); assert.equal(all.keyLocation, 'https://monthwick.test/test0123indexnowkey.txt');
  assert.equal(all.urlList.length, 45); assert.ok(all.urlList.includes('https://monthwick.test/guides/when-to-start-fundraising'));
  assert.deepEqual(payload('https://monthwick.test', 'k'.repeat(8), ['/guides']).urlList, ['https://monthwick.test/guides']);
});

test('cross-site writes are refused; same-site and server-to-server writes pass', async () => {
  const lead = { kind: 'client', name: 'Ada', email: 'ada@example.com', message: 'hi' };
  assert.equal((await req('/api/leads', { method: 'POST', body: lead, headers: { origin: 'https://evil.example' } })).status, 403);
  assert.equal((await req('/api/subscribe', { method: 'POST', body: { email: 'x@example.com' }, headers: { 'sec-fetch-site': 'cross-site' } })).status, 403);
  assert.equal((await admin('/suppress', { method: 'POST', body: { email: 'x@example.com' }, headers: { origin: 'https://evil.example' } })).status, 403);
  assert.equal((await req('/api/events', { method: 'POST', body: { name: 'cta', key: 'x' }, headers: { origin: 'http://localhost', 'sec-fetch-site': 'same-origin' } })).status, 204);
  assert.equal((await req('/api/events', { method: 'POST', body: { name: 'cta', key: 'x' } })).status, 204);
  assert.equal((await req('/api/health')).status, 200); // reads are untouched
});

test('the subscriber export quotes cells and defuses spreadsheet formulas', async () => {
  await req('/api/subscribe', { method: 'POST', body: { email: '=cmd@example.com' } });
  const csv = await (await admin('/subscribers.csv')).text();
  assert.match(csv, /"'=cmd@example\.com"/);
});

test('full backup: admin only, and the SQL restores every table and row into an empty database', async () => {
  assert.equal((await req('/admin/api/backup.sql')).status, 401);
  await db.addSubscriber('backup.o\'reilly@example.com', 'test');
  const r = await admin('/backup.sql');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-disposition'), /attachment; filename="monthwick-backup-\d{4}-\d{2}-\d{2}\.sql"/);
  const sql = await r.text();
  const { createClient } = await import('@libsql/client');
  const copy = createClient({ url: 'file:' + join(dir, 'restored.db') });
  await copy.executeMultiple(sql);
  for (const t of ['passports', 'leads', 'subscribers', 'sponsors', 'counters', 'events_daily', 'prospects', 'drafts']) {
    const a = (await db.client.execute(`SELECT COUNT(*) AS n FROM ${t}`)).rows[0].n;
    const b = (await copy.execute(`SELECT COUNT(*) AS n FROM ${t}`)).rows[0].n;
    assert.equal(Number(b), Number(a), `${t} rows`);
  }
  assert.equal((await copy.execute("SELECT email FROM subscribers WHERE email LIKE 'backup.%'")).rows[0].email, "backup.o'reilly@example.com");
  copy.close();
});

test('backup by email: refused while email is off, then sent once with the SQL attached, and a repeat run is skipped', async () => {
  const off = await admin('/backup/email', { method: 'POST', body: {} });
  assert.equal(off.status, 503);
  assert.match((await off.json()).error, /Email is not set up/);
  process.env.MAIL_TRANSPORT = 'json';
  try {
    const r = await admin('/backup/email', { method: 'POST', body: {} });
    assert.equal(r.status, 200);
    const j = await r.json();
    assert.equal(j.sent, true);
    assert.equal(j.to, 'yashsuthar.dev@gmail.com');
    assert.match(j.file, /^monthwick-backup-\d{4}-\d{2}-\d{2}\.sql$/);
    const { emailBackup } = await import('../server/backup.js');
    assert.deepEqual(await emailBackup({ skipIfRecent: true }), { skipped: true }); // the schedule delivered twice
    const o = await (await admin('/overview')).json();
    assert.ok(o.backupSentAt > Date.now() / 1000 - 60);
    assert.equal(o.backupTo, 'yashsuthar.dev@gmail.com');
  } finally { delete process.env.MAIL_TRANSPORT; }
});
