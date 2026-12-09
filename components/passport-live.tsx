// The passport card and link on the homepage, drawn from the founder's own numbers. Server HTML for the empty
// profile; the homepage's script (lib/home/main.ts) fills them in through their data-h hooks.
import { cn } from '@/lib/cn';
import { passportView } from '@/lib/home-view';
import { BLANK, BLANK_SIDE } from '@/lib/model';
import { Mark } from './ui';

const START = passportView(BLANK, BLANK_SIDE);

export function PassportSlug() {
  return <span data-h="slug">{START.slug}</span>;
}

export function PassportCard() {
  return (
    <article data-h="passport" className="rounded-xl border border-rule bg-card p-6 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_40px_80px_-50px_rgb(0_0_0/0.35)] sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[12px] text-soft" data-h="kicker">{START.kicker}</p>
          <h3 className="mt-2 truncate text-[28px] font-medium tracking-[-0.03em]" data-h="name">{START.name}</h3>
          <p className="mt-1 text-[14px] text-mute" data-h="line">{START.line}</p>
        </div>
        <span data-h="badge" hidden={!START.badge} className={cn('mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 text-[11.5px] font-medium', START.alive ? 'border-alive/30 text-alive' : 'border-dead/30 text-dead')}>
          <i className="size-1.5 rounded-full bg-current" /><span data-h="badge-text">{START.badge ?? ''}</span>
        </span>
      </div>
      <dl className="mt-6 grid grid-cols-2 border-t border-line">
        {START.cells.map(([k, v], i) => (
          <div key={k} className={cn('border-b border-line py-3.5', i % 2 ? 'pl-4' : 'border-r pr-4')}>
            <dt className="text-[11.5px] text-soft">{k}</dt>
            <dd className="mt-1 font-mono text-[18px] tracking-tight" data-h="cell">{v}</dd>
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
