import type { Metadata } from 'next';
import { ContentPage, Cta, Hero, Section, link } from '@/components/content';
import { ARTICLES } from '@/lib/articles';
import { ORG, SITE, ld } from '@/lib/guides';
import { Arrow, Item, Stagger } from '@/components/ui';

const TITLE = 'Startup Finance Guides: Runway, Hiring and Fundraising';
const DESCRIPTION = 'Original analysis for founders, computed from the same model as Monthwick\'s free tools: the runway cost of a hire, growth to be default alive, when to raise.';

export const metadata: Metadata = {
  title: `${TITLE} | Monthwick`,
  description: DESCRIPTION,
  alternates: { canonical: '/guides' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/guides', type: 'website', siteName: 'Monthwick', images: [{ url: '/og/tool/runway.png', width: 1200, height: 630, alt: 'Monthwick guides' }] },
};

export default function Page() {
  const json = ld({
    '@context': 'https://schema.org',
    '@graph': [ORG,
      { '@type': 'CollectionPage', '@id': `${SITE}/guides#page`, name: TITLE, description: DESCRIPTION, url: `${SITE}/guides`, publisher: { '@id': `${SITE}/#org` },
        mainEntity: { '@type': 'ItemList', itemListElement: ARTICLES.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}${a.path}`, name: a.title })) } },
      { '@type': 'BreadcrumbList', itemListElement: [['Monthwick', `${SITE}/`], ['Guides', `${SITE}/guides`]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }],
  });
  return (
    <ContentPage jsonLd={json}>
      <Hero crumbs={[['Monthwick', '/'], ['Guides']]} label="Guides · Original analysis" title="Guides for founders">
        <p>Each guide answers one question with tables you can read off, computed from the same model as the <a className={link} href="/tools">free tools</a>. The numbers are checked by tests against the tools, so a guide never says something the tool does not.</p>
      </Hero>
      <Section title="All guides">
        <Stagger as="ul" className="border-t border-line">
          {ARTICLES.map(a => (
            <Item as="li" key={a.path} className="border-b border-line py-5">
              <h2 className="text-[19px] font-medium tracking-[-0.015em] text-ink"><a className="group/link inline-flex items-center gap-2 hover:underline hover:decoration-rule hover:underline-offset-4" href={a.path}>{a.short}<Arrow className="text-soft" /></a></h2>
              <p className="mt-1.5 text-coal">{a.description}</p>
              <p className="mt-1.5 font-mono text-[12px] text-soft">Updated {a.updated} · Tool: <a className="hover:text-ink" href={`/tools/${a.tool}`}>/tools/{a.tool}</a></p>
            </Item>
          ))}
        </Stagger>
      </Section>
      <Cta title="Run it on your own numbers" text="Every guide has a tool behind it. Enter your numbers once and all 24 tools use them." />
    </ContentPage>
  );
}
