'use client';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useState } from 'react';
import { track } from '@/lib/api';
import { cn } from '@/lib/cn';
import { Arrow, Button, EASE, Mark } from './ui';

const LINKS = [
  { href: '#tools', label: 'Tools' },
  { href: '#passport', label: 'Passport' },
  { href: '#sponsor', label: 'Sponsors' },
  { href: '#work', label: 'Work with us' },
  { href: '#faq', label: 'Questions' },
] as const;

export function Nav() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, 'change', v => setScrolled(v > 24));
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-white">Skip to content</a>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
        <div
          className={cn(
            'mx-auto flex h-14 max-w-[1180px] items-center justify-between gap-4 rounded-full pl-4 pr-2 transition-[background,box-shadow,border-color,max-width] duration-500 ease-out-expo',
            scrolled || open ? 'max-w-[980px] border border-line/80 bg-white/90 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.18)] backdrop-blur-xl' : 'border border-transparent',
          )}
        >
          <a href="#top" className="flex items-center gap-2 text-[15px] font-semibold tracking-tight" aria-label="Monthwick home"><Mark />Monthwick</a>
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {LINKS.map(l => (
              <a key={l.href} href={l.href} className="rounded-full px-3 py-1.5 text-sm text-mute transition-colors hover:bg-ink/[0.05] hover:text-ink">{l.label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <Button href="/app" size="sm" onClick={() => track('cta', 'nav')}>Open workbench <Arrow /></Button>
            <button type="button" className="grid size-9 place-items-center rounded-full hover:bg-ink/[0.06] md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(o => !o)}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d={open ? 'M3 3l10 10M13 3 3 13' : 'M2 5h12M2 11h12'} strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav
              aria-label="Mobile"
              initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="mx-auto mt-2 max-w-[980px] overflow-hidden rounded-3xl border border-line bg-white p-2 shadow-2xl md:hidden"
            >
              {LINKS.map(l => (
                <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-lg font-medium hover:bg-mist">{l.label}<Arrow className="text-soft" /></a>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
