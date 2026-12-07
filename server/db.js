// SQLite storage for Monthwick. Uses Node's built-in node:sqlite (Node 22.13+), no native build step.
// Shared by the web server (server/index.js) and the marketing agent (agent/).
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { randomBytes } from 'node:crypto';

const DB_PATH = resolve(process.env.DB_PATH || 'data/monthwick.db');
mkdirSync(dirname(DB_PATH), { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 4000;');

db.exec(`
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
CREATE TABLE IF NOT EXISTS agent_runs (
  id INTEGER PRIMARY KEY,
  task TEXT NOT NULL, args TEXT, session_id TEXT,
  status TEXT NOT NULL DEFAULT 'running', -- running | done | failed | budget_reached
  cost_cents INTEGER, summary TEXT, error TEXT,
  started_at TEXT NOT NULL, ended_at TEXT
);
`);

export const now = () => new Date().toISOString();
export const today = () => new Date().toISOString().slice(0, 10);
export const token = (n = 16) => randomBytes(n).toString('base64url');

/* ---------- Passports ---------- */
const SLUG_ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
function newSlug() {
  for (let tries = 0; tries < 8; tries++) {
    const b = randomBytes(7);
    let s = '';
    for (const x of b) s += SLUG_ABC[x % SLUG_ABC.length];
    if (!db.prepare('SELECT 1 FROM passports WHERE slug = ?').get(s)) return s;
  }
  throw new Error('Could not allocate a passport slug');
}
export function createPassport(data) {
  const slug = newSlug(), editKey = token(18), t = now();
  db.prepare('INSERT INTO passports (slug, edit_key, data, created_at, updated_at) VALUES (?,?,?,?,?)').run(slug, editKey, JSON.stringify(data), t, t);
  return { slug, editKey };
}
export function updatePassport(slug, editKey, data) {
  const r = db.prepare('UPDATE passports SET data = ?, updated_at = ? WHERE slug = ? AND edit_key = ?').run(JSON.stringify(data), now(), slug, editKey);
  return r.changes > 0;
}
export function getPassport(slug, countView = false) {
  const row = db.prepare('SELECT slug, data, views, created_at, updated_at FROM passports WHERE slug = ?').get(slug);
  if (!row) return null;
  if (countView) db.prepare('UPDATE passports SET views = views + 1 WHERE slug = ?').run(slug);
  return { ...row, data: JSON.parse(row.data) };
}

/* ---------- Leads, subscribers ---------- */
export function addLead(l) {
  const r = db.prepare(`INSERT INTO leads (kind, name, email, company, website, topic, message, snapshot, utm, created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?)`).run(l.kind, l.name || null, l.email, l.company || null, l.website || null, l.topic || null, l.message || null, l.snapshot || null, l.utm || null, now());
  return Number(r.lastInsertRowid);
}
export function addSubscriber(email, source) {
  const existing = db.prepare('SELECT email, token, unsubscribed_at FROM subscribers WHERE email = ?').get(email);
  if (existing) {
    if (existing.unsubscribed_at) db.prepare('UPDATE subscribers SET unsubscribed_at = NULL WHERE email = ?').run(email);
    return { token: existing.token, created: false };
  }
  const t = token(12);
  db.prepare('INSERT INTO subscribers (email, source, token, created_at) VALUES (?,?,?,?)').run(email, source || null, t, now());
  return { token: t, created: true };
}
export function confirmSubscriber(t) { return db.prepare('UPDATE subscribers SET confirmed = 1 WHERE token = ?').run(t).changes > 0; }
export function unsubscribe(t) {
  const row = db.prepare('SELECT email FROM subscribers WHERE token = ?').get(t);
  if (!row) return null;
  db.prepare('UPDATE subscribers SET unsubscribed_at = ? WHERE token = ?').run(now(), t);
  suppress(row.email, 'unsubscribed');
  return row.email;
}

/* ---------- Anonymous event counters (no cookies, no IPs, daily totals only) ---------- */
const bump = db.prepare(`INSERT INTO events_daily (day, name, key, count) VALUES (?,?,?,1)
  ON CONFLICT(day, name, key) DO UPDATE SET count = count + 1`);
export function track(name, key = '') { bump.run(today(), String(name).slice(0, 40), String(key || '').slice(0, 60)); }
export function eventTotals(days = 30) {
  return db.prepare(`SELECT name, SUM(count) AS n FROM events_daily WHERE day >= date('now', ?) GROUP BY name`).all(`-${days} days`)
    .reduce((o, r) => (o[r.name] = r.n, o), {});
}
export function eventSeries(name, days = 30) {
  return db.prepare(`SELECT day, SUM(count) AS n FROM events_daily WHERE name = ? AND day >= date('now', ?) GROUP BY day ORDER BY day`).all(name, `-${days} days`);
}
export function topKeys(name, days = 30, limit = 10) {
  return db.prepare(`SELECT key, SUM(count) AS n FROM events_daily WHERE name = ? AND key <> '' AND day >= date('now', ?) GROUP BY key ORDER BY n DESC LIMIT ?`).all(name, `-${days} days`, limit);
}

/* ---------- Public stats (real numbers only) ---------- */
export function publicStats() {
  const q = sql => db.prepare(sql).get().n;
  return {
    passports: q('SELECT COUNT(*) AS n FROM passports'),
    passportsWeek: q(`SELECT COUNT(*) AS n FROM passports WHERE created_at >= datetime('now','-7 days')`),
    passportViews: q('SELECT COALESCE(SUM(views),0) AS n FROM passports'),
    toolOpens30d: q(`SELECT COALESCE(SUM(count),0) AS n FROM events_daily WHERE name = 'tool_open' AND day >= date('now','-30 days')`),
    subscribers: q('SELECT COUNT(*) AS n FROM subscribers WHERE unsubscribed_at IS NULL')
  };
}

/* ---------- Sponsors ---------- */
export function activeSponsors() {
  return db.prepare(`SELECT id, name, line, url, placement FROM sponsors
    WHERE active = 1 AND (starts_on IS NULL OR starts_on <= date('now')) AND (ends_on IS NULL OR ends_on >= date('now'))`).all();
}
export function sponsorClick(id) {
  const s = db.prepare('SELECT url FROM sponsors WHERE id = ?').get(id);
  if (s) db.prepare('UPDATE sponsors SET clicks = clicks + 1 WHERE id = ?').run(id);
  return s?.url || null;
}
export function sponsorImpressions(ids) {
  const st = db.prepare('UPDATE sponsors SET impressions = impressions + 1 WHERE id = ?');
  for (const id of ids) st.run(id);
}

/* ---------- Marketing: prospects, drafts, campaigns, suppression, runs ---------- */
export function suppress(email, reason = 'manual') {
  if (!email) return;
  db.prepare('INSERT INTO suppression (email, reason, created_at) VALUES (?,?,?) ON CONFLICT(email) DO NOTHING').run(email.toLowerCase(), reason, now());
  db.prepare(`UPDATE prospects SET status = 'do_not_contact' WHERE lower(email) = ?`).run(email.toLowerCase());
}
export const isSuppressed = email => !!(email && db.prepare('SELECT 1 FROM suppression WHERE email = ?').get(email.toLowerCase()));

export function upsertProspect(p) {
  const email = p.email ? String(p.email).trim().toLowerCase() : null;
  if (email) {
    const ex = db.prepare('SELECT id FROM prospects WHERE email = ?').get(email);
    if (ex) {
      db.prepare(`UPDATE prospects SET name = COALESCE(?, name), company = COALESCE(?, company), website = COALESCE(?, website),
        role = COALESCE(?, role), notes = COALESCE(?, notes), kind = COALESCE(?, kind) WHERE id = ?`)
        .run(p.name || null, p.company || null, p.website || null, p.role || null, p.notes || null, p.kind || null, ex.id);
      return ex.id;
    }
  }
  const r = db.prepare(`INSERT INTO prospects (kind, name, company, email, website, role, notes, source, status, created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?)`).run(p.kind || 'sponsor', p.name || null, p.company || null, email, p.website || null, p.role || null, p.notes || null, p.source || 'import',
    email && isSuppressed(email) ? 'do_not_contact' : 'new', now());
  return Number(r.lastInsertRowid);
}
export function listProspects({ status, kind, limit = 50 } = {}) {
  const w = [], a = [];
  if (status) { w.push('status = ?'); a.push(status); }
  if (kind) { w.push('kind = ?'); a.push(kind); }
  return db.prepare(`SELECT * FROM prospects ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY id DESC LIMIT ?`).all(...a, limit);
}
export const getProspect = id => db.prepare('SELECT * FROM prospects WHERE id = ?').get(id);
export const setProspectStatus = (id, status) => db.prepare('UPDATE prospects SET status = ? WHERE id = ?').run(status, id);

export function addDraft(d) {
  const r = db.prepare(`INSERT INTO drafts (channel, kind, title, body, prospect_id, campaign_id, meta, created_by, created_at)
    VALUES (?,?,?,?,?,?,?,?,?)`).run(d.channel, d.kind || null, d.title || null, d.body, d.prospect_id || null, d.campaign_id || null,
    d.meta ? JSON.stringify(d.meta) : null, d.created_by || 'agent', now());
  return Number(r.lastInsertRowid);
}
export function listDrafts({ status, channel, limit = 100 } = {}) {
  const w = [], a = [];
  if (status) { w.push('d.status = ?'); a.push(status); }
  if (channel) { w.push('d.channel = ?'); a.push(channel); }
  return db.prepare(`SELECT d.*, p.email AS prospect_email, p.name AS prospect_name, p.company AS prospect_company
    FROM drafts d LEFT JOIN prospects p ON p.id = d.prospect_id ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY d.id DESC LIMIT ?`).all(...a, limit)
    .map(r => ({ ...r, meta: r.meta ? JSON.parse(r.meta) : null }));
}
export const getDraft = id => { const r = db.prepare('SELECT * FROM drafts WHERE id = ?').get(id); return r ? { ...r, meta: r.meta ? JSON.parse(r.meta) : null } : null; };
export function setDraftStatus(id, status, extra = {}) {
  const t = now();
  db.prepare(`UPDATE drafts SET status = ?, decided_at = CASE WHEN ? IN ('approved','rejected') THEN ? ELSE decided_at END,
    sent_at = CASE WHEN ? = 'sent' THEN ? ELSE sent_at END, error = ?, body = COALESCE(?, body), title = COALESCE(?, title) WHERE id = ?`)
    .run(status, status, t, status, t, extra.error || null, extra.body || null, extra.title || null, id);
}
export const sentTodayCount = () => db.prepare(`SELECT COUNT(*) AS n FROM drafts WHERE channel = 'email' AND status = 'sent' AND sent_at >= date('now')`).get().n;

export function addCampaign(c) {
  const r = db.prepare('INSERT INTO campaigns (name, channel, objective, budget_cents, plan, created_at) VALUES (?,?,?,?,?,?)')
    .run(c.name, c.channel, c.objective || null, c.budget_cents ?? null, JSON.stringify(c.plan || {}), now());
  return Number(r.lastInsertRowid);
}
export const listCampaigns = (limit = 50) => db.prepare('SELECT * FROM campaigns ORDER BY id DESC LIMIT ?').all(limit).map(r => ({ ...r, plan: JSON.parse(r.plan || '{}') }));
export const getCampaign = id => { const r = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(id); return r ? { ...r, plan: JSON.parse(r.plan || '{}') } : null; };
export const setCampaignStatus = (id, status) => db.prepare('UPDATE campaigns SET status = ? WHERE id = ?').run(status, id);

export function startRun(task, args) {
  const r = db.prepare('INSERT INTO agent_runs (task, args, started_at) VALUES (?,?,?)').run(task, JSON.stringify(args || {}), now());
  return Number(r.lastInsertRowid);
}
export function updateRun(id, f) {
  const cols = Object.keys(f).filter(k => ['session_id', 'status', 'cost_cents', 'summary', 'error', 'ended_at'].includes(k));
  if (!cols.length) return;
  db.prepare(`UPDATE agent_runs SET ${cols.map(c => c + ' = ?').join(', ')} WHERE id = ?`).run(...cols.map(c => f[c]), id);
}
export const listRuns = (limit = 30) => db.prepare('SELECT * FROM agent_runs ORDER BY id DESC LIMIT ?').all(limit);

/* ---------- Admin overview ---------- */
export function adminOverview() {
  const c = sql => db.prepare(sql).get().n;
  return {
    ...publicStats(),
    leadsNew: c(`SELECT COUNT(*) AS n FROM leads WHERE status = 'new'`),
    leadsTotal: c('SELECT COUNT(*) AS n FROM leads'),
    draftsPending: c(`SELECT COUNT(*) AS n FROM drafts WHERE status = 'pending'`),
    emailsSentToday: sentTodayCount(),
    prospects: c('SELECT COUNT(*) AS n FROM prospects'),
    sponsorsActive: activeSponsors().length,
    events30d: eventTotals(30),
    toolOpenSeries: eventSeries('tool_open', 30),
    passportSeries: db.prepare(`SELECT substr(created_at,1,10) AS day, COUNT(*) AS n FROM passports WHERE created_at >= datetime('now','-30 days') GROUP BY day ORDER BY day`).all(),
    topTools: topKeys('tool_open', 30, 10)
  };
}

/* ---------- Admin helpers ---------- */
export function listLeads({ status, kind, limit = 200 } = {}) {
  const w = [], a = [];
  if (status) { w.push('status = ?'); a.push(status); }
  if (kind) { w.push('kind = ?'); a.push(kind); }
  return db.prepare(`SELECT * FROM leads ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY id DESC LIMIT ?`).all(...a, limit);
}
export const setLeadStatus = (id, status) => db.prepare('UPDATE leads SET status = ? WHERE id = ?').run(status, id).changes > 0;
export const listSponsors = () => db.prepare('SELECT * FROM sponsors ORDER BY active DESC, id DESC').all();
export function addSponsor(s) {
  const r = db.prepare('INSERT INTO sponsors (name, line, url, placement, starts_on, ends_on, active, created_at) VALUES (?,?,?,?,?,?,?,?)')
    .run(s.name, s.line, s.url, s.placement, s.starts_on || null, s.ends_on || null, s.active === false ? 0 : 1, now());
  return Number(r.lastInsertRowid);
}
export function updateSponsor(id, s) {
  const cols = ['name', 'line', 'url', 'placement', 'starts_on', 'ends_on', 'active'].filter(k => s[k] !== undefined);
  if (!cols.length) return false;
  return db.prepare(`UPDATE sponsors SET ${cols.map(c => c + ' = ?').join(', ')} WHERE id = ?`).run(...cols.map(c => c === 'active' ? (s[c] ? 1 : 0) : (s[c] || null)), id).changes > 0;
}
export const deleteSponsor = id => db.prepare('DELETE FROM sponsors WHERE id = ?').run(id).changes > 0;
export const listSubscribers = ({ confirmedOnly = false } = {}) =>
  db.prepare(`SELECT email, source, confirmed, created_at FROM subscribers WHERE unsubscribed_at IS NULL ${confirmedOnly ? 'AND confirmed = 1' : ''} ORDER BY created_at DESC`).all();
export const listPassports = (limit = 50) => db.prepare('SELECT slug, data, views, created_at, updated_at FROM passports ORDER BY updated_at DESC LIMIT ?').all(limit)
  .map(r => ({ ...r, data: JSON.parse(r.data) }));
