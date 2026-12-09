// The scrollytelling candle. A tall section with a sticky stage: scrolling through it burns the candle down
// month by month. Server HTML, drawn on the sample at month zero; the homepage's script (lib/home/main.ts,
// story) moves it with the scroll and switches to the founder's own numbers when they have a burn that ends.
import { cn } from '@/lib/cn';
import { STAGE_TITLES, STORY, storyView } from '@/lib/home-view';
import { BLANK, BLANK_SIDE } from '@/lib/model';
import { Arrow, Button, INK, LINE, Label } from './ui';

const { VW, VH, BASE, H, X0, X1, CX } = STORY;

export function Story() {
  const s = storyView({ profile: BLANK, side: BLANK_SIDE, sample: false });
  const f = s.frame(0);
  return (
    <section id="why" data-h="story" aria-label="What runway feels like, month by month" className="relative h-[230vh] sm:h-[320vh]">
      <div className="sticky top-0 flex h-svh items-center overflow-hidden pt-[calc(64px+var(--banner,0px))]">
        <div className="wrap grid w-full items-center gap-6 lg:grid-cols-[1fr_minmax(0,420px)] lg:gap-16">
          <div className="order-2 lg:order-1">
            <Label>Why it is called Monthwick</Label>
            <div className="mt-4 flex items-baseline gap-4 sm:mt-8">
              <span data-h="story-month" className="text-[clamp(56px,11vw,156px)] font-medium leading-[0.85] tracking-[-0.05em] tnum">{f.month}</span>
              <span className="text-[clamp(18px,2vw,26px)] text-mute">months gone</span>
            </div>
            <div className="mt-4 grid max-w-[560px] grid-cols-2 border-y border-line text-[14px] sm:mt-8">
              <div className="border-r border-line py-3 pr-4">
                <div className="text-[12px] text-soft">Date</div>
                <div data-h="story-date" className="mt-0.5 font-medium tnum">{f.date}</div>
              </div>
              <div className="py-3 pl-4">
                <div className="text-[12px] text-soft">In the bank</div>
                <div data-h="story-bank" className="mt-0.5 font-medium tnum transition-colors">{f.bank}</div>
              </div>
            </div>
            <div className="mt-4 min-h-[132px] max-w-[52ch] sm:mt-8">
              <div data-h="stage">
                <h3 data-h="stage-title" className="text-[22px] font-medium tracking-[-0.02em]">{STAGE_TITLES[0]}</h3>
                <p data-h="stage-body" className="mt-2 text-[15px] leading-relaxed text-mute sm:text-[16px]">{s.body[0]}</p>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px] text-soft">
              <Button href="#instrument" variant="ghost" size="sm"><span data-h="story-button">{s.button}</span> <Arrow /></Button>
              <span className="hidden sm:inline" data-h="story-note">{s.note}</span>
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
              <path data-h="story-burnt" d={f.burnt} fill="url(#story-hatch)" />
              <path d={`M${X0} ${BASE}V${BASE - H}H${X1}V${BASE}`} fill="none" stroke={LINE} strokeDasharray="3 4" />
              {/* What is left */}
              <rect data-h="story-body" x={X0} width={X1 - X0} y={f.y} height={f.h} fill="#fff" stroke={INK} strokeWidth="1.5" />
              {/* Wick, flame and, at the end, smoke */}
              <g data-h="story-top" transform={`translate(0 ${f.lift})`}>
                <path d={`M${CX} ${BASE - H}v-14`} stroke={INK} strokeWidth="1.75" strokeLinecap="round" />
                <g data-h="story-flame" opacity={f.flame}>
                  <g transform={`translate(${CX - 12} ${BASE - H - 44}) scale(1.2)`}>
                    <g className="animate-flicker" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
                      <path d="M10 0c5 7 9 11 9 18a9 9 0 1 1-18 0C1 12 6 8 10 0Z" fill="#ff4f00" />
                      <path d="M10 12c2.4 3.3 4.2 5.2 4.2 8.2a4.2 4.2 0 1 1-8.4 0c0-2.9 2.2-4.8 4.2-8.2Z" fill="#ffc46b" />
                    </g>
                  </g>
                </g>
                <path data-h="story-smoke" opacity={f.smoke} d={`M${CX} ${BASE - H - 18}c-8 -10 8 -18 0 -30s8 -18 0 -30`} fill="none" stroke={INK} strokeOpacity="0.35" strokeLinecap="round" />
              </g>
              {/* Start-raising mark */}
              <path data-h="story-raise" d={`M${X0 - 34} ${s.raiseY}H${X1 + 10}`} stroke="#ff4f00" strokeWidth="1.25" strokeDasharray="4 3" />
              <text data-h="story-raise-label" x={X1 + 16} y={s.raiseY + 4} className={cn('font-mono text-[30px] transition-colors sm:text-[11px]', 'fill-soft')}>start raising</text>
              {/* Month scale */}
              <g data-h="story-ticks">
                {s.ticks.map((t, i) => <line key={i} x1={X0 - 10} x2={X0} y1={t.y} y2={t.y} stroke={INK} strokeOpacity={t.major ? 0.5 : 0.2} />)}
              </g>
              <path d={`M40 ${BASE}H${VW - 40}`} stroke={INK} strokeWidth="1.25" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
