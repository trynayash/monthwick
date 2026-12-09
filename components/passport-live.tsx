'use client';
// The passport card and link on the homepage, drawn from the founder's own numbers.
import { useMemo } from 'react';
import { cn } from '@/lib/cn';
import { metrics, money, pct } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { Mark } from './ui';

function slug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'your-startup';
}

export function PassportSlug() {
  const { profile, ready } = useWorkbench();
  return <span key={ready ? 'browser' : 'server'} suppressHydrationWarning>{slug(profile.name)}</span>;
}

export function PassportCard() {
  const { profile: p, side, ready } = useWorkbench();
  const m = useMemo(() => metrics(p, side), [p, side]);
  // Until numbers are added the card claims nothing: dashes, not "$0" and "Cash positive".
  const cells: [string, string][] = [
    ['Monthly revenue', m.empty ? '–' : money(p.mrr, p.cur, true)],
    ['Growth', m.empty ? '–' : `${p.growth >= 0 ? '+' : ''}${pct(p.growth, p.cur)}/mo`],
    ['Paying customers', p.customers > 0 ? Math.round(p.customers).toLocaleString('en-US') : '–'],
    ['Runway', m.empty ? '–' : m.net <= 0 ? 'Cash positive' : Number.isFinite(m.flat) ? `${m.flat.toFixed(1)} months` : '–'],
  ];
  return (
    <article key={ready ? 'browser' : 'server'} className="rounded-xl border border-rule bg-card p-6 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_40px_80px_-50px_rgb(0_0_0/0.35)] sm:p-7" suppressHydrationWarning>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[12px] text-soft">{`${p.stage || 'Startup'} · Startup Passport`}</p>
          <h3 className="mt-2 truncate text-[28px] font-medium tracking-[-0.03em]">{p.name || 'Your startup'}</h3>
          <p className="mt-1 text-[14px] text-mute">{p.oneLiner || 'What you do, in one line'}</p>
        </div>
        {!m.empty && (
          <span className={cn('mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 text-[11.5px] font-medium', m.alive ? 'border-alive/30 text-alive' : 'border-dead/30 text-dead')}>
            <i className="size-1.5 rounded-full bg-current" />{m.alive ? 'Default alive' : 'Default dead'}
          </span>
        )}
      </div>
      <dl className="mt-6 grid grid-cols-2 border-t border-line">
        {cells.map(([k, v], i) => (
          <div key={k} className={cn('border-b border-line py-3.5', i % 2 ? 'pl-4' : 'border-r pr-4')}>
            <dt className="text-[11.5px] text-soft">{k}</dt>
            <dd className="mt-1 font-mono text-[18px] tracking-tight">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex items-center justify-between text-[12px] text-soft">
        <span>Only the numbers you switch on</span>
        <span className="flex items-center gap-1.5 font-medium text-ink"><Mark className="size-4" />Monthwick</span>
      </div>
    </article>
  );
}
