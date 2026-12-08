// The 24 workbench tools. Generated from web/js/tools.js, which holds each tool's calculator.
// test/model-parity.test.js fails if the two lists drift apart.
import { burnBand, monthsShort, pct, round, verdict, type Metrics, type Profile } from './model.ts';

export type Category = 'money' | 'raise' | 'grow' | 'you';
export const CATEGORIES: Record<Category, string> = { money: 'Money', raise: 'Fundraising', grow: 'Customers', you: 'You' };
export interface Tool { id: string; cat: Category; n: string; name: string; short: string; desc: string; keys: string }

export const TOOLS: readonly Tool[] = [
  { id: "runway", cat: "money", n: "01", name: "Runway and zero-cash date", short: "Runway", desc: "Months until the bank hits zero, on flat revenue and at your growth rate.", keys: "burn cash months" },
  { id: "alive", cat: "money", n: "02", name: "Default alive check", short: "Default alive", desc: "Will revenue pass spending before the cash runs out? Paul Graham's test, with the fix.", keys: "profit profitable dead pg paul graham" },
  { id: "unit", cat: "money", n: "03", name: "Unit economics", short: "Unit economics", desc: "Lifetime value, CAC ratio and payback from your price, margin and churn.", keys: "ltv cac payback arpa" },
  { id: "burnmult", cat: "money", n: "04", name: "Burn multiple", short: "Burn multiple", desc: "How much cash you burn for each unit of new annual revenue.", keys: "efficiency sacks" },
  { id: "breakeven", cat: "money", n: "05", name: "Break-even", short: "Break-even", desc: "Customers you need to cover spend, and when you get there.", keys: "profitability customers" },
  { id: "pricing", cat: "money", n: "06", name: "Price rise test", short: "Price test", desc: "What a 10, 25 or 50% price rise does to revenue, even if some customers leave.", keys: "pricing price increase" },
  { id: "hire", cat: "money", n: "07", name: "Cost of a hire", short: "Cost of a hire", desc: "What one more person costs per month and in months of runway.", keys: "hiring salary team" },
  { id: "raiseamt", cat: "raise", n: "08", name: "How much to raise", short: "Round size", desc: "Cash needed to reach your runway target at your growth rate, plus a buffer.", keys: "round size amount" },
  { id: "dilution", cat: "raise", n: "09", name: "Round planner", short: "Round planner", desc: "Post-money, investor stake, option pool top-up and what founders own after.", keys: "dilution cap table esop pool valuation" },
  { id: "safe", cat: "raise", n: "10", name: "SAFE converter", short: "SAFE converter", desc: "What a post-money SAFE converts into at your next priced round.", keys: "safe cap discount convertible note yc" },
  { id: "timeline", cat: "raise", n: "11", name: "When to start raising", short: "Raise timeline", desc: "Work back from your zero-cash date to the day your raise has to begin.", keys: "fundraising timeline date" },
  { id: "update", cat: "raise", n: "12", name: "Investor update writer", short: "Investor update", desc: "A monthly update drafted from your live numbers. Add wins and asks, then copy.", keys: "investor update email monthly" },
  { id: "deck", cat: "raise", n: "13", name: "Pitch deck outline", short: "Deck outline", desc: "Twelve slides with your numbers already written in. Copy into any deck tool.", keys: "pitch deck slides" },
  { id: "passport", cat: "raise", n: "14", name: "Startup Passport", short: "Passport", desc: "One shareable page with the numbers you choose. Link, preview card and website badge.", keys: "share link profile badge card one pager" },
  { id: "channel", cat: "grow", n: "15", name: "Channel finder", short: "Channel finder", desc: "The acquisition channels that fit your price point, from Christoph Janz's animal sizes.", keys: "acquisition marketing distribution gtm" },
  { id: "plan30", cat: "grow", n: "16", name: "30-day distribution sprint", short: "30-day sprint", desc: "Four weeks of tasks for one channel, written for your customer. Tick as you go.", keys: "growth plan customers sprint" },
  { id: "goal", cat: "grow", n: "17", name: "Revenue goal planner", short: "Revenue goal", desc: "Work back from a revenue target to customers, calls and messages per week.", keys: "target mrr goal outreach" },
  { id: "funnel", cat: "grow", n: "18", name: "Funnel maths", short: "Funnel", desc: "Visitors to sign-ups to paying customers, and the revenue each step adds.", keys: "conversion website signup trial" },
  { id: "coldemail", cat: "grow", n: "19", name: "Cold outreach writer", short: "Cold outreach", desc: "Short email, LinkedIn note and follow-up, written in your customer's words.", keys: "cold email dm outbound linkedin sales" },
  { id: "crm", cat: "grow", n: "20", name: "Pocket CRM", short: "Pocket CRM", desc: "A five-column pipeline that lives in your browser. Ten seconds per deal.", keys: "pipeline deals sales leads kanban" },
  { id: "oneliner", cat: "grow", n: "21", name: "Positioning and headlines", short: "Positioning", desc: "A positioning statement, five headlines, a bio and a 30-second pitch.", keys: "one-liner tagline copy messaging" },
  { id: "launch", cat: "grow", n: "22", name: "Launch day kit", short: "Launch kit", desc: "Three weeks out to three days after: Product Hunt, Hacker News, X and LinkedIn.", keys: "product hunt launch hacker news" },
  { id: "pulse", cat: "you", n: "23", name: "Founder pulse", short: "Founder pulse", desc: "A two-minute weekly check-in on energy, sleep, stress, people and clarity.", keys: "burnout mental health wellbeing lonely" },
  { id: "weekly", cat: "you", n: "24", name: "CEO weekly review", short: "Weekly review", desc: "One metric, three priorities, one thing to stop, plus your next moves.", keys: "priorities planning review okr" },
];

export const toolHref = (id: string): string => `/tools/${id}`;

/** A live headline figure for the tools that can be answered from the instrument's numbers. */
export function liveValue(id: string, p: Profile, m: Metrics): string | null {
  if (m.empty) return null;
  switch (id) {
    case 'runway': return m.net <= 0 ? 'Cash positive' : monthsShort(m.flat);
    case 'alive': return verdict(m).short;
    case 'unit': return m.ltvcac ? m.ltvcac.toFixed(1) + '× LTV:CAC' : null;
    case 'burnmult': return m.net <= 0 ? 'Not burning' : Number.isFinite(m.bm) ? `${m.bm.toFixed(1)}× · ${burnBand(m.bm)}` : null;
    case 'dilution': return p.raise > 0 && p.pre > 0 ? pct(round(p).founders * 100, p.cur) + ' founders' : null;
    case 'timeline': return m.startBy ? (m.days > 0 ? `in ${m.days} days` : 'Start now') : 'No rush';
    default: return null;
  }
}
