'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * One-shot entrances for server-rendered sections (`.sv`). Every word is in the first paint:
 * only sections still below the fold when the page loads are held back, and each one lifts in
 * the first time it scrolls into view. Without JavaScript, or with reduced motion, nothing moves.
 */
export function ScrollReveal() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.remove('sv-wait'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll<HTMLElement>('.sv').forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('sv-wait'); io.observe(el); }
    });
    return () => io.disconnect();
  }, [path]);
  return null;
}
