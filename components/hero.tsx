'use client';
import { motion, useReducedMotion } from 'motion/react';
import { track } from '@/lib/api';
import { CandleFigure } from './candle-figure';
import { Arrow, Button, EASE, Flame, Label } from './ui';

const WORDS = ['How', 'many', 'months', 'are', 'left', 'on', 'your'];

function Word({ children, i }: { children: React.ReactNode; i: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="inline-block overflow-hidden pb-[0.1em] align-bottom">
      <motion.span className="inline-block" initial={reduce ? false : { y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.05 + i * 0.055, ease: EASE }}>
        {children}
      </motion.span>
    </span>
  );
}

/** "wick", with the dot of the i replaced by a small flame. */
function Wick() {
  return (
    <span className="whitespace-nowrap">
      w
      <span className="relative inline-block">
        ı
        <Flame className="absolute bottom-[0.62em] left-1/2 h-[0.28em] w-[0.19em] -translate-x-1/2" />
      </span>
      ck?
    </span>
  );
}

const SPEC: [string, string][] = [
  ['Tools', '24, on one set of numbers'],
  ['Sign-up', 'None'],
  ['Your numbers', 'Stay in this browser'],
  ['Currencies', '$ ₹ € £'],
];

export function Hero() {
  const reduce = useReducedMotion();
  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE },
  });
  return (
    <section id="top" className="pt-28 sm:pt-36">
      <div className="wrap grid items-center gap-14 pb-20 lg:grid-cols-[1.25fr_1fr] lg:gap-10 lg:pb-28">
        <div>
          <motion.div {...fade(0)}><Label>The free founder workbench</Label></motion.div>
          <h1 className="mt-7 max-w-[16ch] text-[clamp(44px,5.3vw,76px)] font-medium leading-[0.97] tracking-[-0.045em]">
            <span className="sr-only">How many months are left on your wick?</span>
            <span aria-hidden="true">
              {WORDS.map((w, i) => <Word key={w} i={i}>{w}&nbsp;</Word>)}
              <Word i={WORDS.length}><Wick /></Word>
            </span>
          </h1>
          <motion.p {...fade(0.5)} className="mt-7 max-w-[46ch] text-[clamp(17px,1.4vw,19px)] leading-relaxed text-mute text-pretty">
            Four numbers give you the month your cash runs out, whether you are default alive, and the three moves that change it. Then 24 tools pick up the same numbers.
          </motion.p>
          <motion.div {...fade(0.62)} className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button href="#instrument" size="lg" onClick={() => track('cta', 'hero')}>Measure your wick <Arrow /></Button>
            <Button href="/app" variant="text" onClick={() => track('cta', 'hero-workbench')}>Open the workbench</Button>
          </motion.div>
          <motion.dl {...fade(0.75)} className="mt-14 grid max-w-[520px] grid-cols-2 border-t border-line">
            {SPEC.map(([k, v], i) => (
              <div key={k} className={`border-b border-line py-3.5 ${i % 2 ? 'pl-5' : 'border-r pr-5'}`}>
                <dt className="text-[12px] text-soft">{k}</dt>
                <dd className="mt-0.5 text-[14px] font-medium">{v}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
        <div className="mx-auto w-full max-w-[560px] lg:max-w-none">
          <CandleFigure />
        </div>
      </div>
    </section>
  );
}
