// The financial model behind the landing page instrument.
// A typed port of the model in web/js/core.js, which the 24 workbench tools use.
// test/model-parity.test.js checks that the two always give the same answers.

export type Currency = 'USD' | 'INR' | 'EUR' | 'GBP';
export const CURRENCIES: readonly Currency[] = ['USD', 'INR', 'EUR', 'GBP'];
export const SYMBOL: Record<Currency, string> = { USD: '$', INR: '₹', EUR: '€', GBP: '£' };

export interface Profile {
  name: string;
  oneLiner: string;
  stage: string;
  cur: Currency;
  cash: number;
  burn: number;
  mrr: number;
  growth: number;
  customers: number;
  churn: number;
  cac: number;
  gm: number;
  team: number;
  raise: number;
  pre: number;
  own: number;
  esop: number;
  founder: string;
  icp: string;
  problem: string;
  alt: string;
  category: string;
  benefit: string;
}

/** The parts of the workbench's saved state that change the next moves. */
export interface Side {
  pulse: number | null;
  deals: number;
  raiseDays: number;
  buffer: number;
}

export const RAISE_DAYS_DEFAULT = 142; // Carta median seed round, as cited by Seedforge (2026)

export const SAMPLE: Profile = {
  name: 'Counterly', oneLiner: 'Billing and stock software for hardware stores', stage: 'Pre-seed', cur: 'USD',
  cash: 260000, burn: 41000, mrr: 14500, growth: 7, customers: 290, churn: 3, cac: 180, gm: 80, team: 5,
  raise: 1500000, pre: 8000000, own: 82, esop: 8, founder: 'Asha',
  icp: 'independent hardware and building-material stores', problem: 'lose sales to stock-outs and slow counter billing',
  alt: 'paper registers and spreadsheets', category: 'point-of-sale app', benefit: 'bill a customer in 20 seconds and never run out of fast movers',
};
export const BLANK: Profile = {
  name: '', oneLiner: '', stage: 'Idea', cur: 'USD', cash: 0, burn: 0, mrr: 0, growth: 0, customers: 0, churn: 0, cac: 0, gm: 0,
  team: 1, raise: 0, pre: 0, own: 100, esop: 0, founder: '', icp: '', problem: '', alt: '', category: '', benefit: '',
};
export const SAMPLE_SIDE: Side = { pulse: 47, deals: 6, raiseDays: RAISE_DAYS_DEFAULT, buffer: 3 };
export const BLANK_SIDE: Side = { pulse: null, deals: 0, raiseDays: RAISE_DAYS_DEFAULT, buffer: 3 };

/* ---------- Formatting ---------- */
const locale = (c: Currency): string => (c === 'INR' ? 'en-IN' : 'en-US');
export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export function num(v: unknown): number {
  const n = parseFloat(String(v ?? '').replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(n) ? n : 0;
}
export function money(v: number, c: Currency, compact = false): string {
  if (v === Infinity) return 'No limit';
  if (!Number.isFinite(v)) return '–';
  const o: Intl.NumberFormatOptions = { style: 'currency', currency: c, minimumFractionDigits: 0, maximumFractionDigits: 0 };
  if (compact && Math.abs(v) >= 10000) { o.notation = 'compact'; o.maximumFractionDigits = 1; }
  return new Intl.NumberFormat(locale(c), o).format(v);
}
export const grouped = (v: number, c: Currency): string => num(v).toLocaleString(locale(c), { maximumFractionDigits: 2 });
export const pct = (v: number, c: Currency, d = 1): string => (Number.isFinite(v) ? (+v.toFixed(d)).toLocaleString(locale(c)) + '%' : '–');
export const months = (v: number | null): string => (v === Infinity || v == null ? 'No limit' : (v < 0 ? 0 : v).toFixed(1) + ' months');
export const monthsShort = (v: number | null): string => (v === Infinity || v == null ? '∞' : (v < 0 ? 0 : v).toFixed(1) + ' mo');

/* ---------- Dates ---------- */
export function today(): Date { const d = new Date(); d.setHours(12, 0, 0, 0); return d; }
export function addDays(n: number, from: Date = today()): Date { const d = new Date(from.getTime()); d.setDate(d.getDate() + Math.round(n)); return d; }
export const addMonths = (n: number, from?: Date): Date => addDays(n * 30.4375, from);
export const fullDate = (d: Date | null, c: Currency): string => (d ? d.toLocaleDateString(locale(c), { day: 'numeric', month: 'short', year: 'numeric' }) : '–');
export const monthYear = (d: Date | null, c: Currency): string => (d ? d.toLocaleDateString(locale(c), { month: 'short', year: 'numeric' }) : '–');
export function calendarMonth(i: number): Date { const t = today(); return new Date(t.getFullYear(), t.getMonth() + i, 1); }

/* ---------- Model ---------- */
export interface Point { m: number; c: number; r: number }
export interface Sim { pts: Point[]; profit: number | null; zero: number | null; low: number; lowM: number; alive: boolean }

/** Month-by-month cash: spending held flat, revenue compounding at `g`. */
export function sim(p: Profile, g: number = p.growth / 100, burn: number = p.burn, N = 120, cash: number = p.cash): Sim {
  const pts: Point[] = [];
  let c = cash, r = p.mrr, profit: number | null = null, zero: number | null = null, low = c, lowM = 0;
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

/** The monthly growth (in percent) at which the company becomes default alive, or null if growth alone cannot do it. */
export function neededGrowth(p: Profile): number | null {
  if (p.mrr <= 0 || !sim(p, 1).alive) return null;
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (sim(p, mid).alive) hi = mid; else lo = mid; }
  return hi * 100;
}
/** The highest monthly spend at which the company is default alive. */
export function maxBurn(p: Profile): number {
  if (sim(p).alive) return p.burn;
  let lo = 0, hi = p.burn;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (sim(p, undefined, mid).alive) lo = mid; else hi = mid; }
  return lo;
}

export interface Metrics {
  g: number; net: number; arpa: number; flat: number; s: Sim; ltv: number; ltvcac: number; payback: number;
  bm: number; zeroFlat: Date | null; startBy: Date | null; days: number; empty: boolean; thin: boolean; alive: boolean;
  raiseDays: number; buffer: number; health: number;
}

export function metrics(p: Profile, side: Side = SAMPLE_SIDE): Metrics {
  const g = p.growth / 100, net = p.burn - p.mrr, arpa = p.customers > 0 ? p.mrr / p.customers : 0, gmf = p.gm / 100, ch = p.churn / 100;
  const flat = net > 0 ? p.cash / net : Infinity;
  const s = sim(p);
  const life = ch > 0 ? Math.min(1 / ch, 60) : 60, ltv = arpa * gmf * life, ltvcac = p.cac > 0 ? ltv / p.cac : 0;
  const payback = arpa * gmf > 0 ? p.cac / (arpa * gmf) : Infinity;
  const nn = p.mrr * g, bm = net <= 0 ? 0 : nn > 0 ? net / (nn * 12) : Infinity;
  const zeroFlat = Number.isFinite(flat) ? addMonths(flat) : null;
  const startBy = zeroFlat ? addDays(-(side.raiseDays + side.buffer * 30.4375), zeroFlat) : null;
  const days = startBy ? Math.round((startBy.getTime() - today().getTime()) / 864e5) : Infinity;
  const empty = p.burn <= 0 && p.mrr <= 0 && p.cash <= 0;
  const thin = s.alive && (s.profit ?? 0) > 0 && s.low < 3 * Math.max(net, 1);
  const o: Metrics = { g, net, arpa, flat, s, ltv, ltvcac, payback, bm, zeroFlat, startBy, days, empty, thin, alive: s.alive, raiseDays: side.raiseDays, buffer: side.buffer, health: 0 };
  o.health = health(p, o);
  return o;
}

export function health(p: Profile, o: Metrics): number {
  if (o.empty) return 0;
  let s = 0;
  s += o.alive ? (o.thin ? 18 : 25) : Math.min(o.flat / 18, 1) * 18;
  s += Math.min(Math.max(p.growth, 0) / 15, 1) * 20;
  s += p.cac > 0 ? Math.min(o.ltvcac / 3, 1) * 15 : 7;
  s += Number.isFinite(o.payback) ? (o.payback <= 12 ? 10 : Math.max(0, 10 - (o.payback - 12) / 2)) : 0;
  s += p.churn <= 2 ? 10 : Math.max(0, 10 - (p.churn - 2) * 1.25);
  s += o.net <= 0 ? 10 : Number.isFinite(o.bm) ? (o.bm <= 1 ? 10 : Math.max(0, 10 - (o.bm - 1) * 5)) : 0;
  s += p.gm >= 75 ? 10 : Math.max(0, ((p.gm - 40) / 35) * 10);
  return Math.round(clamp(s, 0, 100));
}
export const healthLabel = (h: number): string => (h >= 80 ? 'Investor-ready' : h >= 60 ? 'Solid, with gaps' : h >= 40 ? 'Fragile' : 'Needs attention');
export const burnBand = (b: number): string => (b <= 0 ? 'Not burning' : b < 1 ? 'Amazing' : b < 1.5 ? 'Great' : b < 2 ? 'Good' : b < 3 ? 'Suspect' : 'Bad');

export type Tone = 'alive' | 'dead' | 'none';
export interface Verdict { title: string; tone: Tone; short: string }
export function verdict(o: Metrics): Verdict {
  if (o.empty) return { title: 'Add your numbers', tone: 'none', short: '–' };
  if (o.s.profit === 0) return { title: 'Profitable', tone: 'alive', short: 'Profitable' };
  if (o.alive) return o.thin ? { title: 'Default alive, barely', tone: 'alive', short: 'Alive, barely' } : { title: 'Default alive', tone: 'alive', short: 'Alive' };
  return { title: 'Default dead', tone: 'dead', short: 'Dead' };
}

/** One plain sentence about where the company stands. `strong` is the part worth emphasising. */
export function summary(p: Profile, o: Metrics): { text: string; strong: string; tail: string } {
  const s = o.s, c = p.cur;
  if (o.empty) return { text: 'Enter cash, monthly spend and monthly revenue to see your runway, your zero-cash date and your next moves.', strong: '', tail: '' };
  if (s.profit === 0) return { text: 'Revenue covers spend by ', strong: `${money(-o.net, c)} a month`, tail: '. You can raise when it suits you, not when the bank says so.' };
  if (o.alive) return { text: `At ${pct(p.growth, c)} monthly growth, revenue passes spend in `, strong: monthYear(calendarMonth(s.profit ?? 0), c), tail: `, with ${money(s.low, c, true)} left at the lowest point.${o.thin ? ' A slip in growth would flip this.' : ''}` };
  const gap = s.profit !== null && s.zero !== null ? `, ${Math.ceil(s.profit - s.zero)} months before revenue catches spend` : ', before revenue catches spend';
  return { text: `At ${pct(p.growth, c)} monthly growth, cash runs out around `, strong: monthYear(addMonths(s.zero ?? 0), c), tail: `${gap}.` };
}

export interface Move { priority: number; urgent: boolean; title: string; detail: string; tool: string }

/** The numbers turned into a ranked to-do list: the three things to do next. */
export function nextMoves(p: Profile, o: Metrics, side: Side = SAMPLE_SIDE): Move[] {
  const c = p.cur, L: Move[] = [];
  const add = (priority: number, title: string, detail: string, tool: string, urgent = false) => L.push({ priority, urgent, title, detail, tool });
  if (o.empty) return [{ priority: 100, urgent: true, title: 'Add your cash, spend and revenue', detail: 'Three numbers are enough to see your runway, your zero-cash date and whether you are default alive.', tool: 'runway' }];
  if (!o.alive && p.burn > 0) {
    const g = neededGrowth(p), mb = maxBurn(p);
    add(100, 'Fix default dead', `At ${pct(p.growth, c)} growth the cash runs out around ${monthYear(addMonths(o.s.zero ?? o.flat), c)}. ${g !== null ? `Grow ${pct(g, c)} a month, or ` : ''}cut spend by ${money(p.burn - mb, c)} a month, or raise.`, 'alive', true);
  }
  if (o.startBy) {
    if (o.days <= 0) add(95, 'Start fundraising this week', `A seed round takes about ${o.raiseDays} days and you have ${months(o.flat)} of flat-revenue runway. You are ${-o.days} days past the safe start date.`, 'timeline', true);
    else if (o.days < 150) add(80, `Start raising by ${fullDate(o.startBy, c)}`, `That is ${o.days} days away: a round takes about ${o.raiseDays} days, plus ${o.buffer} months of cushion before the bank hits zero.`, 'timeline', true);
    else add(25, `Your raise window opens ${monthYear(o.startBy, c)}`, 'Use the time to build traction. Send monthly investor updates now, so the round starts warm.', 'update');
  }
  if (o.thin) add(70, `Alive by ${money(o.s.low, c, true)}: protect the margin`, `Revenue passes spend in month ${o.s.profit}, but the bank dips to ${money(o.s.low, c)} first. If growth slips under ${pct(neededGrowth(p) ?? 0, c)} a month you become default dead.`, 'alive');
  if (side.pulse !== null && side.pulse < 50) add(72, 'Your founder pulse is low', `Last check-in scored ${side.pulse}/100. The company needs you running for years, not weeks; pick one recovery action this week.`, 'pulse');
  if (Number.isFinite(o.bm) && o.bm > 2 && o.net > 0) add(58, `Burn multiple is ${o.bm.toFixed(1)}×`, `You burn ${money(o.bm, c)} for every ${money(1, c)} of new annual revenue. Under 2× is good; investors will ask.`, 'burnmult');
  if (o.bm === Infinity && o.net > 0) add(66, 'Revenue is not growing', 'You are burning cash with no new revenue. Pick one channel and run a 30-day sprint.', 'channel');
  if (p.mrr > 0 && p.growth > 0 && p.growth < 5) add(64, `Growth is ${pct(p.growth, c)} a month`, 'Pick one channel that fits your price point and run it hard for 30 days.', 'channel');
  if (p.churn > 5) add(62, `Churn of ${pct(p.churn, c)} a month`, `You lose about ${Math.round(p.customers * (1 - (1 - p.churn / 100) ** 12)).toLocaleString(locale(c))} of today's ${Math.round(p.customers).toLocaleString(locale(c))} customers within a year. Fix onboarding before adding more.`, 'unit');
  if (p.cac > 0 && o.ltvcac > 0 && o.ltvcac < 3) add(56, `LTV to CAC is ${o.ltvcac.toFixed(1)}×`, 'Aim for 3× or better. A price test is usually the fastest lever.', 'pricing');
  if (Number.isFinite(o.payback) && o.payback > 12) add(52, `CAC payback is ${o.payback.toFixed(0)} months`, 'Over 12 months ties up cash you need for runway.', 'unit');
  if (side.deals < 3) add(48, 'Put every conversation in one place', 'Over half of founders with a go-to-market motion keep no CRM. The pocket CRM takes ten seconds per deal.', 'crm');
  if (p.raise > 0 && p.pre > 0 && p.esop < 10 && /seed|pre/i.test(p.stage)) add(38, 'Plan your option pool before the term sheet', `Your pool is ${pct(p.esop, c)}. Investors usually ask for 10% or more, taken from your side of the table.`, 'dilution');
  add(20, 'Send one link instead of retelling your story', 'Make your Startup Passport and put it in every cold email and investor update.', 'passport');
  add(15, "Do this week's CEO review", 'One metric, three priorities, one thing to stop.', 'weekly');
  return L.sort((a, b) => b.priority - a.priority).slice(0, 3);
}

/** The code in a shared wick link, e.g. "9.8-alive". Carries months and the verdict, nothing else. */
export function wickCode(o: Metrics): string | null {
  if (o.empty) return null;
  return (o.net <= 0 ? 'inf' : clamp(o.flat, 0, 99.9).toFixed(1)) + '-' + (o.net <= 0 || o.alive ? 'alive' : 'dead');
}

export interface Round { post: number; investors: number; topUp: number; founders: number; pool: number; others: number }

/** Ownership after the planned round, with the option pool topped up to `target` percent of the post-money company. */
export function round(p: Profile, target = 10): Round {
  const post = p.pre + p.raise, investors = post > 0 ? p.raise / post : 0;
  const tgt = target / 100, e = p.esop / 100, own = p.own / 100;
  const topUp = Math.max(0, (tgt - e * (1 - investors)) / (1 - e || 1));
  const x = 1 - investors - topUp;
  return { post, investors, topUp, founders: own * x, pool: e * x + topUp, others: Math.max(0, 1 - own - e) * x };
}
