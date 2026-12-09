import type { Metadata } from 'next';
import { ContentPage, Cta, Hero, Rows, Section, link } from '@/components/content';
import { ORG, SITE, ld } from '@/lib/guides';

const TITLE = 'Startup Runway Spreadsheet vs Monthwick: Which to Use?';
const DESCRIPTION = 'When a runway spreadsheet is the right tool, when a connected calculator is faster, and spreadsheet formulas for runway, default alive and raise timing.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/compare/runway-spreadsheet' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/compare/runway-spreadsheet', type: 'article', siteName: 'Monthwick', images: [{ url: '/og/tool/runway.png', width: 1200, height: 630, alt: 'Runway spreadsheet vs Monthwick' }] },
};

const TABLE: [string, string, string][] = [
  ['Time to a first answer', 'Build or copy a template, then fill it in', 'Type four numbers'],
  ['Flexibility', 'Unlimited: any revenue line, hiring plan or scenario', 'Fixed set of 24 tools with adjustable settings'],
  ['Default alive verdict', 'Build it yourself (formulas below)', 'Built in, with the growth, cut or raise that fixes it'],
  ['Start-raising date', 'Build it yourself', 'Built in, from your zero-cash date and round length'],
  ['Connected answers', 'If you link the sheets', 'Every tool reads the same numbers automatically'],
  ['Investor diligence model', 'Yes: the standard format investors expect', 'No: a planning tool, not a full financial model'],
  ['Sharing', 'Share the file', 'A Startup Passport link showing only the numbers you choose'],
  ['Cost and sign-up', 'Free in Google Sheets or Excel', 'Free, no account'],
];

const FORMULAS: [string, string][] = [
  ['Net burn (B4)', '=B2-B3   where B2 is monthly spending and B3 is monthly revenue'],
  ['Runway in months (B5)', '=IF(B4<=0, "Not burning", B1/B4)   where B1 is cash in the bank'],
  ['Zero-cash date (B6)', '=IF(B4<=0, "", EDATE(TODAY(), INT(B5)))'],
  ['Start raising by (B7)', '=IF(B4<=0, "", B6-142-91)   a 142-day round plus about 3 months of cushion'],
  ['Default alive (row by row)', 'In columns month 0…60: cash(n+1) = cash(n) + revenue(n) − spending; revenue(n+1) = revenue(n) × (1 + growth). Default alive if revenue reaches spending in a month before cash goes below zero.'],
];

export default function Page() {
  const json = ld({
    '@context': 'https://schema.org',
    '@graph': [ORG, { '@type': 'Article', '@id': `${SITE}/compare/runway-spreadsheet#article`, headline: TITLE, description: DESCRIPTION, url: `${SITE}/compare/runway-spreadsheet`, dateModified: '2026-12-08', author: { '@id': `${SITE}/#org` }, publisher: { '@id': `${SITE}/#org` } },
      { '@type': 'BreadcrumbList', itemListElement: [['Monthwick', `${SITE}/`], ['Compare', `${SITE}/compare/runway-spreadsheet`], ['Runway spreadsheet', `${SITE}/compare/runway-spreadsheet`]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }],
  });
  return (
    <ContentPage jsonLd={json}>
      <Hero crumbs={[['Monthwick', '/'], ['Compare'], ['Runway spreadsheet']]} label="Compare" title="Runway spreadsheet or Monthwick?">
        <p>Use a spreadsheet when you need a full financial model that investors will open in diligence. Use Monthwick when you want the answers now: runway, whether you are default alive, the date to start raising and what to change, without building anything. Many founders use both: Monthwick to think, the spreadsheet for the data room.</p>
      </Hero>
      <Section title="Side by side">
        {/* Phones: each row becomes a block, the two answers side by side under their own small labels. */}
        <div className="sm:overflow-x-auto">
          <table className="w-full border-collapse text-left text-[15px] max-sm:block sm:min-w-[560px]">
            <thead className="max-sm:hidden"><tr className="border-b border-ink"><th className="py-3 pr-4 font-medium" scope="col"><span className="sr-only">Question</span></th><th className="py-3 pr-4 font-medium" scope="col">Spreadsheet</th><th className="py-3 font-medium" scope="col">Monthwick</th></tr></thead>
            <tbody className="max-sm:block max-sm:border-t max-sm:border-ink">{TABLE.map(([k, a, b]) => <tr key={k} className="border-b border-line align-top max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:py-4"><th scope="row" className="py-3 pr-4 font-medium text-ink max-sm:col-span-2 max-sm:p-0 max-sm:pb-2">{k}</th><td data-label="Spreadsheet" className="py-3 pr-4 text-coal max-sm:p-0 before:mb-1 before:block before:font-mono before:text-[11px] before:uppercase before:tracking-[0.06em] before:text-soft before:content-[attr(data-label)] sm:before:hidden">{a}</td><td data-label="Monthwick" className="py-3 text-coal max-sm:p-0 before:mb-1 before:block before:font-mono before:text-[11px] before:uppercase before:tracking-[0.06em] before:text-soft before:content-[attr(data-label)] sm:before:hidden">{b}</td></tr>)}</tbody>
          </table>
        </div>
      </Section>
      <Section title="Build it in a spreadsheet" intro="Prefer your own sheet? These are the same formulas Monthwick uses, ready to paste.">
        <Rows rows={FORMULAS.map(([k, v]) => [k, <code key={k} className="font-mono text-[13.5px]">{v}</code>])} />
        <p className="mt-5 text-[15px] text-mute">The full method, including the growth-based runway and the fixes for default dead, is on the <a className={link} href="/methodology">methodology page</a>.</p>
      </Section>
      <Section title="When to switch from one to the other">
        <ul className="list-disc space-y-2 pl-5">
          <li><b className="font-medium text-ink">Start in Monthwick</b> when you need a quick, honest read on runway and default alive, or a number for an investor conversation tomorrow.</li>
          <li><b className="font-medium text-ink">Move to a spreadsheet</b> when you have several revenue lines, a detailed hiring plan, or investors asking for a 24-month model.</li>
          <li><b className="font-medium text-ink">Keep both in step:</b> update Monthwick monthly; it also drafts your <a className={link} href="/tools/update">investor update</a> from the same numbers.</li>
        </ul>
      </Section>
      <Cta title="Get your runway without building a model" text="Four numbers, no sign-up. Your numbers stay in your browser." href="/tools/runway" button="Open the runway calculator" />
    </ContentPage>
  );
}
