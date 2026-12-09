'use client';
// The visitor count. A split-flap board in the footer shows how many people have visited, and a
// visitor's very first visit gets one quiet welcome toast with their own number. The number belongs to
// the browser (lib/visitor.ts); returning visitors are not greeted again.
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { track } from '@/lib/api';
import { cn } from '@/lib/cn';
import { isMilestone, ordinal, useVisitor } from '@/lib/visitor';
import { FlapRow } from './flap';
import { EASE, Label } from './ui';

const fmt = (n: number) => n.toLocaleString('en-US');

function Cup({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" className={cn('size-3.5 shrink-0', className)}>
      <path d="M2.5 6h9v3.5a3.5 3.5 0 0 1-3.5 3.5H6a3.5 3.5 0 0 1-3.5-3.5V6Z" strokeLinejoin="round" />
      <path d="M11.5 7h.8a1.7 1.7 0 0 1 0 3.4h-1" strokeLinecap="round" />
      <path d="M5.5 2.2c-.5.6.5 1 0 1.8M8.5 2.2c-.5.6.5 1 0 1.8" strokeLinecap="round" />
    </svg>
  );
}

/** A link to the Buy Me a Coffee page. Renders nothing until COFFEE_URL is set on the server. */
export function CoffeeLink({ place, className, children = 'Buy us a coffee' }: { place: string; className?: string; children?: ReactNode }) {
  const { coffee } = useVisitor();
  if (!coffee) return null;
  return (
    <a href={coffee} target="_blank" rel="noopener" onClick={() => track('coffee', place)} className={cn('inline-flex items-center gap-1.5', className)}>
      <Cup />{children}
    </a>
  );
}

/** First visit only: a small card, bottom right (bottom edge on phones), gone after seven seconds. */
export function WelcomeToast() {
  const { n, fresh, ready } = useVisitor();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!ready || !fresh || !n) return;
    const t = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(t);
  }, [ready, fresh, n]);
  // With reduced motion the life line does not run, so a timer closes the toast instead.
  useEffect(() => {
    if (!open || !reduce) return;
    const t = setTimeout(() => setOpen(false), 7000);
    return () => clearTimeout(t);
  }, [open, reduce]);

  const digits = n ? fmt(n) : '';
  return (
    <AnimatePresence>
      {open && n && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.25 } }}
          transition={{ duration: 0.5, ease: EASE }}
          className="group fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-[75] overflow-hidden rounded-xl border border-line bg-card text-ink shadow-[0_20px_40px_-24px_rgb(0_0_0/0.35)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[400px]"
        >
          <div className="flex items-center gap-3 p-2.5 pr-11 sm:gap-4 sm:p-4 sm:pr-12">
            <span className="shrink-0 rounded-lg bg-night p-[5px]">
              <FlapRow text={digits} run height={digits.length > 6 ? '18px' : '22px'} label={`Visitor ${digits}`} />
            </span>
            <div className="min-w-0">
              <p className="text-[14.5px] font-medium leading-snug tracking-tight">You&apos;re our {ordinal(n)} visitor.</p>
              <p className="mt-0.5 hidden text-[13px] leading-snug text-mute sm:block">
                {isMilestone(n) ? 'A round number. Worth a screenshot.' : 'Welcome to Monthwick. Thanks for stopping by.'}
              </p>
            </div>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 sm:right-2.5 sm:top-2.5 sm:translate-y-0 place-items-center rounded-md text-soft transition-colors hover:bg-mist hover:text-ink">
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" strokeLinecap="round" /></svg>
          </button>
          {!reduce && <span aria-hidden="true" onAnimationEnd={() => setOpen(false)} className="toast-life absolute inset-x-0 bottom-0 h-px bg-ink" />}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** The footer board: VISITORS over the running total, flipping into place when it scrolls into view. */
export function VisitorCounter() {
  const { n, total, ready } = useVisitor();
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  if (ready && !total) return null; // no server (static preview) or nothing counted yet
  const count = ready ? fmt(total) : '';
  const width = Math.max(8, count.length);
  const run = seen && ready;
  const tile = 'clamp(30px, 8.2vw, 50px)';

  return (
    <section ref={ref} aria-label="Visitor count" className="mt-16 grid items-center gap-8 rounded-xl border border-line bg-card p-5 sm:p-8 md:grid-cols-[auto_1fr] md:gap-12 lg:p-10">
      <div className="isolate justify-self-center rounded-xl bg-[#0c0c0e] p-3 shadow-[0_20px_40px_-24px_rgb(0_0_0/0.45)] sm:p-4 md:justify-self-start">
        <div className="flex flex-col gap-[5px]">
          <FlapRow text="Visitors" length={width} run={run} height={tile} label="Visitors" />
          <FlapRow text={count} length={width} run={run} height={tile} label={ready ? `${count} visitors` : 'Visitor count loading'} />
        </div>
      </div>
      <div className="text-center md:text-left">
        <Label className="justify-center md:justify-start">Total visitors</Label>
        <p className="mt-4 text-[clamp(24px,3vw,34px)] font-medium leading-[1.08] tracking-[-0.03em] text-balance">
          Everyone who visits gets a number.
        </p>
        <p className="mt-3 text-[16px] leading-relaxed text-mute">
          {n ? <>You&apos;re our <b className="tnum font-medium text-ink">{ordinal(n)}</b> visitor. Thanks for stopping by.</> : 'Thanks for visiting.'}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[14px] font-medium md:justify-start">
          <a href="/stats" className="text-ink underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink">See our live stats</a>
          <CoffeeLink place="counter" className="text-ink underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink">
            Monthwick is free. Buy us a coffee
          </CoffeeLink>
        </div>
      </div>
    </section>
  );
}
