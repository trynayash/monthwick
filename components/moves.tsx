'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo } from 'react';
import { healthLabel, metrics, nextMoves } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { toolHref } from '@/lib/tools';
import { Arrow, EASE, Eyebrow, Live, Reveal, Spotlight } from './ui';

const STEPS: [string, string][] = [
  ['Reads twelve numbers', 'Cash, spend, revenue, growth, churn, acquisition cost, margin and the round you plan.'],
  ['Checks them against known bars', 'Default alive, burn multiple under 2×, lifetime value over 3× acquisition cost, payback under 12 months.'],
  ['Ranks three moves', 'Each one opens the tool that fixes it, with your numbers already filled in.'],
];

export function Steps({ items, dark = false }: { items: readonly (readonly [string, string])[]; dark?: boolean }) {
  return (
    <ol className="mt-10 space-y-6">
      {items.map(([title, text], i) => (
        <li key={title} className="flex gap-5">
          <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</span>
          <div className={dark ? 'border-l border-white/15 pl-5' : 'border-l border-line pl-5'}>
            <b className="block text-[16px] font-semibold tracking-tight">{title}</b>
            <p className={dark ? 'mt-1 text-[15px] leading-relaxed text-white/60' : 'mt-1 text-[15px] leading-relaxed text-mute'}>{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function HealthRing({ score }: { score: number }) {
  const R = 20, C = 2 * Math.PI * R;
  const color = score >= 60 ? '#0b7a4b' : score >= 40 ? '#ff4f00' : '#d42e1c';
  return (
    <span className="relative grid size-14 place-items-center">
      <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="24" cy="24" r={R} fill="none" stroke="#e7e5df" strokeWidth="3.5" />
        <motion.circle cx="24" cy="24" r={R} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={C} initial={false} animate={{ strokeDashoffset: C * (1 - score / 100) }} transition={{ duration: 0.8, ease: EASE }} />
      </svg>
      <Live className="font-mono text-sm font-medium">{score}</Live>
    </span>
  );
}

export function Moves() {
  const { profile, side, sample } = useWorkbench();
  const m = useMemo(() => metrics(profile, side), [profile, side]);
  const moves = useMemo(() => nextMoves(profile, m, side), [profile, m, side]);
  return (
    <section id="moves" className="py-24 sm:py-32">
      <div className="wrap grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <Eyebrow>02 · Next moves</Eyebrow>
          <h2 className="mt-5 text-[clamp(30px,4.4vw,54px)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance">Numbers are not a plan. <span className="text-soft">Next moves are.</span></h2>
          <p className="mt-5 max-w-[48ch] text-[17px] leading-relaxed text-mute">Monthwick reads your profile the way an experienced investor would, and ranks what to do this week. Fix default dead first, then the raise date, then efficiency.</p>
          <Steps items={STEPS} />
        </Reveal>

        <Reveal delay={0.1}>
          <Spotlight className="rounded-[28px] border border-line bg-mist p-2 shadow-[0_40px_80px_-50px_rgb(10_10_11/0.4)]">
            <div className="flex items-center gap-2 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.1em] text-soft">
              <span className="flex gap-1.5" aria-hidden="true"><i className="size-2.5 rounded-full bg-line" /><i className="size-2.5 rounded-full bg-line" /><i className="size-2.5 rounded-full bg-line" /></span>
              <span className="ml-2">Workbench /</span>
              <Live className="text-ink">{sample ? 'Counterly' : profile.name || 'Your startup'}</Live>
            </div>
            <div className="rounded-[22px] border border-line bg-white p-5 sm:p-6">
              <div className="flex items-center gap-4 border-b border-line pb-5">
                <HealthRing score={m.health} />
                <div>
                  <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-soft">Company health</div>
                  <Live as="div" className="text-lg font-semibold tracking-tight">{m.empty ? 'Add your numbers' : healthLabel(m.health)}</Live>
                </div>
              </div>
              <ol className="mt-2">
                <AnimatePresence mode="popLayout" initial={false}>
                  {moves.map((mv, i) => (
                    <motion.li key={mv.title} layout initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.4, ease: EASE }}>
                      <a href={toolHref(mv.tool)} className="group/mv flex gap-4 rounded-2xl p-3 transition-colors hover:bg-mist">
                        <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full font-mono text-[11px] ${mv.urgent ? 'bg-accent text-white' : 'bg-mist text-mute'}`}>{i + 1}</span>
                        <span className="min-w-0 flex-1">
                          <Live as="b" className="block text-[15px] font-semibold tracking-tight">{mv.title}</Live>
                          <Live as="span" className="mt-0.5 block text-[13.5px] leading-relaxed text-mute">{mv.detail}</Live>
                        </span>
                        <Arrow className="mt-1.5 shrink-0 text-soft opacity-0 transition-opacity group-hover/mv:opacity-100" />
                      </a>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ol>
            </div>
          </Spotlight>
        </Reveal>
      </div>
    </section>
  );
}
