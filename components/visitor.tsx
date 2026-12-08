'use client';
// "You're the 1,284th visitor. Thanks for stopping by." A small badge in the corner, the same number in
// the footer, and the Buy Me a Coffee link wherever it fits. The number belongs to this browser.
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { track } from '@/lib/api';
import { cn } from '@/lib/cn';
import { isMilestone, ordinal, useVisitor } from '@/lib/visitor';
import { EASE } from './ui';

const HIDE_KEY = 'mw.visitor.hide';

function Cup({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" className={cn('size-3.5 shrink-0', className)}>
      <path d="M2.5 6h9v3.5a3.5 3.5 0 0 1-3.5 3.5H6a3.5 3.5 0 0 1-3.5-3.5V6Z" strokeLinejoin="round" />
      <path d="M11.5 7h.8a1.7 1.7 0 0 1 0 3.4h-1" strokeLinecap="round" />
      <path d="M5.5 2.2c-.5.6.5 1 0 1.8M8.5 2.2c-.5.6.5 1 0 1.8" strokeLinecap="round" />
    </svg>
  );
}

function Flame({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 30" aria-hidden="true" className={cn('h-4 w-3 shrink-0 animate-flicker overflow-visible', className)}>
      <path d="M10 0c5 7 9 11 9 18a9 9 0 1 1-18 0C1 12 6 8 10 0Z" fill="#ff4f00" />
      <path d="M10 12c2.4 3.3 4.2 5.2 4.2 8.2a4.2 4.2 0 1 1-8.4 0c0-2.9 2.2-4.8 4.2-8.2Z" fill="#ffd27a" />
    </svg>
  );
}

/** A link to the Buy Me a Coffee page. Renders nothing until COFFEE_URL is set on the server. */
export function CoffeeLink({ place, className, children = 'Buy us a coffee' }: { place: string; className?: string; children?: React.ReactNode }) {
  const { coffee } = useVisitor();
  if (!coffee) return null;
  return (
    <a href={coffee} target="_blank" rel="noopener" onClick={() => track('coffee', place)} className={cn('inline-flex items-center gap-1.5', className)}>
      <Cup />{children}
    </a>
  );
}

/** The floating badge, bottom left. Shows a moment after the page settles; closing it hides it for this visit. */
export function VisitorBadge() {
  const { n, returning, coffee, ready } = useVisitor();
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!ready || !n) return;
    try { if (sessionStorage.getItem(HIDE_KEY)) return; } catch { /* storage blocked: show it */ }
    const t = setTimeout(() => setShow(true), 1600);
    // On a phone the badge sits over the calculator, so it tucks itself away after a few seconds.
    const away = window.matchMedia('(max-width: 640px)').matches ? setTimeout(() => setShow(false), 11600) : undefined;
    return () => { clearTimeout(t); clearTimeout(away); };
  }, [ready, n]);

  const close = () => { setShow(false); try { sessionStorage.setItem(HIDE_KEY, '1'); } catch { /* fine */ } };
  const big = !!n && isMilestone(n);

  return (
    <AnimatePresence>
      {show && n && (
        <motion.aside
          aria-label="Visitor number"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.45, ease: EASE }}
          className={cn(
            'fixed bottom-4 left-4 z-[70] w-[min(330px,calc(100vw-32px))] rounded-2xl bg-night p-3.5 pr-10 text-white shadow-2xl ring-1 ring-white/10',
            big && 'ring-2 ring-accent',
          )}
        >
          <button type="button" onClick={close} aria-label="Close" className="absolute right-2 top-2 grid size-7 place-items-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white">
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" strokeLinecap="round" /></svg>
          </button>
          <p className="flex items-start gap-2.5 text-[13.5px] leading-snug">
            <Flame className="mt-0.5" />
            <span>
              You&apos;re the <b className="tnum font-semibold text-ember">{ordinal(n)}</b> visitor.{' '}
              <span className="text-white/65">
                {big ? (n === 1 ? 'The very first. Screenshot it and tag @monthwick.' : 'A round number. Screenshot it and tag @monthwick.') : returning ? 'Thanks for coming back.' : 'Thanks for stopping by.'}
              </span>
            </span>
          </p>
          {coffee && (
            <CoffeeLink place="badge" className="ml-[22px] mt-2 rounded-full bg-white/[0.08] px-2.5 py-1 text-[12.5px] text-white/85 ring-1 ring-inset ring-white/10 transition-colors hover:bg-white/[0.14] hover:text-white">
              Monthwick is free. Buy us a coffee
            </CoffeeLink>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

/** One quiet line for the footer: the visitor number and the coffee link. */
export function VisitorLine() {
  const { n } = useVisitor();
  return (
    <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
      {n ? <span className="tnum">You&apos;re visitor #{n.toLocaleString('en-US')}. Thanks for visiting.</span> : null}
      <CoffeeLink place="footer" className="text-mute underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-ink" />
    </span>
  );
}
