import { ContentPage, Cta, Faq, Hero, Rows, Section, Table, Toc, link } from '@/components/content';
import { article, articleLd, articleMetadata } from '@/lib/articles';
import { SAFE, safeStake } from '@/lib/research';

const A = article('/guides/safe-dilution');
export const metadata = articleMetadata(A);

const usd = (v: number) => (v >= 1e6 ? `$${+(v / 1e6).toFixed(2)}M` : `$${Math.round(v / 1e3)}k`);
const pc = (v: number, d = 1) => `${(v * 100).toFixed(d)}%`;
const own = (amount: number, cap: number) => safeStake(amount, cap).own;

export default function Page() {
  const stack = SAFE.stack.map(([a, c]) => ({ a, c, own: own(a, c) }));
  const stackTotal = stack.reduce((s, x) => s + x.own, 0);
  const t = SAFE.turn, flip = t.cap / (1 - t.discount);
  const faq: [string, string][] = [
    ['How much of my company does a SAFE buy?', `With a post-money SAFE, roughly the amount invested divided by the post-money valuation cap. ${usd(500_000)} at a ${usd(10_000_000)} cap is ${pc(own(500_000, 10_000_000))}; ${usd(1_000_000)} at the same cap is ${pc(own(1_000_000, 10_000_000))}. The new priced round then dilutes everyone, the SAFE holders included.`],
    ['Do multiple post-money SAFEs dilute each other?', `Each post-money SAFE converts on its own amount and cap, so one SAFE does not shrink another's percentage; the stakes add up and come mostly out of the founders. Three SAFEs of ${usd(250_000)} at ${usd(5_000_000)}, ${usd(500_000)} at ${usd(10_000_000)} and ${usd(1_000_000)} at ${usd(15_000_000)} total about ${pc(stackTotal)}.`],
    ['When does the discount apply instead of the cap?', `When the next round is priced low enough that the discounted price beats the cap. With a ${usd(t.cap)} cap and a ${pc(t.discount, 0)} discount, the discount wins below a ${usd(flip)} pre-money and the cap wins at or above it.`],
    ['Is a pre-money SAFE the same?', 'No. In the older pre-money SAFE, the cap is measured before the SAFE money, so the more SAFEs a company raises, the more each one dilutes the others and the harder ownership is to predict. This page covers the post-money SAFE, the standard Y Combinator form since 2018.'],
    ['Is this exact?', 'It is the standard approximation. Exact conversion depends on the full capitalization, the option pool and every SAFE outstanding. Read Y Combinator\'s user guide and have a lawyer check real documents.'],
  ];
  return (
    <ContentPage jsonLd={articleLd(A, faq)}>
      <Hero crumbs={[['Monthwick', '/'], ['Guides', '/guides'], [A.short]]} label="Guide · Original analysis" title="How much of your company does a SAFE buy?">
        <p><b className="font-medium text-ink">With a post-money SAFE, the investor ends up with roughly the amount invested divided by the post-money valuation cap.</b> {usd(500_000)} at a {usd(10_000_000)} cap is {pc(own(500_000, 10_000_000))} of the company, before the next priced round dilutes everyone.</p>
        <p>Because each post-money SAFE converts on its own cap, the stakes simply add up. Three SAFEs raised over a year can easily take {pc(stackTotal, 0)} of the company before the seed round starts.</p>
      </Hero>
      <Toc items={[['formula', 'The formula'], ['table', 'Ownership table'], ['stacking', 'Stacking SAFEs'], ['cap-or-discount', 'Cap or discount'], ['questions', 'Questions']]} />
      <Section id="formula" title="The formula" intro={<>Y Combinator&apos;s post-money SAFE, as in the <a className={link} href="/tools/safe">SAFE converter</a>.</>}>
        <Rows rows={[
          ['Discounted valuation', 'next round pre-money × (1 − discount)'],
          ['Conversion valuation', 'the lower of the post-money cap and the discounted valuation'],
          ['SAFE ownership', 'SAFE amount ÷ conversion valuation'],
          ['If the cap sets it', 'ownership = amount ÷ post-money cap'],
        ]} />
        <p className="mt-5">&ldquo;Post-money&rdquo; means the cap already counts the SAFE money itself. That is what makes the percentage knowable on the day you sign.</p>
      </Section>
      <Section id="table" title="Ownership by SAFE amount and post-money cap" intro="The cap sets the price. Before the next round dilutes everyone.">
        <Table caption="Share of the company a post-money SAFE converts into"
          head={['SAFE amount', ...SAFE.caps.map(c => `${usd(c)} cap`)]}
          rows={SAFE.amounts.map(a => [usd(a), ...SAFE.caps.map(c => pc(own(a, c)))] as [string, ...string[]])}
          mark={[SAFE.amounts.indexOf(500_000), SAFE.caps.indexOf(10_000_000)]} note="The example in the opening" min={600} />
        <p className="mt-5">Doubling the cap halves the stake; doubling the amount doubles it. A common rule of thumb follows directly: every {usd(1_000_000)} raised at a {usd(10_000_000)} post-money cap is {pc(own(1_000_000, 10_000_000), 0)} of the company.</p>
      </Section>
      <Section id="stacking" title="Stacking several SAFEs" intro="Each converts on its own cap; the stakes add up.">
        <Rows rows={[...stack.map(x => [`${usd(x.a)} at a ${usd(x.c)} cap`, pc(x.own, 2)] as [string, string]), ['Together', pc(stackTotal, 2)]]} />
        <p className="mt-5">Raising in steps at rising caps is normal, and it is also how founders lose track of ownership. Add up every SAFE before you sign the next one: the total is what leaves the founders and early employees before the priced round adds its own dilution.</p>
      </Section>
      <Section id="cap-or-discount" title="Cap or discount: which one applies" intro={`${usd(t.amount)} SAFE, ${usd(t.cap)} post-money cap, ${pc(t.discount, 0)} discount.`}>
        <Table caption="What the SAFE converts at, by the next round's pre-money valuation"
          head={['Next round pre-money', 'Converts at', 'Set by', 'SAFE owns']}
          rows={t.pres.map(p => { const x = safeStake(t.amount, t.cap, t.discount, p); return [usd(p), usd(x.v), x.by, pc(x.own, 2)] as [string, ...string[]]; })} />
        <p className="mt-5">The two meet at cap ÷ (1 − discount) = {usd(flip)}. Below that, the discount gives the investor the lower price; at or above it, the cap does. The higher the round, the more the cap rewards the SAFE investor for coming in early.</p>
      </Section>
      <Section id="questions" title="Questions">
        <Faq items={faq}>Method: the <a className={link} href="/tools/safe">SAFE converter</a>&apos;s formula; see the <a className={link} href="/methodology#safe">methodology</a> and <a className={link} href="https://www.ycombinator.com/documents">Y Combinator&apos;s SAFE documents and user guide</a>. Published {A.published}. A planning estimate, not legal advice.</Faq>
      </Section>
      <Cta title="Convert your own SAFE" text="Enter the amount, cap, discount and next round valuation, and see what the SAFE converts into and whether the cap or the discount sets it." href="/tools/safe" button="Open the SAFE converter" />
    </ContentPage>
  );
}
