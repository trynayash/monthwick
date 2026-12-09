'use client';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useState } from 'react';
import { track } from '@/lib/api';
import { cn } from '@/lib/cn';
import { Arrow, Button, EASE, Mark } from './ui';

const LINKS = [
  { href: '/#how', label: 'How it works' },
  { href: '/tools', label: 'Tools' },
  { href: '/#passport', label: 'Passport' },
  { href: '/sponsors', label: 'Sponsors' },
  { href: '/#faq', label: 'Questions' },
] as const;

export function Nav() {
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, 'change', v => setScrolled(v > 12));
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-paper">Skip to content</a>
      {/* Behind the open phone menu: dims the page so it does not read as more menu, and closes the menu on tap. */}
      <AnimatePresence>
        {open && (
          <motion.div
            aria-hidden="true" onClick={() => setOpen(false)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-black/45 md:hidden dark:bg-black/75"
          />
        )}
      </AnimatePresence>
      <header className={cn('fixed inset-x-0 top-0 z-50 border-b transition-[background,border-color] duration-300', scrolled || open ? 'border-line bg-paper sm:bg-paper/90 sm:backdrop-blur-md' : 'border-transparent')}>
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <a href="/" className="flex items-center gap-2 text-[15px] font-medium tracking-tight" aria-label="Monthwick home"><Mark />Monthwick</a>
          <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
            {LINKS.map(l => <a key={l.href} href={l.href} className="py-1.5 text-[14px] text-mute transition-colors hover:text-ink">{l.label}</a>)}
          </nav>
          <div className="flex items-center gap-1.5">
            <Button href="/app" size="sm" onClick={() => track('cta', 'nav')}><span className="max-[359px]:hidden">Open workbench</span><span className="hidden max-[359px]:inline">Workbench</span> <Arrow /></Button>
            <button type="button" className="grid size-9 place-items-center rounded-lg hover:bg-mist md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(o => !o)}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d={open ? 'M3 3l10 10M13 3 3 13' : 'M2 5h12M2 11h12'} strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
        {/* Reading progress: a hairline that fills as the page is read */}
        <motion.div aria-hidden="true" style={{ scaleX: scrollYProgress }} className="absolute inset-x-0 -bottom-px h-px origin-left bg-ink/60" />
        <AnimatePresence>
          {open && (
            <motion.nav
              aria-label="Mobile"
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="overflow-hidden border-t border-line md:hidden"
            >
              <div className="wrap py-2">
                {LINKS.map(l => (
                  <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex items-center justify-between border-b border-line py-4 text-[17px] last:border-b-0">{l.label}<Arrow className="text-soft" /></a>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
