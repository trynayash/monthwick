import { ContentPage, Cta, Faq, Hero, Rows, Section, Table, link, Toc } from '@/components/content';
import { article, articleLd, articleMetadata } from '@/lib/articles';
import { HIRE, INDIA, RAISE, aliveGrowth, daysUntilStart, inrWords, loadedMonthly, monthsLost, runwayMonths, runwayShareLost, runwayToStart } from '@/lib/research';

const A = article('/guides/startup-runway-india');
export const metadata = articleMetadata(A);

const full = (v: number) => '₹' + Math.round(v).toLocaleString('en-IN');
const mo = (v: number) => `${v.toFixed(1)} months`;
const start = (d: number) => (d <= 0 ? 'now' : d > 180 ? `in ${Math.round(d / 30.4375)} months` : `in ${d} days`);
const { medianDays: D, cushion: C } = RAISE;

export default function Page() {
  const ex = INDIA.example, net = ex.spend - ex.revenue, months = runwayMonths(ex.cash, net);
  const days = daysUntilStart(months, D, C), need = aliveGrowth(ex.revenue / ex.spend, months);
  const hireCost = loadedMonthly(ex.salary, HIRE.onCost), hireLost = monthsLost(ex.cash, net, ex.salary, HIRE.onCost), hireShare = runwayShareLost(net, ex.salary, HIRE.onCost);
  const faq: [string, string][] = [
    ['How do I calculate startup runway in India?', `Divide cash in the bank by net burn (monthly spending minus monthly revenue). ${inrWords(ex.cash)} with ${inrWords(net)} of net burn a month is ${mo(months)} of runway. The units do not change the maths; only the way the numbers are written.`],
    ['How much is one crore in lakh?', 'One crore is 100 lakh. One lakh is 1,00,000 (one hundred thousand) and one crore is 1,00,00,000 (ten million).'],
    ['When should an Indian startup start fundraising?', `When runway at flat revenue falls to the time a round takes plus a cash cushion. With a ${D}-day round and a ${C}-month cushion, that is ${mo(runwayToStart(D, C))}. The ${D} days is Carta's median seed round, as cited by Seedforge (2026); if rounds in your market take longer, change it in the tool.`],
    ['Does Monthwick work in rupees?', 'Yes. Choose INR and every tool shows amounts in lakh and crore, for example ₹25L and ₹2Cr, with Indian digit grouping (₹1,50,000).'],
  ];
  return (
    <ContentPage jsonLd={articleLd(A, faq)}>
      <Hero crumbs={[['Monthwick', '/'], ['Guides', '/guides'], [A.short]]} label="Guide · Original analysis" title="Startup runway in India, in lakh and crore">
        <p><b className="font-medium text-ink">Runway is cash in the bank divided by net burn: monthly spending minus monthly revenue.</b> {inrWords(INDIA.cash[2])} in the bank with {inrWords(20 * 1e5)} of net burn a month is {mo(runwayMonths(INDIA.cash[2], 20 * 1e5))}.</p>
        <p>The tables below give runway and the latest safe date to start raising for common Indian seed-stage amounts, so you can read off your row without a spreadsheet.</p>
      </Hero>
      <Toc items={[['units', 'Lakh and crore'], ['runway', 'Months of runway'], ['when-to-raise', 'When to start raising'], ['example', 'Worked example'], ['questions', 'Questions']]} />
      <Section id="units" title="Lakh and crore" intro="The units the tables use.">
        <Rows rows={[
          ['1 lakh', '₹1,00,000 (one hundred thousand)'],
          ['10 lakh', '₹10,00,000 (one million)'],
          ['1 crore', '₹1,00,00,000 = 100 lakh (ten million)'],
          ['Runway', 'cash ÷ (monthly spending − monthly revenue)'],
        ]} />
      </Section>
      <Section id="runway" title="Months of runway" intro="Cash in the bank against net burn a month, revenue held flat.">
        <Table caption="Months of runway at flat revenue" head={['Net burn a month', ...INDIA.cash.map(inrWords)]}
          rows={INDIA.net.map(n => [inrWords(n), ...INDIA.cash.map(c => runwayMonths(c, n).toFixed(1))] as [string, ...string[]])} min={620} mark={[INDIA.net.indexOf(INDIA.example.spend - INDIA.example.revenue), INDIA.cash.indexOf(INDIA.example.cash)]} note="The worked example" />
      </Section>
      <Section id="when-to-raise" title="When to start raising" intro={`Latest safe start, with a ${D}-day round and a ${C}-month cushion.`}>
        <Table caption="Start raising…" head={['Net burn a month', ...INDIA.cash.map(inrWords)]}
          rows={INDIA.net.map(n => [inrWords(n), ...INDIA.cash.map(c => start(daysUntilStart(runwayMonths(c, n), D, C)))] as [string, ...string[]])} min={620} mark={[INDIA.net.indexOf(INDIA.example.spend - INDIA.example.revenue), INDIA.cash.indexOf(INDIA.example.cash)]} note="The worked example" />
        <p className="mt-5">&ldquo;Now&rdquo; means runway is already under {mo(runwayToStart(D, C))}: the round has to start this week to close with a cushion. See <a className={link} href="/guides/when-to-start-fundraising">when to start fundraising</a> for the rule.</p>
      </Section>
      <Section id="example" title="Worked example" intro="A seed-stage company in rupees.">
        <p>{full(ex.cash)} ({inrWords(ex.cash)}) in the bank, {inrWords(ex.spend)} a month of spending and {inrWords(ex.revenue)} of revenue. Net burn is {inrWords(net)}, so runway is {mo(months)} at flat revenue and the raise has to start {start(days)}.</p>
        <p className="mt-4">Revenue covers a third of spending, so to be <a className={link} href="/guides/growth-needed-to-be-default-alive">default alive</a> on {mo(months)} of runway the company needs about {need == null ? '–' : `${need.toFixed(1)}%`} monthly revenue growth.</p>
        <p className="mt-4">A {inrWords(ex.salary)} hire, with {HIRE.onCost}% on-costs, costs {full(hireCost)} a month and takes {hireLost.toFixed(1)} months ({Math.round(hireShare * 100)}%) off that runway. See <a className={link} href="/guides/runway-cost-of-a-hire">the runway cost of a hire</a>.</p>
      </Section>
      <Section id="questions" title="Questions">
        <Faq items={faq}>Method: runway is cash ÷ net burn with revenue held flat; start dates use the <a className={link} href="/tools/timeline">raise timeline</a> rule. Same maths as the <a className={link} href="/tools/runway">runway calculator</a>; see the <a className={link} href="/methodology#runway">methodology</a>. Published {A.published}. A planning estimate, not financial advice.</Faq>
      </Section>
      <Cta title="Your runway in lakh and crore" text="Open the runway calculator, choose INR, and enter cash, spending, revenue and growth. Every tool then uses your numbers." href="/tools/runway" button="Open the runway calculator" />
    </ContentPage>
  );
}
