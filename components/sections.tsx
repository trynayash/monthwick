'use client';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useMemo, useRef } from 'react';
import { track } from '@/lib/api';
import { cn } from '@/lib/cn';
import { grouped, metrics, nextMoves, pct, SYMBOL, verdict } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { CATEGORIES, liveValue, TOOLS, toolHref, type Category } from '@/lib/tools';
import { Instrument } from './instrument';
import { Arrow, Button, EASE, Heading, INK, Label, Live, Reveal, useDraw } from './ui';

/* ---------- Try it ---------- */
export function Try() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 35%'] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [60, 0]);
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
        <motion.div ref={ref} style={reduce ? undefined : { scale, y }} className="mt-14 origin-top">
          <Instrument />
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- How it works ---------- */
function FigNumbers() {
  const { profile: p } = useWorkbench();
  const rows: [string, string][] = [
    ['Cash', `${SYMBOL[p.cur]}${grouped(p.cash, p.cur)}`],
    ['Spend / mo', `${SYMBOL[p.cur]}${grouped(p.burn, p.cur)}`],
    ['Revenue / mo', `${SYMBOL[p.cur]}${grouped(p.mrr, p.cur)}`],
    ['Growth', `${pct(p.growth, p.cur)} / mo`],
  ];
  const d0 = useDraw(0.1, 0.9), d1 = useDraw(0.2, 0.9), d2 = useDraw(0.3, 0.9), d3 = useDraw(0.4, 0.9);
  const draws = [d0, d1, d2, d3];
  return (
    <svg viewBox="0 0 260 150" className="h-auto w-full" aria-hidden="true">
      {rows.map(([k, v], i) => (
        <g key={k} transform={`translate(0 ${18 + i * 34})`}>
          <text x="0" y="12" className="fill-soft font-mono text-[10px]">{k}</text>
          <text x="260" y="12" textAnchor="end" className="fill-ink font-mono text-[13px]" suppressHydrationWarning>{v}</text>
          <motion.path {...draws[i]} d="M0 22H260" stroke={INK} strokeOpacity="0.35" />
        </g>
      ))}
    </svg>
  );
}

function FigVerdict() {
  const { profile, side } = useWorkbench();
  const m = useMemo(() => metrics(profile, side), [profile, side]);
  const alive = m.alive;
  const curve = alive ? 'M10 30C70 60 110 100 150 104S220 70 250 40' : 'M10 30C80 60 140 100 200 128';
  const draw = useDraw(0.15, 1.6), axis = useDraw(0, 0.8);
  return (
    <svg viewBox="0 0 260 150" className="h-auto w-full" aria-hidden="true">
      <motion.path {...axis} d="M10 128H250" stroke={INK} strokeOpacity="0.5" />
      <motion.path {...axis} d="M10 128V14" stroke={INK} strokeOpacity="0.2" strokeDasharray="2 4" />
      <motion.path {...draw} d={curve} stroke={alive ? '#0b7a4b' : '#c8301e'} strokeWidth="1.75" fill="none" strokeLinecap="round" />
      <text x="250" y="146" textAnchor="end" className="fill-soft font-mono text-[10px]">months →</text>
      <text x="14" y="12" className={cn('font-mono text-[11px]', alive ? 'fill-alive' : 'fill-dead')} suppressHydrationWarning>{verdict(m).title}</text>
    </svg>
  );
}

function FigMoves() {
  const d = [useDraw(0.1, 0.8), useDraw(0.25, 0.8), useDraw(0.4, 0.8)];
  return (
    <svg viewBox="0 0 260 150" className="h-auto w-full" aria-hidden="true">
      {[0, 1, 2].map(i => (
        <g key={i} transform={`translate(0 ${22 + i * 42})`}>
          <circle cx="11" cy="0" r="10" fill={i === 0 ? '#ff4f00' : 'none'} stroke={i === 0 ? '#ff4f00' : INK} strokeOpacity={i === 0 ? 1 : 0.4} />
          <text x="11" y="4" textAnchor="middle" className={cn('font-mono text-[10px]', i === 0 ? 'fill-white' : 'fill-mute')}>{i + 1}</text>
          <motion.path {...d[i]} d={`M32 -4H${200 - i * 40}`} stroke={INK} strokeWidth="1.5" strokeOpacity="0.75" strokeLinecap="round" />
          <motion.path {...d[i]} d={`M32 7H${150 - i * 20}`} stroke={INK} strokeOpacity="0.25" strokeLinecap="round" />
          <motion.path {...d[i]} d="M236 0h18m-5 -5 5 5 -5 5" stroke={INK} strokeOpacity="0.5" fill="none" />
        </g>
      ))}
    </svg>
  );
}

export function How() {
  const { profile, side } = useWorkbench();
  const m = useMemo(() => metrics(profile, side), [profile, side]);
  const first = nextMoves(profile, m, side)[0];
  const steps = [
    { fig: <FigNumbers />, title: 'Four numbers in', body: 'Cash, monthly spend, monthly revenue and growth. Add churn, price and your round later, when a tool asks.' },
    { fig: <FigVerdict />, title: 'A verdict out', body: 'Default alive or default dead, after Paul Graham’s test: does revenue pass spend before the cash runs out?' },
    { fig: <FigMoves />, title: 'Three moves, ranked', body: first ? `Today’s first move: ${first.title.toLowerCase()}. Each move opens the tool that fixes it.` : 'Each move opens the tool that fixes it, with your numbers filled in.' },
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
              <Live as="p" className="mt-2 text-[15px] leading-relaxed text-mute">{s.body}</Live>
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
  const { profile, side } = useWorkbench();
  const m = useMemo(() => metrics(profile, side), [profile, side]);
  const reduce = useReducedMotion();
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
                <ul>
                  {list.map((t, i) => {
                    const v = liveValue(t.id, profile, m);
                    return (
                      <motion.li
                        key={t.id}
                        initial={reduce ? false : { opacity: 0, x: -8 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                        transition={{ duration: 0.6, delay: ci * 0.06 + i * 0.045, ease: EASE }}
                        className={cn('border-b border-line', i >= 3 && 'max-sm:hidden')}
                      >
                        <a href={toolHref(t.id)} title={t.desc} className="group/row flex items-center gap-3 py-3 text-[14.5px] transition-colors hover:text-ink">
                          <span className="w-5 font-mono text-[10.5px] text-soft">{t.n}</span>
                          <span className="min-w-0 flex-1 transition-transform duration-300 ease-out-expo group-hover/row:translate-x-1">
                            <span className="block text-ink/85 group-hover/row:text-ink">{t.short}</span>
                            {v && <Live as="span" className="mt-0.5 block font-mono text-[11px] text-soft">{v}</Live>}
                          </span>
                          <svg viewBox="0 0 16 16" className="size-3 shrink-0 text-soft opacity-0 transition-opacity group-hover/row:opacity-100" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" /></svg>
                        </a>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>

        <a href="/tools" className="mt-6 inline-flex items-center gap-2 py-2 text-[15px] font-medium text-ink underline decoration-rule underline-offset-4 sm:hidden">See all 24 tools <Arrow /></a>

        <Reveal className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button href="/app" onClick={() => track('cta', 'tools')}>Open the workbench <Arrow /></Button>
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
