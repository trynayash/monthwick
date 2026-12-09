// The small parts of the homepage that show the founder's own numbers. Server HTML for the empty profile;
// the homepage's script (lib/home/main.ts) fills them in through their data-h hooks.
import { cn } from '@/lib/cn';
import { howView } from '@/lib/home-view';
import { BLANK, BLANK_SIDE } from '@/lib/model';
import { draw, INK } from './ui';

const START = howView(BLANK, BLANK_SIDE);

/** How it works, step 1: the four numbers, each on a ruled line. */
export function FigNumbers() {
  return (
    <svg viewBox="0 0 260 150" className="h-auto w-full" aria-hidden="true">
      {START.numbers.map(([k, v], i) => (
        <g key={k} transform={`translate(0 ${18 + i * 34})`}>
          <text x="0" y="12" className="fill-soft font-mono text-[10px]">{k}</text>
          <text x="260" y="12" textAnchor="end" className="fill-ink font-mono text-[13px]" data-h="how-number">{v}</text>
          <path {...draw(0.1 + i * 0.1, 0.9)} d="M0 22H260" stroke={INK} strokeOpacity="0.35" />
        </g>
      ))}
    </svg>
  );
}

/** How it works, step 2: the cash curve, turning up (alive) or running into zero (dead). */
export function FigVerdict() {
  return (
    <svg viewBox="0 0 260 150" className="h-auto w-full" aria-hidden="true">
      <path {...draw(0, 0.8)} d="M10 128H250" stroke={INK} strokeOpacity="0.5" />
      <path d="M10 128V14" stroke={INK} strokeOpacity="0.2" strokeDasharray="2 4" />
      <path {...draw(0.15, 1.6)} d={START.curve} stroke={START.alive ? '#0b7a4b' : '#c8301e'} strokeWidth="1.75" fill="none" strokeLinecap="round" data-h="how-curve" />
      <text x="250" y="146" textAnchor="end" className="fill-soft font-mono text-[10px]">months →</text>
      <text x="14" y="12" className={cn('font-mono text-[11px]', START.alive ? 'fill-alive' : 'fill-dead')} data-h="how-verdict">{START.verdict}</text>
    </svg>
  );
}

/** How it works, step 3: today's first move, named. */
export function FirstMove() {
  return <p className="mt-2 text-[15px] leading-relaxed text-mute" data-h="how-move">{START.firstMove}</p>;
}

/** The grey figure under a tool's name in the ledger, live from the founder's numbers. */
export function ToolValue({ id }: { id: string }) {
  const v = START.tools[id];
  return <span className="mt-0.5 block font-mono text-[11px] text-soft" data-tool={id} hidden={!v}>{v ?? ''}</span>;
}
