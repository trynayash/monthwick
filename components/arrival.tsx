'use client';
// Counts where this tab's visit came from (a channel such as "search:google" or "ai:chatgpt"), once.
// See web/js/source.js: no cookies, no identifiers, no full referrer URLs.
// It also counts clicks on links marked data-cta="<key>", so server components need no click handlers.
import { useEffect } from 'react';
import { arrival } from '@/web/js/source.js';
import { track } from '@/lib/api';

export function Arrival() {
  useEffect(() => {
    arrival((_name: string, key: string) => track('arrival', key));
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('[data-cta]');
      if (el?.dataset.cta) track('cta', el.dataset.cta);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
