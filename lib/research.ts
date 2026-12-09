// Data for the /guides articles, computed at build time from the same formulas the tools use.
// test/guides.test.js checks these against the workbench's own tools.
import { BLANK, RAISE_DAYS_DEFAULT, neededGrowth, round, type Profile } from './model.ts';

/** Fully loaded monthly cost of one hire. */
export const loadedMonthly = (salary: number, onCostPct = 25): number => (salary * (1 + onCostPct / 100)) / 12;

/** Share of runway one hire uses: loaded cost ÷ (net burn + loaded cost). It does not depend on cash. */
export const runwayShareLost = (netBurn: number, salary: number, onCostPct = 25): number => {
  const c = loadedMonthly(salary, onCostPct);
  return c / (netBurn + c);
};

/** Months of runway lost for one hire, given cash. */
export const monthsLost = (cash: number, netBurn: number, salary: number, onCostPct = 25): number =>
  cash / netBurn - cash / (netBurn + loadedMonthly(salary, onCostPct));

export const HIRE = {
  onCost: 25,
  usd: { burns: [25_000, 50_000, 100_000, 200_000], salaries: [80_000, 120_000, 160_000, 200_000], cash: 1_000_000 },
  inr: { burns: [10_00_000, 20_00_000, 40_00_000], salaries: [12_00_000, 24_00_000, 40_00_000], cash: 5_00_00_000 },
} as const;

/* ---------- Growth needed to be default alive ---------- */
/**
 * Monthly revenue growth (percent) needed to be default alive, for a company whose revenue covers
 * `revShare` of its monthly spending and which has `runway` months of cash at flat revenue.
 * The model is linear in money, so the answer depends only on these two ratios, not on the currency or scale.
 */
export function aliveGrowth(revShare: number, runway: number, spend = 100_000): number | null {
  const mrr = revShare * spend, cash = runway * (spend - mrr);
  const p: Profile = { ...BLANK, cash, burn: spend, mrr, growth: 0 };
  return neededGrowth(p);
}

export const ALIVE = {
  shares: [0.1, 0.25, 0.5, 0.75, 0.9],
  runways: [6, 9, 12, 18, 24],
} as const;

/* ---------- When to start raising ---------- */
export const MONTH_DAYS = 30.4375;

/** Months of flat-revenue runway you need left on the day you start raising. */
export const runwayToStart = (roundDays: number, cushionMonths: number): number => roundDays / MONTH_DAYS + cushionMonths;

/** Days from today until the raise has to start (negative: already late). Same rule as the raise timeline tool. */
export const daysUntilStart = (runway: number, roundDays: number, cushionMonths: number): number =>
  Math.round(runway * MONTH_DAYS - roundDays - cushionMonths * MONTH_DAYS);

export const RAISE = {
  medianDays: RAISE_DAYS_DEFAULT, // Carta median seed round, as cited by Seedforge (2026); the tool's default
  cushion: 3,
  days: [90, 142, 180, 240],
  cushions: [0, 3, 6],
  runways: [6, 9, 12, 18, 24],
  /** The raise timeline tool's phases and their share of the round (web/js/tools.js). */
  phases: [['Prepare', 0.15], ['Outreach', 0.15], ['First meetings', 0.25], ['Partner meetings and term sheet', 0.3], ['Diligence and close', 0.15]] as [string, number][],
} as const;

/* ---------- Startup runway in India (lakh and crore) ---------- */
export const LAKH = 1e5, CRORE = 1e7;
export const INDIA = {
  cash: [50 * LAKH, 1 * CRORE, 2 * CRORE, 5 * CRORE],
  net: [5 * LAKH, 10 * LAKH, 20 * LAKH, 40 * LAKH],
  example: { cash: 2 * CRORE, spend: 30 * LAKH, revenue: 10 * LAKH, salary: 24 * LAKH },
} as const;

/** Months of runway at flat revenue. */
export const runwayMonths = (cash: number, netBurn: number): number => cash / netBurn;

/** Indian-style rupee label: ₹50 lakh, ₹1 crore, ₹2.5 crore. */
export const inrWords = (v: number): string => (v >= CRORE ? `₹${+(v / CRORE).toFixed(2)} crore` : `₹${+(v / LAKH).toFixed(1)} lakh`);

/* ---------- SAFE dilution (post-money SAFE) ---------- */
/**
 * What a post-money SAFE converts into, as the SAFE converter computes it: amount ÷ the lower of the
 * post-money cap and the discounted next-round valuation. With no next round given, the cap sets it.
 */
export function safeStake(amount: number, cap: number, discount = 0, nextPre = 0): { v: number; by: 'cap' | 'discount'; own: number } {
  const dv = nextPre * (1 - discount);
  const v = cap > 0 ? Math.min(cap, dv || cap) : dv;
  return { v, by: cap > 0 && (cap <= dv || !dv) ? 'cap' : 'discount', own: v > 0 ? amount / v : 0 };
}

export const SAFE = {
  amounts: [250_000, 500_000, 1_000_000, 2_000_000],
  caps: [5_000_000, 10_000_000, 15_000_000, 20_000_000, 30_000_000],
  /** Three SAFEs raised over a year; each converts on its own cap. */
  stack: [[250_000, 5_000_000], [500_000, 10_000_000], [1_000_000, 15_000_000]] as [number, number][],
  /** Cap or discount: a $500k SAFE with a $10M post-money cap and a 20% discount, by next-round pre-money. */
  turn: { amount: 500_000, cap: 10_000_000, discount: 0.2, pres: [8_000_000, 10_000_000, 12_500_000, 15_000_000, 20_000_000] },
} as const;

/* ---------- Burn multiple ---------- */
/** Burn multiple, as the burn multiple tool computes it: net burn ÷ (net new MRR × 12). */
export const burnMultiple = (netBurn: number, netNewMrr: number): number => (netBurn <= 0 ? 0 : netNewMrr > 0 ? netBurn / (netNewMrr * 12) : Infinity);

/** Net new MRR a month needed to reach a given burn multiple. */
export const newMrrFor = (netBurn: number, multiple: number): number => netBurn / (12 * multiple);

export const BURN = {
  /** David Sacks, "The Burn Multiple" (2020): upper edge of each band. */
  bands: [[1, 'Amazing'], [1.5, 'Great'], [2, 'Good'], [3, 'Suspect']] as [number, string][],
  burns: [50_000, 100_000, 250_000, 500_000],
  added: [5_000, 10_000, 20_000, 40_000],
  example: { burn: 100_000, added: 5_000 },
} as const;

/* ---------- How much to raise ---------- */
/**
 * Cash a round has to provide, as the round size tool computes it: the sum over `months` of
 * max(0, spend − revenue), with revenue growing `growth` a month, times (1 + buffer), minus cash in the bank.
 */
export function raiseNeeded(spend: number, mrr: number, growth: number, months: number, buffer = 0.2, cash = 0): number {
  let need = 0, r = mrr;
  for (let i = 0; i < months; i++) { need += Math.max(0, spend - r); r *= 1 + growth; }
  return Math.max(0, need * (1 + buffer) - cash);
}

export const ROUND = {
  buffer: 0.2,
  spends: [50_000, 100_000, 200_000, 400_000],
  months: [12, 18, 24],
  /** Same spending, different growth: $150k a month of spending after the round, $30k MRR today. */
  growth: { spend: 150_000, mrr: 30_000, rates: [0, 0.03, 0.05, 0.1, 0.15] },
} as const;

/* ---------- CAC payback and LTV:CAC ---------- */
/** CAC payback in months, as the unit economics tool computes it: CAC ÷ (revenue per customer × gross margin). */
export const cacPayback = (cac: number, arpa: number, gm: number): number => (arpa * gm > 0 ? cac / (arpa * gm) : Infinity);

/** Customer lifetime in months: 1 ÷ monthly churn, capped at 60 as in the tool. */
export const lifetime = (churn: number): number => (churn > 0 ? Math.min(1 / churn, 60) : 60);

/** LTV:CAC from churn and payback alone: LTV ÷ CAC = lifetime ÷ payback, because both share revenue × margin. */
export const ltvToCac = (churn: number, paybackMonths: number): number => lifetime(churn) / paybackMonths;

export const UNIT = {
  gm: 0.8,
  cacs: [250, 500, 1_000, 2_500, 10_000],
  arpas: [50, 100, 250, 1_000],
  churns: [0.01, 0.02, 0.03, 0.05, 0.08],
  paybacks: [3, 6, 12, 18, 24],
  example: { cac: 1_000, arpa: 100, churn: 0.03 },
} as const;

/* ---------- Break-even ---------- */
/** Paying customers needed for revenue to cover monthly spending, as the break-even tool computes it. */
export const customersToBreakEven = (spend: number, arpa: number): number => (arpa > 0 ? Math.ceil(spend / arpa) : Infinity);

/** Months until revenue covers spending if revenue compounds monthly and spending holds still, as in the tool. */
export const monthsToBreakEven = (spend: number, mrr: number, growth: number): number =>
  mrr >= spend ? 0 : mrr > 0 && growth > 0 ? Math.log(spend / mrr) / Math.log(1 + growth) : Infinity;

export const BREAK = {
  spends: [20_000, 50_000, 100_000, 200_000],
  arpas: [25, 50, 100, 250, 1_000],
  /** Revenue today as a share of spending. */
  coverage: [0.1, 0.25, 0.5, 0.75],
  growths: [0.03, 0.05, 0.1, 0.15, 0.2],
  priceRise: 0.2,
  example: { customers: 200, arpa: 100, spend: 70_000, growth: 0.05 },
} as const;

/* ---------- Option pool ---------- */
/** The round planner's maths: investors buy in, and the pool is topped up before the money so it is `target` of the company after. */
export const poolRound = (raise: number, pre: number, own: number, esop: number, target: number) =>
  round({ ...BLANK, raise, pre, own: own * 100, esop: esop * 100 }, target * 100);

export const POOL = {
  targets: [0.05, 0.1, 0.15, 0.2],
  /** Investor stake from raise ÷ post-money. */
  stakes: [0.1, 0.15, 0.2, 0.25],
  existing: [0, 0.05, 0.1],
  /** Founders own everything not in the existing pool, in the tables. */
  example: { raise: 1_500_000, pre: 8_000_000, own: 0.85, esop: 0.05, target: 0.1 },
} as const;

/** For comparison: the same pool added after the money, so investors are diluted by the top-up too. Not what the planner models. */
export function postMoneyPool(raise: number, pre: number, own: number, esop: number, target: number): { founders: number; investors: number } {
  const inv = raise / (pre + raise), pool = esop * (1 - inv), d = pool < target ? (1 - target) / (1 - pool) : 1;
  return { founders: own * (1 - inv) * d, investors: inv * d };
}

/** Pre-money valuation existing holders effectively get once the top-up is counted against them. */
export const effectivePre = (raise: number, pre: number, topUp: number): number => pre - topUp * (pre + raise);
