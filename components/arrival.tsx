'use client';
// Small page-wide duties that need the browser, in one place so the pages around them stay server HTML:
// - counts where this tab's visit came from (a channel such as "search:google" or "ai:chatgpt"), once.
//   See web/js/source.js: no cookies, no identifiers, no full referrer URLs.
// - counts clicks on links marked data-cta="<key>", so server components need no click handlers.
// - hides a launch-directory badge (img[data-badge]) whose image fails to load, together with its link.
import { useEffect } from 'react';
import { arrival } from '@/web/js/source.js';
import { track } from '@/lib/api';

const hideBadge = (img: HTMLImageElement) => { const li = img.closest('li'); if (li) li.hidden = true; };

export function Arrival() {
  useEffect(() => {
    arrival((_name: string, key: string) => track('arrival', key));
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('[data-cta]');
      if (el?.dataset.cta) track('cta', el.dataset.cta);
    };
    // Image errors do not bubble, so listen in the capture phase; and sweep the ones that failed before now.
    const onError = (e: Event) => { const t = e.target; if (t instanceof HTMLImageElement && t.hasAttribute('data-badge')) hideBadge(t); };
    document.querySelectorAll<HTMLImageElement>('img[data-badge]').forEach(i => { if (i.complete && !i.naturalWidth) hideBadge(i); });
    document.addEventListener('click', onClick);
    document.addEventListener('error', onError, true);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('error', onError, true); };
  }, []);
  return null;
}
