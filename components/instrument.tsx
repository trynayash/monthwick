'use client';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { useId, useMemo, useRef, useState } from 'react';
import { track } from '@/lib/api';
import { cn } from '@/lib/cn';
import {
  CURRENCIES, SAMPLE, SYMBOL, addMonths, calendarMonth, fullDate, grouped, metrics, monthYear, num, summary, verdict,
  type Currency, type Metrics, type Profile,
} from '@/lib/model';
import { loadSample, setCurrency, setNumber, startBlank, useWorkbench, type NumberField } from '@/lib/store';
import { openShare } from './share-dialog';
import { Arrow, Button, EASE, Live, Ticker } from './ui';

const FIELDS: { key: NumberField; label: string; hint: string; max: number; step: number; unit: 'money' | 'pct' }[] = [
  { key: 'cash', label: 'Cash in bank', hint: 'In the account today', max: 1_000_000, step: 5_000, unit: 'money' },
  { key: 'burn', label: 'Monthly spend', hint: 'Everything going out', max: 150_000, step: 1_000, unit: 'money' },
  { key: 'mrr', label: 'Monthly revenue', hint: 'From customers', max: 150_000, step: 500, unit: 'money' },
  { key: 'growth', label: 'Revenue growth', hint: 'Month over month', max: 30, step: 0.5, unit: 'pct' },
];
const SCALE: Record<Currency, number> = { USD: 1, EUR: 1, GBP: 1, INR: 80 };

function Field({ field, profile }: { field: (typeof FIELDS)[number]; profile: Profile }) {
  const id = useId();
  const value = profile[field.key];
  const [draft, setDraft] = useState<string | null>(null);
  const scale = field.unit === 'money' ? SCALE[profile.cur] : 1;
  const max = field.max * scale;
  const fill = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="flex flex-1 flex-col justify-center border-b border-line px-5 py-4 transition-[background-color,box-shadow] duration-200 last:border-b-0 focus-within:bg-paper focus-within:shadow-[inset_2px_0_0_var(--color-ink)] sm:px-6">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="whitespace-nowrap text-[13px] font-medium text-ink">{field.label}</label>
        <span id={`${id}-hint`} className="hidden whitespace-nowrap text-xs text-soft sm:block">{field.hint}</span>
      </div>
      <div className="mt-1.5 flex items-baseline gap-1 font-mono">
        {field.unit === 'money' && <Live className="text-xl text-soft">{SYMBOL[profile.cur]}</Live>}
        <input
          id={id}
          aria-describedby={`${id}-hint`}
          inputMode="decimal"
          autoComplete="off"
          className="tnum w-full min-w-0 bg-transparent text-[26px] font-medium tracking-tight text-ink outline-none placeholder:text-soft"
          value={draft ?? grouped(value, profile.cur)}
          placeholder="0"
          suppressHydrationWarning
          onFocus={e => { const start = value ? String(value) : ''; setDraft(start); const el = e.target; requestAnimationFrame(() => { if (el.value === start) el.select(); }); }}
          onChange={e => { setDraft(e.target.value); setNumber(field.key, num(e.target.value)); }}
          onBlur={() => setDraft(null)}
        />
        {field.unit === 'pct' && <span className="shrink-0 text-sm text-soft">% / mo</span>}
      </div>
      <input
        type="range" className="slider mt-1" aria-hidden="true" tabIndex={-1}
        min={0} max={max} step={field.step * scale} value={Math.min(value, max)}
        style={{ ['--fill' as string]: `${fill}%` }}
        suppressHydrationWarning
        onChange={e => setNumber(field.key, Number(e.target.value))}
      />
    </div>
  );
}

/** One compact number box for the phone hero. Same formatting and store as the instrument's fields. */
function QuickField({ field, profile }: { field: (typeof FIELDS)[number]; profile: Profile }) {
  const id = useId();
  const value = profile[field.key];
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label htmlFor={id} className="flex min-w-0 flex-col gap-1 bg-card px-3 py-2.5 focus-within:shadow-[inset_0_-2px_0_var(--color-ink)]">
      <span className="truncate text-[11.5px] text-soft">{field.label}</span>
      <span className="flex items-baseline gap-0.5 font-mono">
        {field.unit === 'money' && <Live className="text-[15px] text-soft">{SYMBOL[profile.cur]}</Live>}
        <input
          id={id} inputMode="decimal" autoComplete="off" enterKeyHint="next" placeholder="0" suppressHydrationWarning
          className="tnum w-full min-w-0 bg-transparent text-[19px] font-medium tracking-tight text-ink outline-none placeholder:text-soft"
          value={draft ?? grouped(value, profile.cur)}
          onFocus={e => { const start = value ? String(value) : ''; setDraft(start); const el = e.target; requestAnimationFrame(() => { if (el.value === start) el.select(); }); }}
          onChange={e => { setDraft(e.target.value); setNumber(field.key, num(e.target.value)); }}
          onBlur={() => setDraft(null)}
        />
        {field.unit === 'pct' && <span className="shrink-0 text-[11px] text-soft">%/mo</span>}
      </span>
    </label>
  );
}

/** The four numbers, compact, for phones: typing redraws the candle right below them. */
export function QuickNumbers({ className }: { className?: string }) {
  const { profile, ready } = useWorkbench();
  return (
    <div className={cn('overflow-hidden rounded-xl border border-rule bg-rule', className)}>
      <div className="flex items-center justify-between gap-3 bg-card px-3 py-1.5">
        <span className="text-[12px] text-mute">Your four numbers</span>
        <div className="flex rounded-md bg-mist p-0.5" role="group" aria-label="Currency">
          {CURRENCIES.map(code => (
            <button key={code} type="button" aria-pressed={ready && profile.cur === code} onClick={() => setCurrency(code)} suppressHydrationWarning
              className={cn('grid h-8 min-w-9 place-items-center rounded px-2 font-mono text-[12px] transition-colors', profile.cur === code ? 'bg-card text-ink shadow-sm' : 'text-soft')}>
              {SYMBOL[code]}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-px grid grid-cols-2 gap-px">
        {FIELDS.map(f => <QuickField key={f.key} field={f} profile={profile} />)}
      </div>
    </div>
  );
}

/** Cash in the bank over the coming months, with the moment that decides the verdict marked. */
function CashChart({ profile, m }: { profile: Profile; m: Metrics }) {
  const W = 640, H = 200, PAD = { t: 18, r: 10, b: 26, l: 10 }, N = 48;
  const { d, area, mark, horizon, zeroY } = useMemo(() => {
    const decisive = m.s.profit ?? m.s.zero ?? 12;
    const horizon = Math.max(12, Math.min(60, Math.ceil(Math.max(decisive, m.s.zero ?? 0) * 1.35 + 2)));
    const at = (t: number) => {
      const i = Math.floor(t), a = m.s.pts[i]?.c ?? 0, b = m.s.pts[i + 1]?.c ?? a;
      return Math.max(0, a + (b - a) * (t - i));
    };
    const xs = Array.from({ length: N + 1 }, (_, i) => (i / N) * horizon);
    const ys = xs.map(at);
    const top = Math.max(...ys, profile.cash, 1);
    const X = (t: number) => PAD.l + (t / horizon) * (W - PAD.l - PAD.r);
    const Y = (v: number) => PAD.t + (1 - v / top) * (H - PAD.t - PAD.b);
    const line = xs.map((t, i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(ys[i] ?? 0).toFixed(1)}`).join(' ');
    const dead = !m.alive && m.s.zero !== null;
    const mt = dead ? m.s.zero ?? 0 : m.s.profit ?? 0;
    return {
      d: line, area: `${line} L${X(horizon).toFixed(1)} ${Y(0)} L${X(0)} ${Y(0)} Z`, horizon, zeroY: Y(0),
      mark: m.empty ? null : { x: X(mt), y: Y(at(mt)), dead, label: dead ? `Cash out · ${monthYear(addMonths(mt), profile.cur)}` : m.s.profit === 0 ? 'Profitable today' : `Revenue passes spend · ${monthYear(calendarMonth(m.s.profit ?? 0), profile.cur)}` },
    };
  }, [m, profile.cash, profile.cur]);
  const color = m.empty ? '#8f8c85' : m.alive ? '#0b7a4b' : '#c8301e';
  // Anchor the label so it stays inside the chart: it is set larger on phones, where the chart is narrow.
  const anchor = !mark ? 'start' : mark.x < W * 0.35 ? 'start' : mark.x > W * 0.65 ? 'end' : 'middle';
  const dx = anchor === 'start' ? 12 : anchor === 'end' ? -12 : 0;
  // The first time the chart scrolls into view the line draws itself left to right, then the mark lands.
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const still = useReducedMotion();
  const clip = `cash-clip-${useId().replace(/:/g, '')}`;
  return (
    <figure ref={ref} className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible" role="img" aria-label="Projected cash in the bank over the coming months">
        <defs>
          <linearGradient id="cash-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.1" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
          <clipPath id={clip}>
            <motion.rect x="0" y="-20" width={W} height={H + 40} style={{ originX: 0 }} initial={{ scaleX: still ? 1 : 0 }} animate={{ scaleX: seen || still ? 1 : 0 }} transition={{ duration: 1.2, ease: EASE }} />
          </clipPath>
        </defs>
        {[0.25, 0.5, 0.75].map(f => <line key={f} x1={PAD.l} x2={W - PAD.r} y1={PAD.t + f * (H - PAD.t - PAD.b)} y2={PAD.t + f * (H - PAD.t - PAD.b)} stroke="#e4e0d8" strokeDasharray="2 5" />)}
        <line x1={PAD.l} x2={W - PAD.r} y1={zeroY} y2={zeroY} stroke="#121212" strokeOpacity="0.3" />
        <g clipPath={`url(#${clip})`}>
        <motion.path initial={false} animate={{ d: area }} transition={{ duration: 0.6, ease: EASE }} fill="url(#cash-fill)" />
        <motion.path initial={false} animate={{ d, stroke: color }} transition={{ duration: 0.6, ease: EASE }} fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {mark && (
          <motion.g initial={false} animate={{ x: mark.x, y: mark.y, opacity: seen || still ? 1 : 0 }} transition={{ duration: 0.6, ease: EASE, opacity: { duration: 0.4, delay: seen && !still ? 0.9 : 0 } }}>
            <circle r="4" fill="#fff" stroke={color} strokeWidth="1.75" />
            <text x={dx} y="-14" textAnchor={anchor} className="fill-ink font-mono text-[20px] sm:text-[11px]" stroke="#fff" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke" suppressHydrationWarning>{mark.label}</text>
          </motion.g>
        )}
        <text x={PAD.l} y={H - 4} className="fill-soft font-mono text-[18px] sm:text-[10.5px]">Today</text>
        <text x={W - PAD.r} y={H - 4} textAnchor="end" className="fill-soft font-mono text-[18px] sm:text-[10.5px]" suppressHydrationWarning>{monthYear(calendarMonth(horizon), profile.cur)}</text>
      </svg>
      <figcaption className="sr-only">Cash balance projected {horizon} months ahead, holding spend flat and growing revenue at the monthly rate entered.</figcaption>
    </figure>
  );
}

function Stat({ label, children, note }: { label: string; children: React.ReactNode; note: string }) {
  return (
    <div className="min-w-0 px-5 py-4 sm:px-6">
      <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-soft">{label}</div>
      <div className="mt-1.5 truncate font-mono text-[22px] font-medium tracking-tight">{children}</div>
      <Live as="div" className="mt-0.5 truncate text-xs text-mute">{note}</Live>
    </div>
  );
}

export function Instrument() {
  const { profile, side, sample, ready } = useWorkbench();
  const m = useMemo(() => metrics(profile, side), [profile, side]);
  const v = verdict(m), say = summary(profile, m), c = profile.cur;
  const tone = v.tone === 'alive' ? 'text-alive' : v.tone === 'dead' ? 'text-dead' : 'text-soft';

  return (
    <div id="instrument" className="relative overflow-hidden rounded-xl border border-rule bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04),0_30px_60px_-40px_rgb(0_0_0/0.22)]">
      {/* Title bar */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-3 sm:px-6">
        <span className="flex gap-1.5" aria-hidden="true"><i className="size-2.5 rounded-full border border-rule" /><i className="size-2.5 rounded-full border border-rule" /><i className="size-2.5 rounded-full border border-rule" /></span>
        <Live className="text-[13px] text-mute">{sample ? 'Sample: Counterly, a made-up startup' : profile.name && profile.name !== SAMPLE.name ? `${profile.name}, ${profile.stage.toLowerCase()}` : 'Your numbers'}</Live>
        <div className="ml-auto flex items-center gap-1">
          <div className="mr-1 flex rounded-md bg-mist p-0.5" role="group" aria-label="Currency">
            {CURRENCIES.map(code => (
              <button key={code} type="button" aria-pressed={ready && c === code} onClick={() => setCurrency(code)}
                className={cn('grid h-9 min-w-9 place-items-center rounded px-2 font-mono text-[12px] transition-colors sm:h-auto sm:min-w-0 sm:py-1 sm:text-[11px]', c === code ? 'bg-card text-ink shadow-sm' : 'text-soft hover:text-ink')} suppressHydrationWarning>
                {SYMBOL[code]}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => { loadSample(); track('sample'); }} className="h-9 rounded-md px-2.5 text-xs text-mute hover:bg-mist hover:text-ink sm:h-auto sm:py-1">Sample</button>
          <button type="button" onClick={startBlank} className="h-9 rounded-md px-2.5 text-xs text-mute hover:bg-mist hover:text-ink sm:h-auto sm:py-1">Start blank</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        {/* Four numbers in */}
        <div className="flex flex-col border-b border-line lg:border-b-0 lg:border-r">
          {FIELDS.map(f => <Field key={f.key} field={f} profile={profile} />)}
        </div>

        {/* A verdict out */}
        <div className="flex min-w-0 flex-col" aria-live="polite">
          <div className="flex items-center gap-5 px-5 pb-2 pt-6 sm:px-6">
            <div className="min-w-0">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-soft">Verdict</div>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={v.title}
                  initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -14, filter: 'blur(8px)' }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className={cn('text-[clamp(30px,4.4vw,44px)] font-medium leading-none tracking-[-0.035em]', tone)}
                >
                  <Live>{v.title}</Live>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="px-3 sm:px-4"><CashChart profile={profile} m={m} /></div>

          <div className="grid grid-cols-1 divide-y divide-line border-y border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <Stat label="Runway, flat revenue" note={m.empty ? 'add your numbers' : m.net <= 0 ? 'revenue covers spend' : 'if revenue stays where it is'}>
              {m.empty ? '–' : m.net <= 0 ? 'No limit' : <><Ticker value={m.flat} format={x => x.toFixed(1)} /><span className="ml-1 text-sm text-soft">months</span></>}
            </Stat>
            <Stat label="Zero-cash date" note={m.zeroFlat ? 'the bank reaches zero' : 'not on this path'}>
              <Live>{m.zeroFlat ? fullDate(m.zeroFlat, c) : '–'}</Live>
            </Stat>
            <Stat label="Start raising by" note={m.startBy ? (m.days > 0 ? `in ${m.days} days` : `${-m.days} days ago`) : 'no rush'}>
              <Live className={cn(m.startBy && m.days <= 0 && 'text-dead')}>{m.startBy ? fullDate(m.startBy, c) : '–'}</Live>
            </Stat>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-4 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
            <Live as="p" className="max-w-[52ch] text-[15px] leading-relaxed text-mute">
              {say.text}<b className="font-medium text-ink">{say.strong}</b>{say.tail}
            </Live>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button variant="ghost" onClick={() => openShare()}>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M8 10V2M5 4.5 8 1.5l3 3M3 8.5v5h10v-5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Share my wick
              </Button>
              <Button href="/app" onClick={() => track('cta', 'instrument')}>See all 24 tools <Arrow /></Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
