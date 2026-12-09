'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Releases the scroll entrances (data-rv, see app/globals.css). Every word is in the first paint: only
 * elements still below the fold when the page loads are held back (data-wait), and each one is let go the
 * first time it scrolls into view. Positions come from the observer's own first report, so nothing here
 * forces the browser to lay the page out while it is still starting up. Without JavaScript, or with reduced
 * motion, nothing is held.
 */
export function ScrollReveal() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        const first = !seen.has(e.target); seen.add(e.target);
        if (e.isIntersecting) { e.target.removeAttribute('data-wait'); io.unobserve(e.target); }
        // First report, below the screen: hold it until it scrolls in. Anything above the screen stays shown.
        else if (first) {
          if (e.boundingClientRect.top > innerHeight) e.target.setAttribute('data-wait', '');
          else io.unobserve(e.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-rv]').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return null;
}
