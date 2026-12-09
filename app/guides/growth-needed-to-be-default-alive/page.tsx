import { ContentPage, Cta, Faq, Hero, Rows, Section, Table, link, Toc } from '@/components/content';
import { LineChart } from '@/components/chart';
import { article, articleLd, articleMetadata } from '@/lib/articles';
import { BLANK, neededGrowth } from '@/lib/model';
import { ALIVE, aliveGrowth } from '@/lib/research';

const A = article('/guides/growth-needed-to-be-default-alive');
export const metadata = articleMetadata(A);

const pc = (v: number) => `${Math.round(v * 100)}%`;
const g = (v: number | null) => (v == null ? '–' : `${v.toFixed(1)}%`);
const at = (share: number, runway: number) => g(aliveGrowth(share, runway));
const CHART_X = [6, 9, 12, 15, 18, 21, 24];

export default function Page() {
  // Same company as the default alive check's worked example.
  const ex = { cash: 600_000, burn: 70_000, mrr: 20_000 };
  const exNet = ex.burn - ex.mrr, exRunway = ex.cash / exNet, exShare = ex.mrr / ex.burn;
  const exNeed = neededGrowth({ ...BLANK, ...ex });
  const faq: [string, string][] = [
    ['How much revenue growth do I need to be default alive?', `It depends on two numbers: months of runway at flat revenue, and the share of monthly spending your revenue already covers. With 12 months of runway and revenue covering half of spending, you need about ${at(0.5, 12)} a month. With 12 months and revenue covering a tenth, about ${at(0.1, 12)}.`],
    ['Does the size of the company change the answer?', 'No. Doubling cash, spending and revenue together changes nothing, so the table works at any scale and in any currency. Only the two ratios matter.'],
    ['What does default alive mean?', 'Paul Graham\'s test: assuming spending stays flat and revenue keeps growing at its recent rate, does the company reach profitability on the money it has? If yes, it is default alive. If the cash runs out first, it is default dead.'],
    ['Is default alive the same as profitable?', 'No. A default alive company can still be losing money today. It means that on its current course, revenue overtakes spending before the cash runs out.'],
    ['What if my growth is uneven?', 'The table assumes the same growth every month until profit. Real growth is lumpy, so read a cell as the average you have to keep up, and aim above it.'],
  ];
  return (
    <ContentPage jsonLd={articleLd(A, faq)}>
      <Hero crumbs={[['Monthwick', '/'], ['Guides', '/guides'], [A.short]]} label="Guide · Original analysis" title="How much growth do you need to be default alive?">
        <p><b className="font-medium text-ink">Two numbers decide it: your months of runway at flat revenue, and how much of your monthly spending revenue already covers.</b> Cash, spending and revenue in dollars do not matter on their own, only those two ratios.</p>
        <p>With 12 months of runway and revenue covering half of spending, you need about {at(0.5, 12)} monthly revenue growth to reach profit before the cash runs out. With the same runway and revenue covering a tenth of spending, you need {at(0.1, 12)} a month.</p>
      </Hero>
      <Toc items={[['test', 'The test'], ['table', 'The table'], ['example', 'Worked example'], ['takeaways', 'What to take from it'], ['questions', 'Questions']]} />
      <Section id="test" title="The test" intro={<>Paul Graham&apos;s <a className={link} href="https://paulgraham.com/aord.html">Default Alive or Default Dead?</a> (2015), run month by month.</>}>
        <Rows rows={[
          ['Each month', 'cash = cash + revenue − spending'],
          ['Spending', 'held flat'],
          ['Revenue', 'grows by the same percentage every month'],
          ['Default alive', 'revenue reaches spending before cash reaches zero'],
          ['Growth needed', 'the lowest monthly growth at which the test passes'],
        ]} />
        <p className="mt-5">Runway here is cash ÷ (spending − revenue): how long the money lasts if revenue stops growing. Revenue coverage is revenue ÷ spending.</p>
      </Section>
      <Section id="table" title="Monthly growth needed, by runway and revenue coverage" intro="Rounded to 0.1 percentage point. Spending held flat.">
        <Table caption="Monthly revenue growth needed to be default alive"
          head={['Revenue covers', ...ALIVE.runways.map(r => `${r} months`)]}
          rows={ALIVE.shares.map(s => [`${pc(s)} of spending`, ...ALIVE.runways.map(r => at(s, r))] as [string, ...string[]])}
          mark={[ALIVE.shares.indexOf(0.5), ALIVE.runways.indexOf(12)]} note="The example below the table" />
        <LineChart label={`Line chart of the monthly growth needed against months of runway, for revenue covering 10%, 25% and 50% of spending. At 12 months it is ${at(0.1, 12)}, ${at(0.25, 12)} and ${at(0.5, 12)}; every line falls as runway grows.`}
          x={CHART_X} xTitle="Months of runway at flat revenue" yTitle="Monthly revenue growth needed" yMax={35} yTicks={[0, 10, 20, 30]} fmt={v => `${+v.toFixed(1)}%`}
          series={([[0.1, 1], [0.25, 2], [0.5, 3]] as const).map(([s, tone]) => ({ name: `${pc(s)} of spending`, tone, values: CHART_X.map(r => aliveGrowth(s, r)) }))} />
        <p className="mt-5">Columns are months of runway at flat revenue. For example, a company spending $100,000 a month with $50,000 of revenue and $600,000 in the bank covers 50% of spending and has 12 months of runway: it needs {at(0.5, 12)} a month.</p>
      </Section>
      <Section id="example" title="Worked example" intro="The same company as in the default alive check.">
        <p>${ex.cash.toLocaleString('en-US')} in the bank, ${ex.burn.toLocaleString('en-US')} a month of spending and ${ex.mrr.toLocaleString('en-US')} of revenue. Revenue covers {pc(exShare)} of spending and runway at flat revenue is {exRunway.toFixed(0)} months. The growth needed is {g(exNeed)} a month: between the {at(0.25, 12)} and {at(0.5, 12)} in the 12-month column, as you would expect for {pc(exShare)} coverage. At 8% the company is default alive; at 3% it is default dead.</p>
      </Section>
      <Section id="takeaways" title="What to take from it">
        <ul className="list-disc space-y-2 pl-5">
          <li><b className="font-medium text-ink">Twice the runway roughly halves the growth you need.</b> At 50% coverage, going from 12 to 24 months takes the bar from {at(0.5, 12)} to {at(0.5, 24)}; at 10% coverage, from {at(0.1, 12)} to {at(0.1, 24)}.</li>
          <li><b className="font-medium text-ink">Coverage moves the bar more than runway does.</b> With 12 months of runway, going from 25% to 50% coverage takes it from {at(0.25, 12)} to {at(0.5, 12)}.</li>
          <li><b className="font-medium text-ink">Low coverage with short runway needs double-digit growth.</b> At 25% coverage or less with under 12 months of runway, every cell is above 10% a month, kept up until profit. If your recent growth is below your cell, the levers are spending less, raising, or both.</li>
          <li><b className="font-medium text-ink">Cutting spending helps twice.</b> It lengthens runway and raises coverage at the same time, so it moves you down and to the right in the table. The <a className={link} href="/tools/alive">default alive check</a> shows the highest spending that passes at your current growth.</li>
          <li><b className="font-medium text-ink">Recheck every month.</b> A month of growth below your cell raises the bar for the months left.</li>
        </ul>
      </Section>
      <Section id="questions" title="Questions">
        <Faq items={faq}>Method: the month-by-month test above; the growth needed is found by bisection, as in the <a className={link} href="/tools/alive">default alive check</a>. See the <a className={link} href="/methodology#alive">methodology</a>. Published {A.published}. A planning estimate, not financial advice.</Faq>
      </Section>
      <Cta title="Find your own cell" text="The default alive check runs the test on your cash, spending, revenue and growth, and shows the growth rate, spending level or raise that makes you default alive." href="/tools/alive" button="Open the default alive check" />
    </ContentPage>
  );
}
