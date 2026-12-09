// The instrument: four numbers in, a verdict, a chart and three dates out. Also the compact four numbers in
// the phone hero. Server HTML for the empty profile; the homepage's script (lib/home/main.ts) wires the fields
// to the founder's saved numbers and redraws everything marked data-h as they type.
import { cn } from '@/lib/cn';
import { CHART, FIELDS, fieldText, instrumentView, slider, type FieldSpec } from '@/lib/home-view';
import { BLANK, BLANK_SIDE, CURRENCIES, SYMBOL, type Profile } from '@/lib/model';
import { Arrow, Button } from './ui';

const START = { profile: BLANK, side: BLANK_SIDE, sample: false };

/** The currency switch. The script sets aria-pressed and the pressed look (lib/home/main.ts, CUR_ON/CUR_OFF). */
function Currencies({ cur, size }: { cur: Profile['cur']; size: 'quick' | 'full' }) {
  return (
    <div className={cn('flex rounded-md bg-mist p-0.5', size === 'full' && 'mr-1')} role="group" aria-label="Currency">
      {CURRENCIES.map(code => (
        <button key={code} type="button" data-cur={code} aria-pressed="false"
          className={cn('grid place-items-center rounded px-2 font-mono transition-colors',
            size === 'quick' ? 'h-8 min-w-9 text-[12px]' : 'h-9 min-w-9 hover:text-ink sm:h-7 sm:min-w-7 sm:text-[11px] text-[12px]',
            cur === code ? 'bg-card text-ink shadow-sm' : 'text-soft')}>
          {SYMBOL[code]}
        </button>
      ))}
    </div>
  );
}

function Field({ field }: { field: FieldSpec }) {
  const id = `f-${field.key}`, s = slider(field, BLANK);
  return (
    <div data-field={field.key} className="flex flex-1 flex-col justify-center border-b border-line px-5 py-4 transition-[background-color,box-shadow] duration-200 last:border-b-0 focus-within:bg-paper focus-within:shadow-[inset_2px_0_0_var(--color-ink)] sm:px-6">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="whitespace-nowrap text-[13px] font-medium text-ink">{field.label}</label>
        <span id={`${id}-hint`} className="hidden whitespace-nowrap text-xs text-soft sm:block">{field.hint}</span>
      </div>
      <div className="mt-1.5 flex items-baseline gap-1 font-mono">
        {field.unit === 'money' && <span className="text-xl text-soft" data-h="sym">{SYMBOL[BLANK.cur]}</span>}
        <input
          id={id} aria-describedby={`${id}-hint`} inputMode="decimal" autoComplete="off" placeholder="0" data-h="num"
          className="tnum w-full min-w-0 bg-transparent text-[26px] font-medium tracking-tight text-ink outline-none placeholder:text-soft"
          defaultValue={fieldText(field, BLANK)}
        />
        {field.unit === 'pct' && <span className="shrink-0 text-sm text-soft">% / mo</span>}
      </div>
      <input type="range" className="slider mt-1" aria-hidden="true" tabIndex={-1} data-h="range"
        min={0} max={s.max} step={s.step} defaultValue={s.value} style={{ ['--fill' as string]: s.fill }} />
    </div>
  );
}

/** One compact number box for the phone hero. Same formatting and store as the instrument's fields. */
function QuickField({ field }: { field: FieldSpec }) {
  const id = `q-${field.key}`;
  return (
    <label htmlFor={id} data-field={field.key} className="flex min-w-0 flex-col gap-1 bg-card px-3 py-2.5 focus-within:shadow-[inset_0_-2px_0_var(--color-ink)]">
      <span className="truncate text-[11.5px] text-soft">{field.label}</span>
      <span className="flex items-baseline gap-0.5 font-mono">
        {field.unit === 'money' && <span className="text-[15px] text-soft" data-h="sym">{SYMBOL[BLANK.cur]}</span>}
        <input
          id={id} inputMode="decimal" autoComplete="off" enterKeyHint="next" placeholder="0" data-h="num"
          className="tnum w-full min-w-0 bg-transparent text-[19px] font-medium tracking-tight text-ink outline-none placeholder:text-soft"
          defaultValue={fieldText(field, BLANK)}
        />
        {field.unit === 'pct' && <span className="shrink-0 text-[11px] text-soft">%/mo</span>}
      </span>
    </label>
  );
}

/** The four numbers, compact, for phones: typing redraws the candle right below them. */
export function QuickNumbers({ className }: { className?: string }) {
  return (
    <div data-h="quick" className={cn('overflow-hidden rounded-xl border border-rule bg-rule', className)}>
      <div className="flex items-center justify-between gap-3 bg-card px-3 py-1.5">
        <span className="text-[12px] text-mute">Your four numbers</span>
        <Currencies cur={BLANK.cur} size="quick" />
      </div>
      <div className="mt-px grid grid-cols-2 gap-px">
        {FIELDS.map(f => <QuickField key={f.key} field={f} />)}
      </div>
    </div>
  );
}

/** Cash in the bank over the coming months, with the moment that decides the verdict marked. */
function CashChart({ v }: { v: ReturnType<typeof instrumentView> }) {
  const { W, H, PAD } = CHART;
  const c = v.chart;
  // The first time the chart scrolls into view the line wipes in left to right, then the mark lands
  // (globals.css .wipe, .wipe-mark). When the numbers change, the line and the mark glide to their new place.
  return (
    <figure data-rv="wipe" className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible" role="img" aria-label="Projected cash in the bank over the coming months">
        <defs>
          <linearGradient id="cash-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c.color} stopOpacity="0.1" data-h="stop" />
            <stop offset="1" stopColor={c.color} stopOpacity="0" data-h="stop" />
          </linearGradient>
          <clipPath id="cash-clip">
            <rect className="wipe" x="0" y="-20" width={W} height={H + 40} />
          </clipPath>
        </defs>
        {[0.25, 0.5, 0.75].map(f => <line key={f} x1={PAD.l} x2={W - PAD.r} y1={PAD.t + f * (H - PAD.t - PAD.b)} y2={PAD.t + f * (H - PAD.t - PAD.b)} stroke="#e4e0d8" strokeDasharray="2 5" />)}
        <line x1={PAD.l} x2={W - PAD.r} y1={c.zeroY} y2={c.zeroY} stroke="#121212" strokeOpacity="0.3" />
        <g clipPath="url(#cash-clip)">
          <path className="glide" d={c.area} style={{ d: `path("${c.area}")` }} fill="url(#cash-fill)" data-h="area" />
          <path className="glide" d={c.d} style={{ d: `path("${c.d}")`, stroke: c.color }} fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" data-h="line" />
        </g>
        <g className="wipe-mark" style={{ transform: `translate(${c.mark?.x ?? 0}px, ${c.mark?.y ?? 0}px)` }} display={c.mark ? undefined : 'none'} data-h="mark">
          <circle r="4" fill="#fff" stroke={c.color} strokeWidth="1.75" data-h="dot" />
          <text x={c.dx} y="-14" textAnchor={c.anchor} className="fill-ink font-mono text-[20px] sm:text-[11px]" stroke="#fff" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke" data-h="mark-label">{c.mark?.label ?? ''}</text>
        </g>
        <text x={PAD.l} y={H - 4} className="fill-soft font-mono text-[18px] sm:text-[10.5px]">Today</text>
        <text x={W - PAD.r} y={H - 4} textAnchor="end" className="fill-soft font-mono text-[18px] sm:text-[10.5px]" data-h="end">{c.end}</text>
      </svg>
      <figcaption className="sr-only" data-h="chart-caption">Cash balance projected {c.horizon} months ahead, holding spend flat and growing revenue at the monthly rate entered.</figcaption>
    </figure>
  );
}

function Stat({ label, children, note, hook }: { label: string; children: React.ReactNode; note: string; hook: string }) {
  return (
    <div className="min-w-0 px-5 py-4 sm:px-6">
      <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-soft">{label}</div>
      <div className="mt-1.5 truncate font-mono text-[22px] font-medium tracking-tight">{children}</div>
      <div className="mt-0.5 truncate text-xs text-mute" data-h={`${hook}-note`}>{note}</div>
    </div>
  );
}

export function Instrument() {
  const v = instrumentView(START);
  return (
    <div id="instrument" data-h="instrument" className="relative overflow-hidden rounded-xl border border-rule bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04),0_30px_60px_-40px_rgb(0_0_0/0.22)]">
      {/* Title bar */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-3 sm:px-6">
        <span className="flex gap-1.5" aria-hidden="true"><i className="size-2.5 rounded-full border border-rule" /><i className="size-2.5 rounded-full border border-rule" /><i className="size-2.5 rounded-full border border-rule" /></span>
        <span className="text-[13px] text-mute" data-h="title">{v.title}</span>
        <div className="ml-auto flex items-center gap-1">
          <Currencies cur={BLANK.cur} size="full" />
          <button type="button" data-act="sample" className="h-9 rounded-md px-2.5 text-xs text-mute hover:bg-mist hover:text-ink sm:h-auto sm:py-1">Sample</button>
          <button type="button" data-act="blank" className="h-9 rounded-md px-2.5 text-xs text-mute hover:bg-mist hover:text-ink sm:h-auto sm:py-1">Start blank</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        {/* Four numbers in */}
        <div className="flex flex-col border-b border-line lg:border-b-0 lg:border-r">
          {FIELDS.map(f => <Field key={f.key} field={f} />)}
        </div>

        {/* A verdict out */}
        <div className="flex min-w-0 flex-col" aria-live="polite">
          <div className="flex items-center gap-5 px-5 pb-2 pt-6 sm:px-6">
            <div className="min-w-0">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-soft">Verdict</div>
              {/* A new verdict rises into place (globals.css .enter); the first one is simply there. */}
              <div className={cn('text-[clamp(30px,4.4vw,44px)] font-medium leading-none tracking-[-0.035em]', v.tone)} data-h="verdict">{v.verdict}</div>
            </div>
          </div>

          <div className="px-3 sm:px-4"><CashChart v={v} /></div>

          <div className="grid grid-cols-1 divide-y divide-line border-y border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <Stat label="Runway, flat revenue" note={v.runwayNote} hook="runway">
              <span data-h="runway">{typeof v.runway === 'number' ? v.runway.toFixed(1) : v.runway}</span>
              <span className="ml-1 text-sm text-soft" data-h="runway-unit" hidden={typeof v.runway !== 'number'}>months</span>
            </Stat>
            <Stat label="Zero-cash date" note={v.zeroNote} hook="zero">
              <span data-h="zero">{v.zero}</span>
            </Stat>
            <Stat label="Start raising by" note={v.startNote} hook="start">
              <span className={cn(v.late && 'text-dead')} data-h="start">{v.startBy}</span>
            </Stat>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-4 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
            <p className="max-w-[52ch] text-[15px] leading-relaxed text-mute">
              <span data-h="say-text">{v.say.text}</span><b className="font-medium text-ink" data-h="say-strong">{v.say.strong}</b><span data-h="say-tail">{v.say.tail}</span>
            </p>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button variant="ghost" data-act="share">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M8 10V2M5 4.5 8 1.5l3 3M3 8.5v5h10v-5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Share my wick
              </Button>
              <Button href="/app" data-cta="instrument">See all 24 tools <Arrow /></Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
