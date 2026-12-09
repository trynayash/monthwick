// A small server-rendered line chart for the guides. Lines are SVG (non-scaling strokes); every
// label is HTML so text stays legible at any width. The table beside each chart is its data view.
type Series = { name: string; values: (number | null)[]; tone: 1 | 2 | 3 };

const H = 260; // plot height in px; labels are placed against it

export function LineChart({ label, x, xTitle, yTitle, yMax, yTicks, series, fmt }: {
  label: string; x: number[]; xTitle: string; yTitle: string; yMax: number; yTicks: number[];
  series: Series[]; fmt: (v: number) => string;
}) {
  const x0 = x[0] ?? 0, x1 = x[x.length - 1] ?? 1;
  const px = (v: number) => ((v - x0) / (x1 - x0)) * 100;
  const py = (v: number) => (1 - v / yMax) * 100;
  // End labels: sit at each line's last value, nudged apart so they never overlap.
  const ends = series.map(s => ({ s, y: (py(s.values[s.values.length - 1] ?? 0) / 100) * H })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) ends[i]!.y = Math.max(ends[i]!.y, ends[i - 1]!.y + 17);
  for (let i = ends.length - 2; i >= 0; i--) ends[i]!.y = Math.min(ends[i]!.y, ends[i + 1]!.y - 17, H - 8);
  return (
    <figure className="viz mt-8" role="img" aria-label={label}>
      <div aria-hidden="true">
        <div className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-mute">
          {series.map(s => <span key={s.name} className="flex items-center gap-2"><i className={`viz-key viz-${s.tone}`} />{s.name}</span>)}
        </div>
        <p className="mb-2 text-[12.5px] text-mute">{yTitle}</p>
        <div className="flex">
          <div className="relative w-9 shrink-0" style={{ height: H }}>
            {yTicks.map(t => <span key={t} className="absolute right-2 -translate-y-1/2 font-mono text-[11.5px] text-mute" style={{ top: `${py(t)}%` }}>{fmt(t)}</span>)}
          </div>
          <div className="relative min-w-0 flex-1" style={{ height: H }}>
            {yTicks.map(t => <span key={t} className={`absolute inset-x-0 border-t ${t === 0 ? 'border-ink/40' : 'border-line'}`} style={{ top: `${py(t)}%` }} />)}
            <svg className="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
              {series.map(s => (
                <polyline key={s.name} className={`viz-line viz-${s.tone}`} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke"
                  points={s.values.map((v, i) => (v == null ? '' : `${px(x[i]!)},${py(v)}`)).filter(Boolean).join(' ')} />
              ))}
            </svg>
            {series.map(s => s.values.map((v, i) => v == null ? null : (
              <span key={s.name + i} title={`${s.name}, ${x[i]} months: ${fmt(v)}`} className="viz-hit absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center" style={{ left: `${px(x[i]!)}%`, top: `${py(v)}%` }}>
                <i className={`viz-dot viz-${s.tone}`} />
              </span>
            )))}
          </div>
          <div className="relative w-[92px] shrink-0 sm:w-[118px]" style={{ height: H }}>
            {ends.map(({ s, y }) => <span key={s.name} className="absolute left-2.5 -translate-y-1/2 whitespace-nowrap text-[12px] leading-tight text-coal" style={{ top: y }}>{s.name.replace(/ of spending$/, ' covered')}</span>)}
          </div>
        </div>
        <div className="flex pl-9 pr-[92px] sm:pr-[118px]">
          <div className="relative h-6 flex-1">
            {x.map(v => <span key={v} className="absolute top-2 -translate-x-1/2 font-mono text-[11.5px] text-mute" style={{ left: `${px(v)}%` }}>{v}</span>)}
          </div>
        </div>
        <p className="mt-2 pl-9 text-[12.5px] text-mute">{xTitle}</p>
      </div>
    </figure>
  );
}
