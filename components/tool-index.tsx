'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/cn';
import { metrics } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { CATEGORIES, TOOLS, liveValue, toolHref, type Category } from '@/lib/tools';
import { Arrow, EASE, Live, Reveal } from './ui';

type Filter = Category | 'all';
const TABS: [Filter, string][] = [['all', 'All 24'], ...(Object.entries(CATEGORIES) as [Category, string][])];

/** Every tool, filterable by category or by a word. Tools that can be answered from the four numbers show a live figure. */
export function ToolIndex() {
  const { profile, side } = useWorkbench();
  const m = useMemo(() => metrics(profile, side), [profile, side]);
  const [tab, setTab] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const list = TOOLS.filter(t => (tab === 'all' || t.cat === tab) && (!q || `${t.name} ${t.short} ${t.desc} ${t.keys}`.toLowerCase().includes(q)));

  return (
    <Reveal className="mt-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1 rounded-full bg-mist p-1" role="tablist" aria-label="Tool categories">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn('relative rounded-full px-4 py-1.5 text-sm transition-colors', tab === id ? 'text-white' : 'text-mute hover:text-ink')}>
              {tab === id && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Search tools</span>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="pointer-events-none absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-soft" aria-hidden="true"><circle cx="7" cy="7" r="5" /><path d="m11 11 3.5 3.5" strokeLinecap="round" /></svg>
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search: SAFE, pricing, churn" className="h-10 w-full rounded-full border border-line bg-white pl-9 pr-4 text-sm outline-none transition-colors placeholder:text-soft focus:border-ink/40" />
        </label>
      </div>

      <ul className="mt-6 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map(t => {
            const live = liveValue(t.id, profile, m);
            return (
              <motion.li key={t.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.35, ease: EASE }} className="bg-white">
                <a href={toolHref(t.id)} className="group/tool flex h-full flex-col gap-2 p-5 transition-colors hover:bg-mist">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] text-soft">{t.n} · {CATEGORIES[t.cat]}</span>
                    {live
                      ? <Live className="rounded-full bg-ink px-2 py-0.5 font-mono text-[11px] text-white">{live}</Live>
                      : <Arrow className="text-soft opacity-0 transition-opacity group-hover/tool:opacity-100" />}
                  </div>
                  <h3 className="text-[16px] font-semibold tracking-tight">{t.name}</h3>
                  <p className="text-sm leading-relaxed text-mute">{t.desc}</p>
                </a>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {list.length === 0 && <p className="mt-6 rounded-3xl border border-dashed border-line p-10 text-center text-mute">No tool matches “{query}”. Try “runway”, “SAFE” or “outreach”.</p>}
    </Reveal>
  );
}
