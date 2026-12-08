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
