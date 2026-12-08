'use client';
import { motion, useReducedMotion } from 'motion/react';
import { track } from '@/lib/api';
import { Instrument } from './instrument';
import { Arrow, Button, EASE } from './ui';

const LINE_1 = ['How', 'many', 'months', 'are'];
const LINE_2 = ['left', 'on', 'your'];

function Word({ children, i }: { children: React.ReactNode; i: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
      <motion.span
        className="inline-block"
        initial={reduce ? false : { y: '105%', rotate: 4 }}
        animate={{ y: 0, rotate: 0 }}
        transition={{ duration: 1, delay: 0.08 + i * 0.06, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** "wick", with the dot of the i replaced by a small flame. */
function Wick() {
  return (
    <span className="relative inline-block whitespace-nowrap text-accent">
      w
      <span className="relative inline-block">
        ı
        <svg viewBox="0 0 20 30" aria-hidden="true" className="absolute bottom-[0.6em] left-1/2 h-[0.3em] w-[0.2em] -translate-x-1/2 origin-bottom animate-flicker overflow-visible">
          <path d="M10 0c5 7 9 11 9 18a9 9 0 1 1-18 0C1 12 6 8 10 0Z" fill="currentColor" />
          <path d="M10 12c2.4 3.3 4.2 5.2 4.2 8.2a4.2 4.2 0 1 1-8.4 0c0-2.9 2.2-4.8 4.2-8.2Z" fill="#ffd27a" />
        </svg>
      </span>
      ck?
    </span>
  );
}

export function Hero() {
  const reduce = useReducedMotion();
  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 16, filter: 'blur(6px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.9, delay, ease: EASE },
  });
  return (
    <section id="top" className="relative overflow-hidden pt-28 sm:pt-36">
      {/* Background: a dotted grid that fades out, and a warm glow like candlelight */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="dot-grid absolute inset-0 text-ink [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,#000_30%,transparent_75%)]" />
        <div className="absolute left-1/2 top-[-18%] h-[620px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_120_40/0.20),transparent)] blur-2xl" />
      </div>

      <div className="wrap text-center">
        <motion.a
          {...fade(0)}
          href="#why"
          className="group/pill mx-auto inline-flex items-center gap-2.5 rounded-full border border-line bg-white/70 py-1 pl-1 pr-3.5 text-[13px] text-mute shadow-sm backdrop-blur transition-colors hover:border-ink/25 hover:text-ink"
        >
          <span className="rounded-full bg-ink px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-white">New</span>
          Share your wick: one card, two numbers
          <Arrow className="group-hover/pill:translate-x-0.5" />
        </motion.a>

        <h1 className="mx-auto mt-7 max-w-[15ch] text-[clamp(44px,7.6vw,100px)] font-semibold leading-[0.92] tracking-[-0.05em] text-balance">
          <span className="sr-only">How many months are left on your wick?</span>
          <span aria-hidden="true">
            {LINE_1.map((w, i) => <Word key={w} i={i}>{w}&nbsp;</Word>)}
            {LINE_2.map((w, i) => <Word key={w} i={i + LINE_1.length}>{w}&nbsp;</Word>)}
            <Word i={LINE_1.length + LINE_2.length}><Wick /></Word>
          </span>
        </h1>

        <motion.p {...fade(0.55)} className="mx-auto mt-7 max-w-[56ch] text-[clamp(17px,1.5vw,20px)] leading-relaxed text-mute text-pretty">
          Type four numbers. See the month your cash runs out, whether you are <b className="font-medium text-ink">default alive</b>, and the three moves that change it. Then 24 free tools pick up the same numbers.
        </motion.p>

        <motion.div {...fade(0.68)} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Button href="#instrument" size="lg" variant="accent" onClick={() => track('cta', 'hero')}>Measure your wick <Arrow /></Button>
          <Button href="/app" size="lg" variant="ghost" onClick={() => track('cta', 'hero-workbench')}>Open the workbench</Button>
        </motion.div>

        <motion.ul {...fade(0.8)} className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-[11.5px] uppercase tracking-[0.12em] text-soft">
          {['Free', 'No sign-up', 'Numbers stay in your browser', '$ ₹ € £'].map(t => (
            <li key={t} className="flex items-center gap-2"><span className="size-1 rounded-full bg-accent" />{t}</li>
          ))}
        </motion.ul>
      </div>

      <motion.div
        className="wrap mt-12 sm:mt-16"
        initial={reduce ? false : { opacity: 0, y: 60, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.2, delay: 0.5, ease: EASE }}
      >
        <Instrument />
      </motion.div>

      <Sources />
    </section>
  );
}

const SOURCES: [string, string][] = [
  ['Default alive', 'Paul Graham, 2015'],
  ['Burn multiple', 'David Sacks, 2020'],
  ['Animal sizes', 'Christoph Janz, 2014'],
  ['142-day seed round', 'Carta, via Seedforge'],
  ['Post-money SAFE', 'Y Combinator'],
];

/** The published ideas each tool is built on. Named sources, not customer logos. */
function Sources() {
  return (
    <div className="wrap mt-16 flex flex-col items-center gap-5 pb-4 sm:mt-20 lg:flex-row lg:gap-10">
      <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-soft">The maths behind it</span>
      <div className="fade-x w-full overflow-hidden">
        <ul className="flex w-max animate-marquee gap-12 hover:[animation-play-state:paused]">
          {[...SOURCES, ...SOURCES].map(([idea, by], i) => (
            <li key={i} aria-hidden={i >= SOURCES.length} className="flex shrink-0 items-baseline gap-2.5 whitespace-nowrap">
              <b className="text-[15px] font-semibold tracking-tight">{idea}</b>
              <span className="text-sm text-soft">{by}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
