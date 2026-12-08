'use client';
import { useMemo } from 'react';
import { cn } from '@/lib/cn';
import { burnBand, clamp, metrics, money, monthsShort, pct, round, verdict, type Metrics, type Profile } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { toolHref } from '@/lib/tools';
import { Arrow, Live, Reveal, Spotlight } from './ui';

function Card({ id, label, title, className, children, delay = 0 }: { id: string; label: string; title: string; className?: string; children: React.ReactNode; delay?: number }) {
  return (
    <Reveal delay={delay} className={className}>
      <Spotlight as="a" href={toolHref(id)} className="group/card flex h-full min-h-[270px] flex-col rounded-3xl border border-line bg-white p-6 transition-[border-color,box-shadow,transform] duration-500 ease-out-expo hover:-translate-y-1 hover:border-ink/20 hover:shadow-[0_30px_60px_-30px_rgb(10_10_11/0.3)]">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-soft">{label}</span>
          <span className="grid size-7 place-items-center rounded-full bg-mist text-mute transition-colors group-hover/card:bg-ink group-hover/card:text-white"><Arrow className="-rotate-45 group-hover/card:rotate-0" /></span>
        </div>
        <div className="mt-auto pt-6">{children}</div>
        <h3 className="mt-5 text-[17px] font-semibold tracking-tight">{title}</h3>
      </Spotlight>
    </Reveal>
  );
}

/** Revenue climbing towards a flat line of spend: the picture of "default alive". */
function Crossover({ p, m }: { p: Profile; m: Metrics }) {
  const N = 30, W = 300, H = 110;
  const horizon = clamp(Math.ceil((m.s.profit ?? 18) * 1.4), 12, 60);
  const top = Math.max(p.burn, (m.s.pts[horizon]?.r ?? p.mrr), 1) * 1.08;
  const X = (i: number) => (i / N) * W, Y = (v: number) => H - (Math.min(v, top) / top) * H;
  const rev = Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * horizon; return `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p.mrr * (1 + m.g) ** t).toFixed(1)}`; }).join(' ');
  const tone = m.alive ? '#0b7a4b' : '#d42e1c';
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible" aria-hidden="true">
      <line x1="0" x2={W} y1={Y(p.burn)} y2={Y(p.burn)} stroke="#0a0a0b" strokeDasharray="3 5" strokeOpacity="0.45" />
      <text x={W} y={Y(p.burn) - 7} textAnchor="end" className="fill-mute font-mono text-[10px]">spend</text>
      <path d={rev} fill="none" stroke={tone} strokeWidth="2.25" strokeLinecap="round" />
      <text x="0" y={Y(p.mrr) - 8} className="font-mono text-[10px]" fill={tone}>revenue</text>
    </svg>
  );
}

export function Bento() {
  const { profile: p, side } = useWorkbench();
  const m = useMemo(() => metrics(p, side), [p, side]);
  const v = verdict(m), r = round(p), c = p.cur;
  const bmPos = m.net <= 0 ? 0 : Number.isFinite(m.bm) ? clamp(m.bm / 4, 0, 1) : 1;
  const parts: [string, number, string][] = [['Founders', r.founders, 'bg-ink'], ['Pool', r.pool, 'bg-mute'], ['Others', r.others, 'bg-soft'], ['New investors', r.investors, 'bg-accent']];
  const runwayPts = useMemo(() => {
    const n = clamp(Math.ceil(Number.isFinite(m.flat) ? m.flat : 12), 2, 36);
    return Array.from({ length: n + 1 }, (_, i) => Math.max(0, p.cash - m.net * i));
  }, [m.flat, m.net, p.cash]);
  const peak = Math.max(...runwayPts, 1);

  return (
    <div className="mt-14 grid gap-4 md:grid-cols-6">
      <Card id="runway" label="Money · 01" title="Runway and zero-cash date" className="md:col-span-4">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <Live as="div" className="font-mono text-[clamp(40px,5vw,64px)] font-medium leading-none tracking-[-0.04em]">{m.empty ? '–' : m.net <= 0 ? 'No limit' : monthsShort(m.flat)}</Live>
            <Live as="p" className="mt-2 text-sm text-mute">{m.net <= 0 ? 'Revenue covers spend.' : `${money(m.net, c, true)} net burn a month, at flat revenue.`}</Live>
          </div>
          <div className="flex h-24 min-w-[220px] flex-1 items-end gap-[3px]" aria-hidden="true">
            {runwayPts.map((v2, i) => (
              <span key={i} className={cn('flex-1 rounded-t-sm transition-[height] duration-500 ease-out-expo', i === runwayPts.length - 1 ? 'bg-dead' : 'bg-ink')} style={{ height: `${Math.max(3, (v2 / peak) * 100)}%`, opacity: 0.25 + 0.75 * (v2 / peak) }} />
            ))}
          </div>
        </div>
      </Card>

      <Card id="alive" label="Money · 02" title="Default alive check" className="md:col-span-2" delay={0.08}>
        <Crossover p={p} m={m} />
        <Live as="div" className={cn('mt-4 text-2xl font-semibold tracking-tight', v.tone === 'alive' ? 'text-alive' : v.tone === 'dead' ? 'text-dead' : 'text-soft')}>{v.title}</Live>
      </Card>

      <Card id="dilution" label="Fundraising · 09" title="Round planner" className="md:col-span-2" delay={0.04}>
        <Live as="div" className="font-mono text-4xl font-medium tracking-[-0.03em]">{pct(r.founders * 100, c)}</Live>
        <p className="mt-1.5 text-sm text-mute">founders own after the round</p>
        <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-mist" aria-hidden="true">
          {parts.map(([name, share, color]) => <span key={name} className={cn('transition-[width] duration-500 ease-out-expo', color)} style={{ width: `${share * 100}%` }} />)}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-mute">
          {parts.filter(x => x[1] > 0.001).map(([name, share, color]) => <li key={name} className="flex items-center gap-1.5"><i className={cn('size-2 rounded-sm', color)} />{name} {pct(share * 100, c, 0)}</li>)}
        </ul>
      </Card>

      <Card id="burnmult" label="Money · 04" title="Burn multiple" className="md:col-span-2" delay={0.1}>
        <Live as="div" className="font-mono text-4xl font-medium tracking-[-0.03em]">{m.empty ? '–' : m.net <= 0 ? '0×' : Number.isFinite(m.bm) ? `${m.bm.toFixed(1)}×` : '∞'}</Live>
        <Live as="p" className="mt-1.5 text-sm text-mute">{m.empty ? 'cash burned per unit of new revenue' : `${burnBand(m.bm)}. Cash burned per unit of new annual revenue.`}</Live>
        <div className="relative mt-5 h-3 rounded-full bg-[linear-gradient(to_right,#0b7a4b_0%,#0b7a4b_25%,#9fbf4d_45%,#ffb347_62%,#d42e1c_85%)]" aria-hidden="true">
          <span className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-ink shadow transition-[left] duration-500 ease-out-expo" style={{ left: `${bmPos * 100}%` }} />
        </div>
        <div className="mt-2 flex justify-between font-mono text-[10px] text-soft" aria-hidden="true"><span>0×</span><span>1×</span><span>2×</span><span>3×</span><span>4×+</span></div>
      </Card>

      <Reveal delay={0.16} className="md:col-span-2">
        <div className="relative flex h-full min-h-[270px] flex-col overflow-hidden rounded-3xl bg-night p-6 text-white">
          <div aria-hidden="true" className="dot-grid absolute inset-0 text-white opacity-30 [mask-image:radial-gradient(circle_at_80%_10%,#000,transparent_70%)]" />
          <span className="relative font-mono text-[10.5px] uppercase tracking-[0.12em] text-white/50">Private by default</span>
          <div className="relative mt-auto">
            <svg viewBox="0 0 48 48" className="size-12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <rect x="6" y="9" width="36" height="26" rx="4" /><path d="M18 41h12M24 35v6" strokeLinecap="round" />
              <rect x="18" y="20" width="12" height="9" rx="2" className="fill-accent stroke-accent" /><path d="M20.5 20v-2.5a3.5 3.5 0 0 1 7 0V20" className="stroke-accent" />
            </svg>
            <h3 className="mt-5 text-[17px] font-semibold tracking-tight">Your numbers stay in this browser</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/60">No account, no upload. Nothing leaves this device unless you publish a Startup Passport, and then only the numbers you switch on.</p>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
