import type { Metadata } from 'next';
import { ContentPage, Cta, Hero, Rows, Section, link } from '@/components/content';
import { ORG, SITE, ld } from '@/lib/guides';

const TITLE = 'About Monthwick: the Free Founder Workbench';
const DESCRIPTION = 'Monthwick (monthwick.cv) is a free, no-sign-up workbench of 24 connected tools for founders. What it is, how it is paid for, and how it handles your data.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/about' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/about', type: 'website', siteName: 'Monthwick', images: [{ url: '/og/default.png', width: 1200, height: 630, alt: 'About Monthwick' }] },
};

const FACTS: [string, string][] = [
  ['Name', 'Monthwick (month + wick). Website: monthwick.cv.'],
  ['What it is', 'A free web workbench for early-stage founders: 24 tools for runway, default alive, fundraising, growth and founder wellbeing that all use one set of numbers.'],
  ['Who it is for', 'Founders from idea stage to seed and Series A, and any business with cash in the bank, monthly spending and monthly revenue.'],
  ['Price', 'Free. Every tool, with no account, sign-up or trial.'],
  ['Currencies', 'US dollars, Indian rupees (in lakh and crore), euros and pounds.'],
  ['Data', 'Numbers stay in your browser. Nothing is uploaded unless you publish a Startup Passport, and then only the fields you switch on.'],
  ['Contact', 'yashsuthar.dev@gmail.com'],
];

export default function Page() {
  const json = ld({
    '@context': 'https://schema.org',
    '@graph': [ORG, { '@type': 'AboutPage', '@id': `${SITE}/about#page`, url: `${SITE}/about`, name: TITLE, description: DESCRIPTION, about: { '@id': `${SITE}/#org` }, mainEntity: { '@id': `${SITE}/#org` } }],
  });
  return (
    <ContentPage jsonLd={json}>
      <Hero crumbs={[['Monthwick', '/'], ['About']]} label="About" title="Monthwick is a free workbench for founders">
        <p>Monthwick tells a founder the month their cash runs out, whether they are default alive, when to start raising, and the three moves that change the answer. Four numbers go in once; 24 connected tools use them.</p>
      </Hero>
      <Section title="In short">
        <Rows rows={FACTS} />
      </Section>
      <Section title="Why it is called Monthwick">
        <p>Every startup is a candle, and every month of spending burns a little more wick. The name is the question the workbench answers first: how many months are left on yours? It is spelled M-O-N-T-H-W-I-C-K.</p>
      </Section>
      <Section title="What it does differently">
        <p>Many free founder calculators exist, and some of them are excellent. Monthwick&apos;s difference is that its tools are connected: one profile feeds runway, default alive, the start-raising date, round size, dilution, unit economics, the investor update and the Startup Passport, so changing one number updates every answer. Each tool page shows its formula and a worked example; the <a className={link} href="/methodology">methodology page</a> lists them all.</p>
      </Section>
      <Section title="How it is paid for">
        <p>Two ways, and neither involves selling data. <a className={link} href="/sponsors">Sponsors</a> pay for clearly labelled slots inside the tool their buyers use, with no tracking pixels. And some founders <a className={link} href="/work">hire the team</a> for hands-on work such as fundraise preparation or a go-to-market sprint.</p>
      </Section>
      <Section title="What Monthwick is not">
        <p>It is not financial, legal or tax advice, an accounting system, a cap table of record or a data room. It is a planning workbench: use it to understand your numbers before you talk to an accountant, lawyer or investor.</p>
      </Section>
      <Cta title="See how many months are on your wick" text="Four numbers, no sign-up." href="/#instrument" button="Measure your wick" />
    </ContentPage>
  );
}
