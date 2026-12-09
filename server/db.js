// Storage for Monthwick: SQLite through libSQL.
// Locally it is a file (data/monthwick.db). On Vercel or any serverless host, set TURSO_DATABASE_URL and
// TURSO_AUTH_TOKEN and the same queries run against a hosted Turso database.
// Shared by the web server (server/index.js) and the marketing agent (agent/).
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { randomBytes } from 'node:crypto';

const env = process.env;
// Vercel can put a prefix on the names a connected database creates (MW_TURSO_DATABASE_URL); accept that too.
const URL_KEY = ['TURSO_DATABASE_URL', 'LIBSQL_URL'].find(k => env[k])
  || Object.keys(env).find(k => k.endsWith('_TURSO_DATABASE_URL') || (k.endsWith('DATABASE_URL') && /^libsql:/.test(env[k])));
const REMOTE_URL = URL_KEY ? env[URL_KEY] : '';
const AUTH_TOKEN = URL_KEY ? env[URL_KEY.replace(/DATABASE_URL$|URL$/, 'AUTH_TOKEN')] || env.TURSO_AUTH_TOKEN || env.LIBSQL_AUTH_TOKEN : undefined;
// On Vercel the disk is read-only and wiped between requests. Without a hosted database the site still runs,
// but on a throwaway file in /tmp, and the admin shows a warning.
const FILE = env.VERCEL && !REMOTE_URL ? '/tmp/monthwick.db' : resolve(/*turbopackIgnore: true*/ env.DB_PATH || 'data/monthwick.db');
const LOCAL = !REMOTE_URL;
export const STORAGE = REMOTE_URL ? 'hosted' : env.VERCEL ? 'temporary' : 'file';
if (STORAGE === 'temporary') console.warn('No TURSO_DATABASE_URL set: data is stored in /tmp and will be lost. Connect a Turso database.');
if (LOCAL) mkdirSync(dirname(FILE), { recursive: true });
// The web client is plain JavaScript (HTTPS); the full client adds local files through a native module.
const { createClient } = LOCAL ? await import('@libsql/client') : await import('@libsql/client/web');
export const client = createClient(LOCAL ? { url: `file:${FILE}` } : { url: REMOTE_URL, authToken: AUTH_TOKEN || undefined });

// A small statement API shaped like node:sqlite's, but async: await db.prepare(sql).get(...args)
const clean = args => args.map(v => v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v);
const toObj = (cols, row) => { const o = {}; cols.forEach((c, i) => { o[c] = row[i]; }); return o; };
const execute = (sql, args) => client.execute({ sql, args: clean(args) });
export const db = {
  prepare: sql => ({
    all: async (...a) => { const r = await execute(sql, a); return r.rows.map(x => toObj(r.columns, x)); },
    get: async (...a) => { const r = await execute(sql, a); return r.rows.length ? toObj(r.columns, r.rows[0]) : undefined; },
    run: async (...a) => { const r = await execute(sql, a); return { changes: r.rowsAffected, lastInsertRowid: r.lastInsertRowid == null ? null : Number(r.lastInsertRowid) }; }
  }),
  exec: sql => client.executeMultiple(sql)
};

if (LOCAL) await db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 4000;');
await db.exec(`
CREATE TABLE IF NOT EXISTS passports (
  slug TEXT PRIMARY KEY,
  edit_key TEXT NOT NULL,
  data TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('sponsor','client')),
  name TEXT, email TEXT NOT NULL, company TEXT, website TEXT,
  topic TEXT, message TEXT, snapshot TEXT, utm TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS subscribers (
  email TEXT PRIMARY KEY,
  source TEXT, token TEXT NOT NULL,
  confirmed INTEGER NOT NULL DEFAULT 0,
  unsubscribed_at TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS events_daily (
  day TEXT NOT NULL, name TEXT NOT NULL, key TEXT NOT NULL DEFAULT '',
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, name, key)
);
CREATE TABLE IF NOT EXISTS sponsors (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL, line TEXT NOT NULL, url TEXT NOT NULL,
  placement TEXT NOT NULL,            -- 'tool:runway' | 'cat:raise' | 'headline'
  starts_on TEXT, ends_on TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  impressions INTEGER NOT NULL DEFAULT 0,
  clicks INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
-- Marketing (used by the agent and the admin queue)
CREATE TABLE IF NOT EXISTS prospects (
  id INTEGER PRIMARY KEY,
  kind TEXT NOT NULL DEFAULT 'sponsor', -- sponsor | partner | community | press | founder
  name TEXT, company TEXT, email TEXT, website TEXT, role TEXT,
  notes TEXT, source TEXT,
  status TEXT NOT NULL DEFAULT 'new',   -- new | drafted | contacted | replied | won | lost | do_not_contact
  created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS prospects_email ON prospects(email) WHERE email IS NOT NULL AND email <> '';
CREATE TABLE IF NOT EXISTS campaigns (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL, channel TEXT NOT NULL, objective TEXT,
  budget_cents INTEGER, plan TEXT,      -- plan: JSON
  status TEXT NOT NULL DEFAULT 'draft', -- draft | approved | live | done
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS drafts (
  id INTEGER PRIMARY KEY,
  channel TEXT NOT NULL,                -- x | linkedin | email | reddit | newsletter | blog | ad
  kind TEXT, title TEXT, body TEXT NOT NULL,
  prospect_id INTEGER REFERENCES prospects(id) ON DELETE SET NULL,
  campaign_id INTEGER REFERENCES campaigns(id) ON DELETE SET NULL,
  meta TEXT,                            -- JSON: subject, scheduled_for, utm, variant...
  status TEXT NOT NULL DEFAULT 'pending', -- pending | approved | rejected | sent | failed
  created_by TEXT NOT NULL DEFAULT 'agent',
  created_at TEXT NOT NULL, decided_at TEXT, sent_at TEXT, error TEXT
);
CREATE TABLE IF NOT EXISTS suppression (
  email TEXT PRIMARY KEY, reason TEXT, created_at TEXT NOT NULL
);
-- Running totals, e.g. how many browsers have ever visited ('visitors'). One row per counter.
CREATE TABLE IF NOT EXISTS counters (
  name TEXT PRIMARY KEY,
  n INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS agent_runs (
  id INTEGER PRIMARY KEY,
  task TEXT NOT NULL, args TEXT, session_id TEXT,
  status TEXT NOT NULL DEFAULT 'running', -- running | done | failed | budget_reached
  cost_cents INTEGER, summary TEXT, error TEXT,
  started_at TEXT NOT NULL, ended_at TEXT
);
`);

// Columns added after launch. CREATE TABLE IF NOT EXISTS leaves existing tables alone, so add them here.
if (!(await db.prepare('PRAGMA table_info(sponsors)').all()).some(c => c.name === 'founding'))
  await db.exec('ALTER TABLE sponsors ADD COLUMN founding INTEGER NOT NULL DEFAULT 0');

export const now = () => new Date().toISOString();
export const today = () => new Date().toISOString().slice(0, 10);
export const token = (n = 16) => randomBytes(n).toString('base64url');

/* ---------- Passports ---------- */
const SLUG_ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
async function newSlug() {
  for (let tries = 0; tries < 8; tries++) {
    const b = randomBytes(7);
    let s = '';
    for (const x of b) s += SLUG_ABC[x % SLUG_ABC.length];
    if (!(await db.prepare('SELECT 1 FROM passports WHERE slug = ?').get(s))) return s;
  }
  throw new Error('Could not allocate a passport slug');
}
export async function createPassport(data) {
  const slug = await newSlug(), editKey = token(18), t = now();
  await db.prepare('INSERT INTO passports (slug, edit_key, data, created_at, updated_at) VALUES (?,?,?,?,?)').run(slug, editKey, JSON.stringify(data), t, t);
  return { slug, editKey };
}
export async function updatePassport(slug, editKey, data) {
  const r = await db.prepare('UPDATE passports SET data = ?, updated_at = ? WHERE slug = ? AND edit_key = ?').run(JSON.stringify(data), now(), slug, editKey);
  return r.changes > 0;
}
export async function getPassport(slug, countView = false) {
  const row = await db.prepare('SELECT slug, data, views, created_at, updated_at FROM passports WHERE slug = ?').get(slug);
  if (!row) return null;
  if (countView) await db.prepare('UPDATE passports SET views = views + 1 WHERE slug = ?').run(slug);
  return { ...row, data: JSON.parse(row.data) };
}

/* ---------- Leads, subscribers ---------- */
export async function addLead(l) {
  const r = await db.prepare(`INSERT INTO leads (kind, name, email, company, website, topic, message, snapshot, utm, created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?)`).run(l.kind, l.name || null, l.email, l.company || null, l.website || null, l.topic || null, l.message || null, l.snapshot || null, l.utm || null, now());
  return r.lastInsertRowid;
}
export async function addSubscriber(email, source) {
  const existing = await db.prepare('SELECT email, token, unsubscribed_at FROM subscribers WHERE email = ?').get(email);
  if (existing) {
    if (existing.unsubscribed_at) await db.prepare('UPDATE subscribers SET unsubscribed_at = NULL WHERE email = ?').run(email);
    return { token: existing.token, created: false };
  }
  const t = token(12);
  await db.prepare('INSERT INTO subscribers (email, source, token, created_at) VALUES (?,?,?,?)').run(email, source || null, t, now());
  return { token: t, created: true };
}
export const confirmSubscriber = async t => (await db.prepare('UPDATE subscribers SET confirmed = 1 WHERE token = ?').run(t)).changes > 0;
export async function unsubscribe(t) {
  const row = await db.prepare('SELECT email FROM subscribers WHERE token = ?').get(t);
  if (!row) return null;
  await db.prepare('UPDATE subscribers SET unsubscribed_at = ? WHERE token = ?').run(now(), t);
  await suppress(row.email, 'unsubscribed');
  return row.email;
}
export const getSubscriber = email => db.prepare('SELECT * FROM subscribers WHERE email = ?').get(email);
export const unsuppress = (email, reason) => db.prepare('DELETE FROM suppression WHERE email = ? AND reason = ?').run(String(email).toLowerCase(), reason);

/* ---------- Anonymous event counters (no cookies, no IPs, daily totals only) ---------- */
export async function track(name, key = '') {
  await db.prepare(`INSERT INTO events_daily (day, name, key, count) VALUES (?,?,?,1)
    ON CONFLICT(day, name, key) DO UPDATE SET count = count + 1`).run(today(), String(name).slice(0, 40), String(key || '').slice(0, 60));
}
export async function eventTotals(days = 30) {
  const rows = await db.prepare(`SELECT name, SUM(count) AS n FROM events_daily WHERE day >= date('now', ?) GROUP BY name`).all(`-${days} days`);
  return rows.reduce((o, r) => (o[r.name] = r.n, o), {});
}
export const eventSeries = (name, days = 30) =>
  db.prepare(`SELECT day, SUM(count) AS n FROM events_daily WHERE name = ? AND day >= date('now', ?) GROUP BY day ORDER BY day`).all(name, `-${days} days`);
export const topKeys = (name, days = 30, limit = 10) =>
  db.prepare(`SELECT key, SUM(count) AS n FROM events_daily WHERE name = ? AND key <> '' AND day >= date('now', ?) GROUP BY key ORDER BY n DESC LIMIT ?`).all(name, `-${days} days`, limit);

/* ---------- Visitor number ---------- */
// Each browser is given the next number once, on its first visit, and keeps it in its own storage.
// The server keeps only the running total: no cookies, no IP addresses, no visitor ids.
export async function nextVisitor() {
  const r = await db.prepare(`INSERT INTO counters (name, n) VALUES ('visitors', 1)
    ON CONFLICT(name) DO UPDATE SET n = n + 1 RETURNING n`).get();
  return Number(r.n);
}
export const visitorTotal = async () => Number((await db.prepare(`SELECT n FROM counters WHERE name = 'visitors'`).get())?.n || 0);

/* ---------- Public stats (real numbers only) ---------- */
const count = async sql => (await db.prepare(sql).get()).n;
export async function publicStats() {
  const [passports, passportsWeek, passportViews, toolOpens30d, subscribers, visitors] = await Promise.all([
    count('SELECT COUNT(*) AS n FROM passports'),
    count(`SELECT COUNT(*) AS n FROM passports WHERE created_at >= datetime('now','-7 days')`),
    count('SELECT COALESCE(SUM(views),0) AS n FROM passports'),
    count(`SELECT COALESCE(SUM(count),0) AS n FROM events_daily WHERE name = 'tool_open' AND day >= date('now','-30 days')`),
    count('SELECT COUNT(*) AS n FROM subscribers WHERE unsubscribed_at IS NULL'),
    visitorTotal()
  ]);
  return { passports, passportsWeek, passportViews, toolOpens30d, subscribers, visitors };
}

/* ---------- Sponsors ---------- */
// Founding sponsors: the first five tool slots, at a price locked in for as long as they stay.
export const FOUNDING_SLOTS = 5;
export const foundingTaken = () => count('SELECT COUNT(*) AS n FROM sponsors WHERE founding = 1');
export const activeSponsors = () => db.prepare(`SELECT id, name, line, url, placement FROM sponsors
  WHERE active = 1 AND (starts_on IS NULL OR starts_on <= date('now')) AND (ends_on IS NULL OR ends_on >= date('now'))`).all();
export async function sponsorClick(id) {
  const s = await db.prepare('SELECT url FROM sponsors WHERE id = ?').get(id);
  if (s) await db.prepare('UPDATE sponsors SET clicks = clicks + 1 WHERE id = ?').run(id);
  return s?.url || null;
}
export async function sponsorImpressions(ids) {
  for (const id of ids) await db.prepare('UPDATE sponsors SET impressions = impressions + 1 WHERE id = ?').run(id);
}

/* ---------- Marketing: prospects, drafts, campaigns, suppression, runs ---------- */
export async function suppress(email, reason = 'manual') {
  if (!email) return;
  await db.prepare('INSERT INTO suppression (email, reason, created_at) VALUES (?,?,?) ON CONFLICT(email) DO NOTHING').run(email.toLowerCase(), reason, now());
  await db.prepare(`UPDATE prospects SET status = 'do_not_contact' WHERE lower(email) = ?`).run(email.toLowerCase());
}
export const isSuppressed = async email => !!(email && await db.prepare('SELECT 1 FROM suppression WHERE email = ?').get(email.toLowerCase()));

export async function upsertProspect(p) {
  const email = p.email ? String(p.email).trim().toLowerCase() : null;
  if (email) {
    const ex = await db.prepare('SELECT id FROM prospects WHERE email = ?').get(email);
    if (ex) {
      await db.prepare(`UPDATE prospects SET name = COALESCE(?, name), company = COALESCE(?, company), website = COALESCE(?, website),
        role = COALESCE(?, role), notes = COALESCE(?, notes), kind = COALESCE(?, kind) WHERE id = ?`)
        .run(p.name || null, p.company || null, p.website || null, p.role || null, p.notes || null, p.kind || null, ex.id);
      return ex.id;
    }
  }
  const blocked = email && await isSuppressed(email);
  const r = await db.prepare(`INSERT INTO prospects (kind, name, company, email, website, role, notes, source, status, created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?)`).run(p.kind || 'sponsor', p.name || null, p.company || null, email, p.website || null, p.role || null, p.notes || null, p.source || 'import',
    blocked ? 'do_not_contact' : 'new', now());
  return r.lastInsertRowid;
}
export function listProspects({ status, kind, limit = 50 } = {}) {
  const w = [], a = [];
  if (status) { w.push('status = ?'); a.push(status); }
  if (kind) { w.push('kind = ?'); a.push(kind); }
  return db.prepare(`SELECT * FROM prospects ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY id DESC LIMIT ?`).all(...a, limit);
}
export const getProspect = id => db.prepare('SELECT * FROM prospects WHERE id = ?').get(id);
export const setProspectStatus = (id, status) => db.prepare('UPDATE prospects SET status = ? WHERE id = ?').run(status, id);

const withMeta = r => r ? { ...r, meta: r.meta ? JSON.parse(r.meta) : null } : null;
export async function addDraft(d) {
  const r = await db.prepare(`INSERT INTO drafts (channel, kind, title, body, prospect_id, campaign_id, meta, created_by, created_at)
    VALUES (?,?,?,?,?,?,?,?,?)`).run(d.channel, d.kind || null, d.title || null, d.body, d.prospect_id || null, d.campaign_id || null,
    d.meta ? JSON.stringify(d.meta) : null, d.created_by || 'agent', now());
  return r.lastInsertRowid;
}
export async function listDrafts({ status, channel, limit = 100 } = {}) {
  const w = [], a = [];
  if (status) { w.push('d.status = ?'); a.push(status); }
  if (channel) { w.push('d.channel = ?'); a.push(channel); }
  const rows = await db.prepare(`SELECT d.*, p.email AS prospect_email, p.name AS prospect_name, p.company AS prospect_company
    FROM drafts d LEFT JOIN prospects p ON p.id = d.prospect_id ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY d.id DESC LIMIT ?`).all(...a, limit);
  return rows.map(withMeta);
}
export const getDraft = async id => withMeta(await db.prepare('SELECT * FROM drafts WHERE id = ?').get(id));
export async function setDraftStatus(id, status, extra = {}) {
  const t = now();
  await db.prepare(`UPDATE drafts SET status = ?, decided_at = CASE WHEN ? IN ('approved','rejected') THEN ? ELSE decided_at END,
    sent_at = CASE WHEN ? = 'sent' THEN ? ELSE sent_at END, error = ?, body = COALESCE(?, body), title = COALESCE(?, title) WHERE id = ?`)
    .run(status, status, t, status, t, extra.error || null, extra.body || null, extra.title || null, id);
}
export const sentTodayCount = () => count(`SELECT COUNT(*) AS n FROM drafts WHERE channel = 'email' AND status = 'sent' AND sent_at >= date('now')`);

const withPlan = r => r ? { ...r, plan: JSON.parse(r.plan || '{}') } : null;
export async function addCampaign(c) {
  const r = await db.prepare('INSERT INTO campaigns (name, channel, objective, budget_cents, plan, created_at) VALUES (?,?,?,?,?,?)')
    .run(c.name, c.channel, c.objective || null, c.budget_cents ?? null, JSON.stringify(c.plan || {}), now());
  return r.lastInsertRowid;
}
export const listCampaigns = async (limit = 50) => (await db.prepare('SELECT * FROM campaigns ORDER BY id DESC LIMIT ?').all(limit)).map(withPlan);
export const getCampaign = async id => withPlan(await db.prepare('SELECT * FROM campaigns WHERE id = ?').get(id));
export const setCampaignStatus = (id, status) => db.prepare('UPDATE campaigns SET status = ? WHERE id = ?').run(status, id);

export async function startRun(task, args) {
  const r = await db.prepare('INSERT INTO agent_runs (task, args, started_at) VALUES (?,?,?)').run(task, JSON.stringify(args || {}), now());
  return r.lastInsertRowid;
}
export async function updateRun(id, f) {
  const cols = Object.keys(f).filter(k => ['session_id', 'status', 'cost_cents', 'summary', 'error', 'ended_at'].includes(k));
  if (!cols.length) return;
  await db.prepare(`UPDATE agent_runs SET ${cols.map(c => c + ' = ?').join(', ')} WHERE id = ?`).run(...cols.map(c => f[c]), id);
}
export const listRuns = (limit = 30) => db.prepare('SELECT * FROM agent_runs ORDER BY id DESC LIMIT ?').all(limit);

/* ---------- Admin overview ---------- */
export async function adminOverview() {
  const [stats, leadsNew, leadsTotal, draftsPending, emailsSentToday, prospects, sponsors, events30d, toolOpenSeries, passportSeries, topTools, visitorSeries, coffeeByPlace, arrivals, opensBySource, publishBySource] = await Promise.all([
    publicStats(),
    count(`SELECT COUNT(*) AS n FROM leads WHERE status = 'new'`),
    count('SELECT COUNT(*) AS n FROM leads'),
    count(`SELECT COUNT(*) AS n FROM drafts WHERE status = 'pending'`),
    sentTodayCount(),
    count('SELECT COUNT(*) AS n FROM prospects'),
    activeSponsors(),
    eventTotals(30),
    eventSeries('tool_open', 30),
    db.prepare(`SELECT substr(created_at,1,10) AS day, COUNT(*) AS n FROM passports WHERE created_at >= datetime('now','-30 days') GROUP BY day ORDER BY day`).all(),
    topKeys('tool_open', 30, 10),
    eventSeries('visitor_new', 30),
    topKeys('coffee', 30, 10),
    topKeys('arrival', 30, 40),
    topKeys('tool_open_by', 30, 40),
    topKeys('publish_by', 30, 40)
  ]);
  const backupSentAt = await backupLastSent();
  return { ...stats, backupSentAt, leadsNew, leadsTotal, draftsPending, emailsSentToday, prospects, sponsorsActive: sponsors.length, events30d, toolOpenSeries, passportSeries, topTools, visitorSeries, coffeeByPlace, sources: sourceTable(arrivals, opensBySource, publishBySource) };
}

/** Arrivals, tool opens and published passports per traffic channel, for the admin's "Where visitors come from". */
export function sourceTable(arrivals, opens, publishes) {
  const m = new Map(), row = k => m.get(k) || (m.set(k, { key: k, group: k.split(':')[0], arrivals: 0, opens: 0, publishes: 0 }), m.get(k));
  for (const r of arrivals) row(r.key).arrivals += Number(r.n);
  for (const r of opens) row(r.key).opens += Number(r.n);
  for (const r of publishes) row(r.key).publishes += Number(r.n);
  return [...m.values()].sort((a, b) => b.arrivals - a.arrivals || b.opens - a.opens);
}

/* ---------- Admin helpers ---------- */
export function listLeads({ status, kind, limit = 200 } = {}) {
  const w = [], a = [];
  if (status) { w.push('status = ?'); a.push(status); }
  if (kind) { w.push('kind = ?'); a.push(kind); }
  return db.prepare(`SELECT * FROM leads ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY id DESC LIMIT ?`).all(...a, limit);
}
export const setLeadStatus = async (id, status) => (await db.prepare('UPDATE leads SET status = ? WHERE id = ?').run(status, id)).changes > 0;
export const listSponsors = () => db.prepare('SELECT * FROM sponsors ORDER BY active DESC, id DESC').all();
export async function addSponsor(s) {
  const r = await db.prepare('INSERT INTO sponsors (name, line, url, placement, starts_on, ends_on, active, founding, created_at) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(s.name, s.line, s.url, s.placement, s.starts_on || null, s.ends_on || null, s.active === false ? 0 : 1, s.founding ? 1 : 0, now());
  return r.lastInsertRowid;
}
export async function updateSponsor(id, s) {
  const cols = ['name', 'line', 'url', 'placement', 'starts_on', 'ends_on', 'active', 'founding'].filter(k => s[k] !== undefined);
  if (!cols.length) return false;
  return (await db.prepare(`UPDATE sponsors SET ${cols.map(c => c + ' = ?').join(', ')} WHERE id = ?`).run(...cols.map(c => c === 'active' || c === 'founding' ? (s[c] ? 1 : 0) : (s[c] || null)), id)).changes > 0;
}
export const deleteSponsor = async id => (await db.prepare('DELETE FROM sponsors WHERE id = ?').run(id)).changes > 0;
export const listSubscribers = ({ confirmedOnly = false } = {}) =>
  db.prepare(`SELECT email, source, confirmed, created_at FROM subscribers WHERE unsubscribed_at IS NULL ${confirmedOnly ? 'AND confirmed = 1' : ''} ORDER BY created_at DESC`).all();
export const listPassports = async (limit = 50) => (await db.prepare('SELECT slug, data, views, created_at, updated_at FROM passports ORDER BY updated_at DESC LIMIT ?').all(limit))
  .map(r => ({ ...r, data: JSON.parse(r.data) }));

/** The whole database as one SQL script: every table and index, then every row, in a transaction. Load it
 *  into an empty database (turso db shell <name> < file.sql, or sqlite3 new.db < file.sql) to restore. */
export async function backupSql() {
  const q = v => v === null || v === undefined ? 'NULL'
    : typeof v === 'number' || typeof v === 'bigint' ? String(v)
    : v instanceof ArrayBuffer || ArrayBuffer.isView(v) ? `X'${Buffer.from(v.buffer ? v.buffer : v).toString('hex')}'`
    : `'${String(v).replace(/'/g, "''")}'`;
  const id = n => `"${String(n).replace(/"/g, '""')}"`;
  const objects = await db.prepare(`SELECT type, name, sql FROM sqlite_master
    WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'libsql_%' AND name NOT LIKE '_litestream%'
    ORDER BY CASE type WHEN 'table' THEN 0 ELSE 1 END, name`).all();
  const tables = objects.filter(o => o.type === 'table');
  const out = [`-- Monthwick full backup, ${new Date().toISOString()}`, `-- ${tables.length} tables. Restore into an empty database.`, 'PRAGMA foreign_keys=OFF;', 'BEGIN TRANSACTION;'];
  for (const t of tables) out.push(t.sql + ';');
  const counts = {};
  for (const t of tables) {
    const r = await client.execute(`SELECT * FROM ${id(t.name)}`);
    counts[t.name] = r.rows.length;
    if (!r.rows.length) continue;
    out.push(`-- ${t.name}: ${r.rows.length} rows`);
    const cols = r.columns.map(id).join(', ');
    for (const row of r.rows) out.push(`INSERT INTO ${id(t.name)} (${cols}) VALUES (${r.columns.map((_, i) => q(row[i])).join(', ')});`);
  }
  for (const o of objects.filter(o => o.type !== 'table')) out.push(o.sql + ';');
  out.push('COMMIT;', '');
  return { sql: out.join('\n'), tables: tables.length, counts };
}

/** When the last backup email went out (unix seconds), kept in counters so the weekly run never doubles up. */
export const backupLastSent = async () => Number((await db.prepare(`SELECT n FROM counters WHERE name = 'backup_sent_at'`).get())?.n || 0);
export const markBackupSent = () => db.prepare(`INSERT INTO counters (name, n) VALUES ('backup_sent_at', ?) ON CONFLICT(name) DO UPDATE SET n = excluded.n`).run(Math.floor(Date.now() / 1000));
