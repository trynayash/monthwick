// Fig. 1: the founder's runway drawn as a candle, the way an engineer would draw a part. Height is months of
// cash at flat revenue; the hatched part is the time a seed round takes. Server HTML, drawn for the empty
// profile; the homepage's script (lib/home/main.ts, candle) redraws it from the founder's numbers through the
// data-h hooks. It draws itself in on load and glides to new numbers: all CSS (globals.css .a-fade, .a-draw, .cf-*).
import type { CSSProperties } from 'react';
import { CANDLE, candleView } from '@/lib/home-view';
import { BLANK, BLANK_SIDE } from '@/lib/model';
import { INK, LINE, rv } from './ui';

const { W, H, BASE, MO, SPAN, X0, X1, CX } = CANDLE;
const MONO = 'font-mono';

const draw = (delay: number, duration = 1.1) => ({ pathLength: 1, className: 'a-draw', style: rv(delay, { '--dur': `${duration}s` }) });
const fade = (delay: number) => ({ className: 'a-fade', style: rv(delay) });
// Geometry set as CSS too, so a change of numbers glides (the attributes stay for browsers that cannot).
const box = (y: number): { y: number; height: number; style: CSSProperties } => ({ y, height: BASE - y, style: { y, height: BASE - y } });
const path = (d: string) => ({ d, style: { d: `path("${d}")` } as CSSProperties });
const at = (y: number) => ({ style: { transform: `translateY(${y}px)` } as CSSProperties });

export function CandleFigure() {
  const v = candleView(BLANK, BLANK_SIDE);
  return (
    <figure className="relative" data-h="candle">
      <svg viewBox={`24 56 ${W - 48} ${H - 56}`} className="h-auto w-full overflow-visible" role="img" aria-label={v.aria} data-h="aria">
        <defs>
          <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="7" stroke={INK} strokeOpacity="0.32" strokeWidth="1" />
          </pattern>
          <pattern id="ground" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke={INK} strokeOpacity="0.22" strokeWidth="1" />
          </pattern>
          <clipPath id="body"><rect className="cf-glide" x={X0} width={X1 - X0} {...box(v.top)} data-h="top" /></clipPath>
        </defs>

        {/* Ground */}
        <rect {...fade(0.2)} x="40" y={BASE} width={W - 80} height="12" fill="url(#ground)" />
        <path {...draw(0, 1.2)} d={`M40 ${BASE}H${W - 40}`} stroke={INK} strokeWidth="1.25" fill="none" />

        {/* Scale: a two-year ghost outline with a tick every month */}
        <path {...fade(0.25)} d={`M${X0} ${BASE}V${BASE - SPAN * MO}H${X1}V${BASE}`} stroke={LINE} strokeWidth="1" strokeDasharray="3 4" fill="none" />
        {Array.from({ length: SPAN + 1 }, (_, i) => {
          const y = BASE - i * MO, major = i % 6 === 0;
          return (
            <g key={i} {...fade(0.4 + i * 0.025)}>
              <line x1={X0 - (major ? 12 : 6)} x2={X0} y1={y} y2={y} stroke={major ? INK : LINE} strokeOpacity={major ? 0.5 : 1} />
              {major && i > 0 && <text x={X0 - 18} y={y + 4} textAnchor="end" className={`${MONO} fill-soft text-[17px] sm:text-[10.5px]`}>{i === SPAN ? '24 mo' : i}</text>}
            </g>
          );
        })}

        {/* The candle */}
        <g className="cf-grow">
          <rect className="cf-glide" x={X0} width={X1 - X0} fill="#fff" {...box(v.top)} data-h="top" />
          <g clipPath="url(#body)">
            <rect className="cf-glide" x={X0} width={X1 - X0} fill="url(#hatch)" {...box(v.raiseY)} data-h="raise-box" display={v.showRaise ? undefined : 'none'} />
          </g>
          <rect className="cf-glide" x={X0} width={X1 - X0} fill="none" stroke={INK} strokeWidth="1.5" {...box(v.top)} data-h="top" />
        </g>

        {/* Before any numbers: say what the candle is waiting for, inside its body. */}
        <g {...fade(1.4)} data-h="waiting" display={v.empty ? undefined : 'none'}>
          <text x={CX} y={BASE - 5.6 * MO} textAnchor="middle" className={`${MONO} fill-soft text-[17px] sm:text-[12px]`}>add your</text>
          <text x={CX} y={BASE - 5.6 * MO + 20} textAnchor="middle" className={`${MONO} fill-soft text-[17px] sm:text-[12px]`}>numbers</text>
        </g>

        {/* Wick and flame */}
        <g className="cf-glide cf-wick" style={{ transform: `translateY(${v.top}px)`, '--from': `${BASE - v.top}px` } as CSSProperties} data-h="wick">
          <path d={`M${CX} 0V-13`} stroke={INK} strokeWidth="1.75" strokeLinecap="round" />
          <g className="cf-flame">
            {/* Flame base sits over the wick tip (wick ends at -13; the flame's round base ends 29.7 units below its top). */}
            <g transform={`translate(${CX - 11} -40) scale(1.1)`}>
              <g className="animate-flicker" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
                <path d="M10 0c5 7 9 11 9 18a9 9 0 1 1-18 0C1 12 6 8 10 0Z" fill="#ff4f00" />
                <path d="M10 12c2.4 3.3 4.2 5.2 4.2 8.2a4.2 4.2 0 1 1-8.4 0c0-2.9 2.2-4.8 4.2-8.2Z" fill="#ffc46b" />
              </g>
            </g>
          </g>
        </g>

        {/* Dimension: runway. Hidden until there are numbers: at zero height the arrows collapse into stray marks. */}
        <g {...fade(1.3)} data-h="dimension" display={v.empty ? 'none' : undefined}>
          <path className="cf-glide" {...path(v.ticks)} stroke={INK} strokeOpacity="0.45" strokeWidth="1" data-h="ticks" />
          <path className="cf-glide" {...path(v.arrow)} stroke={INK} strokeWidth="1.25" fill="none" data-h="arrow" />
          <g className="cf-glide" {...at((v.top + BASE) / 2)} data-h="mid">
            <text x={X1 + 58} y="-2" className={`${MONO} fill-ink text-[22px] font-medium`} data-h="label">{v.label}</text>
            <text x={X1 + 58} y="19" className={`${MONO} fill-soft text-[15px] sm:text-[11px]`} data-h="sub">{v.sub}</text>
          </g>
        </g>

        {/* Callout: when to start raising */}
        <g {...fade(1.6)} data-h="raise" display={v.showRaise ? undefined : 'none'}>
          <path className="cf-glide" {...path(v.raiseLine)} stroke="#ff4f00" strokeWidth="1.25" strokeDasharray="4 3" data-h="raise-line" />
          <g className="cf-glide" {...at(v.raiseY)} data-h="raise-at">
            <circle cx={X0 - 4} cy="0" r="2.5" fill="#ff4f00" />
            <path d={`M${X0 - 8} 0L${X0 - 30} -26H${X0 - 160}`} stroke={INK} strokeOpacity="0.45" fill="none" />
            <text x={X0 - 160} y="-33" className={`${MONO} fill-soft text-[13px] uppercase tracking-[0.06em] sm:text-[10.5px] sm:tracking-[0.08em]`}>Start raising by</text>
            <text x={X0 - 160} y="-11" className="fill-ink text-[17px] font-medium sm:text-[15px]" data-h="start-by">{v.startBy}</text>
          </g>
        </g>
      </svg>

      <figcaption className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-line pt-3 text-[13px] text-mute">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-soft">Fig. 1</span>
        <span data-h="caption">{v.caption}</span>
      </figcaption>
    </figure>
  );
}
