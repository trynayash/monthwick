import { ContentPage, Cta, Faq, Hero, Rows, Section, Table, link, Toc } from '@/components/content';
import { article, articleLd, articleMetadata } from '@/lib/articles';
import { RAISE, daysUntilStart, runwayToStart } from '@/lib/research';

const A = article('/guides/when-to-start-fundraising');
export const metadata = articleMetadata(A);

const mo = (v: number) => `${v.toFixed(1)} months`;
const days = (d: number) => (d > 0 ? `${d} days` : `${-d} days late`);
const { medianDays: D, cushion: C } = RAISE;

export default function Page() {
  const need = runwayToStart(D, C);
  const ex = 9, exDays = daysUntilStart(ex, D, C);
  const phases: [string, number][] = RAISE.phases.map(([n, w]) => [n, Math.round(w * D)]);
  const faq: [string, string][] = [
    ['When should a startup start fundraising?', `When the runway you have left equals the time a round takes plus the cushion you want at close. With a ${D}-day round and a ${C}-month cushion, that is ${mo(need)} of runway. With 12 months of runway today, you have about ${daysUntilStart(12, D, C)} days before you have to start.`],
    ['How long does a seed round take?', `Seedforge (2026) cites Carta's median of ${D} days for a seed round. A median means half of rounds take longer, so a longer cushion is the safer plan.`],
    ['How much runway should I have when I start raising?', `${mo(need)} with the median round and a ${C}-month cushion. If your round takes 240 days, ${mo(runwayToStart(240, C))}.`],
    ['What if I have less runway than that?', 'Start now, and work on not needing the round: cut spending, or reach default alive, so the bank never sets your deadline.'],
  ];
  return (
    <ContentPage jsonLd={articleLd(A, faq)}>
      <Hero crumbs={[['Monthwick', '/'], ['Guides', '/guides'], [A.short]]} label="Guide · Original analysis" title="When should you start fundraising?">
        <p><b className="font-medium text-ink">Start raising when the runway you have left equals how long the round takes plus the cash cushion you want when it closes.</b> With the {D}-day median seed round and a {C}-month cushion, that line is {mo(need)} of runway.</p>
        <p>So a startup with 12 months of runway does not have a year to prepare. It has about {daysUntilStart(12, D, C)} days. One with 9 months has {exDays}.</p>
      </Hero>
      <Toc items={[['rule', 'The rule'], ['runway-needed', 'Runway needed'], ['days-left', 'Days left'], ['example', 'Worked example'], ['takeaways', 'What to take from it'], ['questions', 'Questions']]} />
      <Section id="rule" title="The rule" intro="Runway at flat revenue: cash ÷ (spending − revenue). Growth is a bonus, not a plan.">
        <Rows rows={[
          ['Zero-cash date', 'today + runway at flat revenue'],
          ['Start raising by', 'zero-cash date − days the round takes − cushion'],
          ['Runway needed on the start day', 'days the round takes ÷ 30.4 + cushion in months'],
          ['Days the round takes', `${D} by default: Carta's median seed round, as cited by Seedforge (2026)`],
        ]} />
      </Section>
      <Section id="runway-needed" title="Runway you need on the day you start raising" intro="By how long the round takes and the cushion you want left at close.">
        <Table caption="Months of runway at flat revenue needed on the start day"
          head={['Round takes', ...RAISE.cushions.map(c => `${c}-month cushion`)]}
          rows={RAISE.days.map(d => [`${d} days${d === D ? ' (median)' : ''}`, ...RAISE.cushions.map(c => mo(runwayToStart(d, c)))] as [string, ...string[]])}
          mark={[RAISE.days.indexOf(D), RAISE.cushions.indexOf(C)]} note="The median round with the default cushion" />
        <p className="mt-5">The zero-cushion column is the bare minimum: the money arrives the month the bank hits zero. Nobody negotiates well from there.</p>
      </Section>
      <Section id="days-left" title="Days left before you have to start" intro={`With the ${D}-day median round.`}>
        <Table caption="Days from today to the latest safe start date"
          head={['Runway today', ...RAISE.cushions.filter(c => c > 0).map(c => `${c}-month cushion`)]}
          rows={RAISE.runways.map(r => [`${r} months`, ...RAISE.cushions.filter(c => c > 0).map(c => days(daysUntilStart(r, D, c)))] as [string, ...string[]])}
          mark={[RAISE.runways.indexOf(ex), RAISE.cushions.filter(c => c > 0).indexOf(C)]} note="The worked example" />
        <p className="mt-5">Every month you wait past the start date comes straight off the cushion, one for one.</p>
      </Section>
      <Section id="example" title="Worked example" intro={`${ex} months of runway, the median round, a ${C}-month cushion.`}>
        <p>The line is {mo(need)}, so there are {ex - need > 0 ? `${(ex - need).toFixed(1)} months` : 'no months'} to spare: the raise has to start in {exDays} days. Split the way the raise timeline tool splits it, the {D} days look like this:</p>
        <div className="mt-5"><Rows rows={phases.map(([n, d]) => [n, `about ${d} days`])} /></div>
        <p className="mt-5">Preparation is the first phase of the {D} days, not something to finish before the start date. If you want the deck and data room ready before the first email, use the {exDays} days before the start date for them.</p>
      </Section>
      <Section id="takeaways" title="What to take from it">
        <ul className="list-disc space-y-2 pl-5">
          <li><b className="font-medium text-ink">Count backwards from zero, not forwards from today.</b> Runway minus {mo(need)} is the time you actually have.</li>
          <li><b className="font-medium text-ink">Under {mo(need)}, start now.</b> With 6 months of runway, the median round and a {C}-month cushion, you are already {-daysUntilStart(6, D, C)} days late.</li>
          <li><b className="font-medium text-ink">Warm investors up before the clock starts.</b> A <a className={link} href="/tools/update">monthly investor update</a> means the first meetings are not first impressions.</li>
          <li><b className="font-medium text-ink">Default alive removes the deadline.</b> If revenue will pass spending before the cash runs out, you raise when the terms suit you. See <a className={link} href="/guides/growth-needed-to-be-default-alive">the growth you need to be default alive</a>.</li>
          <li><b className="font-medium text-ink">A hire moves the date.</b> Every month of runway a hire costs is a month earlier start. See <a className={link} href="/guides/runway-cost-of-a-hire">the runway cost of a hire</a>.</li>
        </ul>
      </Section>
      <Section id="questions" title="Questions">
        <Faq items={faq}>Method: the rule above, with revenue held flat. Same maths as the <a className={link} href="/tools/timeline">raise timeline tool</a>; see the <a className={link} href="/methodology#timeline">methodology</a>. Round length: <a className={link} href="https://seedforge.com/blog/founder-fundraising-pain-points-original-research">Seedforge (2026)</a>, citing Carta. Published {A.published}. A planning estimate, not financial advice.</Faq>
      </Section>
      <Cta title="Get your own start date" text="The raise timeline tool uses your cash, spending and revenue, and lays out every phase of the round with dates." href="/tools/timeline" button="Open the raise timeline" />
    </ContentPage>
  );
}
