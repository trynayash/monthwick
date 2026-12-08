'use client';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { addMonths, clamp, fullDate, metrics, monthYear } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { openShare } from './share-dialog';
import { Arrow, Button, Candle, Eyebrow, Live } from './ui';

const FACTS: [string, string][] = [
  ['142 days', "The median seed round, start to close. Carta's figure, as cited by Seedforge."],
  ['+ 3 months', 'The cushion to keep on top, so you never negotiate with an empty bank.'],
  ['1 question', "Paul Graham's test: at this growth, does revenue pass spend before the cash runs out?"],
];

/** One candle per month of runway. Scrolling burns them down, one month at a time. */
export function Burn() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { profile, side } = useWorkbench();
  const m = useMemo(() => metrics(profile, side), [profile, side]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [progress, setProgress] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', v => setProgress(v));

  const burning = !m.empty && m.net > 0;
  const total = burning ? clamp(Math.ceil(m.flat), 1, 24) : 12;
  // The first tenth of the scroll shows every candle lit; the last tenth holds the ending.
  const burnt = !burning || reduce ? 0 : clamp(Math.floor(((progress - 0.1) / 0.75) * (total + 0.5)), 0, total);
  const raiseAt = burning ? Math.floor(m.flat - (m.raiseDays / 30.4375 + m.buffer)) : -1;
  const c = profile.cur;

  let big: string, small: string;
  if (m.empty) { big = 'No numbers yet'; small = 'Type your cash, spend and revenue above and this row becomes your runway.'; }
  else if (!burning) { big = 'Not burning'; small = 'Revenue covers spend. These candles do not get shorter.'; }
  else if (burnt === 0) { big = `${m.flat.toFixed(1)} months of wick`; small = `At today's revenue, the bank reaches zero around ${fullDate(m.zeroFlat, c)}. Keep scrolling.`; }
  else if (burnt >= total) { big = 'Out of wick'; small = `This is ${monthYear(m.zeroFlat, c)}. Monthwick names the date while there is still time to change it.`; }
  else if (raiseAt >= 0 && burnt === raiseAt) { big = `Month ${burnt}: start raising`; small = `A round takes about ${m.raiseDays} days, plus ${m.buffer} months of cushion. Wait longer and you negotiate with an empty bank.`; }
  else { big = `Month ${burnt}`; small = `${monthYear(addMonths(burnt), c)}. ${Math.max(0, m.flat - burnt).toFixed(1)} months left${raiseAt >= 0 && burnt > raiseAt ? ', and the safe date to start raising has passed.' : '.'}`; }

  return (
    <section id="why" ref={ref} aria-labelledby="why-title" className={cn('relative bg-night text-white', reduce ? 'py-28' : 'h-[260vh]')}>
      <div className={cn('flex flex-col justify-center overflow-hidden', !reduce && 'sticky top-0 h-svh')}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="dot-grid absolute inset-0 text-white opacity-40 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_45%,#000,transparent)]" />
          <div className="absolute left-1/2 top-1/2 h-[520px] w-[1100px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_79_0/0.16),transparent)] blur-3xl transition-opacity duration-700" style={{ opacity: 1 - burnt / total }} />
        </div>

        <div className="wrap relative">
          <div className="max-w-[820px]">
            <Eyebrow dark>Why it is called Monthwick</Eyebrow>
            <h2 id="why-title" className="mt-5 text-[clamp(32px,5vw,64px)] font-semibold leading-[1] tracking-[-0.04em] text-balance">
              Every startup is a candle. <span className="text-white/40">Every month is a little less wick.</span>
            </h2>
          </div>

          <div className="mt-16 flex h-[clamp(96px,20vh,200px)] items-end gap-[clamp(4px,1vw,14px)]" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => {
              const out = burning && i < burnt, last = burning && i === total - 1 && m.flat < total;
              return (
                <div key={i} className="relative flex h-full min-w-0 flex-1 flex-col items-center justify-end" style={{ maxWidth: 84 }}>
                  {i === raiseAt && (
                    <span className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-white after:absolute after:left-1/2 after:top-full after:h-2 after:w-px after:bg-accent">
                      Start raising
                    </span>
                  )}
                  <Candle dark lit={!out} level={out ? 0.1 : last ? clamp(m.flat - (total - 1), 0.25, 1) : 1} />
                  <span className={cn('mt-2 font-mono text-[10px] tabular-nums transition-colors', out ? 'text-white/20' : 'text-white/45')}>{i + 1}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-8 grid gap-8 border-t border-white/10 pt-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <div aria-live="polite">
              <Live as="div" className="font-mono text-[clamp(26px,3.4vw,40px)] font-medium tracking-tight">{big}</Live>
              <Live as="p" className="mt-2 max-w-[52ch] text-[15px] leading-relaxed text-white/60">{small}</Live>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Button variant="accent" onClick={() => openShare()}>Share my wick <Arrow /></Button>
                <Button variant="dark" href="/tools/timeline">When do I start raising?</Button>
              </div>
            </div>
            <dl className="hidden gap-5 sm:grid sm:grid-cols-3 lg:gap-6">
              {FACTS.map(([k, v]) => (
                <div key={k}>
                  <dt className="font-mono text-lg font-medium text-accent">{k}</dt>
                  <dd className="mt-1.5 text-[13px] leading-relaxed text-white/55">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
