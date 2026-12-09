// Startup finance glossary for /glossary. Every definition matches the formula the linked tool uses
// (see /methodology); test/glossary.test.js checks the links and lengths.
export interface Term {
  id: string;
  term: string;
  /** Other names people search for. */
  aka?: string[];
  definition: string;
  formula?: string;
  tool: string;
  guide?: string;
}

export const TERMS: Term[] = [
  { id: 'arr', term: 'ARR (annual recurring revenue)', definition: 'Recurring revenue expressed as a yearly figure. For a subscription business it is usually monthly recurring revenue times 12.', formula: 'ARR = MRR × 12', tool: 'burnmult', guide: '/guides/good-burn-multiple' },
  { id: 'break-even', term: 'Break-even', aka: ['breakeven point'], definition: 'The point where monthly revenue covers monthly spending, so the company stops losing cash. Monthwick also shows the month you reach it at your current growth rate.', formula: 'customers needed = monthly spending ÷ revenue per customer', tool: 'breakeven' },
  { id: 'burn-multiple', term: 'Burn multiple', definition: 'How much cash a company burns for each dollar of new annual recurring revenue it adds. Lower is better; David Sacks proposed the measure and its bands, from amazing (under 1) to bad (3 or more).', formula: 'net burn ÷ net new ARR', tool: 'burnmult', guide: '/guides/good-burn-multiple' },
  { id: 'burn-rate', term: 'Burn rate (gross burn)', aka: ['gross burn', 'monthly spend'], definition: 'Total cash a company spends in a month: salaries, rent, software, marketing and everything else, before counting any revenue.', tool: 'runway' },
  { id: 'cac', term: 'CAC (customer acquisition cost)', definition: 'What it costs, on average, to win one new paying customer: sales and marketing spend divided by the customers it brought in.', formula: 'sales and marketing spend ÷ new customers', tool: 'unit', guide: '/guides/cac-payback-period' },
  { id: 'cac-payback', term: 'CAC payback period', definition: 'Months of gross profit from a customer needed to earn back what it cost to acquire them.', formula: 'CAC ÷ (monthly revenue per customer × gross margin)', tool: 'unit', guide: '/guides/cac-payback-period' },
  { id: 'churn', term: 'Churn rate', aka: ['customer churn'], definition: 'The share of paying customers who cancel in a month. Monthly churn of 3% means a customer stays about 33 months on average.', formula: 'customers lost in the month ÷ customers at the start of it', tool: 'unit', guide: '/guides/cac-payback-period' },
  { id: 'default-alive', term: 'Default alive', definition: 'Paul Graham\'s test (2015): with spending held flat and revenue growing at its recent rate, a company is default alive if revenue overtakes spending before the cash runs out.', formula: 'revenue reaches spending before cash reaches zero', tool: 'alive', guide: '/guides/growth-needed-to-be-default-alive' },
  { id: 'default-dead', term: 'Default dead', definition: 'The opposite of default alive: on its current course the company runs out of cash before revenue covers spending. It can change course by growing faster, spending less or raising.', tool: 'alive', guide: '/guides/growth-needed-to-be-default-alive' },
  { id: 'dilution', term: 'Dilution', definition: 'The drop in existing shareholders\' percentage ownership when a company issues new shares, for example to investors in a round or to top up an option pool.', formula: 'new investors\' stake = amount raised ÷ post-money valuation', tool: 'dilution' },
  { id: 'esop', term: 'Employee option pool (ESOP)', aka: ['option pool', 'ESOP pool'], definition: 'Shares set aside for future employee stock options, expressed as a percentage of the company. Investors often ask for it to be a set size after a round.', tool: 'dilution' },
  { id: 'gross-margin', term: 'Gross margin', definition: 'The share of revenue left after the direct costs of delivering the product, such as hosting or payment fees, before salaries and overheads.', formula: '(revenue − cost of delivery) ÷ revenue', tool: 'unit' },
  { id: 'loaded-cost', term: 'Fully loaded cost of a hire', aka: ['loaded cost'], definition: 'What an employee really costs each month: salary plus employer taxes, benefits and other on-costs. Monthwick assumes 25% on top of salary unless you change it.', formula: 'salary × (1 + on-costs) ÷ 12', tool: 'hire', guide: '/guides/runway-cost-of-a-hire' },
  { id: 'lakh-crore', term: 'Lakh and crore', definition: 'Indian number units. One lakh is 1,00,000 (one hundred thousand) and one crore is 100 lakh, or 1,00,00,000 (ten million). Monthwick shows rupee amounts in this format.', tool: 'runway', guide: '/guides/startup-runway-india' },
  { id: 'ltv', term: 'LTV (customer lifetime value)', definition: 'The gross profit a customer brings in over the whole time they stay. Monthwick caps the lifetime at 60 months so very low churn does not give an endless value.', formula: 'monthly revenue per customer × gross margin × lifetime in months (1 ÷ churn, at most 60)', tool: 'unit', guide: '/guides/cac-payback-period' },
  { id: 'ltv-cac', term: 'LTV to CAC ratio', definition: 'Lifetime value divided by acquisition cost: how many times over a customer pays back what it cost to win them. Three or more is the common rule of thumb.', formula: 'LTV ÷ CAC', tool: 'unit', guide: '/guides/cac-payback-period' },
  { id: 'mrr', term: 'MRR (monthly recurring revenue)', definition: 'Revenue a company can expect every month from subscriptions or other repeat contracts, excluding one-off fees.', tool: 'runway' },
  { id: 'net-burn', term: 'Net burn', definition: 'Monthly spending minus monthly revenue: the amount the bank balance actually falls each month. Runway is calculated from net burn, not gross burn.', formula: 'monthly spending − monthly revenue', tool: 'runway' },
  { id: 'option-pool-shuffle', term: 'Option pool shuffle', definition: 'When a round requires the option pool to be topped up before the new money comes in, so the top-up dilutes the existing shareholders and not the new investors.', tool: 'dilution' },
  { id: 'post-money', term: 'Post-money valuation', definition: 'The company\'s value straight after a round: the pre-money valuation plus the new money raised.', formula: 'pre-money + amount raised', tool: 'dilution' },
  { id: 'pre-money', term: 'Pre-money valuation', definition: 'The value investors and founders agree the company has just before new money comes in.', formula: 'post-money − amount raised', tool: 'dilution' },
  { id: 'runway', term: 'Runway', aka: ['cash runway', 'startup runway'], definition: 'How many months the company can keep operating on the cash it has before the bank balance reaches zero. Usually counted with revenue held flat.', formula: 'cash ÷ net burn', tool: 'runway', guide: '/guides/when-to-start-fundraising' },
  { id: 'safe', term: 'SAFE (simple agreement for future equity)', aka: ['post-money SAFE'], definition: 'An investment that converts into shares at the next priced round, created by Y Combinator. In the post-money SAFE, the investor\'s ownership is set by the amount invested and a post-money valuation cap.', formula: 'ownership ≈ amount ÷ the lower of the cap and the discounted round valuation', tool: 'safe', guide: '/guides/safe-dilution' },
  { id: 'valuation-cap', term: 'Valuation cap', definition: 'The highest valuation at which a SAFE or convertible note converts. If the next round is priced above the cap, the SAFE converts as if it were at the cap.', tool: 'safe', guide: '/guides/safe-dilution' },
  { id: 'discount', term: 'SAFE discount', definition: 'A percentage off the next round\'s price that a SAFE investor converts at, for example 20%. Where a SAFE has both, the investor gets whichever of the cap or the discount gives the lower price.', tool: 'safe', guide: '/guides/safe-dilution' },
  { id: 'zero-cash-date', term: 'Zero-cash date', definition: 'The calendar date the bank balance reaches zero if nothing changes: today plus your runway. Fundraising has to start several months before it.', formula: 'today + cash ÷ net burn (in months)', tool: 'runway', guide: '/guides/when-to-start-fundraising' },
];
