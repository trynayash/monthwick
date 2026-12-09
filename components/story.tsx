'use client';
// The scrollytelling candle. A tall section with a sticky stage: scrolling through it burns the candle down
// month by month. One passive scroll listener, active only while the section is on screen, eases a progress
// value towards the scroll position and writes the figures straight into the DOM; React re-renders only when
// the story moves to its next stage.
import { useEffect, useMemo, useRef, useState } from 'react';
import { addMonths, fullDate, metrics, money, monthYear, SAMPLE, SAMPLE_SIDE, type Metrics, type Profile } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { cn } from '@/lib/cn';
import { Arrow, Button, INK, LINE, Label } from './ui';

// The candle in this figure is drawn in its own units: H is its full height at month zero.
const VW = 360, VH = 520, BASE = 470, H = 400, X0 = 130, X1 = 230, CX = 180;

type Stage = 0 | 1 | 2 | 3;
const COPY: Record<Stage, { title: string; body: (p: Profile, m: Metrics) => string }> = {
  0: { title: 'Today', body: (p, m) => `${money(p.cash, p.cur)} in the bank. Spending ${money(p.burn, p.cur)} a month, earning ${money(p.mrr, p.cur)}. The wick is ${m.flat.toFixed(1)} months long.` },
  1: { title: 'Every month burns a little', body: (p, m) => `${money(m.net, p.cur)} goes each month. Nothing feels urgent, because the bank balance still looks large.` },
  2: { title: 'Start raising', body: (_p, m) => `A seed round takes about ${m.raiseDays} days (Carta median, via Seedforge), and you want ${m.buffer} months of cushion left when it closes. From here the raise has to run in parallel with the company.` },
  3: { title: 'Out of wick', body: (p, m) => `Zero cash on ${fullDate(m.zeroFlat, p.cur)}. Monthwick puts this date on screen while there is still time to move it.` },
};

/** Runs the story on the founder's own numbers when they have a burn that ends, otherwise on the sample. */
function useStoryNumbers(): { p: Profile; m: Metrics; own: boolean } {
  const { profile, side, sample } = useWorkbench();
  return useMemo(() => {
    const m = metrics(profile, side);
    if (!sample && !m.empty && m.net > 0 && m.flat >= 3 && m.flat <= 48) return { p: profile, m, own: true };
    return { p: SAMPLE, m: metrics(SAMPLE, SAMPLE_SIDE), own: false };
  }, [profile, side, sample]);
}

export function Story() {
  const ref = useRef<HTMLElement>(null);
  const { p, m, own } = useStoryNumbers();
  const total = m.flat;
  const raiseAt = Math.max(0, total - (m.raiseDays / 30.4375 + m.buffer)); // month the raise must start
  const raiseFrac = raiseAt / total;
  const [stage, setStage] = useState<Stage>(0);

  // Elements written on every frame.
  const monthEl = useRef<HTMLSpanElement>(null), dateEl = useRef<HTMLDivElement>(null), bankEl = useRef<HTMLDivElement>(null);
  const bodyEl = useRef<SVGRectElement>(null), burntEl = useRef<SVGPathElement>(null), topEl = useRef<SVGGElement>(null);
  const flameEl = useRef<SVGGElement>(null), smokeEl = useRef<SVGPathElement>(null);

  useEffect(() => {
    const section = ref.current; if (!section) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shown = -1, target = 0, raf = 0, last: Stage = 0;

    const paint = (v: number) => {
      const month = v * total, h = Math.max(3, (1 - v) * H), y = BASE - h;
      if (monthEl.current) monthEl.current.textContent = month.toFixed(1);
      if (dateEl.current) dateEl.current.textContent = monthYear(addMonths(month), p.cur);
      if (bankEl.current) bankEl.current.textContent = money(Math.max(0, p.cash - m.net * month), p.cur);
      bodyEl.current?.setAttribute('y', String(y)); bodyEl.current?.setAttribute('height', String(h));
      burntEl.current?.setAttribute('d', `M${X0} ${BASE - H}H${X1}V${BASE - (1 - v) * H}H${X0}Z`);
      topEl.current?.setAttribute('transform', `translate(0 ${y - BASE + H})`);
      const out = Math.min(1, Math.max(0, (v - 0.97) / 0.03));
      flameEl.current?.setAttribute('opacity', String(1 - out));
      smokeEl.current?.setAttribute('opacity', String(out));
      const next: Stage = v >= 0.985 ? 3 : v >= raiseFrac ? 2 : v > 0.04 ? 1 : 0;
      if (next !== last) { last = next; setStage(next); }
    };
    const measure = () => {
      const r = section.getBoundingClientRect();
      const raw = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      return Math.min(1, Math.max(0, (raw - 0.06) / 0.84));
    };
    const tick = () => {
      // Ease towards the scroll position, like a light spring: fast to follow, no overshoot.
      shown = reduce || shown < 0 ? target : shown + (target - shown) * 0.2;
      if (Math.abs(target - shown) < 0.0005) shown = target;
      paint(shown);
      raf = shown === target ? 0 : requestAnimationFrame(tick);
    };
    const onScroll = () => { target = measure(); if (!raf) raf = requestAnimationFrame(tick); };

    // Listen only while the section is on screen.
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) { addEventListener('scroll', onScroll, { passive: true }); onScroll(); }
      else removeEventListener('scroll', onScroll);
    });
    io.observe(section);
    return () => { io.disconnect(); removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [p, m, total, raiseFrac]);

  const copy = COPY[stage];
  const raiseY = BASE - (1 - raiseFrac) * H;

  return (
    <section ref={ref} id="why" aria-label="What runway feels like, month by month" className="relative h-[230vh] sm:h-[320vh]">
      <div className="sticky top-0 flex h-svh items-center overflow-hidden pt-[calc(64px+var(--banner,0px))]">
        <div className="wrap grid w-full items-center gap-6 lg:grid-cols-[1fr_minmax(0,420px)] lg:gap-16">
          <div className="order-2 lg:order-1">
            <Label>Why it is called Monthwick</Label>
            <div className="mt-4 flex items-baseline gap-4 sm:mt-8">
              <span ref={monthEl} className="text-[clamp(56px,11vw,156px)] font-medium leading-[0.85] tracking-[-0.05em] tnum">0.0</span>
              <span className="text-[clamp(18px,2vw,26px)] text-mute">months gone</span>
            </div>
            <div className="mt-4 grid max-w-[560px] grid-cols-2 border-y border-line text-[14px] sm:mt-8">
              <div className="border-r border-line py-3 pr-4">
                <div className="text-[12px] text-soft">Date</div>
                <div ref={dateEl} className="mt-0.5 font-medium tnum" suppressHydrationWarning>{monthYear(addMonths(0), p.cur)}</div>
              </div>
              <div className="py-3 pl-4">
                <div className="text-[12px] text-soft">In the bank</div>
                <div ref={bankEl} className={cn('mt-0.5 font-medium tnum transition-colors', stage === 3 && 'text-dead')} suppressHydrationWarning>{money(p.cash, p.cur)}</div>
              </div>
            </div>
            <div className="mt-4 min-h-[132px] max-w-[52ch] sm:mt-8">
              <div key={stage} className={stage ? 'enter' : undefined}>
                <h3 className={cn('text-[22px] font-medium tracking-[-0.02em]', stage === 2 && 'text-accent', stage === 3 && 'text-dead')}>{copy.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-mute sm:text-[16px]" suppressHydrationWarning>{copy.body(p, m)}</p>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px] text-soft">
              <Button href="#instrument" variant="ghost" size="sm">{own ? 'Change my numbers' : 'Run this on my numbers'} <Arrow /></Button>
              <span className="hidden sm:inline">{own ? 'Drawn from your numbers.' : 'Drawn from the sample: Counterly, a made-up pre-seed startup.'}</span>
            </div>
          </div>

          <div className="order-1 mx-auto w-full max-w-[220px] sm:max-w-[300px] lg:order-2 lg:max-w-none">
            <svg viewBox={`0 0 ${VW} ${VH}`} className="h-auto max-h-[max(80px,calc(100svh_-_var(--banner,0px)_-_464px))] w-full overflow-visible sm:max-h-[40svh] lg:max-h-[72svh]" aria-hidden="true">
              <defs>
                <pattern id="story-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="7" stroke={INK} strokeOpacity="0.16" />
                </pattern>
              </defs>
              {/* What has burned: a dashed outline with light hatching */}
              <path ref={burntEl} d={`M${X0} ${BASE - H}H${X1}V${BASE - H}H${X0}Z`} fill="url(#story-hatch)" />
              <path d={`M${X0} ${BASE}V${BASE - H}H${X1}V${BASE}`} fill="none" stroke={LINE} strokeDasharray="3 4" />
              {/* What is left */}
              <rect ref={bodyEl} x={X0} width={X1 - X0} y={BASE - H} height={H} fill="#fff" stroke={INK} strokeWidth="1.5" />
              {/* Wick, flame and, at the end, smoke */}
              <g ref={topEl}>
                <path d={`M${CX} ${BASE - H}v-14`} stroke={INK} strokeWidth="1.75" strokeLinecap="round" />
                <g ref={flameEl}>
                  <g transform={`translate(${CX - 12} ${BASE - H - 44}) scale(1.2)`}>
                    <g className="animate-flicker" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
                      <path d="M10 0c5 7 9 11 9 18a9 9 0 1 1-18 0C1 12 6 8 10 0Z" fill="#ff4f00" />
                      <path d="M10 12c2.4 3.3 4.2 5.2 4.2 8.2a4.2 4.2 0 1 1-8.4 0c0-2.9 2.2-4.8 4.2-8.2Z" fill="#ffc46b" />
                    </g>
                  </g>
                </g>
                <path ref={smokeEl} opacity="0" d={`M${CX} ${BASE - H - 18}c-8 -10 8 -18 0 -30s8 -18 0 -30`} fill="none" stroke={INK} strokeOpacity="0.35" strokeLinecap="round" />
              </g>
              {/* Start-raising mark */}
              <path d={`M${X0 - 34} ${raiseY}H${X1 + 10}`} stroke="#ff4f00" strokeWidth="1.25" strokeDasharray="4 3" />
              <text x={X1 + 16} y={raiseY + 4} className={cn('font-mono text-[30px] transition-colors sm:text-[11px]', stage >= 2 ? 'fill-accent' : 'fill-soft')}>start raising</text>
              {/* Month scale */}
              {Array.from({ length: Math.floor(total) + 1 }, (_, i) => {
                const yy = BASE - (1 - i / total) * H;
                return <line key={i} x1={X0 - 10} x2={X0} y1={yy} y2={yy} stroke={INK} strokeOpacity={i % 3 === 0 ? 0.5 : 0.2} />;
              })}
              <path d={`M40 ${BASE}H${VW - 40}`} stroke={INK} strokeWidth="1.25" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
