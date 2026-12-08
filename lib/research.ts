// Data for the /guides articles, computed at build time from the same formulas the tools use.
// test/guides.test.js checks these against the workbench's own tools.
import { BLANK, RAISE_DAYS_DEFAULT, neededGrowth, type Profile } from './model.ts';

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
