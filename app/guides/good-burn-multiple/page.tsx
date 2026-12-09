import { ContentPage, Cta, Faq, Hero, Rows, Section, Table, Toc, link } from '@/components/content';
import { article, articleLd, articleMetadata } from '@/lib/articles';
import { burnBand } from '@/lib/model';
import { BURN, burnMultiple, newMrrFor } from '@/lib/research';

const A = article('/guides/good-burn-multiple');
export const metadata = articleMetadata(A);

const usd = (v: number) => `$${Math.round(v).toLocaleString('en-US')}`;
const k = (v: number) => `$${+(v / 1000).toFixed(1)}k`;
const x = (v: number) => (Number.isFinite(v) ? `${v.toFixed(1)}×` : '∞');

export default function Page() {
  const ex = BURN.example, exBm = burnMultiple(ex.burn, ex.added);
  const exGood = newMrrFor(ex.burn, 2), exGreat = newMrrFor(ex.burn, 1.5);
  const faq: [string, string][] = [
    ['What is a good burn multiple?', 'In David Sacks\'s bands (2020): under 1× is amazing, 1× to 1.5× great, 1.5× to 2× good, 2× to 3× suspect and 3× or more bad. Very early companies often run higher while revenue is small.'],
    ['How do you calculate burn multiple?', `Net burn divided by net new annual recurring revenue over the same period. Monthly: net burn ÷ (net new MRR × 12). ${usd(ex.burn)} of net burn and ${usd(ex.added)} of new MRR is ${x(exBm)}.`],
    ['How much new revenue do I need for a good burn multiple?', `Net new MRR a month = net burn ÷ (12 × target multiple). At ${usd(ex.burn)} of net burn, a 2× multiple needs ${usd(exGood)} of new MRR a month and 1.5× needs ${usd(exGreat)}.`],
    ['Is a higher or lower burn multiple better?', 'Lower. It counts dollars burned per dollar of new ARR, so less burn for the same growth, or more growth for the same burn, both bring it down. With no net burn the company is profitable and the multiple is 0.'],
    ['Should I measure it monthly or quarterly?', 'Quarterly or trailing three months is steadier: one big contract or one quiet month swings a monthly figure. Monthwick\'s calculator uses one month so it works from four numbers; average a few months for a fair read.'],
  ];
  return (
    <ContentPage jsonLd={articleLd(A, faq)}>
      <Hero crumbs={[['Monthwick', '/'], ['Guides', '/guides'], [A.short]]} label="Guide · Original analysis" title="What is a good burn multiple?">
        <p><b className="font-medium text-ink">Burn multiple is net burn divided by net new annual recurring revenue: how many dollars you burn to add one dollar of ARR.</b> In David Sacks&apos;s bands, under 1× is amazing, up to 2× is good and 3× or more is bad.</p>
        <p>Turned around, it tells you how much new revenue your burn has to buy. At {usd(ex.burn)} a month of net burn, a good multiple of 2× means adding {usd(exGood)} of new MRR every month.</p>
      </Hero>
      <Toc items={[['formula', 'The formula'], ['bands', 'The bands'], ['needed', 'New MRR needed'], ['table', 'Burn multiple table'], ['questions', 'Questions']]} />
      <Section id="formula" title="The formula" intro={<>As in the <a className={link} href="/tools/burnmult">burn multiple calculator</a>.</>}>
        <Rows rows={[
          ['Net burn', 'monthly spending − monthly revenue'],
          ['Net new ARR', 'new monthly recurring revenue added in the period × 12'],
          ['Burn multiple', 'net burn ÷ net new ARR'],
          ['New MRR needed', 'net burn ÷ (12 × target multiple)'],
        ]} />
      </Section>
      <Section id="bands" title="The bands" intro={<>David Sacks, <a className={link} href="https://sacks.substack.com">&ldquo;The Burn Multiple&rdquo;</a> (2020).</>}>
        <Rows rows={[['Under 1×', 'Amazing'], ['1× to 1.5×', 'Great'], ['1.5× to 2×', 'Good'], ['2× to 3×', 'Suspect'], ['3× or more', 'Bad']]} />
        <p className="mt-5">Sacks wrote with venture-backed software companies in mind. When revenue is still small, even modest burn gives a high multiple, so early on read the direction month to month rather than the band.</p>
      </Section>
      <Section id="needed" title="New MRR you need each month, by net burn" intro="To land at the top edge of each band.">
        <Table caption="Net new monthly recurring revenue needed each month"
          head={['Net burn a month', ...BURN.bands.map(([m, n]) => `${m}× (${n.toLowerCase()})`)]}
          rows={BURN.burns.map(b => [k(b), ...BURN.bands.map(([m]) => k(newMrrFor(b, m)))] as [string, ...string[]])}
          mark={[BURN.burns.indexOf(ex.burn as 100_000), 2]} note="The example in the opening" min={600} />
        <p className="mt-5">Each row scales with burn: double the burn and the new revenue it has to buy doubles too. That is the point of the measure: spending more is fine only if new revenue keeps pace.</p>
      </Section>
      <Section id="table" title="Burn multiple by net burn and new MRR" intro="Band names follow Sacks.">
        <Table caption="Burn multiple, from net burn and net new MRR added in the month"
          head={['Net burn a month', ...BURN.added.map(a => `+${k(a)} MRR`)]}
          rows={BURN.burns.map(b => [k(b), ...BURN.added.map(a => { const v = burnMultiple(b, a); return `${x(v)} ${burnBand(v).toLowerCase()}`; })] as [string, ...string[]])}
          mark={[BURN.burns.indexOf(ex.burn as 100_000), BURN.added.indexOf(ex.added as 5_000)]} note="The worked example" min={640} />
        <p className="mt-5">Worked example: {usd(ex.burn)} of net burn and {usd(ex.added)} of new MRR is {usd(ex.added * 12)} of new ARR, a burn multiple of {x(exBm)}: {burnBand(exBm).toLowerCase()}. Reaching 1.5× at the same burn takes {usd(exGreat)} of new MRR a month; cutting burn to {usd(ex.added * 12 * 1.5)} at the same growth gets there too.</p>
      </Section>
      <Section id="questions" title="Questions">
        <Faq items={faq}>Method: the <a className={link} href="/tools/burnmult">burn multiple calculator</a>&apos;s formula; see the <a className={link} href="/methodology#burnmult">methodology</a> and the <a className={link} href="/glossary#burn-multiple">glossary</a>. Published {A.published}. A planning estimate, not financial advice.</Faq>
      </Section>
      <Cta title="Find your burn multiple" text="The calculator takes your spending, revenue and growth, shows your burn multiple and its band, and connects to your runway and default alive check." href="/tools/burnmult" button="Open the burn multiple calculator" />
    </ContentPage>
  );
}
