// Homepage sections. Server components: their HTML ships ready and never hydrates. The parts that show the
// founder's own numbers are small client islands (components/home-live.tsx, components/instrument.tsx).
import { cn } from '@/lib/cn';
import { CATEGORIES, TOOLS, toolHref, type Category } from '@/lib/tools';
import { FigNumbers, FigVerdict, FirstMove, ToolValue } from './home-live';
import { Instrument } from './instrument';
import { Arrow, Button, draw, Heading, INK, Item, Label, Reveal, Stagger } from './ui';

/* ---------- Try it ---------- */
export function Try() {
  return (
    <section id="try" className="py-16 sm:py-32">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Reveal><Label>Try it</Label></Reveal>
            <Heading className="mt-5">Your numbers, drawn to scale.</Heading>
          </div>
          <Reveal as="p" delay={0.1} className="max-w-[44ch] text-[17px] leading-relaxed text-mute">
            Type over the sample. The verdict, the chart and the candle above all redraw as you type, and the numbers wait for you in every tool.
          </Reveal>
        </div>
        {/* Grows to full size as it scrolls up the screen (a CSS scroll timeline, globals.css .zoom-in). */}
        <div className="zoom-in mt-14 origin-top">
          <Instrument />
        </div>
      </div>
    </section>
  );
}

/* ---------- How it works ---------- */
function FigMoves() {
  return (
    <svg viewBox="0 0 260 150" className="h-auto w-full" aria-hidden="true">
      {[0, 1, 2].map(i => {
        const d = draw(0.1 + i * 0.15, 0.8);
        return (
          <g key={i} transform={`translate(0 ${22 + i * 42})`}>
            <circle cx="11" cy="0" r="10" fill={i === 0 ? '#ff4f00' : 'none'} stroke={i === 0 ? '#ff4f00' : INK} strokeOpacity={i === 0 ? 1 : 0.4} />
            <text x="11" y="4" textAnchor="middle" className={cn('font-mono text-[10px]', i === 0 ? 'fill-white' : 'fill-mute')}>{i + 1}</text>
            <path {...d} d={`M32 -4H${200 - i * 40}`} stroke={INK} strokeWidth="1.5" strokeOpacity="0.75" strokeLinecap="round" />
            <path {...d} d={`M32 7H${150 - i * 20}`} stroke={INK} strokeOpacity="0.25" strokeLinecap="round" />
            <path {...d} d="M236 0h18m-5 -5 5 5 -5 5" stroke={INK} strokeOpacity="0.5" fill="none" />
          </g>
        );
      })}
    </svg>
  );
}

export function How() {
  const steps = [
    { fig: <FigNumbers />, title: 'Four numbers in', body: <p className="mt-2 text-[15px] leading-relaxed text-mute">Cash, monthly spend, monthly revenue and growth. Add churn, price and your round later, when a tool asks.</p> },
    { fig: <FigVerdict />, title: 'A verdict out', body: <p className="mt-2 text-[15px] leading-relaxed text-mute">Default alive or default dead, after Paul Graham’s test: does revenue pass spend before the cash runs out?</p> },
    { fig: <FigMoves />, title: 'Three moves, ranked', body: <FirstMove /> },
  ];
  return (
    <section id="how" className="py-16 sm:py-32">
      <div className="wrap">
        <Reveal><Label>How it works</Label></Reveal>
        <Heading className="mt-5 max-w-[16ch]">Numbers are not a plan. Moves are.</Heading>
        <ol className="mt-16 grid border-t border-line md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 0.08} className={cn('border-b border-line py-8 md:border-b-0 md:py-10', i > 0 && 'md:border-l md:pl-8', i < 2 && 'md:pr-8')}>
              <span className="font-mono text-[11px] text-soft">0{i + 1}</span>
              <div className="mt-6">{s.fig}</div>
              <h3 className="mt-8 text-[19px] font-medium tracking-[-0.015em]">{s.title}</h3>
              {s.body}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Tools: a ledger, not a bento ---------- */
const ORDER: Category[] = ['money', 'raise', 'grow', 'you'];

export function Tools() {
  return (
    <section id="tools" className="py-16 sm:py-32">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Reveal><Label>The workbench</Label></Reveal>
            <Heading className="mt-5">24 tools. One set of numbers.</Heading>
          </div>
          <Reveal as="p" delay={0.1} className="max-w-[44ch] text-[17px] leading-relaxed text-mute">
            Every tool reads the same profile, so your runway, your round plan and your investor update never disagree. The figures in grey are live from the numbers above.
          </Reveal>
        </div>

        <div className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
          {ORDER.map((cat, ci) => {
            const list = TOOLS.filter(t => t.cat === cat);
            return (
              <div key={cat}>
                <Reveal delay={ci * 0.06} className="flex items-baseline justify-between border-b border-ink pb-3">
                  <h3 className="text-[15px] font-medium">{CATEGORIES[cat]}</h3>
                  <span className="font-mono text-[11px] text-soft">{String(list.length).padStart(2, '0')}</span>
                </Reveal>
                <Stagger as="ul" delay={ci * 0.06}>
                  {list.map((t, i) => (
                    <Item as="li" key={t.id} i={i} className={cn('border-b border-line', i >= 3 && 'max-sm:hidden')}>
                      <a href={toolHref(t.id)} title={t.desc} className="group/row flex items-center gap-3 py-3 text-[14.5px] transition-colors hover:text-ink">
                        <span className="w-5 font-mono text-[10.5px] text-soft">{t.n}</span>
                        <span className="min-w-0 flex-1 transition-transform duration-300 ease-out-expo group-hover/row:translate-x-1">
                          <span className="block text-ink/85 group-hover/row:text-ink">{t.short}</span>
                          <ToolValue id={t.id} />
                        </span>
                        <svg viewBox="0 0 16 16" className="size-3 shrink-0 text-soft opacity-0 transition-opacity group-hover/row:opacity-100" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" /></svg>
                      </a>
                    </Item>
                  ))}
                </Stagger>
              </div>
            );
          })}
        </div>

        <a href="/tools" className="mt-6 inline-flex items-center gap-2 py-2 text-[15px] font-medium text-ink underline decoration-rule underline-offset-4 sm:hidden">See all 24 tools <Arrow /></a>

        <Reveal className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button href="/app" data-cta="tools">Open the workbench <Arrow /></Button>
          <span className="text-[14px] text-soft">Built on published work: Paul Graham, David Sacks, Christoph Janz, Y Combinator’s post-money SAFE.</span>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- For companies: sponsor and services, each with its own page ---------- */
const OFFERS = [
  { id: 'sponsor', href: '/sponsors', kind: 'Sponsors', title: 'Put your name beside the tool your buyer already uses.', meta: 'From $149 a month · one sponsor per slot · clearly labelled' },
  { id: 'work', href: '/work', kind: 'Work with us', title: 'Fundraise prep, runway rescue, launch week.', meta: 'Hands-on work for a few founders each month' },
] as const;

export function Companies() {
  return (
    <section className="py-16 sm:py-32">
      <div className="wrap">
        <Reveal><Label>For companies</Label></Reveal>
        <ul className="mt-10 border-t border-ink">
          {OFFERS.map((o, i) => (
            <Reveal as="li" key={o.id} delay={i * 0.08} className="border-b border-line">
              <a id={o.id} href={o.href} className="group/btn grid scroll-mt-28 gap-3 py-8 transition-colors sm:grid-cols-[180px_1fr_auto] sm:items-center sm:gap-8 sm:py-10">
                <span className="text-[14px] text-mute">{o.kind}</span>
                <span>
                  <span className="block text-[clamp(22px,2.6vw,32px)] font-medium leading-tight tracking-[-0.025em] transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-1.5">{o.title}</span>
                  <span className="mt-2 block text-[14px] text-soft">{o.meta}</span>
                </span>
                <span className="grid size-11 place-items-center rounded-full border border-rule transition-colors group-hover/btn:border-ink group-hover/btn:bg-ink group-hover/btn:text-paper">
                  <Arrow />
                </span>
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
