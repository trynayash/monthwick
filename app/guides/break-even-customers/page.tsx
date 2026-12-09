import { ContentPage, Cta, Faq, Hero, Rows, Section, Table, Toc, link } from '@/components/content';
import { article, articleLd, articleMetadata } from '@/lib/articles';
import { BREAK, customersToBreakEven, monthsToBreakEven } from '@/lib/research';

const A = article('/guides/break-even-customers');
export const metadata = articleMetadata(A);

const usd = (v: number) => `$${v.toLocaleString('en-US')}`;
const n = (v: number) => v.toLocaleString('en-US');
const pc = (v: number) => `${+(v * 100).toFixed(1)}%`;
const mo = (v: number) => (Number.isFinite(v) ? `${v.toFixed(1)} mo` : 'Never');

export default function Page() {
  const ex = BREAK.example, mrr = ex.customers * ex.arpa;
  const need = customersToBreakEven(ex.spend, ex.arpa), more = need - ex.customers;
  const need20 = customersToBreakEven(ex.spend, ex.arpa * (1 + BREAK.priceRise));
  const t = monthsToBreakEven(ex.spend, mrr, ex.growth), cover = mrr / ex.spend;
  const faq: [string, string][] = [
    ['How many customers do I need to break even?', `Monthly spending ÷ monthly revenue per customer, rounded up. ${usd(ex.spend)} a month of spending at ${usd(ex.arpa)} per customer needs ${n(need)} paying customers.`],
    ['How long until my startup breaks even?', `If revenue grows at a steady monthly rate and spending holds still, months = log(spending ÷ revenue) ÷ log(1 + growth). Revenue at ${pc(cover)} of spending growing ${pc(ex.growth)} a month takes about ${t.toFixed(0)} months.`],
    ['Does raising prices lower the break-even point?', `Yes, if customers stay. A ${pc(BREAK.priceRise)} rise in the example cuts the target from ${n(need)} to ${n(need20)} customers. Test what a rise does to churn with the price rise test before counting on it.`],
    ['Is break-even the same as profitability?', 'Here, break-even means monthly revenue covers monthly spending, so the company stops burning cash. It ignores one-off costs, tax and payment timing, so treat it as a cash-flow test, not an accounting profit.'],
    ['Why does break-even keep moving away?', 'Spending usually grows with the team. The months-to-break-even figure assumes spending stays flat; if spending grows too, revenue has to grow faster than spending to close the gap.'],
  ];
  return (
    <ContentPage jsonLd={articleLd(A, faq)}>
      <Hero crumbs={[['Monthwick', '/'], ['Guides', '/guides'], [A.short]]} label="Guide · Original analysis" title="How many customers you need to break even, in two tables">
        <p><b className="font-medium text-ink">Customers to break even = monthly spending ÷ monthly revenue per customer, rounded up.</b> At {usd(ex.spend)} a month and {usd(ex.arpa)} per customer, that is {n(need)}.</p>
        <p>How long it takes depends on how much of spending revenue covers today and how fast it grows. Revenue at half of spending, growing 10% a month, gets there in about {monthsToBreakEven(1, 0.5, 0.1).toFixed(0)} months if spending holds still.</p>
      </Hero>
      <Toc items={[['formula', 'The formulas'], ['customers', 'Customers needed'], ['months', 'Months to break even'], ['example', 'Worked example'], ['questions', 'Questions']]} />
      <Section id="formula" title="The formulas" intro={<>As in the <a className={link} href="/tools/breakeven">break-even calculator</a>.</>}>
        <Rows rows={[
          ['Revenue per customer', 'monthly revenue ÷ paying customers'],
          ['Customers to break even', 'monthly spending ÷ revenue per customer, rounded up'],
          ['Still to win', 'customers to break even − customers today'],
          ['Months to break even', 'log(spending ÷ revenue) ÷ log(1 + monthly growth), with spending held flat'],
        ]} />
        <p className="mt-5">Spending here is everything the company pays out each month, including the cost of serving customers. Revenue counts at the price customers pay.</p>
      </Section>
      <Section id="customers" title="Customers needed by monthly spending and price" intro="Paying customers at which monthly revenue covers monthly spending.">
        <Table caption="Paying customers needed to break even"
          head={['Monthly spending', ...BREAK.arpas.map(a => `${usd(a)}/mo`)]}
          rows={BREAK.spends.map(s => [usd(s), ...BREAK.arpas.map(a => n(customersToBreakEven(s, a)))] as [string, ...string[]])}
          mark={[BREAK.spends.indexOf(50_000), BREAK.arpas.indexOf(100)]} note="Near the worked example ($70,000 at $100)" min={560} />
        <p className="mt-5">Columns are monthly revenue per customer. Doubling price halves the count; so does halving spending. At $20,000 of spending, a $1,000 product needs 20 customers; a $25 product needs 800.</p>
      </Section>
      <Section id="months" title="Months to break even by revenue coverage and growth" intro="Revenue today as a share of monthly spending, compounding each month, with spending held flat.">
        <Table caption="Months until monthly revenue covers monthly spending"
          head={['Revenue ÷ spending', ...BREAK.growths.map(g => `${pc(g)}/mo growth`)]}
          rows={BREAK.coverage.map(c => [pc(c), ...BREAK.growths.map(g => mo(monthsToBreakEven(1, c, g)))] as [string, ...string[]])}
          mark={[BREAK.coverage.indexOf(0.25), BREAK.growths.indexOf(ex.growth)]} note={`Near the worked example (${pc(cover)} at ${pc(ex.growth)})`} min={640} />
        <p className="mt-5">Both levers count: at 25% coverage, going from 3% to 10% monthly growth cuts the wait from {monthsToBreakEven(1, 0.25, 0.03).toFixed(1)} to {monthsToBreakEven(1, 0.25, 0.1).toFixed(1)} months. If spending also grows, read the column for roughly the gap between the two growth rates instead.</p>
      </Section>
      <Section id="example" title="Worked example">
        <p>{n(ex.customers)} customers paying {usd(ex.arpa)} a month bring in {usd(mrr)}, against {usd(ex.spend)} of monthly spending. Break-even needs {usd(ex.spend)} ÷ {usd(ex.arpa)} = {n(need)} customers, {n(more)} more than today. With revenue growing {pc(ex.growth)} a month and spending flat, that takes log({ex.spend / 1000} ÷ {mrr / 1000}) ÷ log({1 + ex.growth}) ≈ {t.toFixed(1)} months. A {pc(BREAK.priceRise)} price rise, if no one leaves, lowers the target to {n(need20)} customers.</p>
      </Section>
      <Section id="questions" title="Questions">
        <Faq items={faq}>Method: the <a className={link} href="/tools/breakeven">break-even calculator</a>&apos;s formulas; see the <a className={link} href="/methodology">methodology</a> and the <a className={link} href="/glossary">glossary</a>. Published {A.published}. A planning estimate, not financial advice.</Faq>
      </Section>
      <Cta title="Find your break-even point" text="Enter spending, revenue, customers and growth to see how many customers you need and when you get there." href="/tools/breakeven" button="Open the break-even calculator" />
    </ContentPage>
  );
}
