'use client';
// The small parts of the homepage that show the founder's own numbers. Everything around them is server
// HTML (components/sections.tsx, components/passport.tsx); only these hydrate.
import { useMemo } from 'react';
import { cn } from '@/lib/cn';
import { grouped, metrics, nextMoves, pct, SYMBOL, verdict } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { liveValue } from '@/lib/tools';
import { draw, INK } from './ui';

function useMetrics() {
  const { profile, side, ready } = useWorkbench();
  const m = useMemo(() => metrics(profile, side), [profile, side]);
  return { profile, side, m, ready };
}

/** How it works, step 1: the four numbers, each on a ruled line. */
export function FigNumbers() {
  const { profile: p } = useWorkbench();
  const rows: [string, string][] = [
    ['Cash', `${SYMBOL[p.cur]}${grouped(p.cash, p.cur)}`],
    ['Spend / mo', `${SYMBOL[p.cur]}${grouped(p.burn, p.cur)}`],
    ['Revenue / mo', `${SYMBOL[p.cur]}${grouped(p.mrr, p.cur)}`],
    ['Growth', `${pct(p.growth, p.cur)} / mo`],
  ];
  return (
    <svg viewBox="0 0 260 150" className="h-auto w-full" aria-hidden="true">
      {rows.map(([k, v], i) => (
        <g key={k} transform={`translate(0 ${18 + i * 34})`}>
          <text x="0" y="12" className="fill-soft font-mono text-[10px]">{k}</text>
          <text x="260" y="12" textAnchor="end" className="fill-ink font-mono text-[13px]" suppressHydrationWarning>{v}</text>
          <path {...draw(0.1 + i * 0.1, 0.9)} d="M0 22H260" stroke={INK} strokeOpacity="0.35" />
        </g>
      ))}
    </svg>
  );
}

/** How it works, step 2: the cash curve, turning up (alive) or running into zero (dead). */
export function FigVerdict() {
  const { m } = useMetrics();
  const alive = m.alive;
  return (
    <svg viewBox="0 0 260 150" className="h-auto w-full" aria-hidden="true">
      <path {...draw(0, 0.8)} d="M10 128H250" stroke={INK} strokeOpacity="0.5" />
      <path d="M10 128V14" stroke={INK} strokeOpacity="0.2" strokeDasharray="2 4" />
      <path {...draw(0.15, 1.6)} d={alive ? 'M10 30C70 60 110 100 150 104S220 70 250 40' : 'M10 30C80 60 140 100 200 128'} stroke={alive ? '#0b7a4b' : '#c8301e'} strokeWidth="1.75" fill="none" strokeLinecap="round" />
      <text x="250" y="146" textAnchor="end" className="fill-soft font-mono text-[10px]">months →</text>
      <text x="14" y="12" className={cn('font-mono text-[11px]', alive ? 'fill-alive' : 'fill-dead')} suppressHydrationWarning>{verdict(m).title}</text>
    </svg>
  );
}

/** How it works, step 3: today's first move, named. */
export function FirstMove() {
  const { profile, side, m, ready } = useMetrics();
  const first = nextMoves(profile, m, side)[0];
  return (
    <p key={ready ? 'browser' : 'server'} className="mt-2 text-[15px] leading-relaxed text-mute" suppressHydrationWarning>
      {first ? `Today’s first move: ${first.title.toLowerCase()}. Each move opens the tool that fixes it.` : 'Each move opens the tool that fixes it, with your numbers filled in.'}
    </p>
  );
}

/** The grey figure under a tool's name in the ledger, live from the founder's numbers. */
export function ToolValue({ id }: { id: string }) {
  const { profile, m } = useMetrics();
  const v = liveValue(id, profile, m);
  return v ? <span className="mt-0.5 block font-mono text-[11px] text-soft">{v}</span> : null;
}
