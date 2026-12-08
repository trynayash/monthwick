'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useId, useMemo, useState } from 'react';
import { track } from '@/lib/api';
import { cn } from '@/lib/cn';
import {
  CURRENCIES, SAMPLE, SYMBOL, addMonths, calendarMonth, fullDate, grouped, metrics, monthYear, num, summary, verdict,
  type Currency, type Metrics, type Profile,
} from '@/lib/model';
import { loadSample, setCurrency, setNumber, startBlank, useWorkbench, type NumberField } from '@/lib/store';
import { openShare } from './share-dialog';
import { Arrow, Button, Candle, EASE, Live, Ticker } from './ui';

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
    <div className="flex flex-1 flex-col justify-center border-b border-line px-5 py-4 last:border-b-0 sm:px-6">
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
          onFocus={e => { setDraft(value ? String(value) : ''); requestAnimationFrame(() => e.target.select()); }}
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
  const color = m.empty ? '#9a9ca3' : m.alive ? '#0b7a4b' : '#d42e1c';
  const right = mark ? mark.x > W * 0.6 : false;
  return (
    <figure className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible" role="img" aria-label="Projected cash in the bank over the coming months">
        <defs>
          <linearGradient id="cash-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.2" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map(f => <line key={f} x1={PAD.l} x2={W - PAD.r} y1={PAD.t + f * (H - PAD.t - PAD.b)} y2={PAD.t + f * (H - PAD.t - PAD.b)} stroke="#e7e5df" strokeDasharray="2 5" />)}
        <line x1={PAD.l} x2={W - PAD.r} y1={zeroY} y2={zeroY} stroke="#0a0a0b" strokeOpacity="0.25" />
        <motion.path initial={false} animate={{ d: area }} transition={{ duration: 0.6, ease: EASE }} fill="url(#cash-fill)" />
        <motion.path initial={false} animate={{ d, stroke: color }} transition={{ duration: 0.6, ease: EASE }} fill="none" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
        {mark && (
          <motion.g initial={false} animate={{ x: mark.x, y: mark.y }} transition={{ duration: 0.6, ease: EASE }}>
            <circle r="9" fill={color} opacity="0.18" />
            <circle r="4.5" fill="#fff" stroke={color} strokeWidth="2.25" />
            <text x={right ? -12 : 12} y="-14" textAnchor={right ? 'end' : 'start'} className="fill-ink font-mono text-[11px]" stroke="#fff" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke" suppressHydrationWarning>{mark.label}</text>
          </motion.g>
        )}
        <text x={PAD.l} y={H - 6} className="fill-soft font-mono text-[10.5px]">Today</text>
        <text x={W - PAD.r} y={H - 6} textAnchor="end" className="fill-soft font-mono text-[10.5px]" suppressHydrationWarning>{monthYear(calendarMonth(horizon), profile.cur)}</text>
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
    <div id="instrument" className="relative rounded-[28px] border border-line bg-white shadow-[0_1px_0_rgb(255_255_255)_inset,0_40px_80px_-40px_rgb(10_10_11/0.28),0_12px_30px_-18px_rgb(10_10_11/0.2)]">
      {/* Title bar */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-3 sm:px-6">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-alive">
          <i className="size-1.5 animate-pulse-dot rounded-full bg-current" />Live
        </span>
        <Live className="text-[13px] text-mute">{sample ? 'Sample: Counterly, pre-seed' : profile.name && profile.name !== SAMPLE.name ? `${profile.name}, ${profile.stage.toLowerCase()}` : 'Your numbers'}</Live>
        <div className="ml-auto flex items-center gap-1">
          <div className="mr-1 flex rounded-full bg-mist p-0.5" role="group" aria-label="Currency">
            {CURRENCIES.map(code => (
              <button key={code} type="button" aria-pressed={ready && c === code} onClick={() => setCurrency(code)}
                className={cn('rounded-full px-2 py-1 font-mono text-[11px] transition-colors', c === code ? 'bg-white text-ink shadow-sm' : 'text-soft hover:text-ink')} suppressHydrationWarning>
                {SYMBOL[code]}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => { loadSample(); track('sample'); }} className="rounded-full px-2.5 py-1 text-xs text-mute hover:bg-mist hover:text-ink">Sample</button>
          <button type="button" onClick={startBlank} className="rounded-full px-2.5 py-1 text-xs text-mute hover:bg-mist hover:text-ink">Start blank</button>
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
            <div className="h-[92px] w-6 shrink-0 pt-5">
              <Candle level={m.empty ? 0.1 : m.net <= 0 ? 1 : Math.min(m.flat, 18) / 18} lit={!m.empty && (m.net <= 0 || m.flat > 0.05)} />
            </div>
            <div className="min-w-0">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-soft">Verdict</div>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={v.title}
                  initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -14, filter: 'blur(8px)' }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className={cn('text-[clamp(30px,4.6vw,46px)] font-semibold leading-none tracking-[-0.035em]', tone)}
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
