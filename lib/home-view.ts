// What the homepage shows for a given set of numbers: labels, figures and drawing geometry, as plain
// functions. The server components draw the first HTML from these (with the empty profile), and the
// homepage's script (lib/home/main.ts) calls the same functions to redraw in place as the founder types,
// so the two can never disagree.
import {
  addMonths, calendarMonth, fullDate, grouped, metrics, money, monthYear, nextMoves, pct, SAMPLE, SAMPLE_SIDE, summary, SYMBOL, verdict,
  type Metrics, type Profile, type Side,
} from './model.ts';
import { liveValue, TOOLS } from './tools.ts';

export interface View { profile: Profile; side: Side; sample: boolean }

/* ---------- The four numbers ---------- */
export type NumberField = 'cash' | 'burn' | 'mrr' | 'growth';
export interface FieldSpec { key: NumberField; label: string; hint: string; max: number; step: number; unit: 'money' | 'pct' }
export const FIELDS: readonly FieldSpec[] = [
  { key: 'cash', label: 'Cash in bank', hint: 'In the account today', max: 1_000_000, step: 5_000, unit: 'money' },
  { key: 'burn', label: 'Monthly spend', hint: 'Everything going out', max: 150_000, step: 1_000, unit: 'money' },
  { key: 'mrr', label: 'Monthly revenue', hint: 'From customers', max: 150_000, step: 500, unit: 'money' },
  { key: 'growth', label: 'Revenue growth', hint: 'Month over month', max: 30, step: 0.5, unit: 'pct' },
];
const SCALE: Record<Profile['cur'], number> = { USD: 1, EUR: 1, GBP: 1, INR: 80 };

/** A field's slider: its range in the chosen currency and how full it is. */
export function slider(f: FieldSpec, p: Profile): { max: number; step: number; value: number; fill: string } {
  const scale = f.unit === 'money' ? SCALE[p.cur] : 1;
  const max = f.max * scale, value = p[f.key];
  return { max, step: f.step * scale, value: Math.min(value, max), fill: `${Math.max(0, Math.min(100, (value / max) * 100))}%` };
}
export const fieldText = (f: FieldSpec, p: Profile): string => grouped(p[f.key], p.cur);

/* ---------- Fig. 1, the candle in the hero ---------- */
export const CANDLE = { W: 520, H: 520, BASE: 448, MO: 13.5, SPAN: 24, X0: 190, X1: 310, CX: 250 } as const;
const IDLE = 10; // months drawn while the numbers are empty

export function candleView(p: Profile, side: Side) {
  const { BASE, MO, SPAN, X0, X1 } = CANDLE;
  const m = metrics(p, side);
  const infinite = m.empty ? false : m.net <= 0;
  // Before any numbers, a lit candle of a nominal length stands in, so the hero never shows a dead stub.
  const months = m.empty ? IDLE : infinite ? SPAN : Math.min(m.flat, SPAN);
  const top = BASE - Math.max(months, 0.35) * MO;
  const raise = m.raiseDays / 30.4375 + m.buffer; // months a round needs, with the cushion
  const raiseY = BASE - Math.min(raise, months) * MO;
  const label = m.empty ? '–' : infinite ? 'No limit' : `${m.flat.toFixed(1)} mo`;
  return {
    empty: m.empty, top, raiseY, label,
    showRaise: !m.empty && !infinite,
    aria: m.empty ? 'A lit candle, waiting for your numbers' : `Runway drawn as a candle: ${label}`,
    sub: infinite ? 'revenue covers spend' : 'to zero cash',
    startBy: fullDate(m.startBy, p.cur),
    ticks: `M${X1 + 8} ${top}H${X1 + 52}M${X1 + 8} ${BASE}H${X1 + 52}`,
    arrow: `M${X1 + 40} ${top + 1}V${BASE - 1}M${X1 + 36} ${top + 8}L${X1 + 40} ${top + 1}L${X1 + 44} ${top + 8}M${X1 + 36} ${BASE - 8}L${X1 + 40} ${BASE - 1}L${X1 + 44} ${BASE - 8}`,
    raiseLine: `M${X0 - 4} ${raiseY}H${X1}`,
    caption: m.empty
      ? 'Add your numbers and the candle is drawn to scale.'
      : infinite
        ? `Revenue covers spend by ${money(-m.net, p.cur)} a month, so the candle is not burning.`
        : `Runway = cash ÷ (spend − revenue) = ${money(p.cash, p.cur)} ÷ ${money(m.net, p.cur)}. Hatched: the ${m.raiseDays} days a seed round takes, plus ${m.buffer} months of cushion.`,
  };
}

/* ---------- The instrument ---------- */
export const CHART = { W: 640, H: 200, PAD: { t: 18, r: 10, b: 26, l: 10 }, N: 48 } as const;
const toneColor = (m: Metrics): string => (m.empty ? '#8f8c85' : m.alive ? '#0b7a4b' : '#c8301e');

/** Cash in the bank over the coming months, with the moment that decides the verdict marked. */
export function chartView(p: Profile, m: Metrics) {
  const { W, H, PAD, N } = CHART;
  const decisive = m.s.profit ?? m.s.zero ?? 12;
  const horizon = Math.max(12, Math.min(60, Math.ceil(Math.max(decisive, m.s.zero ?? 0) * 1.35 + 2)));
  const at = (t: number) => {
    const i = Math.floor(t), a = m.s.pts[i]?.c ?? 0, b = m.s.pts[i + 1]?.c ?? a;
    return Math.max(0, a + (b - a) * (t - i));
  };
  const xs = Array.from({ length: N + 1 }, (_, i) => (i / N) * horizon);
  const ys = xs.map(at);
  const top = Math.max(...ys, p.cash, 1);
  const X = (t: number) => PAD.l + (t / horizon) * (W - PAD.l - PAD.r);
  const Y = (v: number) => PAD.t + (1 - v / top) * (H - PAD.t - PAD.b);
  const line = xs.map((t, i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(ys[i] ?? 0).toFixed(1)}`).join(' ');
  const dead = !m.alive && m.s.zero !== null;
  const mt = dead ? m.s.zero ?? 0 : m.s.profit ?? 0;
  const mark = m.empty ? null : {
    x: X(mt), y: Y(at(mt)),
    label: dead ? `Cash out · ${monthYear(addMonths(mt), p.cur)}` : m.s.profit === 0 ? 'Profitable today' : `Revenue passes spend · ${monthYear(calendarMonth(m.s.profit ?? 0), p.cur)}`,
  };
  // Anchor the label so it stays inside the chart: it is set larger on phones, where the chart is narrow.
  const anchor: 'start' | 'middle' | 'end' = !mark ? 'start' : mark.x < W * 0.35 ? 'start' : mark.x > W * 0.65 ? 'end' : 'middle';
  return {
    d: line, area: `${line} L${X(horizon).toFixed(1)} ${Y(0)} L${X(0)} ${Y(0)} Z`, zeroY: Y(0), horizon,
    mark, anchor, dx: anchor === 'start' ? 12 : anchor === 'end' ? -12 : 0,
    color: toneColor(m), end: monthYear(calendarMonth(horizon), p.cur),
  };
}

export function instrumentView(v: View) {
  const { profile: p, side, sample } = v;
  const m = metrics(p, side), verdictNow = verdict(m), say = summary(p, m), c = p.cur;
  return {
    m, chart: chartView(p, m),
    title: sample ? 'Sample: Counterly, a made-up startup' : p.name && p.name !== SAMPLE.name ? `${p.name}, ${p.stage.toLowerCase()}` : 'Your numbers',
    verdict: verdictNow.title,
    tone: verdictNow.tone === 'alive' ? 'text-alive' : verdictNow.tone === 'dead' ? 'text-dead' : 'text-soft',
    // Runway at flat revenue: '–' with no numbers, 'No limit' when revenue covers spend, else months (rolled in).
    runway: m.empty ? '–' : m.net <= 0 ? 'No limit' : m.flat,
    runwayNote: m.empty ? 'add your numbers' : m.net <= 0 ? 'revenue covers spend' : 'if revenue stays where it is',
    zero: m.zeroFlat ? fullDate(m.zeroFlat, c) : '–',
    zeroNote: m.zeroFlat ? 'the bank reaches zero' : 'not on this path',
    startBy: m.startBy ? fullDate(m.startBy, c) : '–',
    late: !!m.startBy && m.days <= 0,
    startNote: m.startBy ? (m.days > 0 ? `in ${m.days} days` : `${-m.days} days ago`) : 'no rush',
    say,
  };
}

/* ---------- How it works ---------- */
export function howView(p: Profile, side: Side) {
  const m = metrics(p, side), first = nextMoves(p, m, side)[0];
  return {
    numbers: [
      ['Cash', `${SYMBOL[p.cur]}${grouped(p.cash, p.cur)}`],
      ['Spend / mo', `${SYMBOL[p.cur]}${grouped(p.burn, p.cur)}`],
      ['Revenue / mo', `${SYMBOL[p.cur]}${grouped(p.mrr, p.cur)}`],
      ['Growth', `${pct(p.growth, p.cur)} / mo`],
    ] as [string, string][],
    alive: m.alive,
    curve: m.alive ? 'M10 30C70 60 110 100 150 104S220 70 250 40' : 'M10 30C80 60 140 100 200 128',
    verdict: verdict(m).title,
    firstMove: first ? `Today’s first move: ${first.title.toLowerCase()}. Each move opens the tool that fixes it.` : 'Each move opens the tool that fixes it, with your numbers filled in.',
    tools: Object.fromEntries(TOOLS.map(t => [t.id, liveValue(t.id, p, m)])) as Record<string, string | null>,
  };
}

/* ---------- Startup Passport ---------- */
export const passportSlug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'your-startup';

export function passportView(p: Profile, side: Side) {
  const m = metrics(p, side);
  // Until numbers are added the card claims nothing: dashes, not "$0" and "Cash positive".
  return {
    slug: passportSlug(p.name),
    kicker: `${p.stage || 'Startup'} · Startup Passport`,
    name: p.name || 'Your startup',
    line: p.oneLiner || 'What you do, in one line',
    badge: m.empty ? null : m.alive ? 'Default alive' : 'Default dead',
    alive: m.alive,
    cells: [
      ['Monthly revenue', m.empty ? '–' : money(p.mrr, p.cur, true)],
      ['Growth', m.empty ? '–' : `${p.growth >= 0 ? '+' : ''}${pct(p.growth, p.cur)}/mo`],
      ['Paying customers', p.customers > 0 ? Math.round(p.customers).toLocaleString('en-US') : '–'],
      ['Runway', m.empty ? '–' : m.net <= 0 ? 'Cash positive' : Number.isFinite(m.flat) ? `${m.flat.toFixed(1)} months` : '–'],
    ] as [string, string][],
  };
}

/* ---------- The story: the candle burning down as the page scrolls ---------- */
export const STORY = { VW: 360, VH: 520, BASE: 470, H: 400, X0: 130, X1: 230, CX: 180 } as const;
export type Stage = 0 | 1 | 2 | 3;
export const STAGE_TITLES: Record<Stage, string> = { 0: 'Today', 1: 'Every month burns a little', 2: 'Start raising', 3: 'Out of wick' };

/** The story runs on the founder's own numbers when they have a burn that ends, otherwise on the sample. */
export function storyView(v: View) {
  const own0 = metrics(v.profile, v.side);
  const own = !v.sample && !own0.empty && own0.net > 0 && own0.flat >= 3 && own0.flat <= 48;
  const p = own ? v.profile : SAMPLE, m = own ? own0 : metrics(SAMPLE, SAMPLE_SIDE);
  const total = m.flat;
  const raiseAt = Math.max(0, total - (m.raiseDays / 30.4375 + m.buffer)); // month the raise must start
  const raiseFrac = raiseAt / total;
  const { BASE, H, X0, X1 } = STORY;
  const body: Record<Stage, string> = {
    0: `${money(p.cash, p.cur)} in the bank. Spending ${money(p.burn, p.cur)} a month, earning ${money(p.mrr, p.cur)}. The wick is ${m.flat.toFixed(1)} months long.`,
    1: `${money(m.net, p.cur)} goes each month. Nothing feels urgent, because the bank balance still looks large.`,
    2: `A seed round takes about ${m.raiseDays} days (Carta median, via Seedforge), and you want ${m.buffer} months of cushion left when it closes. From here the raise has to run in parallel with the company.`,
    3: `Zero cash on ${fullDate(m.zeroFlat, p.cur)}. Monthwick puts this date on screen while there is still time to move it.`,
  };
  return {
    own, total, raiseFrac, body,
    raiseY: BASE - (1 - raiseFrac) * H,
    ticks: Array.from({ length: Math.floor(total) + 1 }, (_, i) => ({ y: BASE - (1 - i / total) * H, major: i % 3 === 0 })),
    button: own ? 'Change my numbers' : 'Run this on my numbers',
    note: own ? 'Drawn from your numbers.' : 'Drawn from the sample: Counterly, a made-up pre-seed startup.',
    /** Everything that moves at progress v (0 to 1 through the section). */
    frame(v: number) {
      const month = v * total, h = Math.max(3, (1 - v) * H), y = BASE - h;
      const out = Math.min(1, Math.max(0, (v - 0.97) / 0.03));
      return {
        month: month.toFixed(1), date: monthYear(addMonths(month), p.cur), bank: money(Math.max(0, p.cash - m.net * month), p.cur),
        y, h, burnt: `M${X0} ${BASE - H}H${X1}V${BASE - (1 - v) * H}H${X0}Z`, lift: y - BASE + H, flame: 1 - out, smoke: out,
        stage: (v >= 0.985 ? 3 : v >= raiseFrac ? 2 : v > 0.04 ? 1 : 0) as Stage,
      };
    },
  };
}

/* ---------- Sharing the wick ---------- */
export function shareText(code: string): string {
  const [months, state] = code.split('-');
  if (months === 'inf') return 'We are not burning cash: revenue covers spend. How many months of wick does your startup have?';
  return state === 'alive'
    ? `My startup has ${months} months of wick left, and we are default alive. How many months are on yours?`
    : `My startup has ${months} months of wick left. Default dead, for now. Working on it. How many months are on yours?`;
}
