// A visitor's very first visit gets one quiet line with their own number ("You're our 1,284th visitor").
// The number belongs to the browser (lib/visitor.ts). Server HTML, hidden; the homepage's script
// (lib/home/main.ts, welcome) fills in the number and shows it.
import { cn } from '@/lib/cn';

export function Cup({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" className={cn('size-3.5 shrink-0', className)}>
      <path d="M2.5 6h9v3.5a3.5 3.5 0 0 1-3.5 3.5H6a3.5 3.5 0 0 1-3.5-3.5V6Z" strokeLinejoin="round" />
      <path d="M11.5 7h.8a1.7 1.7 0 0 1 0 3.4h-1" strokeLinecap="round" />
      <path d="M5.5 2.2c-.5.6.5 1 0 1.8M8.5 2.2c-.5.6.5 1 0 1.8" strokeLinecap="round" />
    </svg>
  );
}

/** First visit only: one line with the visitor's own number, bottom right (bottom edge on phones),
 *  gone after seven seconds. Returning visitors are not greeted again. */
export function WelcomeToast() {
  return (
    <div data-h="welcome" hidden role="status" aria-live="polite" className="enter group fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-[75] overflow-hidden rounded-xl border border-line bg-card text-ink shadow-[0_20px_40px_-24px_rgb(0_0_0/0.35)] sm:inset-x-auto sm:bottom-6 sm:right-6">
      <p className="py-3.5 pl-4 pr-12 text-[14.5px] font-medium leading-snug tracking-tight sm:py-4 sm:pl-5">
        You&apos;re our <span className="tnum" data-h="welcome-n" /> visitor.
      </p>
      <button type="button" data-act="close" aria-label="Close" className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-soft transition-colors hover:bg-mist hover:text-ink">
        <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" strokeLinecap="round" /></svg>
      </button>
      <span aria-hidden="true" data-h="welcome-life" className="toast-life absolute inset-x-0 bottom-0 h-px bg-ink" />
    </div>
  );
}
