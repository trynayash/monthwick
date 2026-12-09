'use client';
import { motion, useReducedMotion } from 'motion/react';
import { track } from '@/lib/api';
import { CandleFigure } from './candle-figure';
import { QuickNumbers } from './instrument';
import { Arrow, Button, EASE, Flame, Label, Streak } from './ui';

const WORDS = ['How', 'many', 'months', 'are', 'left', 'on', 'your'];

function Word({ children, i, className = '' }: { children: React.ReactNode; i: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className={`inline-block overflow-hidden pb-[0.1em] align-bottom ${className}`}>
      <motion.span className="inline-block" initial={reduce ? false : { y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.8, delay: 0.05 + i * 0.05, ease: EASE }}>
        {children}
      </motion.span>
    </span>
  );
}

/** "wick", in the hand-lettered face, with the dot of the i replaced by a small flame. */
function Wick() {
  return (
    <span className="relative inline-block whitespace-nowrap pr-[0.16em] font-hand text-[1.32em] font-bold leading-[0.7] tracking-normal">
      w
      <span className="relative inline-block">
        ı
        <Flame className="absolute bottom-[0.44em] left-[calc(50%+0.07em)] h-[0.22em] w-[0.15em] -translate-x-1/2" />
      </span>
      ck?
    </span>
  );
}

/** A pencil note in the margin, with a hand-drawn arrow. The caller sets its display, so it shows only where it fits. */
function Note({ children, className, arrow }: { children: React.ReactNode; className?: string; arrow: 'down' | 'left' }) {
  return (
    <span className={`pointer-events-none select-none items-center gap-1.5 font-hand text-[21px] font-medium leading-none text-mute ${className ?? ''}`} aria-hidden="true">
      {arrow === 'left' && (
        // A pencil swoosh that ends pointing left, at the button; the head follows the curve's last direction.
        <svg width="40" height="22" viewBox="0 0 40 22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mt-1 shrink-0">
          <path d="M38 5C31 15 19 17 6 13" /><path d="M12.8 9.5 6 13l5.4 5.4" />
        </svg>
      )}
      <span className="-rotate-2 pb-0.5">{children}</span>
      {arrow === 'down' && (
        // Curls down and to the right, towards the fields below the note.
        <svg width="24" height="30" viewBox="0 0 24 30" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="-mb-3 shrink-0 self-end">
          <path d="M3 3c9 1 15 8 13 23" /><path d="M10.6 20.8 16 26l4.4-6" />
        </svg>
      )}
    </span>
  );
}

const SPEC: [string, string][] = [
  ['Tools', '24, all connected'],
  ['Sign-up', 'None'],
  ['Your numbers', 'In your browser'],
  ['Currencies', '$ ₹ € £'],
];
// Two columns on phones, one row of four from sm up, with a rule between each pair.
const CELL = ['pr-4', 'border-l pl-4', 'pr-4 sm:border-l sm:pl-4', 'border-l pl-4'];

export function Hero() {
  const reduce = useReducedMotion();
  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: EASE },
  });
  return (
    // On laptops and up the hero is one screen tall: content centred under the 64px bar, nothing past the fold.
    // Phones: headline, the four numbers, then the candle they redraw, all on the first screen; the rest follows.
    // Tablets: one column, as before. Laptops and up: two columns, one screen tall, nothing past the fold.
    <section id="top" className="flex flex-col justify-center pb-16 pt-[calc(72px+var(--banner,0px))] sm:pt-[calc(7rem+var(--banner,0px))] lg:landscape:min-h-svh lg:pb-10 lg:pt-[calc(5rem+var(--banner,0px))]">
      <div className="wrap grid w-full items-center gap-5 sm:gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-x-14 lg:gap-y-0">
        <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
          <motion.div {...fade(0)} className="hidden sm:block"><Label>The free founder workbench</Label></motion.div>
          <h1 className="max-w-[19ch] text-[clamp(32px,8.6vw,42px)] font-medium leading-[0.98] tracking-[-0.045em] text-balance sm:mt-6 sm:text-[clamp(42px,4.6vw,70px)]">
            <span className="sr-only">How many months are left on your wick?</span>
            <span aria-hidden="true">
              {WORDS.map((w, i) => <Word key={w} i={i}>{w}&nbsp;</Word>)}
              <Word i={WORDS.length} className="-mt-[0.35em] pt-[0.35em] -mr-[0.12em] pr-[0.12em]"><Wick /></Word>
            </span>
          </h1>
          <motion.p {...fade(0.5)} className="mt-6 hidden max-w-[48ch] text-[clamp(16.5px,1.3vw,18.5px)] leading-relaxed text-mute text-pretty sm:block">
            Four numbers give you the month your cash runs out, whether you are default alive, and the three moves that change it. Then 24 tools pick up the same numbers.
          </motion.p>
          <motion.div {...fade(0.4)} className="sm:hidden">
            <Note arrow="down" className="mt-4 inline-flex pl-1">start here, it takes twenty seconds</Note>
            <QuickNumbers className="mt-2" />
          </motion.div>
        </div>
        {/* The drawing is almost square, so its width is capped by the screen height as well: it never pushes the hero past the fold. */}
        <div className="mx-auto -mt-6 w-full max-w-[min(100%,max(270px,calc(100svh-400px)))] sm:order-3 sm:mt-0 sm:max-w-[480px] lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mr-0 lg:max-w-[min(100%,calc((100svh-210px)*0.92))]">
          <CandleFigure />
        </div>
        <div className="sm:order-2 sm:-mt-4 lg:order-none lg:col-start-1 lg:row-start-2 lg:mt-0 lg:self-start">
          <motion.p {...fade(0.5)} className="max-w-[48ch] text-[16.5px] leading-relaxed text-mute text-pretty sm:hidden">
            Type your cash, spend, revenue and growth. You get the month your cash runs out, whether you are default alive, and 24 tools that pick up the same numbers.
          </motion.p>
          <motion.div {...fade(0.62)} className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 sm:mt-0 lg:mt-8">
            <Button href="#instrument" size="lg" className="relative" onClick={() => track('cta', 'hero')}><Streak />Measure your wick <Arrow /></Button>
            {/* The link and its note wrap as one, so the arrow always has the link beside it. */}
            <span className="flex items-center gap-x-6">
              <Button href="/app" variant="text" onClick={() => track('cta', 'hero-workbench')}>Open the workbench</Button>
              <Note arrow="left" className="hidden min-[390px]:inline-flex sm:hidden xl:inline-flex">free, and no sign-up</Note>
            </span>
          </motion.div>
          <motion.dl {...fade(0.75)} className="mt-10 grid max-w-[640px] grid-cols-2 border-t border-line sm:grid-cols-4 lg:mt-12">
            {SPEC.map(([k, v], i) => (
              <div key={k} className={`border-b border-line py-3 ${CELL[i]}`}>
                <dt className="text-[12px] text-soft">{k}</dt>
                <dd className="mt-0.5 text-[13.5px] font-medium leading-snug">{v}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>
    </section>
  );
}
