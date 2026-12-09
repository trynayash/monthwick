import { ContentPage, Cta, Faq, Hero, Rows, Section, Table, Toc, link } from '@/components/content';
import { article, articleLd, articleMetadata } from '@/lib/articles';
import { UNIT, cacPayback, lifetime, ltvToCac } from '@/lib/research';

const A = article('/guides/cac-payback-period');
export const metadata = articleMetadata(A);

const usd = (v: number) => `$${v.toLocaleString('en-US')}`;
const pc = (v: number) => `${+(v * 100).toFixed(1)}%`;
const mo = (v: number) => (Number.isFinite(v) ? `${v.toFixed(1)} mo` : '–');
const x = (v: number) => `${v.toFixed(1)}×`;

export default function Page() {
  const ex = UNIT.example, gm = UNIT.gm;
  const exPay = cacPayback(ex.cac, ex.arpa, gm), exLife = lifetime(ex.churn), exRatio = ltvToCac(ex.churn, exPay);
  // Highest monthly churn at which 12-month payback still gives 3× LTV:CAC: lifetime must reach 36 months.
  const maxChurn = 1 / 36;
  const faq: [string, string][] = [
    ['What is CAC payback period?', `The months of gross profit a customer has to bring in to earn back what it cost to win them: CAC ÷ (monthly revenue per customer × gross margin). A ${usd(ex.cac)} CAC with ${usd(ex.arpa)} a month at ${pc(gm)} margin pays back in ${mo(exPay).replace(' mo', ' months')}.`],
    ['What is a good CAC payback period?', 'Under 12 months is the widely used rule of thumb, paired with an LTV to CAC ratio of 3× or more (David Skok, SaaS Metrics 2.0). Treat both as rules of thumb, not laws.'],
    ['How are CAC payback and LTV:CAC related?', `LTV ÷ CAC equals customer lifetime ÷ payback, because both use revenue per customer × gross margin. With 3% monthly churn (a ${exLife.toFixed(0)}-month lifetime) and ${mo(exPay).replace(' mo', '-month')} payback, LTV:CAC is ${x(exRatio)}.`],
    ['What churn do I need for 3× LTV:CAC with 12-month payback?', `Lifetime has to reach 3 × 12 = 36 months, so monthly churn has to be at or below 1 ÷ 36, about ${pc(maxChurn)}.`],
    ['Should payback use revenue or gross profit?', 'Gross profit. Revenue-based payback looks shorter than it is because it ignores the cost of serving the customer. Monthwick multiplies by gross margin.'],
  ];
  return (
    <ContentPage jsonLd={articleLd(A, faq)}>
      <Hero crumbs={[['Monthwick', '/'], ['Guides', '/guides'], [A.short]]} label="Guide · Original analysis" title="CAC payback period and LTV:CAC, in two tables">
        <p><b className="font-medium text-ink">CAC payback is CAC ÷ (monthly revenue per customer × gross margin): the months a customer takes to earn back what it cost to win them.</b> Under 12 months is the common bar.</p>
        <p>The two usual unit-economics tests are linked: LTV:CAC equals customer lifetime divided by payback. So 3× LTV:CAC with 12-month payback needs customers to stay 36 months, which means monthly churn of about {pc(maxChurn)} or less.</p>
      </Hero>
      <Toc items={[['formula', 'The formulas'], ['payback', 'Payback table'], ['ltv-cac', 'LTV:CAC table'], ['example', 'Worked example'], ['questions', 'Questions']]} />
      <Section id="formula" title="The formulas" intro={<>As in the <a className={link} href="/tools/unit">unit economics calculator</a>.</>}>
        <Rows rows={[
          ['Revenue per customer (ARPA)', 'monthly revenue ÷ paying customers'],
          ['CAC payback', 'CAC ÷ (ARPA × gross margin), in months'],
          ['Customer lifetime', '1 ÷ monthly churn, capped at 60 months'],
          ['LTV', 'ARPA × gross margin × lifetime'],
          ['LTV:CAC', 'LTV ÷ CAC = lifetime ÷ payback'],
        ]} />
      </Section>
      <Section id="payback" title="CAC payback by acquisition cost and revenue per customer" intro={`Gross margin ${pc(gm)}.`}>
        <Table caption="Months to earn back the cost of acquiring one customer"
          head={['CAC', ...UNIT.arpas.map(a => `${usd(a)}/mo`)]}
          rows={UNIT.cacs.map(c => [usd(c), ...UNIT.arpas.map(a => mo(cacPayback(c, a, gm)))] as [string, ...string[]])}
          mark={[UNIT.cacs.indexOf(ex.cac as 1_000), UNIT.arpas.indexOf(ex.arpa as 100)]} note="The worked example" min={560} />
        <p className="mt-5">Columns are monthly revenue per customer. At a different margin, scale the cell: payback at 60% margin is the 80% figure × 80 ÷ 60.</p>
      </Section>
      <Section id="ltv-cac" title="LTV:CAC by churn and payback" intro="Lifetime capped at 60 months, as in the calculator. Independent of price and margin.">
        <Table caption="LTV to CAC ratio, from monthly churn and CAC payback"
          head={['Monthly churn', ...UNIT.paybacks.map(p => `${p}-mo payback`)]}
          rows={UNIT.churns.map(c => [`${pc(c)} (${lifetime(c).toFixed(0)} mo)`, ...UNIT.paybacks.map(p => x(ltvToCac(c, p)))] as [string, ...string[]])}
          mark={[UNIT.churns.indexOf(ex.churn as 0.03), UNIT.paybacks.indexOf(12)]} note="Near the worked example (12.5-month payback)" min={600} />
        <p className="mt-5">Read across a row to see how much faster payback has to be when churn is high: at 5% monthly churn, 3× needs payback under {(lifetime(0.05) / 3).toFixed(1)} months.</p>
      </Section>
      <Section id="example" title="Worked example">
        <p>A product at {usd(ex.arpa)} a month with {pc(gm)} gross margin, {pc(ex.churn)} monthly churn and a {usd(ex.cac)} CAC. Payback is {usd(ex.cac)} ÷ ({usd(ex.arpa)} × {gm}) = {exPay.toFixed(1)} months. Customers stay about {exLife.toFixed(0)} months, so LTV:CAC is {exLife.toFixed(1)} ÷ {exPay.toFixed(1)} = {x(exRatio)}: just short of both bars. Cutting CAC to {usd(Math.round(ex.arpa * gm * 12))} brings payback to 12 months; halving churn to {pc(ex.churn / 2)} lifts LTV:CAC to {x(ltvToCac(ex.churn / 2, exPay))}.</p>
      </Section>
      <Section id="questions" title="Questions">
        <Faq items={faq}>Method: the <a className={link} href="/tools/unit">unit economics calculator</a>&apos;s formulas; see the <a className={link} href="/methodology#unit">methodology</a>, the <a className={link} href="/glossary#cac-payback">glossary</a> and David Skok, <a className={link} href="https://www.forentrepreneurs.com/saas-metrics-2/">SaaS Metrics 2.0</a>. Published {A.published}. A planning estimate, not financial advice.</Faq>
      </Section>
      <Cta title="Check your unit economics" text="Enter revenue, customers, churn, margin and CAC to see LTV, LTV:CAC and payback against the usual bars." href="/tools/unit" button="Open the unit economics calculator" />
    </ContentPage>
  );
}
