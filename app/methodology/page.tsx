import type { Metadata } from 'next';
import { ContentPage, Cta, Hero, Rows, Section, Toc, link } from '@/components/content';
import { ORG, SITE, ld, toolsWithGuides } from '@/lib/guides';

const TITLE = 'Methodology: How Monthwick Calculates Runway and More';
const DESCRIPTION = 'The formulas behind all 24 Monthwick tools (runway, default alive, burn multiple, dilution, SAFE conversion and more) with assumptions and sources.';
const UPDATED = '2026-12-08';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/methodology' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/methodology', type: 'article', siteName: 'Monthwick', images: [{ url: '/og/default.png', width: 1200, height: 630, alt: 'Monthwick methodology' }] },
};

const ASSUMPTIONS: [string, string][] = [
  ['Monthly steps', 'Every projection moves one month at a time: cash + revenue − spending, then revenue grows by your monthly growth rate.'],
  ['Spending stays flat', 'Unless a tool adds new spending (a hire, the spending a round pays for), monthly spending is held constant. This matches Paul Graham\'s default alive test.'],
  ['Growth compounds', 'Monthly growth compounds: 8% a month is revenue × 1.08 each month.'],
  ['Runway headline is flat', 'The headline runway figure assumes revenue does not grow. The growth-based figure is shown separately as upside.'],
  ['Horizon', 'Simulations run up to 120 months (10 years).'],
  ['Customer lifetime cap', 'Lifetime value caps customer lifetime at 60 months, so very low churn does not produce an unbounded figure.'],
  ['Currencies', 'Each profile uses one currency (USD, INR, EUR or GBP); rupee amounts are written in lakh and crore. Comparisons with dollar thresholds (the channel finder) use rough fixed conversion rates.'],
  ['Privacy', 'Calculations run in your browser. Numbers are stored in your browser only, unless you publish a Startup Passport, which publishes only the fields you switch on.'],
];

const SOURCES: [string, string, string][] = [
  ['Paul Graham, "Default Alive or Default Dead?" (2015)', 'https://paulgraham.com/aord.html', 'The default alive test.'],
  ['David Sacks, "The Burn Multiple" (2020)', 'https://sacks.substack.com', 'Burn multiple formula and efficiency bands.'],
  ['David Skok, "SaaS Metrics 2.0"', 'https://www.forentrepreneurs.com/saas-metrics-2/', 'LTV:CAC above 3× and CAC payback under 12 months as rules of thumb.'],
  ['Y Combinator, SAFE documents and user guide', 'https://www.ycombinator.com/documents', 'Post-money SAFE conversion.'],
  ['Christoph Janz, "Five ways to build a $100 million business" (2014)', 'https://medium.com/@chrija/five-ways-to-build-a-100-million-business-82ac6ea8ffd9', 'Customer value groups (flies to elephants) behind the channel finder.'],
  ['Seedforge, analysis of 4,690 founder posts (2026)', 'https://seedforge.com/blog/founder-fundraising-pain-points-original-research', 'Cites Carta\'s 142-day median seed round, the default round length.'],
];

export default function Page() {
  const tools = toolsWithGuides();
  const json = ld({
    '@context': 'https://schema.org',
    '@graph': [ORG, {
      '@type': 'TechArticle', '@id': `${SITE}/methodology#article`, headline: TITLE, description: DESCRIPTION, url: `${SITE}/methodology`, dateModified: UPDATED, inLanguage: 'en',
      author: { '@id': `${SITE}/#org` }, publisher: { '@id': `${SITE}/#org` }, about: tools.map(t => ({ '@type': 'Thing', name: t.g.kw })),
      citation: SOURCES.map(([name, url]) => ({ '@type': 'CreativeWork', name, url })),
    }],
  });
  return (
    <ContentPage jsonLd={json}>
      <Hero crumbs={[['Monthwick', '/'], ['Methodology']]} label={`Reviewed ${new Date(UPDATED + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}`} title="How Monthwick calculates every number">
        <p>This page lists the formula behind each of Monthwick&apos;s 24 free founder tools, the assumptions they share, and the sources they draw on. The worked examples on each tool page are recomputed by an automated test whenever the code changes, so the pages and the tools cannot drift apart.</p>
        <p>Monthwick is a planning tool, not financial, legal or tax advice. Have a professional check real documents before you sign them.</p>
      </Hero>
      <Toc items={[['assumptions', 'Shared assumptions'], ...tools.map(t => [t.id, t.short] as [string, string]), ['sources', 'Sources']]} />
      <Section id="assumptions" title="Shared assumptions" intro="Every tool reads the same profile: cash, monthly spending, monthly revenue, growth, customers, churn, acquisition cost, gross margin and round terms.">
        <Rows rows={ASSUMPTIONS} />
      </Section>
      {tools.map(t => (
        <Section key={t.id} id={t.id} title={t.name} intro={<><p>{t.desc}</p><p className="mt-3"><a className={link} href={`/tools/${t.id}`}>Open the {t.short.toLowerCase()} tool</a></p></>}>
          <p className="mb-5">{t.g.lead}</p>
          <Rows rows={t.g.formula ?? t.g.steps ?? []} />
          {t.g.example && <p className="mt-5 text-[15px] text-mute"><b className="font-medium text-ink">Example:</b> {t.g.example.setup} {t.g.example.lines.join(' ')}</p>}
        </Section>
      ))}
      <Section id="sources" title="Sources">
        <Rows rows={SOURCES.map(([name, url, what]) => [<a key={url} className={link} href={url} rel="noopener">{name}</a>, what])} />
        <p className="mt-6 text-[15px] text-mute">Found a mistake? Write to <a className={link} href="mailto:yashsuthar.dev@gmail.com">yashsuthar.dev@gmail.com</a>.</p>
      </Section>
      <Cta title="Run the numbers on your own startup" text="Free, no sign-up. Your numbers stay in your browser." />
    </ContentPage>
  );
}
