'use client';
import { motion, useReducedMotion } from 'motion/react';
import { useMemo } from 'react';
import { fullDate, metrics, money } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { EASE, INK, LINE, Live } from './ui';

// Drawing units. One month of runway is MO units of candle; the ghost outline is two years.
const W = 520, H = 520, BASE = 448, MO = 13.5, SPAN = 24;
const X0 = 190, X1 = 310, CX = (X0 + X1) / 2;
const MONO = 'font-mono';
const IDLE = 10; // months drawn while the numbers are empty

/**
 * Fig. 1: the founder's runway drawn as a candle, the way an engineer would draw a part.
 * Height is months of cash at flat revenue; the hatched part is the time a seed round takes.
 */
export function CandleFigure() {
  const { profile, side } = useWorkbench();
  const m = useMemo(() => metrics(profile, side), [profile, side]);
  const reduce = useReducedMotion();

  const infinite = m.empty ? false : m.net <= 0;
  // Before any numbers, a lit candle of a nominal length stands in, so the hero never shows a dead stub.
  const months = m.empty ? IDLE : infinite ? SPAN : Math.min(m.flat, SPAN);
  const top = BASE - Math.max(months, 0.35) * MO;
  const raise = m.raiseDays / 30.4375 + m.buffer; // months a round needs, with the cushion
  const raiseY = BASE - Math.min(raise, months) * MO;
  const showRaise = !m.empty && !infinite;
  const label = m.empty ? '–' : infinite ? 'No limit' : `${m.flat.toFixed(1)} mo`;

  const draw = (delay: number, duration = 1.1) => ({
    initial: reduce ? false : { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { pathLength: { duration, delay, ease: EASE }, opacity: { duration: 0.2, delay } },
  });
  const fade = (delay: number) => ({ initial: reduce ? false : { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.6, delay } });
  const glide = { duration: reduce ? 0 : 0.8, ease: EASE };

  return (
    <figure className="relative">
      <svg viewBox={`24 56 ${W - 48} ${H - 56}`} className="h-auto w-full overflow-visible" role="img" aria-label={m.empty ? "A lit candle, waiting for your numbers" : `Runway drawn as a candle: ${label}`}>
        <defs>
          <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="7" stroke={INK} strokeOpacity="0.32" strokeWidth="1" />
          </pattern>
          <pattern id="ground" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke={INK} strokeOpacity="0.22" strokeWidth="1" />
          </pattern>
          <clipPath id="body"><motion.rect x={X0} width={X1 - X0} initial={false} animate={{ y: top, height: BASE - top }} transition={glide} /></clipPath>
        </defs>

        {/* Ground */}
        <motion.rect {...fade(0.2)} x="40" y={BASE} width={W - 80} height="12" fill="url(#ground)" />
        <motion.path {...draw(0, 1.2)} d={`M40 ${BASE}H${W - 40}`} stroke={INK} strokeWidth="1.25" fill="none" />

        {/* Scale: a two-year ghost outline with a tick every month */}
        <motion.path {...draw(0.25, 1.4)} d={`M${X0} ${BASE}V${BASE - SPAN * MO}H${X1}V${BASE}`} stroke={LINE} strokeWidth="1" strokeDasharray="3 4" fill="none" />
        {Array.from({ length: SPAN + 1 }, (_, i) => {
          const y = BASE - i * MO, major = i % 6 === 0;
          return (
            <motion.g key={i} {...fade(0.4 + i * 0.025)}>
              <line x1={X0 - (major ? 12 : 6)} x2={X0} y1={y} y2={y} stroke={major ? INK : LINE} strokeOpacity={major ? 0.5 : 1} />
              {major && i > 0 && <text x={X0 - 18} y={y + 4} textAnchor="end" className={`${MONO} fill-soft text-[17px] sm:text-[10.5px]`}>{i === SPAN ? '24 mo' : i}</text>}
            </motion.g>
          );
        })}

        {/* The candle */}
        <motion.rect x={X0} width={X1 - X0} fill="#fff" initial={reduce ? false : { y: BASE, height: 0 }} animate={{ y: top, height: BASE - top }} transition={{ ...glide, delay: reduce ? 0 : 0.5, duration: reduce ? 0 : 1.2 }} />
        <g clipPath="url(#body)">
          {showRaise && <motion.rect x={X0} width={X1 - X0} fill="url(#hatch)" initial={false} animate={{ y: raiseY, height: BASE - raiseY }} transition={glide} />}
        </g>
        <motion.rect x={X0} width={X1 - X0} fill="none" stroke={INK} strokeWidth="1.5" initial={reduce ? false : { y: BASE, height: 0 }} animate={{ y: top, height: BASE - top }} transition={{ ...glide, delay: reduce ? 0 : 0.5, duration: reduce ? 0 : 1.2 }} />

        {/* Before any numbers: say what the candle is waiting for, inside its body. */}
        {m.empty && (
          <motion.g {...fade(1.4)}>
            <text x={CX} y={BASE - 5.6 * MO} textAnchor="middle" className={`${MONO} fill-soft text-[17px] sm:text-[12px]`}>add your</text>
            <text x={CX} y={BASE - 5.6 * MO + 20} textAnchor="middle" className={`${MONO} fill-soft text-[17px] sm:text-[12px]`}>numbers</text>
          </motion.g>
        )}

        {/* Wick and flame */}
        <motion.g initial={reduce ? false : { y: BASE }} animate={{ y: top }} transition={{ ...glide, delay: reduce ? 0 : 0.5, duration: reduce ? 0 : 1.2 }}>
          <path d={`M${CX} 0V-13`} stroke={INK} strokeWidth="1.75" strokeLinecap="round" />
          <motion.g initial={reduce ? false : { opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: reduce ? 0 : 1.6, ease: EASE }} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
            {/* Flame base sits over the wick tip (wick ends at -13; the flame's round base ends 29.7 units below its top). */}
            <g transform={`translate(${CX - 11} -40) scale(1.1)`}>
              <g className="animate-flicker" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
                <path d="M10 0c5 7 9 11 9 18a9 9 0 1 1-18 0C1 12 6 8 10 0Z" fill="#ff4f00" />
                <path d="M10 12c2.4 3.3 4.2 5.2 4.2 8.2a4.2 4.2 0 1 1-8.4 0c0-2.9 2.2-4.8 4.2-8.2Z" fill="#ffc46b" />
              </g>
            </g>
          </motion.g>
        </motion.g>

        {/* Dimension: runway. Hidden until there are numbers: at zero height the arrows collapse into stray marks. */}
        {!m.empty && <motion.g {...fade(1.3)}>
          <motion.path initial={false} animate={{ d: `M${X1 + 8} ${top}H${X1 + 52}M${X1 + 8} ${BASE}H${X1 + 52}` }} transition={glide} stroke={INK} strokeOpacity="0.45" strokeWidth="1" />
          <motion.path initial={false} animate={{ d: `M${X1 + 40} ${top + 1}V${BASE - 1}M${X1 + 36} ${top + 8}L${X1 + 40} ${top + 1}L${X1 + 44} ${top + 8}M${X1 + 36} ${BASE - 8}L${X1 + 40} ${BASE - 1}L${X1 + 44} ${BASE - 8}` }} transition={glide} stroke={INK} strokeWidth="1.25" fill="none" />
          <motion.g initial={false} animate={{ y: (top + BASE) / 2 }} transition={glide}>
            <text x={X1 + 58} y="-2" className={`${MONO} fill-ink text-[22px] font-medium`} suppressHydrationWarning>{label}</text>
            <text x={X1 + 58} y="19" className={`${MONO} fill-soft text-[15px] sm:text-[11px]`}>{infinite ? 'revenue covers spend' : 'to zero cash'}</text>
          </motion.g>
        </motion.g>}

        {/* Callout: when to start raising */}
        {showRaise && (
          <motion.g {...fade(1.6)}>
            <motion.path initial={false} animate={{ d: `M${X0 - 4} ${raiseY}H${X1}` }} transition={glide} stroke="#ff4f00" strokeWidth="1.25" strokeDasharray="4 3" />
            <motion.g initial={false} animate={{ y: raiseY }} transition={glide}>
              <circle cx={X0 - 4} cy="0" r="2.5" fill="#ff4f00" />
              <path d={`M${X0 - 8} 0L${X0 - 30} -26H${X0 - 160}`} stroke={INK} strokeOpacity="0.45" fill="none" />
              <text x={X0 - 160} y="-33" className={`${MONO} fill-soft text-[13px] uppercase tracking-[0.06em] sm:text-[10.5px] sm:tracking-[0.08em]`}>Start raising by</text>
              <text x={X0 - 160} y="-11" className="fill-ink text-[17px] font-medium sm:text-[15px]" suppressHydrationWarning>{fullDate(m.startBy, profile.cur)}</text>
            </motion.g>
          </motion.g>
        )}
      </svg>

      <figcaption className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-line pt-3 text-[13px] text-mute">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-soft">Fig. 1</span>
        <Live>
          {m.empty
            ? 'Add your numbers and the candle is drawn to scale.'
            : infinite
              ? `Revenue covers spend by ${money(-m.net, profile.cur)} a month, so the candle is not burning.`
              : `Runway = cash ÷ (spend − revenue) = ${money(profile.cash, profile.cur)} ÷ ${money(m.net, profile.cur)}. Hatched: the ${m.raiseDays} days a seed round takes, plus ${m.buffer} months of cushion.`}
        </Live>
      </figcaption>
    </figure>
  );
}
