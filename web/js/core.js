// Monthwick core: settings, storage, formatting and the financial model shared by every tool.
export const CONFIG = {
  brand: 'Monthwick',
  siteUrl: '',                                    // set to 'https://yourdomain.com' so offline passport links point at the live site
  contactEmail: 'yashsuthar.dev@gmail.com',              // shown when the site runs without the server (no API to post forms to)
  tiers: [
    { id: 'tool', n: 'Tool slot', p: 149, slots: 24, per: 'one per tool', items: ['Your name, one line and a link inside one tool', 'Pick the tool your buyer already uses', 'Shown every time that tool opens'] },
    { id: 'cat', n: 'Category slot', p: 299, slots: 4, per: 'one per category', items: ['Shown on every tool in one category', 'Money, Fundraising, Customers or You', 'Listed in the sidebar of the workbench'] },
    { id: 'headline', n: 'Headline partner', p: 599, slots: 1, per: 'one partner', items: ['Beside the next moves on every workbench', 'Named in the footer and the weekly letter', 'First pick of tool slots'] }
  ]
};
export const RAISE_DAYS_DEFAULT = 142; // Carta median seed round, as cited by Seedforge (2026)
// The server marks pages it serves with <html data-server>; the static preview has no API behind it.
export const SERVER = !!(typeof document !== 'undefined' && document.documentElement.dataset.server);

/* ---------- Storage (browser only; nothing leaves the device unless a passport is published) ---------- */
export const LS = {
  get(k, d) { try { const v = localStorage.getItem('mw.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('mw.' + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem('mw.' + k); } catch (e) {} }
};
export const SAMPLE = { name: 'Counterly', oneLiner: 'Billing and stock software for hardware stores', stage: 'Pre-seed', cur: 'USD', cash: 260000, burn: 41000, mrr: 14500, growth: 7, customers: 290, churn: 3, cac: 180, gm: 80, team: 5, raise: 1500000, pre: 8000000, own: 82, esop: 8, founder: 'Asha', icp: 'independent hardware and building-material stores', problem: 'lose sales to stock-outs and slow counter billing', alt: 'paper registers and spreadsheets', category: 'point-of-sale app', benefit: 'bill a customer in 20 seconds and never run out of fast movers' };
export const BLANK = { name: '', oneLiner: '', stage: 'Idea', cur: 'USD', cash: 0, burn: 0, mrr: 0, growth: 0, customers: 0, churn: 0, cac: 0, gm: 0, team: 1, raise: 0, pre: 0, own: 100, esop: 0, founder: '', icp: '', problem: '', alt: '', category: '', benefit: '' };
export const SAMPLE_S = {
  crm: { deals: [
    { n: 'Sharma Hardware', v: 90, st: 0, x: 'Intro call Tuesday' },
    { n: 'BuildRight Supplies', v: 240, st: 1, x: 'Send pricing for 3 counters' },
    { n: 'Patel Paints & Tools', v: 60, st: 1, x: "Demo with owner's son" },
    { n: 'Metro Fasteners', v: 150, st: 2, x: 'Trial ends 14 Dec' },
    { n: 'Gupta Building Mart', v: 120, st: 3, x: 'Onboarded' },
    { n: 'City Tiles', v: 80, st: 4, x: 'Chose spreadsheet, revisit in Q2' }
  ] },
  pulse: { energy: 3, sleep: 2, stress: 4, people: 2, clarity: 3, hist: [{ d: '2026-10-19', v: 64 }, { d: '2026-10-26', v: 58 }, { d: '2026-11-02', v: 61 }, { d: '2026-11-09', v: 52 }, { d: '2026-11-16', v: 49 }, { d: '2026-11-23', v: 55 }, { d: '2026-11-30', v: 47 }] }
};
const clone = o => JSON.parse(JSON.stringify(o));

// New visitors start with their own, empty profile. The Counterly sample appears only when someone asks for it,
// and the first thing they change while it shows starts their own profile: sample fields are never mixed in.
const KEEP = ['cash', 'burn', 'mrr', 'growth', 'cur'];
/** One-time clean-up for browsers that saved sample fields as their own before this rule existed. */
export function scrubSample() {
  if (LS.get('v', 0) >= 2) return;
  if (!LS.get('sample', false)) {
    const p = LS.get('p', null);
    if (p && p.name === SAMPLE.name && p.oneLiner === SAMPLE.oneLiner) {
      for (const k of Object.keys(SAMPLE)) if (!KEEP.includes(k) && p[k] === SAMPLE[k]) p[k] = BLANK[k];
      LS.set('p', p);
    }
    const s = LS.get('s', null);
    if (s && typeof s === 'object') {
      const deals = new Set(SAMPLE_S.crm.deals.map(d => d.n)), days = new Set(SAMPLE_S.pulse.hist.map(h => h.d));
      if (Array.isArray(s.crm?.deals)) s.crm.deals = s.crm.deals.filter(d => !deals.has(d?.n));
      if (Array.isArray(s.pulse?.hist)) s.pulse.hist = s.pulse.hist.filter(h => !days.has(h?.d));
      LS.set('s', s);
    }
  }
  LS.set('v', 2);
}
scrubSample();
function loadP(sample) { const p = LS.get('p', null); return p ? Object.assign({}, BLANK, p) : clone(sample ? SAMPLE : BLANK); }
function loadS(sample) { return LS.get('s', null) || (sample ? clone(SAMPLE_S) : {}); }
const SAMPLE_ON = () => LS.get('sample', false) === true;

export const store = {
  sample: SAMPLE_ON(),
  P: loadP(SAMPLE_ON()),
  S: loadS(SAMPLE_ON()),
  m: null,
  save() { LS.set('p', this.P); LS.set('s', this.S); LS.set('sample', this.sample); },
  recompute() { this.m = metrics(this.P); return this.m; },
  loadSample() { this.P = clone(SAMPLE); this.S = clone(SAMPLE_S); this.sample = true; this.save(); this.recompute(); },
  clear() { this.P = clone(BLANK); this.S = {}; this.sample = false; this.save(); this.recompute(); },
  /** Called before any edit. If the sample is showing, swap it for an empty profile (same currency) first. Returns true if it did. */
  own() {
    if (!this.sample) return false;
    const cur = this.P.cur; this.P = clone(BLANK); this.P.cur = cur; this.S = {}; this.sample = false; this.save(); this.recompute();
    return true;
  },
  touch() { this.own(); this.save(); },
  /** Take what another tab saved, so this tab never writes older numbers back over it. */
  reload() { this.sample = SAMPLE_ON(); this.P = loadP(this.sample); this.S = loadS(this.sample); this.recompute(); },
  /** Replace everything in this browser with a checked backup (see readBackup). */
  apply(b) { this.P = Object.assign({}, BLANK, b.p); this.S = b.s; this.sample = false; this.save(); if (b.pass) LS.set('pass', b.pass); this.recompute(); }
};

/* ---------- Backups: move the numbers to another browser without an account ---------- */
export function backupData(withPassport = true) {
  const o = { app: 'monthwick', v: 1, saved: new Date().toISOString(), p: store.P, s: store.S };
  const pass = LS.get('pass', null);
  if (withPassport && pass) o.pass = pass;
  return o;
}
// A backup can come from a file or a link someone else made, so only known fields survive, and text loses any
// characters that could become markup.
const BAD = /[<>"'`]/g;
function cleanTree(v, depth = 0) {
  if (typeof v === 'string') return v.replace(BAD, '').slice(0, 2000);
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (typeof v === 'boolean' || v === null) return v;
  if (depth > 6) return null;
  if (Array.isArray(v)) return v.slice(0, 500).map(x => cleanTree(x, depth + 1));
  if (typeof v === 'object') {
    const o = {};
    for (const [k, x] of Object.entries(v).slice(0, 200)) if (k !== '__proto__' && /^[\w-]{1,40}$/.test(k)) o[k] = cleanTree(x, depth + 1);
    return o;
  }
  return null;
}
export function readBackup(o) {
  if (!o || typeof o !== 'object' || o.app !== 'monthwick' || !o.p || typeof o.p !== 'object') return null;
  const p = {};
  for (const k of Object.keys(BLANK)) {
    if (!(k in o.p)) continue;
    p[k] = typeof BLANK[k] === 'number' ? (Number.isFinite(+o.p[k]) ? +o.p[k] : 0) : String(o.p[k] ?? '').replace(BAD, '').slice(0, 500);
  }
  if (!CURS.includes(p.cur)) p.cur = 'USD';
  const s = o.s && typeof o.s === 'object' && !Array.isArray(o.s) ? cleanTree(o.s) : {};
  if (s.crm) s.crm = { deals: (Array.isArray(s.crm.deals) ? s.crm.deals : []).filter(d => d && typeof d === 'object')
    .map(d => ({ n: String(d.n ?? ''), v: Number(d.v) || 0, st: Math.max(0, Math.min(4, Math.round(Number(d.st) || 0))), x: String(d.x ?? '') })) };
  const ok = x => typeof x === 'string' && /^[\w-]{1,200}$/.test(x);
  const pass = o.pass && ok(o.pass.slug) && ok(o.pass.editKey) ? { slug: o.pass.slug, editKey: o.pass.editKey } : null;
  return { p, s, pass };
}
const b64 = { enc: t => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  dec: t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))) };
/** A link that opens these numbers in another browser. They ride after the #, which browsers never send to a server. */
export const deviceLink = base => `${base}#restore=${b64.enc(JSON.stringify(backupData(false)))}`;
export function readDeviceLink(hash) {
  const m = /^#restore=([\w-]+)$/.exec(hash || '');
  if (!m) return null;
  try { return readBackup(JSON.parse(b64.dec(m[1]))); } catch (e) { return null; }
}

/* ---------- Helpers ---------- */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const num = v => { const n = parseFloat(String(v ?? '').replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : 0; };
export const CURS = ['USD', 'INR', 'EUR', 'GBP'];
export const LOC = c => (c || store.P.cur) === 'INR' ? 'en-IN' : 'en-US';
export const SYM = { USD: '$', INR: '₹', EUR: '€', GBP: '£' };
export const TO_USD = { USD: 1, INR: 1 / 88, EUR: 1.08, GBP: 1.27 };
export function money(v, compact, c) {
  c = CURS.includes(c) ? c : store.P.cur;
  if (v === Infinity) return 'No limit';
  if (!isFinite(v)) return '–';
  const o = { style: 'currency', currency: c, minimumFractionDigits: 0, maximumFractionDigits: 0 };
  if (compact && Math.abs(v) >= 10000) { o.notation = 'compact'; o.maximumFractionDigits = 1; }
  try { return new Intl.NumberFormat(LOC(c), o).format(v); } catch (e) { return (SYM[c] || '') + Math.round(v); }
}
export const int = v => isFinite(v) ? Math.round(v).toLocaleString(LOC()) : '–';
export const pct = (v, d = 1) => isFinite(v) ? (+v.toFixed(d)).toLocaleString(LOC()) + '%' : '–';
export const mo = v => v === Infinity || v == null ? 'No limit' : (v < 0 ? 0 : v).toFixed(1) + ' months';
export const moS = v => v === Infinity || v == null ? '∞' : (v < 0 ? 0 : v).toFixed(1) + ' mo';
export function today() { const d = new Date(); d.setHours(12, 0, 0, 0); return d; }
export function addDays(n, from) { const d = new Date((from || today()).getTime()); d.setDate(d.getDate() + Math.round(n)); return d; }
export const addMo = (n, from) => addDays(n * 30.4375, from);
export const fDate = d => d ? d.toLocaleDateString(LOC(), { day: 'numeric', month: 'short', year: 'numeric' }) : '–';
export const fMon = d => d ? d.toLocaleDateString(LOC(), { month: 'short', year: 'numeric' }) : '–';
export function calMon(i) { const t = today(); return new Date(t.getFullYear(), t.getMonth() + i, 1); }
export const monL = i => calMon(i).toLocaleDateString(LOC(), { month: 'short', year: '2-digit' });
export const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const cap1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
export const or = (v, d) => (v && String(v).trim()) ? String(v).trim() : d;
export const roundNice = v => { if (v <= 0) return 0; const e = 10 ** Math.floor(Math.log10(v)); return Math.round(v / e * 2) / 2 * e; };

/* ---------- Model ---------- */
export function sim(p, g = p.growth / 100, burn = p.burn, N = 120, cash = p.cash) {
  const pts = []; let c = cash, r = p.mrr, profit = null, zero = null, low = c, lowM = 0;
  for (let k = 0; k <= N; k++) {
    pts.push({ m: k, c, r });
    if (profit === null && r >= burn) profit = k;
    const n = c + r - burn;
    if (zero === null && c >= 0 && n < 0) zero = k + c / (c - n);
    if (n < low && profit === null) { low = n; lowM = k + 1; }
    c = n; r *= 1 + g;
  }
  const alive = profit !== null && (zero === null || zero > profit);
  return { pts, profit, zero, low, lowM, alive };
}
export function needG(p) {
  if (p.mrr <= 0 || !sim(p, 1).alive) return null;
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; sim(p, mid).alive ? hi = mid : lo = mid; }
  return hi * 100;
}
export function maxBurn(p) {
  if (sim(p).alive) return p.burn;
  let lo = 0, hi = p.burn;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; sim(p, undefined, mid).alive ? lo = mid : hi = mid; }
  return lo;
}
export function metrics(p, S = store.S) {
  const g = p.growth / 100, net = p.burn - p.mrr, arpa = p.customers > 0 ? p.mrr / p.customers : 0, gmf = p.gm / 100, ch = p.churn / 100;
  const flat = net > 0 ? p.cash / net : Infinity;
  const s = sim(p);
  const life = ch > 0 ? Math.min(1 / ch, 60) : 60, ltv = arpa * gmf * life, ltvcac = p.cac > 0 ? ltv / p.cac : 0;
  const payback = arpa * gmf > 0 ? p.cac / (arpa * gmf) : Infinity;
  const nn = p.mrr * g, bm = net <= 0 ? 0 : (nn > 0 ? net / (nn * 12) : Infinity);
  const raiseDays = num(S?.timeline?.days ?? RAISE_DAYS_DEFAULT), buf = num(S?.timeline?.buf ?? 3);
  const zeroFlat = isFinite(flat) ? addMo(flat) : null;
  const startBy = zeroFlat ? addDays(-(raiseDays + buf * 30.4375), zeroFlat) : null;
  const days = startBy ? Math.round((startBy - today()) / 864e5) : Infinity;
  const empty = p.burn <= 0 && p.mrr <= 0 && p.cash <= 0;
  const thin = s.alive && s.profit > 0 && s.low < 3 * Math.max(net, 1);
  const o = { g, net, arpa, flat, s, life, ltv, ltvcac, payback, nn, bm, zeroFlat, startBy, days, empty, thin, alive: s.alive, raiseDays, buf };
  o.health = health(p, o);
  return o;
}
export function health(p, o) {
  if (o.empty) return 0;
  let s = 0;
  s += o.alive ? (o.thin ? 18 : 25) : Math.min(o.flat / 18, 1) * 18;
  s += Math.min(Math.max(p.growth, 0) / 15, 1) * 20;
  s += p.cac > 0 ? Math.min(o.ltvcac / 3, 1) * 15 : 7;
  s += isFinite(o.payback) ? (o.payback <= 12 ? 10 : Math.max(0, 10 - (o.payback - 12) / 2)) : 0;
  s += p.churn <= 2 ? 10 : Math.max(0, 10 - (p.churn - 2) * 1.25);
  s += o.net <= 0 ? 10 : (isFinite(o.bm) ? (o.bm <= 1 ? 10 : Math.max(0, 10 - (o.bm - 1) * 5)) : 0);
  s += p.gm >= 75 ? 10 : Math.max(0, (p.gm - 40) / 35 * 10);
  return Math.round(clamp(s, 0, 100));
}
export const healthLabel = h => h >= 80 ? 'Investor-ready' : h >= 60 ? 'Solid, with gaps' : h >= 40 ? 'Fragile' : 'Needs attention';
export const bmBand = b => b <= 0 ? 'Not burning' : b < 1 ? 'Amazing' : b < 1.5 ? 'Great' : b < 2 ? 'Good' : b < 3 ? 'Suspect' : 'Bad';
export function verdict(p, o) {
  if (o.empty) return { t: 'Add your numbers', c: '', short: '–' };
  if (o.s.profit === 0) return { t: 'Profitable', c: 'alive', short: 'Profitable' };
  if (o.alive) return o.thin ? { t: 'Default alive, barely', c: 'alive', short: 'Alive, barely' } : { t: 'Default alive', c: 'alive', short: 'Alive' };
  return { t: 'Default dead', c: 'dead', short: 'Dead' };
}
export function summary(p, o) {
  const s = o.s;
  if (o.empty) return 'Enter cash, monthly spend and monthly revenue to see your runway, your zero-cash date and your next moves.';
  if (s.profit === 0) return `Revenue covers spend by <b>${money(-o.net)} a month</b>. You can raise when it suits you, not when the bank says so.`;
  if (o.alive) return `At ${pct(p.growth)} monthly growth, revenue passes spend in <b>${fMon(calMon(s.profit))}</b>, with ${money(s.low, true)} left at the lowest point.${o.thin ? ' <b>A slip in growth would flip this.</b>' : ''}`;
  return `At ${pct(p.growth)} monthly growth, cash runs out around <b>${fMon(addMo(s.zero))}</b>${s.profit !== null ? `, ${Math.ceil(s.profit - s.zero)} months before revenue catches spend` : ', before revenue catches spend'}.`;
}
export function pulseScore(q) { q = q || store.S.pulse || {}; const v = [q.energy, q.sleep, 6 - (q.stress || 3), q.people, q.clarity].map(x => num(x || 3)); return Math.round((v.reduce((a, b) => a + b, 0) - 5) / 20 * 100); }

/* ---------- Next moves: the numbers turned into a ranked to-do list ---------- */
export function nextMoves(p, o, S = store.S) {
  const L = [];
  if (o.empty) return [{ pr: 100, u: 1, t: 'Add your cash, spend and revenue', d: 'Three numbers are enough to see your runway, your zero-cash date and whether you are default alive.', tool: 'runway' }];
  if (!o.alive && p.burn > 0) {
    const g = needG(p), mb = maxBurn(p);
    L.push({ pr: 100, u: 1, t: 'Fix default dead', d: `At ${pct(p.growth)} growth the cash runs out around ${fMon(addMo(o.s.zero ?? o.flat))}. ${g !== null ? `Grow ${pct(g)} a month, or ` : ''}cut spend by ${money(p.burn - mb)} a month, or raise.`, tool: 'alive' });
  }
  if (o.startBy) {
    if (o.days <= 0) L.push({ pr: 95, u: 1, t: 'Start fundraising this week', d: `A seed round takes about ${o.raiseDays} days and you have ${mo(o.flat)} of flat-revenue runway. You are ${-o.days} days past the safe start date.`, tool: 'timeline' });
    else if (o.days < 150) L.push({ pr: 80, u: 1, t: `Start raising by ${fDate(o.startBy)}`, d: `That is ${o.days} days away: a round takes about ${o.raiseDays} days, plus ${o.buf} months of cushion before the bank hits zero.`, tool: 'timeline' });
    else L.push({ pr: 25, t: `Your raise window opens ${fMon(o.startBy)}`, d: 'Use the time to build traction. Send monthly investor updates now, so the round starts warm.', tool: 'update' });
  }
  if (o.thin) L.push({ pr: 70, t: `Alive by ${money(o.s.low, true)}: protect the margin`, d: `Revenue passes spend in month ${o.s.profit}, but the bank dips to ${money(o.s.low)} first. If growth slips under ${pct(needG(p) ?? 0)} a month you become default dead.`, tool: 'alive' });
  const pul = S.pulse?.hist?.length ? S.pulse.hist[S.pulse.hist.length - 1].v : null;
  if (pul !== null && pul < 50) L.push({ pr: 72, t: 'Your founder pulse is low', d: `Last check-in scored ${pul}/100. The company needs you running for years, not weeks; pick one recovery action this week.`, tool: 'pulse' });
  if (isFinite(o.bm) && o.bm > 2 && o.net > 0) L.push({ pr: 58, t: `Burn multiple is ${o.bm.toFixed(1)}×`, d: `You burn ${money(o.bm, false)} for every ${money(1)} of new annual revenue. Under 2× is good; investors will ask.`, tool: 'burnmult' });
  if (o.bm === Infinity && o.net > 0) L.push({ pr: 66, t: 'Revenue is not growing', d: 'You are burning cash with no new revenue. Pick one channel and run a 30-day sprint.', tool: 'channel' });
  if (p.mrr > 0 && p.growth > 0 && p.growth < 5) L.push({ pr: 64, t: `Growth is ${pct(p.growth)} a month`, d: 'Pick one channel that fits your price point and run it hard for 30 days.', tool: 'channel' });
  if (p.churn > 5) L.push({ pr: 62, t: `Churn of ${pct(p.churn)} a month`, d: `You lose about ${int(p.customers * (1 - (1 - p.churn / 100) ** 12))} of today's ${int(p.customers)} customers within a year. Fix onboarding before adding more.`, tool: 'unit' });
  if (p.cac > 0 && o.ltvcac > 0 && o.ltvcac < 3) L.push({ pr: 56, t: `LTV to CAC is ${o.ltvcac.toFixed(1)}×`, d: 'Aim for 3× or better. A price test is usually the fastest lever.', tool: 'pricing' });
  if (isFinite(o.payback) && o.payback > 12) L.push({ pr: 52, t: `CAC payback is ${o.payback.toFixed(0)} months`, d: 'Over 12 months ties up cash you need for runway.', tool: 'unit' });
  const deals = S.crm?.deals?.length || 0;
  if (deals < 3) L.push({ pr: 48, t: 'Put every conversation in one place', d: 'Over half of founders with a go-to-market motion keep no CRM. The pocket CRM takes ten seconds per deal.', tool: 'crm' });
  if (p.raise > 0 && p.pre > 0 && p.esop < 10 && /seed|pre/i.test(p.stage)) L.push({ pr: 38, t: 'Plan your option pool before the term sheet', d: `Your pool is ${pct(p.esop)}. Investors usually ask for 10% or more, taken from your side of the table.`, tool: 'dilution' });
  L.push({ pr: 20, t: 'Send one link instead of retelling your story', d: 'Make your Startup Passport and put it in every cold email and investor update.', tool: 'passport' });
  L.push({ pr: 15, t: "Do this week's CEO review", d: 'One metric, three priorities, one thing to stop.', tool: 'weekly' });
  return L.sort((a, b) => b.pr - a.pr).slice(0, 3);
}

/* ---------- Profile fields ---------- */
export const F = {
  name: { l: 'Startup name', t: 'text', ph: 'e.g. Acme Labs', w: 1 },
  oneLiner: { l: 'One-liner', t: 'text', ph: 'What you do, in one line', w: 1 },
  stage: { l: 'Stage', t: 'sel', o: ['Idea', 'Pre-seed', 'Seed', 'Series A', 'Bootstrapped'] },
  cur: { l: 'Currency', t: 'sel', o: CURS },
  cash: { l: 'Cash in bank', t: 'm' },
  burn: { l: 'Monthly spend', t: 'm' },
  mrr: { l: 'Monthly revenue', t: 'm' },
  growth: { l: 'Revenue growth', t: 'p', u: '%/mo' },
  customers: { l: 'Paying customers', t: 'n' },
  churn: { l: 'Customer churn', t: 'p', u: '%/mo' },
  cac: { l: 'Cost per new customer', t: 'm' },
  gm: { l: 'Gross margin', t: 'p', u: '%' },
  team: { l: 'Team size', t: 'n' },
  raise: { l: 'Raising', t: 'm' },
  pre: { l: 'Pre-money valuation', t: 'm' },
  own: { l: 'Founders own', t: 'p', u: '%' },
  esop: { l: 'Option pool now', t: 'p', u: '%' },
  founder: { l: 'Your first name', t: 'text', ph: 'e.g. Priya' },
  icp: { l: 'Ideal customer (plural)', t: 'text', ph: 'independent hardware stores', w: 1 },
  problem: { l: 'Their problem (starts with a verb)', t: 'text', ph: 'lose sales to stock-outs', w: 1 },
  alt: { l: 'What they use today', t: 'text', ph: 'spreadsheets', w: 1 },
  category: { l: 'Category', t: 'text', ph: 'point-of-sale app' },
  benefit: { l: 'Main benefit (starts with a verb)', t: 'text', ph: 'bill a customer in 20 seconds', w: 1 }
};
export const CORE = ['name', 'oneLiner', 'stage', 'cur', 'cash', 'burn', 'mrr', 'growth', 'customers', 'churn', 'cac', 'gm'];
export const MORE = ['raise', 'pre', 'own', 'esop', 'team', 'founder', 'category', 'icp', 'problem', 'alt', 'benefit'];
export function fmtIn(v, t) { if (t === 'm' || t === 'n') return num(v).toLocaleString(LOC(), { maximumFractionDigits: 2 }); return String(v ?? ''); }
export function inputHTML(id, attr, f, v) {
  if (f.t === 'sel') return `<select class="in" id="${id}" ${attr}>${f.o.map(o => `<option${o === String(v) ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  if (f.t === 'text') return `<input class="in" id="${id}" ${attr} value="${esc(v)}" placeholder="${esc(f.ph || '')}" autocomplete="off">`;
  if (f.t === 'area') return `<textarea class="in" id="${id}" ${attr} placeholder="${esc(f.ph || '')}">${esc(v)}</textarea>`;
  const pre = f.t === 'm' ? (SYM[store.P.cur] || '') : '', suf = f.u || '';
  const style = `style="${pre ? 'padding-left:28px;' : ''}${suf ? `padding-right:${16 + suf.length * 7.5}px` : ''}"`;
  return `<div class="ig">${pre ? `<i class="pre">${pre}</i>` : ''}<input class="in" id="${id}" ${attr} inputmode="decimal" autocomplete="off" ${style} value="${esc(fmtIn(v, f.t))}">${suf ? `<i>${esc(suf)}</i>` : ''}</div>`;
}
export const pField = (k, scope) => `<label class="f${F[k].w ? ' w' : ''}" for="${scope}-${k}"><span>${F[k].l}</span>${inputHTML(scope + '-' + k, `data-p="${k}"`, F[k], store.P[k])}</label>`;
export function readField(el) {
  const f = el.dataset.p ? F[el.dataset.p] : null;
  if (el.type === 'range') return num(el.value);
  if (f && (f.t === 'text' || f.t === 'sel')) return el.value;
  if (!f && (el.tagName === 'SELECT' || el.tagName === 'TEXTAREA' || el.dataset.kind === 'text')) return el.value;
  return num(el.value);
}

/* ---------- Passport data ---------- */
export function passData(p, o, S = store.S) {
  const st = S.passport || {}, on = k => (st[k] ?? 'Yes') === 'Yes';
  const d = { v: 1, n: p.name, o: p.oneLiner, s: p.stage, c: p.cur, t: ymd(today()) };
  if (on('rev') && !o.empty) d.r = p.mrr;
  if (on('gr') && !o.empty) d.g = p.growth;
  if (on('cu') && p.customers > 0) d.u = p.customers; // an empty field is not a claim of zero customers
  // With no money numbers yet there is nothing to claim: no runway, no verdict (not "Cash positive, default alive").
  if (on('rw') && !o.empty) d.w = isFinite(o.flat) ? +o.flat.toFixed(1) : -1;
  if (on('al') && !o.empty) d.a = o.alive ? 1 : 0;
  if (on('ra') && p.raise > 0) d.ra = p.raise;
  return d;
}
export const b64e = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function b64d(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); }
export function siteBase() {
  if (CONFIG.siteUrl) return CONFIG.siteUrl.replace(/\/$/, '');
  if (typeof location !== 'undefined' && /^https?:$/.test(location.protocol) && SERVER) return location.origin;
  return 'https://www.monthwick.cv';
}
export function hashPassportUrl(d) {
  const base = CONFIG.siteUrl ? CONFIG.siteUrl.replace(/\/$/, '') + '/' : (/^https?:$/.test(location.protocol) ? location.origin + location.pathname : 'https://monthwick.example/');
  return base + '#p=' + b64e(d);
}
export function passportUrl(d) { const pub = LS.get('pass', null); return pub?.slug ? `${siteBase()}/p/${pub.slug}` : hashPassportUrl(d); }

export function passCells(d) {
  const c = CURS.includes(d.c) ? d.c : 'USD', cells = [];
  if (d.r != null) cells.push(['Monthly revenue', money(num(d.r), true, c)]);
  if (d.g != null) cells.push(['Growth', (num(d.g) >= 0 ? '+' : '') + pct(num(d.g)) + '/mo']);
  if (d.u != null) cells.push(['Paying customers', num(d.u).toLocaleString(LOC(c))]);
  if (d.w != null) cells.push(['Runway', num(d.w) < 0 ? 'Cash positive' : num(d.w).toFixed(1) + ' months']);
  if (d.ra != null) cells.push(['Raising', money(num(d.ra), true, c)]);
  if (!cells.length) cells.push(['Stage', esc(d.s || '–')], ['Runway', '–']);
  else if (cells.length % 2) cells.push(['Stage', esc(d.s || '–')]);
  return cells;
}
export const MARK = `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="5" fill="#0a0a0b"/><path d="M12 11.6v6.9M7.5 18.5h9" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="square"/><rect x="10.1" y="5.1" width="3.8" height="3.8" rx=".6" fill="#ff4f00" transform="rotate(45 12 7)"/></svg>`;
export function passCard(d) {
  const cells = passCells(d);
  const stamp = d.a == null ? '' : `<span class="stamp ${d.a === 1 ? 'alive' : 'dead'}"><i></i>${d.a === 1 ? 'Default alive' : 'Default dead'}</span>`;
  return `<article class="pcard"><div class="pc-top"><div><div class="eyebrow"><span class="dot"></span>${esc(d.s || 'Startup')} · Passport</div><h3>${esc(d.n || 'Your startup')}</h3>${d.o ? `<p class="one">${esc(d.o)}</p>` : ''}</div>${stamp}</div><div class="pc-grid">${cells.map(x => `<div><small>${x[0]}</small><b>${x[1]}</b></div>`).join('')}</div><div class="pc-foot"><span>Updated ${esc(d.t || '')}</span><span class="brand">${MARK}${esc(CONFIG.brand)}</span></div></article>`;
}

/* ---------- Small UI utilities ---------- */
export function toast(t) { const el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 1900); }
export async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('Copied to clipboard'); }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('Copied to clipboard'); } catch (e2) { toast('Select the text and copy it'); }
    ta.remove();
  }
}

/* ---------- API client (only when served by our server) ---------- */
export async function api(path, opts = {}) {
  if (!SERVER) throw new Error('offline');
  const r = await fetch(path, { method: opts.method || (opts.body ? 'POST' : 'GET'), headers: opts.body ? { 'content-type': 'application/json' } : {}, body: opts.body ? JSON.stringify(opts.body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Something went wrong. Try again.');
  return j;
}
const EVENTS = new Set(['tool_open', 'tool_open_by', 'passport_publish', 'publish_by', 'arrival', 'passport_copy', 'cta', 'palette', 'sample', 'share', 'lead', 'subscribe', 'sponsor_view', 'coffee']);
export function track(name, key = '') {
  if (!SERVER || !EVENTS.has(name)) return;
  try { navigator.sendBeacon('/api/events', new Blob([JSON.stringify({ name, key })], { type: 'application/json' })); } catch (e) {}
}

/* ---------- Links: real paths when served by our server, plain hashes in the static preview ---------- */
export const toolHref = id => SERVER ? `/tools/${id}` : `#t-${id}`;
export const appHref = SERVER ? '/app' : '#app';
export const homeHref = SERVER ? '/' : '#home';
