// The /guides articles: one list for the index page, the breadcrumbs and the tests.
// server/render.js keeps its own copy for the sitemap and llms.txt; test/api.test.js checks they match.
import type { Metadata } from 'next';
import { ORG, SITE, ld } from './guides.ts';

export interface Article {
  path: string;
  /** <title> without the " | Monthwick" suffix; keep it to 58 characters. */
  title: string;
  /** Short name for breadcrumbs and lists. */
  short: string;
  description: string;
  published: string;
  updated: string;
  image: string;
  about: string[];
  /** The tool the article's numbers come from. */
  tool: string;
}

export const ARTICLES: Article[] = [
  {
    path: '/guides/runway-cost-of-a-hire', title: 'Runway Cost of a Hire: Tables by Salary and Burn', short: 'Runway cost of a hire',
    description: 'One hire uses a fixed share of your runway: loaded cost ÷ (net burn + loaded cost). Tables in dollars and rupees, a worked example and the rule of thumb.',
    published: '2026-12-08', updated: '2026-12-08', image: '/og/tool/hire.png', about: ['hiring cost', 'startup runway'], tool: 'hire',
  },
  {
    path: '/guides/growth-needed-to-be-default-alive', title: 'Growth Needed to Be Default Alive: Table by Runway', short: 'Growth needed to be default alive',
    description: 'The monthly revenue growth a startup needs to reach profit before cash runs out, by runway and by how much of spending revenue already covers.',
    published: '2026-12-08', updated: '2026-12-08', image: '/og/tool/alive.png', about: ['default alive', 'revenue growth', 'startup runway'], tool: 'alive',
  },
  {
    path: '/guides/when-to-start-fundraising', title: 'When to Start Fundraising: Runway Left by Round Length', short: 'When to start fundraising',
    description: 'How many months of runway you need on the day you start raising, by round length and cash cushion, and how many days you have left to start.',
    published: '2026-12-08', updated: '2026-12-08', image: '/og/tool/timeline.png', about: ['fundraising timeline', 'seed round', 'startup runway'], tool: 'timeline',
  },
  {
    path: '/guides/startup-runway-india', title: 'Startup Runway in India: Tables in Lakh and Crore', short: 'Startup runway in India',
    description: 'Runway and the latest safe date to start raising for Indian startups, in lakh and crore: tables by cash and net burn, a worked example and the formula.',
    published: '2026-12-08', updated: '2026-12-08', image: '/og/tool/runway.png', about: ['startup runway', 'India', 'burn rate', 'fundraising timeline'], tool: 'runway',
  },
  {
    path: '/guides/safe-dilution', title: 'SAFE Dilution Table: Ownership by Amount and Cap', short: 'SAFE dilution',
    description: 'How much of your company a post-money SAFE buys: ownership by amount and cap, what stacked SAFEs add up to, and when the cap or the discount applies.',
    published: '2026-12-09', updated: '2026-12-09', image: '/og/tool/safe.png', about: ['SAFE', 'dilution', 'valuation cap'], tool: 'safe',
  },
  {
    path: '/guides/good-burn-multiple', title: 'What Is a Good Burn Multiple? Formula and Table', short: 'Good burn multiple',
    description: 'Burn multiple is net burn ÷ net new ARR. David Sacks\'s bands, the new MRR your burn has to buy each month, and a table by burn and growth.',
    published: '2026-12-09', updated: '2026-12-09', image: '/og/tool/burnmult.png', about: ['burn multiple', 'capital efficiency', 'ARR'], tool: 'burnmult',
  },
  {
    path: '/guides/how-much-to-raise', title: 'How Much to Raise: Seed Round Size by Burn and Runway', short: 'How much to raise',
    description: 'How much to raise for 12, 18 or 24 months of runway, by monthly spending and by revenue growth, with a 20% buffer. The formula and worked examples.',
    published: '2026-12-09', updated: '2026-12-09', image: '/og/tool/raiseamt.png', about: ['seed round', 'round size', 'startup runway'], tool: 'raiseamt',
  },
  {
    path: '/guides/cac-payback-period', title: 'CAC Payback Period and LTV:CAC: Tables and Formula', short: 'CAC payback period',
    description: 'CAC payback = CAC ÷ (revenue per customer × gross margin). Tables of payback by CAC and price, LTV:CAC by churn and payback, and the churn 3× requires.',
    published: '2026-12-09', updated: '2026-12-09', image: '/og/tool/unit.png', about: ['CAC payback', 'LTV to CAC ratio', 'unit economics'], tool: 'unit',
  },
  {
    path: '/guides/break-even-customers', title: 'How Many Customers Do You Need to Break Even? Tables', short: 'Customers to break even',
    description: 'Customers to break even = monthly spending ÷ revenue per customer. Tables of customers needed by spending and price, and months to break even by growth.',
    published: '2026-12-09', updated: '2026-12-09', image: '/og/tool/breakeven.png', about: ['break-even point', 'startup profitability', 'customers needed'], tool: 'breakeven',
  },
  {
    path: '/guides/option-pool-shuffle', title: 'Option Pool Shuffle: What a Pool Top-Up Costs Founders', short: 'Option pool shuffle',
    description: 'How a pre-money option pool top-up dilutes founders: the formula, tables of top-up and founder ownership by pool and stake, and the effective valuation.',
    published: '2026-12-09', updated: '2026-12-09', image: '/og/tool/dilution.png', about: ['option pool shuffle', 'employee option pool', 'dilution'], tool: 'dilution',
  },
];

export const article = (path: string): Article => {
  const a = ARTICLES.find(x => x.path === path);
  if (!a) throw new Error(`No article at ${path}`);
  return a;
};


export const articleMetadata = (a: Article): Metadata => ({
  title: `${a.title} | Monthwick`,
  description: a.description,
  alternates: { canonical: a.path },
  openGraph: { title: a.title, description: a.description, url: a.path, type: 'article', siteName: 'Monthwick', images: [{ url: a.image, width: 1200, height: 630, alt: a.short }] },
});

/** Article + FAQPage + BreadcrumbList, sharing the site's Organization entity. */
export const articleLd = (a: Article, faq: [string, string][]): string => ld({
  '@context': 'https://schema.org',
  '@graph': [ORG,
    { '@type': 'Article', '@id': `${SITE}${a.path}#article`, headline: a.title, description: a.description, url: `${SITE}${a.path}`, datePublished: a.published, dateModified: a.updated, inLanguage: 'en', author: { '@id': `${SITE}/#org` }, publisher: { '@id': `${SITE}/#org` }, image: `${SITE}${a.image}`, about: a.about },
    { '@type': 'FAQPage', mainEntity: faq.map(([q, t]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: t } })) },
    { '@type': 'BreadcrumbList', itemListElement: [['Monthwick', `${SITE}/`], ['Guides', `${SITE}/guides`], [a.title, `${SITE}${a.path}`]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }],
});
