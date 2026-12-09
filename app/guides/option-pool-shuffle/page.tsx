import { ContentPage, Cta, Faq, Hero, Rows, Section, Table, Toc, link } from '@/components/content';
import { article, articleLd, articleMetadata } from '@/lib/articles';
import { POOL, effectivePre, poolRound, postMoneyPool } from '@/lib/research';

const A = article('/guides/option-pool-shuffle');
export const metadata = articleMetadata(A);

const pc = (v: number) => `${+(v * 100).toFixed(1)}%`;
/** Table cells keep one decimal so columns line up. */
const pcT = (v: number) => `${(v * 100).toFixed(1)}%`;
const pts = (v: number) => `${(v * 100).toFixed(1)} points`;
const usd = (v: number) => (v >= 1e6 ? `$${+(v / 1e6).toFixed(2)}M` : `$${v.toLocaleString('en-US')}`);

export default function Page() {
  const ex = POOL.example, post = ex.raise + ex.pre;
  const r = poolRound(ex.raise, ex.pre, ex.own, ex.esop, ex.target);
  const q = postMoneyPool(ex.raise, ex.pre, ex.own, ex.esop, ex.target);
  const eff = effectivePre(ex.raise, ex.pre, r.topUp);
  const stake = 0.2;
  const faq: [string, string][] = [
    ['What is the option pool shuffle?', `Investors often ask for the employee option pool to be created or topped up before their money goes in, counted in the pre-money valuation. The new options then dilute only the existing holders, not the new investor. In the example, a ${usd(ex.pre)} pre-money valuation works out to about ${usd(eff)} for the people already on the cap table.`],
    ['How do I calculate the option pool top-up?', `Top-up = (target pool − existing pool × (1 − investor stake)) ÷ (1 − existing pool), as a share of the company after the round. A ${pc(ex.esop)} pool topped up to ${pc(ex.target)} with investors at ${pc(r.investors)} needs ${pts(r.topUp)} of new options.`],
    ['How much do founders own after a round with a pool top-up?', `If founders hold everything outside the pool, they end with 1 − investor stake − target pool, whatever the existing pool was. Selling ${pc(stake)} with a ${pc(ex.target)} pool target leaves founders with ${pc(1 - stake - ex.target)}.`],
    ['How big should the option pool be?', 'Size it from a hiring plan: the people you expect to hire before the next round and the grants each will need. A bigger pool than the plan needs is dilution founders pay for now; options left unissued stay in the pool for later hires.'],
    ['Is a post-money option pool better for founders?', `Yes, a little: if the pool is topped up after the money, investors share the dilution. In the example, founders would own ${pc(q.founders)} instead of ${pc(r.founders)}. Investors often ask for the pre-money version, as Venture Hacks describes, so it is a point to negotiate, alongside the pool's size.`],
  ];
  return (
    <ContentPage jsonLd={articleLd(A, faq)}>
      <Hero crumbs={[['Monthwick', '/'], ['Guides', '/guides'], [A.short]]} label="Guide · Original analysis" title="The option pool shuffle: what a pool top-up costs founders">
        <p><b className="font-medium text-ink">When the option pool is topped up before the money goes in, only the existing holders pay for it.</b> Founders who hold everything outside the pool end with 1 − investor stake − target pool.</p>
        <p>In the worked example, raising {usd(ex.raise)} at {usd(ex.pre)} pre-money with a {pc(ex.esop)} pool topped up to {pc(ex.target)} leaves founders with {pc(r.founders)}, and the effective pre-money valuation for existing holders falls to {usd(eff)}.</p>
      </Hero>
      <Toc items={[['formula', 'The formulas'], ['top-up', 'Top-up table'], ['founders', 'Founder ownership'], ['who-pays', 'Pre- or post-money pool'], ['example', 'Worked example'], ['questions', 'Questions']]} />
      <Section id="formula" title="The formulas" intro={<>As in the <a className={link} href="/tools/dilution">round planner</a>, with the pool counted in the pre-money valuation.</>}>
        <Rows rows={[
          ['Investor stake', 'raise ÷ (pre-money + raise)'],
          ['Pool top-up', '(target − existing × (1 − investor stake)) ÷ (1 − existing), never below zero'],
          ['Founders after', 'founders before × (1 − investor stake − top-up)'],
          ['Pool after', 'existing × (1 − investor stake − top-up) + top-up = target'],
          ['Effective pre-money', 'pre-money − top-up × post-money'],
        ]} />
        <p className="mt-5">All shares are of the company after the round. The investor stake does not change with the pool, which is the point of the shuffle for the investor.</p>
      </Section>
      <Section id="top-up" title="New options needed by existing and target pool" intro={`Investors buying ${pc(stake)} of the company.`}>
        <Table caption="Pool top-up, in percentage points of the company after the round (pts)"
          head={['Existing pool', ...POOL.targets.map(t => `${pc(t)} target`)]}
          rows={POOL.existing.map(e => [pc(e), ...POOL.targets.map(t => (poolRound(stake, 1 - stake, 1 - e, e, t).topUp * 100).toFixed(1))] as [string, ...string[]])}
          mark={[POOL.existing.indexOf(0.05), POOL.targets.indexOf(0.1)]} note="Near the worked example" min={560} />
        <p className="mt-5">An existing pool counts, but it is diluted by the round too, so a {pc(0.1)} pool before the money is only {pc(0.1 * (1 - stake))} after it. Unused options already in the pool are the cheapest part of the target.</p>
      </Section>
      <Section id="founders" title="Founder ownership by target pool and investor stake" intro="Founders hold every share outside the pool before the round. The existing pool size does not change the answer.">
        <Table caption="Founder ownership after the round, with the pool counted in the pre-money valuation"
          head={['Target pool', ...POOL.stakes.map(s => `${pc(s)} sold`)]}
          rows={POOL.targets.map(t => [pc(t), ...POOL.stakes.map(s => pcT(poolRound(s, 1 - s, 0.95, 0.05, t).founders))] as [string, ...string[]])}
          mark={[POOL.targets.indexOf(0.1), POOL.stakes.indexOf(0.15)]} note="Near the worked example (15.8% sold)" min={560} />
        <p className="mt-5">Every point of target pool comes straight off the founders, one for one, the same as a point of stake sold. With angels or earlier investors on the cap table, founders bear their share of that point and the others bear the rest.</p>
      </Section>
      <Section id="who-pays" title="Pre-money or post-money pool: who pays" intro={`The worked example: ${usd(ex.raise)} at ${usd(ex.pre)} pre-money, founders ${pc(ex.own)}, existing pool ${pc(ex.esop)}.`}>
        <Table caption="Founder ownership and effective valuation by target pool"
          head={['Target pool', 'Top-up (pts)', 'Founders, pre-money pool', 'Founders, post-money pool', 'Effective pre-money']}
          rows={POOL.targets.map(t => { const a = poolRound(ex.raise, ex.pre, ex.own, ex.esop, t), b = postMoneyPool(ex.raise, ex.pre, ex.own, ex.esop, t); return [pc(t), (a.topUp * 100).toFixed(1), pcT(a.founders), pcT(b.founders), usd(effectivePre(ex.raise, ex.pre, a.topUp))]; }) as [string, ...string[]][]}
          mark={[POOL.targets.indexOf(ex.target), 2]} note="The worked example" min={680} />
        <p className="mt-5">Here, each 5 points of pool target costs existing holders the same as {usd(0.05 / (1 - ex.esop) * post)} off the pre-money valuation, so the pool size is worth negotiating alongside the headline number.</p>
      </Section>
      <Section id="example" title="Worked example">
        <p>Founders own {pc(ex.own)} and the existing pool is {pc(ex.esop)}. An investor puts in {usd(ex.raise)} at {usd(ex.pre)} pre-money, so post-money is {usd(post)} and the investor owns {usd(ex.raise)} ÷ {usd(post)} = {pc(r.investors)}. The term sheet asks for a {pc(ex.target)} pool after the round, counted in the pre-money. The top-up is ({ex.target} − {ex.esop} × (1 − {r.investors.toFixed(3)})) ÷ (1 − {ex.esop}) = {pts(r.topUp)}, so founders end with {pc(ex.own)} × (1 − {r.investors.toFixed(3)} − {r.topUp.toFixed(3)}) = {pc(r.founders)}. The existing holders effectively sold at {usd(eff)} pre-money, not {usd(ex.pre)}.</p>
      </Section>
      <Section id="questions" title="Questions">
        <Faq items={faq}>Method: the <a className={link} href="/tools/dilution">round planner</a>&apos;s formulas; see the <a className={link} href="/methodology">methodology</a>, the <a className={link} href="/glossary#option-pool-shuffle">glossary</a> and Venture Hacks, <a className={link} href="https://venturehacks.com/option-pool-shuffle">The Option Pool Shuffle</a> (2007). Published {A.published}. A planning estimate, not legal or financial advice.</Faq>
      </Section>
      <Cta title="Plan your round" text="Enter the raise, pre-money valuation, founder ownership and pool to see who owns what after the money." href="/tools/dilution" button="Open the round planner" />
    </ContentPage>
  );
}
