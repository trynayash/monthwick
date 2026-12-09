import type { Metadata } from 'next';
import { ContentPage, Cta, Hero, Section, link } from '@/components/content';
import { ORG, SITE, ld, toolsWithGuides } from '@/lib/guides';
import { CATEGORIES, type Category } from '@/lib/tools';
import { Arrow, Item, Stagger } from '@/components/ui';

const TITLE = 'Free Startup Tools: 24 Founder Calculators, No Sign-Up';
const DESCRIPTION = '24 free founder tools on one set of numbers: runway calculator, default alive check, burn multiple, SAFE and dilution calculators and more. No sign-up.';

export const metadata: Metadata = {
  title: `${TITLE} | Monthwick`,
  description: DESCRIPTION,
  alternates: { canonical: '/tools' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/tools', type: 'website', siteName: 'Monthwick', images: [{ url: '/og/default.png', width: 1200, height: 630, alt: 'Monthwick: 24 free founder tools' }] },
};

const INTRO: Record<Category, string> = {
  money: 'How long the cash lasts, whether you reach profit first, and what each lever is worth.',
  raise: 'When to raise, how much, what it costs you in ownership, and the documents investors ask for.',
  grow: 'Which channels fit your price point, and the weekly activity your revenue goal needs.',
  you: 'Short weekly check-ins so the founder holds up as well as the numbers.',
};

export default function Page() {
  const tools = toolsWithGuides();
  const json = ld({
    '@context': 'https://schema.org',
    '@graph': [
      ORG,
      { '@type': 'CollectionPage', '@id': `${SITE}/tools#page`, url: `${SITE}/tools`, name: TITLE, description: DESCRIPTION, isPartOf: { '@id': `${SITE}/#site` }, publisher: { '@id': `${SITE}/#org` },
        mainEntity: { '@type': 'ItemList', numberOfItems: tools.length, itemListElement: tools.map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/tools/${t.id}`, name: t.name })) } },
      { '@type': 'BreadcrumbList', itemListElement: [['Monthwick', `${SITE}/`], ['Tools', `${SITE}/tools`]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    ],
  });
  return (
    <ContentPage jsonLd={json}>
      <Hero crumbs={[['Monthwick', '/'], ['Tools']]} label="24 free tools · No sign-up" title="Free startup tools that share one set of numbers">
        <p>Monthwick is a free workbench for founders. Type your cash, monthly spend, revenue and growth once, and all 24 tools below use them: runway, default alive, fundraising, growth and founder wellbeing. Nothing to sign up for, and your numbers stay in your browser.</p>
        <p>Each tool page explains its formula with a worked example, so you can check the maths. <a className={link} href="/methodology">Read the methodology</a>.</p>
      </Hero>
      {(Object.keys(CATEGORIES) as Category[]).map(cat => (
        <Section key={cat} id={cat} title={`${CATEGORIES[cat]} tools`} intro={INTRO[cat]}>
          <Stagger as="ul" className="grid gap-3 sm:grid-cols-2">
            {tools.filter(t => t.cat === cat).map(t => (
              <Item as="li" key={t.id}>
                <a href={`/tools/${t.id}`} className="group relative block h-full rounded-[10px] border border-line bg-card p-5 transition-[border-color,box-shadow,translate] duration-300 ease-out-expo hover:-translate-y-0.5 hover:border-ink/60 hover:shadow-[0_12px_30px_-18px_rgb(0_0_0/0.25)]">
                  <Arrow className="absolute right-5 top-5 text-soft opacity-0 transition-[opacity,translate] group-hover:opacity-100" />
                  <span className="font-mono text-[11.5px] text-soft">{t.n}</span>
                  <h3 className="mt-1 text-[17px] font-medium tracking-[-0.015em] text-ink">{t.g.h1}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-mute">{t.desc}</p>
                </a>
              </Item>
            ))}
          </Stagger>
        </Section>
      ))}
      <Section title="Why one set of numbers">
        <p>Most free founder calculators stand alone, so you retype the same figures into each one and they drift apart. In Monthwick, changing your monthly spend updates your runway, your default alive verdict, the date you need to start raising, the round size and your burn multiple together.</p>
        <p className="mt-4">Prices are shown in US dollars, Indian rupees (in lakh and crore), euros or pounds. Monthwick is a planning tool, not financial, legal or tax advice.</p>
      </Section>
      <Cta title="Start with four numbers" text="Cash, monthly spend, monthly revenue and growth. The workbench fills in every tool from there." />
    </ContentPage>
  );
}
