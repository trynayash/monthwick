'use client';
// Counts where this tab's visit came from (a channel such as "search:google" or "ai:chatgpt"), once.
// See web/js/source.js: no cookies, no identifiers, no full referrer URLs.
import { useEffect } from 'react';
import { arrival } from '@/web/js/source.js';
import { track } from '@/lib/api';

export function Arrival() {
  useEffect(() => { arrival((_name: string, key: string) => track('arrival', key)); }, []);
  return null;
}
