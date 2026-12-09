'use client';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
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
  const reduce = useReducedMotion();
  const { p, m, own } = useStoryNumbers();
  const total = m.flat;
  const raiseAt = Math.max(0, total - (m.raiseDays / 30.4375 + m.buffer)); // month the raise must start
  const raiseFrac = raiseAt / total;

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const raw = useTransform(scrollYProgress, [0.06, 0.9], [0, 1], { clamp: true });
  const t = useSpring(raw, { stiffness: 120, damping: 30, mass: 0.4 });
  const prog = reduce ? raw : t;

  const height = useTransform(prog, v => Math.max(3, (1 - v) * H));
  const y = useTransform(prog, v => BASE - Math.max(3, (1 - v) * H));
  const flameOpacity = useTransform(prog, [0.97, 1], [1, 0]);
  const smokeOpacity = useTransform(prog, [0.97, 1], [0, 1]);
  const lift = useTransform(y, v => v - BASE + H);
  const burnt = useTransform(prog, v => `M${X0} ${BASE - H}H${X1}V${BASE - (1 - v) * H}H${X0}Z`);

  const [stage, setStage] = useState<Stage>(0);
  const [month, setMonth] = useState(0);
  useMotionValueEvent(prog, 'change', v => {
    setMonth(v * total);
    setStage(v >= 0.985 ? 3 : v >= raiseFrac ? 2 : v > 0.04 ? 1 : 0);
  });

  const left = Math.max(0, p.cash - m.net * month);
  const copy = COPY[stage];
  const raiseY = BASE - (1 - raiseFrac) * H;

  return (
    <section ref={ref} id="why" aria-label="What runway feels like, month by month" className="relative h-[320vh]">
      <div className="sticky top-0 flex h-svh items-center overflow-hidden pt-[calc(64px+var(--banner,0px))]">
        <div className="wrap grid w-full items-center gap-6 lg:grid-cols-[1fr_minmax(0,420px)] lg:gap-16">
          <div className="order-2 lg:order-1">
            <Label>Why it is called Monthwick</Label>
            <div className="mt-4 flex items-baseline gap-4 sm:mt-8">
              <span className="text-[clamp(56px,11vw,156px)] font-medium leading-[0.85] tracking-[-0.05em] tnum">{month.toFixed(1)}</span>
              <span className="text-[clamp(18px,2vw,26px)] text-mute">months gone</span>
            </div>
            <div className="mt-4 grid max-w-[560px] grid-cols-2 border-y border-line text-[14px] sm:mt-8">
              <div className="border-r border-line py-3 pr-4">
                <div className="text-[12px] text-soft">Date</div>
                <div className="mt-0.5 font-medium tnum" suppressHydrationWarning>{monthYear(addMonths(month), p.cur)}</div>
              </div>
              <div className="py-3 pl-4">
                <div className="text-[12px] text-soft">In the bank</div>
                <div className={cn('mt-0.5 font-medium tnum transition-colors', stage === 3 && 'text-dead')}>{money(left, p.cur)}</div>
              </div>
            </div>
            <div className="mt-4 min-h-[132px] max-w-[52ch] sm:mt-8">
              <motion.div key={stage} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
                <h3 className={cn('text-[22px] font-medium tracking-[-0.02em]', stage === 2 && 'text-accent', stage === 3 && 'text-dead')}>{copy.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-mute sm:text-[16px]" suppressHydrationWarning>{copy.body(p, m)}</p>
              </motion.div>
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
              <motion.path d={burnt} fill="url(#story-hatch)" />
              <path d={`M${X0} ${BASE}V${BASE - H}H${X1}V${BASE}`} fill="none" stroke={LINE} strokeDasharray="3 4" />
              {/* What is left */}
              <motion.rect x={X0} width={X1 - X0} y={y} height={height} fill="#fff" stroke={INK} strokeWidth="1.5" />
              {/* Wick, flame and, at the end, smoke */}
              <motion.g style={{ y: lift }}>
                <path d={`M${CX} ${BASE - H}v-14`} stroke={INK} strokeWidth="1.75" strokeLinecap="round" />
                <motion.g style={{ opacity: flameOpacity }}>
                  <g transform={`translate(${CX - 12} ${BASE - H - 44}) scale(1.2)`}>
                    <g className="animate-flicker" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
                      <path d="M10 0c5 7 9 11 9 18a9 9 0 1 1-18 0C1 12 6 8 10 0Z" fill="#ff4f00" />
                      <path d="M10 12c2.4 3.3 4.2 5.2 4.2 8.2a4.2 4.2 0 1 1-8.4 0c0-2.9 2.2-4.8 4.2-8.2Z" fill="#ffc46b" />
                    </g>
                  </g>
                </motion.g>
                <motion.path style={{ opacity: smokeOpacity }} d={`M${CX} ${BASE - H - 18}c-8 -10 8 -18 0 -30s8 -18 0 -30`} fill="none" stroke={INK} strokeOpacity="0.35" strokeLinecap="round" />
              </motion.g>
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
