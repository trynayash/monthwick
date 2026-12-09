'use client';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';
import { HEADER_CLEAR, HEADER_SOLID, MENU_ICON_OPEN, MENU_ICON_SHUT, MENU_OPEN, MENU_SHUT } from '@/lib/ui-classes';
import { bindTheme, THEME_TOGGLE_HTML } from '@/web/js/theme.js';
import { LaunchBanner } from './launch-banner';
import { Arrow, Button, Mark } from './ui';

const LINKS = [
  { href: '/#how', label: 'How it works' },
  { href: '/tools', label: 'Tools' },
  { href: '/#passport', label: 'Passport' },
  { href: '/sponsors', label: 'Sponsors' },
  { href: '/#faq', label: 'Questions' },
] as const;

/** The site header for the React pages: the bar below, with its two behaviours (solid once scrolled, the phone menu). */
export function Nav({ banner }: { banner?: { lead: string; text: string } } = {}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => bindTheme(), []);
  useEffect(() => {
    const on = () => setScrolled(scrollY > 12);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [open]);
  return <NavBar banner={banner} scrolled={scrolled} open={open} onToggle={() => setOpen(o => !o)} onLink={() => setOpen(false)} />;
}

/**
 * The header's markup, with no behaviour of its own. The homepage renders it as it is: that page has no React
 * in the browser, and its script (lib/home/main.ts, bindNav) does what Nav's effects do, through the data-h hooks.
 * On it the launch announcement can sit above the bar.
 */
export function NavBar({ banner, scrolled = false, open = false, onToggle, onLink }: {
  banner?: { lead: string; text: string }; scrolled?: boolean; open?: boolean; onToggle?: () => void; onLink?: () => void;
}) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-paper">Skip to content</a>
      {/* Behind the open phone menu: dims the page so it does not read as more menu, and closes the menu on tap. */}
      <div aria-hidden="true" data-h="menu-backdrop" hidden={!open} onClick={onLink} className="a-fade fixed inset-0 z-40 bg-black/45 md:hidden dark:bg-black/75" />
      <header data-h="header" className={cn('fixed inset-x-0 top-0 z-50 border-b transition-[background,border-color] duration-300', scrolled || open ? HEADER_SOLID : HEADER_CLEAR)}>
        {banner && <LaunchBanner {...banner} live={!!onToggle} />}
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <a href="/" className="flex shrink-0 items-center gap-2 py-2 text-[15px] font-medium tracking-tight" aria-label="Monthwick home"><Mark />Monthwick</a>
          <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
            {LINKS.map(l => <a key={l.href} href={l.href} className="py-1.5 text-[14px] text-mute transition-colors hover:text-ink">{l.label}</a>)}
          </nav>
          <div className="flex shrink-0 items-center gap-1">
            {/* The theme switch (web/js/theme.js): plain markup, so it also works on the homepage, which has no React. */}
            <span className="contents text-ink" dangerouslySetInnerHTML={{ __html: THEME_TOGGLE_HTML }} />
            <Button href="/app" size="sm" data-cta="nav"><span className="sm:hidden">Workbench</span><span className="hidden sm:inline">Open workbench</span> <Arrow className="max-[359px]:hidden" /></Button>
            <button type="button" className="-mr-2 grid size-10 place-items-center rounded-lg hover:bg-mist md:hidden" data-h="menu-button" aria-label="Menu" aria-expanded={open} onClick={onToggle}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d={open ? MENU_ICON_OPEN : MENU_ICON_SHUT} strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
        {/* Reading progress: a hairline that fills as the page is read (a CSS scroll timeline, globals.css .read-progress) */}
        <div aria-hidden="true" className="read-progress absolute inset-x-0 -bottom-px h-px origin-left bg-ink/60" />
        <div data-h="menu" className={cn('grid transition-[grid-template-rows,opacity] duration-300 ease-out-expo md:hidden', open ? MENU_OPEN : MENU_SHUT)}>
          <nav aria-label="Mobile" hidden={!open} className="overflow-hidden border-t border-line">
            <div className="wrap py-2">
              {LINKS.map(l => (
                <a key={l.href} href={l.href} onClick={onLink} className="flex items-center justify-between border-b border-line py-4 text-[17px] last:border-b-0">{l.label}<Arrow className="text-soft" /></a>
              ))}
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
