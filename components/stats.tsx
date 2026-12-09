'use client';
// The public /stats page: Monthwick's own traffic, in the open. Every figure is a daily total from the
// cookie-free counters in server/db.js; nothing here can identify a person.
import { useEffect, useState } from 'react';
import { TOOLS } from '@/lib/tools';
import { Heading, Label, Reveal, Rule } from './ui';

interface Point { day: string; n: number }
interface Stats {
  days: number;
  visitors: number; newVisitors: number; returnVisits: number; toolOpens: number;
  passports: number; passportViews: number; shares: number; wickViews: number; subscribers: number;
  series: { newVisitors: Point[]; returnVisits: Point[]; toolOpens: Point[] };
  topTools: { key: string; n: number }[];
}

const int = (n: number) => new Intl.NumberFormat('en-US').format(Math.round(n || 0));
const dayLabel = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** The last `days` calendar days, oldest first, with zero on days nothing was counted. */
function fill(points: Point[], days: number): Point[] {
  const by = new Map(points.map(p => [p.day, Number(p.n) || 0]));
  const out: Point[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i)).toISOString().slice(0, 10);
    out.push({ day: d, n: by.get(d) ?? 0 });
  }
  return out;
}

/** One series of daily bars. Hover or focus a day for its value; the same numbers are in a table below. */
function Bars({ data, unit, title }: { data: Point[]; unit: string; title: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 600, H = 150, gap = 2;
  const max = Math.max(1, ...data.map(d => d.n));
  const bw = (W - gap * (data.length - 1)) / data.length;
  const total = data.reduce((s, d) => s + d.n, 0);
  const h = hover === null ? null : data[hover];
  return (
    <figure className="enter rounded-xl border border-line bg-card p-5 sm:p-6">
      <figcaption className="flex items-baseline justify-between gap-4">
        <span className="text-[14px] font-medium">{title}</span>
        <span className="tnum font-mono text-[13px] text-soft" aria-live="polite">{h ? `${dayLabel(h.day)}: ${int(h.n)} ${unit}` : `${int(total)} in ${data.length} days`}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H + 1}`} className="mt-5 block h-[150px] w-full" preserveAspectRatio="none" role="img" aria-label={`${title}: ${int(total)} over the last ${data.length} days, peak ${int(max)} in a day`} onMouseLeave={() => setHover(null)}>
        <line x1="0" x2={W} y1={H + 0.5} y2={H + 0.5} stroke="var(--color-rule)" strokeWidth="1" />
        {data.map((d, i) => {
          const x = i * (bw + gap);
          const bh = d.n ? Math.max(3, (d.n / max) * (H - 6)) : 0;
          const r = Math.min(4, bw / 2, bh);
          const y = H - bh;
          return (
            <g key={d.day} onMouseEnter={() => setHover(i)}>
              {bh > 0 && <path d={`M${x},${H} V${y + r} Q${x},${y} ${x + r},${y} H${x + bw - r} Q${x + bw},${y} ${x + bw},${y + r} V${H} Z`} fill={hover === null || hover === i ? 'var(--color-ink)' : 'var(--color-rule)'} />}
              <rect x={x - gap / 2} y="0" width={bw + gap} height={H} fill="transparent" />
            </g>
          );
        })}
      </svg>
      <div className="mt-2 flex justify-between font-mono text-[11px] text-soft"><span>{dayLabel(data[0]?.day ?? '')}</span><span>Today</span></div>
      <details className="mt-4 text-[13px] text-mute">
        <summary className="cursor-pointer select-none py-2 text-soft hover:text-ink">Show as a table</summary>
        <table className="mt-3 w-full tnum font-mono text-[12px]">
          <thead><tr className="text-left text-soft"><th className="py-1 font-normal">Day</th><th className="py-1 text-right font-normal">{unit}</th></tr></thead>
          <tbody>{[...data].reverse().map(d => <tr key={d.day} className="border-t border-line"><td className="py-1">{dayLabel(d.day)}</td><td className="py-1 text-right">{int(d.n)}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}

/** The shape of a Bars chart while the numbers load, so nothing below it moves when they arrive. */
function BarsSkeleton() {
  return (
    <div className="rounded-xl border border-line bg-card p-5 sm:p-6" aria-hidden="true">
      <div className="flex items-center justify-between gap-4"><span className="skel h-3.5 w-40" /><span className="skel h-3 w-24" /></div>
      <div className="mt-5 flex h-[150px] items-end gap-[3px] border-b border-rule">
        {[34, 52, 41, 66, 48, 72, 58, 44, 80, 62, 55, 70, 46, 64, 76, 52, 60, 84, 68, 57, 73, 49, 66, 88, 61, 70, 54, 78, 65, 90].map((h, i) => (
          <span key={i} className="skel flex-1 rounded-b-none rounded-t-[3px]" style={{ height: `${h}%`, animationDelay: `${i * 20}ms` }} />
        ))}
      </div>
      <div className="mt-2 flex justify-between"><span className="skel h-2.5 w-12" /><span className="skel h-2.5 w-10" /></div>
      <div className="mt-4 py-2"><span className="skel h-3 w-28" /></div>
    </div>
  );
}

function Tile({ value, label, note }: { value: string | null; label: string; note: string }) {
  return (
    <div className="border-b border-line px-4 py-6 sm:px-6 [&:nth-child(2n+1)]:border-r lg:[&:not(:nth-child(4n))]:border-r">
      <p className="tnum font-mono text-[clamp(28px,3.6vw,44px)] leading-none tracking-[-0.03em]">
        {value ?? <><span className="skel inline-block h-[0.82em] w-[2.6ch] align-top" aria-hidden="true" /><span className="sr-only">Loading</span></>}
      </p>
      <p className="mt-3 text-[14px] font-medium">{label}</p>
      <p className="mt-1 text-[13px] text-soft">{note}</p>
    </div>
  );
}

export function StatsPage() {
  const [s, setS] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch('/api/stats').then(r => (r.ok ? r.json() : Promise.reject(r))).then(setS).catch(() => setFailed(true));
  }, []);
  const name = (id: string) => TOOLS.find(t => t.id === id)?.name ?? id;
  const topMax = Math.max(1, ...(s?.topTools ?? []).map(t => t.n));

  return (
    <>
      <section className="pb-16 pt-32 sm:pt-40">
        <div className="wrap grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Reveal><Label>Live stats</Label></Reveal>
            <Heading as="h1" className="mt-6 text-[clamp(40px,5.6vw,76px)] font-medium leading-[1] tracking-[-0.04em]">Monthwick, in the open.</Heading>
          </div>
          <Reveal as="p" delay={0.1} className="max-w-[46ch] text-[17px] leading-relaxed text-mute">
            Our own numbers, live. Counted as daily totals, with no cookies, no tracking pixels and nothing that identifies a person. Updated every minute.
          </Reveal>
        </div>
      </section>
      <Rule />

      <section className="py-16 sm:py-20" aria-busy={!s && !failed}>
        <div className="wrap">
          {failed ? (
            <p className="text-[15px] text-mute">The numbers could not load just now. Refresh in a minute.</p>
          ) : (
            <>
              <div className="grid grid-cols-2 border-t border-ink lg:grid-cols-4">
                <Tile value={s && int(s.visitors)} label="Visitors, all time" note="Each browser counted once" />
                <Tile value={s && int(s.newVisitors)} label="New visitors" note={`Last ${s?.days ?? 30} days`} />
                <Tile value={s && int(s.returnVisits)} label="Return visits" note={`Last ${s?.days ?? 30} days`} />
                <Tile value={s && int(s.toolOpens)} label="Tools opened" note={`Last ${s?.days ?? 30} days`} />
                <Tile value={s && int(s.passports)} label="Passports published" note="All time" />
                <Tile value={s && int(s.passportViews)} label="Passport views" note="All time" />
                <Tile value={s && int(s.shares)} label="Shares" note={`Wick cards and passport links, last ${s?.days ?? 30} days`} />
                <Tile value={s && int(s.wickViews)} label="Shared wick views" note={`Last ${s?.days ?? 30} days`} />
              </div>

              <div className="mt-14 grid gap-6 lg:grid-cols-2">
                {s ? (
                  <>
                    <Bars title="New visitors per day" unit="new visitors" data={fill(s.series.newVisitors, s.days)} />
                    <Bars title="Tools opened per day" unit="tool opens" data={fill(s.series.toolOpens, s.days)} />
                  </>
                ) : <><BarsSkeleton /><BarsSkeleton /></>}
              </div>

              {s && s.topTools.length > 0 && (
                <div className="mt-14">
                  <h2 className="text-[20px] font-medium tracking-[-0.015em]">Most opened tools</h2>
                  <p className="mt-1 text-[14px] text-soft">Last {s.days} days</p>
                  <ol className="mt-6 border-t border-line">
                    {s.topTools.map((t, i) => (
                      <li key={t.key} className="grid grid-cols-[28px_1fr_auto] items-center gap-4 border-b border-line py-3 text-[15px]">
                        <span className="font-mono text-[12px] text-soft">{String(i + 1).padStart(2, '0')}</span>
                        <a href={`/tools/${t.key}`} className="min-w-0">
                          <span className="block truncate hover:underline hover:underline-offset-4">{name(t.key)}</span>
                          <span className="mt-1.5 block h-[3px] rounded-full bg-ink" style={{ width: `${Math.max(2, (t.n / topMax) * 100)}%` }} aria-hidden="true" />
                        </a>
                        <span className="tnum font-mono text-[14px] text-mute">{int(t.n)}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </>
          )}
          <p className="mt-14 max-w-[70ch] text-[13px] leading-relaxed text-soft">
            How we count: a browser gets one visitor number on its first visit and keeps it; bots and repeated requests from one address are not counted. Tool opens, shares and views are daily totals. Nothing about a visitor is saved: no addresses, no cookies, nothing typed into a tool. Sponsors see the same numbers, plus monthly views and clicks for their own slot. <a href="/sponsors" className="text-ink underline decoration-rule underline-offset-4 hover:decoration-ink">Sponsor a tool</a>.
          </p>
        </div>
      </section>
    </>
  );
}
