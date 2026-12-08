import { ContentPage, Cta, Faq, Hero, Rows, Section, Table, link, Toc } from '@/components/content';
import { article, articleLd, articleMetadata } from '@/lib/articles';
import { HIRE, loadedMonthly, monthsLost, runwayShareLost } from '@/lib/research';

const A = article('/guides/runway-cost-of-a-hire');
export const metadata = articleMetadata(A);

const usd = (v: number) => '$' + (v >= 1000 ? `${Math.round(v / 1000)}k` : Math.round(v).toLocaleString('en-US'));
const usdFull = (v: number) => '$' + Math.round(v).toLocaleString('en-US');
const inr = (v: number) => (v >= 1e7 ? `₹${+(v / 1e7).toFixed(2)} crore` : `₹${+(v / 1e5).toFixed(1)} lakh`);
const pc = (v: number) => `${Math.round(v * 100)}%`;

function ShareTable({ burns, salaries, fmt, caption, ex }: { burns: readonly number[]; salaries: readonly number[]; fmt: (v: number) => string; caption: string; ex: [number, number] }) {
  return <Table caption={caption} head={['Net burn a month', ...salaries.map(v => `${fmt(v)} salary`)]} rows={burns.map(b => [fmt(b), ...salaries.map(v => pc(runwayShareLost(b, v, HIRE.onCost)))] as [string, ...string[]])} mark={[burns.indexOf(ex[0]), salaries.indexOf(ex[1])]} note="The example below the table" />;
}

export default function Page() {
  const ex = { cash: 600_000, net: 50_000, salary: 90_000 };
  const exC = loadedMonthly(ex.salary, HIRE.onCost), exLost = monthsLost(ex.cash, ex.net, ex.salary, HIRE.onCost), exShare = runwayShareLost(ex.net, ex.salary, HIRE.onCost);
  const lean = runwayShareLost(25_000, 120_000), big = runwayShareLost(200_000, 120_000);
  const faq: [string, string][] = [
    ['How much runway does hiring someone cost?', `The share of runway one hire uses is its fully loaded monthly cost divided by (your net burn + that cost). A ${usd(120_000)} salary with ${HIRE.onCost}% on-costs is ${usdFull(loadedMonthly(120_000))} a month: ${pc(lean)} of runway at ${usd(25_000)} net burn, ${pc(big)} at ${usd(200_000)}.`],
    ['Does the amount of cash in the bank change the percentage?', 'No. Cash sets how many months you have; the share of those months a hire uses depends only on net burn and the hire\'s cost. More cash means more months lost for the same percentage.'],
    ['What is a fully loaded cost?', `Salary plus employer taxes, benefits and other on-costs. These tables assume ${HIRE.onCost}% on top of salary, the default in Monthwick's cost of a hire calculator; change it there for your country.`],
  ];
  const json = articleLd(A, faq);
  return (
    <ContentPage jsonLd={json}>
      <Hero crumbs={[['Monthwick', '/'], ['Guides', '/guides'], [A.short]]} label="Guide · Original analysis" title="How much runway does a hire cost?">
        <p><b className="font-medium text-ink">One hire uses a fixed share of your runway: its fully loaded monthly cost divided by (your net burn + that cost).</b> The share does not depend on how much cash you have. So a hire whose loaded cost equals your current net burn halves your runway, and the leaner your company, the bigger the bite.</p>
        <p>A {usd(120_000)} salary costs about {usdFull(loadedMonthly(120_000))} a month with on-costs. That is {pc(lean)} of runway for a startup burning {usd(25_000)} a month, and {pc(big)} for one burning {usd(200_000)}.</p>
      </Hero>
      <Toc items={[['formula', 'The formula'], ['dollars', 'In dollars'], ['rupees', 'In rupees'], ['example', 'Worked example'], ['takeaways', 'What to take from it'], ['questions', 'Questions']]} />
      <Section id="formula" title="The formula" intro="Net burn is monthly spending minus monthly revenue.">
        <Rows rows={[
          ['Loaded monthly cost', `salary × (1 + on-costs) ÷ 12  (on-costs assumed ${HIRE.onCost}%)`],
          ['Runway today', 'cash ÷ net burn'],
          ['Runway after the hire', 'cash ÷ (net burn + loaded monthly cost)'],
          ['Share of runway lost', 'loaded monthly cost ÷ (net burn + loaded monthly cost)'],
        ]} />
        <p className="mt-5">The last line follows from the two above it: the cash cancels out. That is why the tables below need no cash figure.</p>
      </Section>
      <Section id="dollars" title="Share of runway one hire uses, in dollars" intro={`On-costs of ${HIRE.onCost}% on top of salary. Revenue held flat.`}>
        <ShareTable burns={HIRE.usd.burns} salaries={HIRE.usd.salaries} fmt={usd} caption="Percentage of current runway used by one new hire" ex={[50_000, 120_000]} />
        <p className="mt-5">With {usdFull(HIRE.usd.cash)} in the bank that means, for example: at {usd(50_000)} net burn (20 months of runway) a {usd(120_000)} hire costs {monthsLost(HIRE.usd.cash, 50_000, 120_000).toFixed(1)} months; at {usd(25_000)} net burn (40 months) the same hire costs {monthsLost(HIRE.usd.cash, 25_000, 120_000).toFixed(1)} months.</p>
      </Section>
      <Section id="rupees" title="Share of runway one hire uses, in rupees" intro={`Same formula and ${HIRE.onCost}% on-costs; adjust on-costs for your own payroll.`}>
        <ShareTable burns={HIRE.inr.burns} salaries={HIRE.inr.salaries} fmt={inr} caption="Percentage of current runway used by one new hire (annual salary, monthly net burn)" ex={[20_00_000, 24_00_000]} />
        <p className="mt-5">With {inr(HIRE.inr.cash)} in the bank and {inr(20_00_000)} of net burn ({(HIRE.inr.cash / 20_00_000).toFixed(0)} months of runway), a {inr(24_00_000)} hire costs {monthsLost(HIRE.inr.cash, 20_00_000, 24_00_000).toFixed(1)} months.</p>
      </Section>
      <Section id="example" title="Worked example">
        <p>{usdFull(ex.cash)} in the bank and {usdFull(ex.net)} of net burn gives {(ex.cash / ex.net).toFixed(0)} months of runway. A {usdFull(ex.salary)} salary with {HIRE.onCost}% on-costs is {usdFull(exC)} a month. Runway falls to {(ex.cash / (ex.net + exC)).toFixed(1)} months: {exLost.toFixed(1)} months, or {pc(exShare)}, gone. To pay for itself, the hire has to bring in {usdFull(exC)} of new monthly revenue.</p>
      </Section>
      <Section id="takeaways" title="What to take from it">
        <ul className="list-disc space-y-2 pl-5">
          <li><b className="font-medium text-ink">Early hires are the expensive ones.</b> When net burn is small, every hire is a large share of it. The first hire at a two-person startup can cost a third of the runway.</li>
          <li><b className="font-medium text-ink">Name the revenue or bottleneck first.</b> If a hire cannot plausibly bring in its loaded cost in new monthly revenue, or remove the thing slowing revenue, the runway cost is the clearer answer.</li>
          <li><b className="font-medium text-ink">Check default alive, not just runway.</b> A hire that speeds up growth can keep you <a className={link} href="/tools/alive">default alive</a> even while it shortens runway.</li>
          <li><b className="font-medium text-ink">Recheck your raise date.</b> Shorter runway moves the day you <a className={link} href="/tools/timeline">need to start raising</a> earlier by the same number of months.</li>
        </ul>
      </Section>
      <Section id="questions" title="Questions">
        <Faq items={faq}>Method: the formulas above, with revenue held flat. Same maths as the <a className={link} href="/tools/hire">cost of a hire calculator</a>; see the <a className={link} href="/methodology#hire">methodology</a>. Published {A.published}. A planning estimate, not financial advice.</Faq>
      </Section>
      <Cta title="Run it on your own numbers" text="The cost of a hire calculator shows the months a hire costs you, using the numbers you already entered." href="/tools/hire" button="Open the cost of a hire calculator" />
    </ContentPage>
  );
}
