// Data for the /guides articles, computed at build time from the same formulas the tools use.
// test/guides.test.js checks these against the workbench's own hire calculator.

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
