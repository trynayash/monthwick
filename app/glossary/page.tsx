import type { Metadata } from 'next';
import { ContentPage, Cta, Hero, Section, link } from '@/components/content';
import { TERMS } from '@/lib/glossary';
import { ORG, SITE, ld } from '@/lib/guides';
import { TOOLS } from '@/lib/tools';

const TITLE = 'Startup Finance Glossary: Runway, Burn, SAFE and More';
const DESCRIPTION = 'Plain definitions of runway, burn rate, net burn, default alive, burn multiple, LTV, CAC, dilution, SAFEs and more, each with its formula and a free calculator.';

export const metadata: Metadata = {
  title: `${TITLE} | Monthwick`,
  description: DESCRIPTION,
  alternates: { canonical: '/glossary' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/glossary', type: 'website', siteName: 'Monthwick', images: [{ url: '/og/tool/runway.png', width: 1200, height: 630, alt: 'Startup finance glossary' }] },
};

const toolName = (id: string) => TOOLS.find(t => t.id === id)?.name ?? id;
const sorted = [...TERMS].sort((a, b) => a.term.localeCompare(b.term));

export default function Page() {
  const json = ld({
    '@context': 'https://schema.org',
    '@graph': [ORG,
      { '@type': 'DefinedTermSet', '@id': `${SITE}/glossary#set`, name: TITLE, description: DESCRIPTION, url: `${SITE}/glossary`, publisher: { '@id': `${SITE}/#org` },
        hasDefinedTerm: sorted.map(t => ({ '@type': 'DefinedTerm', '@id': `${SITE}/glossary#${t.id}`, name: t.term, ...(t.aka ? { alternateName: t.aka } : {}), description: t.definition, url: `${SITE}/glossary#${t.id}`, inDefinedTermSet: `${SITE}/glossary#set` })) },
      { '@type': 'BreadcrumbList', itemListElement: [['Monthwick', `${SITE}/`], ['Glossary', `${SITE}/glossary`]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }],
  });
  return (
    <ContentPage jsonLd={json}>
      <Hero crumbs={[['Monthwick', '/'], ['Glossary']]} label="Glossary" title="Startup finance, in plain words">
        <p>{TERMS.length} terms founders meet when planning cash and raising money. Each one has its formula and a link to the free tool that works it out on your numbers.</p>
        <nav aria-label="Terms" className="flex flex-wrap gap-x-4 gap-y-0 text-[14.5px]">
          {sorted.map(t => <a key={t.id} className={`${link} -mx-1.5 inline-block px-1.5 py-1.5`} href={`#${t.id}`}>{t.term.replace(/ \(.*\)$/, '')}</a>)}
        </nav>
      </Hero>
      <Section title="Terms" intro={<>Formulas are the ones the tools use; see the <a className={link} href="/methodology">methodology</a> for sources.</>}>
        <div className="border-t border-line">
          {sorted.map(t => (
            <section key={t.id} id={t.id} aria-labelledby={`${t.id}-h`} className="scroll-mt-24 border-b border-line py-5">
              <h3 id={`${t.id}-h`} className="text-[19px] font-medium tracking-[-0.015em] text-ink">{t.term}</h3>{t.aka && <p className="mt-0.5 text-[13.5px] text-mute">Also called: {t.aka.join(', ')}</p>}
              <div className="mt-2 space-y-2 text-coal">
                <p>{t.definition}</p>
                {t.formula && <p className="font-mono text-[13.5px] text-ink">{t.formula}</p>}
                <p className="text-[14.5px]"><a className={link} href={`/tools/${t.tool}`}>{toolName(t.tool)}</a>{t.guide && <> · <a className={link} href={t.guide}>Guide</a></>}</p>
              </div>
            </section>
          ))}
        </div>
      </Section>
      <Cta title="Work it out on your numbers" text="Enter cash, spending, revenue and growth once. All 24 tools use the same numbers, with nothing to sign up for." />
    </ContentPage>
  );
}
