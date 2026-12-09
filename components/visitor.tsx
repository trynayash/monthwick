'use client';
// A visitor's very first visit gets one quiet line with their own number ("You're our 1,284th visitor").
// The number belongs to the browser (lib/visitor.ts). Also the Buy Me a Coffee link, when one is set.
import { useEffect, useState, type ReactNode } from 'react';
import { track } from '@/lib/api';
import { cn } from '@/lib/cn';
import { ordinal, useVisitor } from '@/lib/visitor';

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

/** First visit only: one line with the visitor's own number, bottom right (bottom edge on phones),
 *  gone after seven seconds. Returning visitors are not greeted again. */
export function WelcomeToast() {
  const { n, fresh, ready } = useVisitor();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!ready || !fresh || !n) return;
    const show = setTimeout(() => setOpen(true), 1200);
    // With reduced motion the life line does not run, so a timer closes the toast instead.
    const hide = matchMedia('(prefers-reduced-motion: reduce)').matches ? setTimeout(() => setOpen(false), 8200) : undefined;
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, [ready, fresh, n]);

  if (!open || !n) return null;
  return (
    <div role="status" aria-live="polite" className="enter group fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-[75] overflow-hidden rounded-xl border border-line bg-card text-ink shadow-[0_20px_40px_-24px_rgb(0_0_0/0.35)] sm:inset-x-auto sm:bottom-6 sm:right-6">
      <p className="py-3.5 pl-4 pr-12 text-[14.5px] font-medium leading-snug tracking-tight sm:py-4 sm:pl-5">
        You&apos;re our <span className="tnum">{ordinal(n)}</span> visitor.
      </p>
      <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-soft transition-colors hover:bg-mist hover:text-ink">
        <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" strokeLinecap="round" /></svg>
      </button>
      <span aria-hidden="true" onAnimationEnd={() => setOpen(false)} className="toast-life absolute inset-x-0 bottom-0 h-px bg-ink" />
    </div>
  );
}
