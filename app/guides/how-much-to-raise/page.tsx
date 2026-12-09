import { ContentPage, Cta, Faq, Hero, Rows, Section, Table, Toc, link } from '@/components/content';
import { article, articleLd, articleMetadata } from '@/lib/articles';
import { ROUND, raiseNeeded } from '@/lib/research';

const A = article('/guides/how-much-to-raise');
export const metadata = articleMetadata(A);

const usd = (v: number) => (v >= 1e6 ? `$${(v / 1e6).toFixed(2)}M` : `$${Math.round(v / 1e3)}k`);
const pc = (v: number) => `${Math.round(v * 100)}%`;
const B = ROUND.buffer;

/** First month in which revenue reaches spending, or null within ten years. */
function profitMonth(spend: number, mrr: number, g: number): number | null {
  let r = mrr;
  for (let m = 0; m < 120; m++) { if (r >= spend) return m; r *= 1 + g; }
  return null;
}

export default function Page() {
  const G = ROUND.growth;
  const flat = (spend: number, months: number) => raiseNeeded(spend, 0, 0, months, B);
  const grow = (g: number, months: number) => raiseNeeded(G.spend, G.mrr, g, months, B);
  const pm10 = profitMonth(G.spend, G.mrr, 0.1);
  const faq: [string, string][] = [
    ['How much should a startup raise in a seed round?', `Enough for 18 to 24 months of runway at the spending the round pays for, plus a buffer, minus the cash you already have. Before revenue, that is roughly monthly spending × months × 1.2: ${usd(flat(100_000, 18))} for 18 months at ${usd(100_000)} a month, ${usd(flat(100_000, 24))} for 24.`],
    ['Why 18 to 24 months?', 'A round has to last until you reach the milestones the next round will be priced on, and the next raise itself takes months. 18 to 24 months leaves room for both; less means fundraising again almost immediately.'],
    ['How does revenue growth change the amount?', `A lot. Spending ${usd(G.spend)} a month with ${usd(G.mrr)} of MRR, a 24-month plan needs ${usd(grow(0, 24))} with flat revenue and ${usd(grow(0.05, 24))} at 5% monthly growth. At 10% revenue passes spending in month ${pm10}, so the 18- and 24-month figures are the same: ${usd(grow(0.1, 24))}.`],
    ['Why add a buffer?', `Plans slip, hires cost more and rounds take longer than planned. The tables use ${pc(B)}, the calculator's default; change it to suit.`],
    ['Should I subtract the cash I already have?', 'Yes. The tables assume an empty bank, so subtract your current cash from the figure. The calculator does this for you.'],
  ];
  return (
    <ContentPage jsonLd={articleLd(A, faq)}>
      <Hero crumbs={[['Monthwick', '/'], ['Guides', '/guides'], [A.short]]} label="Guide · Original analysis" title="How much should you raise?">
        <p><b className="font-medium text-ink">Raise enough for 18 to 24 months of runway at the spending the round pays for, plus a {pc(B)} buffer, minus the cash you already have.</b> Before revenue, that is monthly spending × months × {1 + B}.</p>
        <p>Revenue growth changes the answer more than anything else. Spending {usd(G.spend)} a month with {usd(G.mrr)} of MRR, a 24-month round is {usd(grow(0, 24))} with flat revenue and {usd(grow(0.1, 24))} at 10% monthly growth.</p>
      </Hero>
      <Toc items={[['formula', 'The formula'], ['by-spend', 'By spending and runway'], ['by-growth', 'By growth'], ['questions', 'Questions']]} />
      <Section id="formula" title="The formula" intro={<>As in the <a className={link} href="/tools/raiseamt">round size calculator</a>.</>}>
        <Rows rows={[
          ['Each month', 'net burn = spending after the round − revenue (0 once revenue covers spending)'],
          ['Revenue', 'grows by the same percentage every month'],
          ['Cash needed', 'sum of monthly net burn over the runway target'],
          ['Raise', `cash needed × (1 + buffer) − cash in the bank; buffer ${pc(B)} here`],
        ]} />
        <p className="mt-5">Use the spending you plan after the round, with the new hires, not today&apos;s. Most of a seed round goes on people who are not on the payroll yet.</p>
      </Section>
      <Section id="by-spend" title="Round size by monthly spending and runway" intro={`No revenue yet, ${pc(B)} buffer, empty bank.`}>
        <Table caption="Raise needed before revenue"
          head={['Spending a month after the round', ...ROUND.months.map(m => `${m} months`)]}
          rows={ROUND.spends.map(s => [usd(s), ...ROUND.months.map(m => usd(flat(s, m)))] as [string, ...string[]])}
          mark={[ROUND.spends.indexOf(100_000), ROUND.months.indexOf(18)]} note="Used in the first answer below" />
        <p className="mt-5">Subtract the cash you have. A company with {usd(400_000)} in the bank planning {usd(100_000)} a month for 18 months needs {usd(flat(100_000, 18) - 400_000)}.</p>
      </Section>
      <Section id="by-growth" title="Round size by revenue growth" intro={`${usd(G.spend)} a month of spending after the round, ${usd(G.mrr)} MRR today, ${pc(B)} buffer.`}>
        <Table caption="Raise needed, by monthly revenue growth"
          head={['Monthly revenue growth', '18 months', '24 months', 'Revenue passes spending']}
          rows={G.rates.map(g => { const pm = profitMonth(G.spend, G.mrr, g); return [`${pc(g)}`, usd(grow(g, 18)), usd(grow(g, 24)), pm == null ? 'not within 10 years' : `month ${pm}`] as [string, ...string[]]; })}
          mark={[G.rates.indexOf(0.1), 1]} note="The 10% case from the opening" />
        <p className="mt-5">Once revenue passes spending, extra months cost nothing, which is why the 18- and 24-month figures meet at high growth. It also cuts the other way: if growth slips, the round you raised on a growth plan runs short, so check the flat-revenue row before you settle on an amount.</p>
      </Section>
      <Section id="questions" title="Questions">
        <Faq items={faq}>Method: the <a className={link} href="/tools/raiseamt">round size calculator</a>&apos;s month-by-month sum; see the <a className={link} href="/methodology#raiseamt">methodology</a>. Related: <a className={link} href="/guides/when-to-start-fundraising">when to start fundraising</a>. Published {A.published}. A planning estimate, not financial advice.</Faq>
      </Section>
      <Cta title="Size your own round" text="The calculator uses your cash, spending, revenue and growth, adds the spending the round pays for, and checks your target against the plan." href="/tools/raiseamt" button="Open the round size calculator" />
    </ContentPage>
  );
}
