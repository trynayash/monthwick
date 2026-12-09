'use client';
// The founder's numbers, kept in this browser only. The landing page and the workbench read and
// write the same localStorage keys, so numbers typed here are already filled in when a tool opens.
import { startTransition, useEffect, useState } from 'react';
import { BLANK, BLANK_SIDE, CURRENCIES, RAISE_DAYS_DEFAULT, SAMPLE, SAMPLE_SIDE, num, type Currency, type Profile, type Side } from './model.ts';

export interface Workbench { profile: Profile; side: Side; sample: boolean; ready: boolean }

// Before the browser's own numbers load, render the empty state: new visitors start with their own blank profile.
const SERVER_STATE: Workbench = { profile: BLANK, side: BLANK_SIDE, sample: false, ready: false };
const listeners = new Set<() => void>();
let state: Workbench | null = null;

function get<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem('mw.' + key); return v == null ? fallback : (JSON.parse(v) as T); } catch { return fallback; }
}
function set(key: string, value: unknown): void {
  try { localStorage.setItem('mw.' + key, JSON.stringify(value)); } catch { /* storage is full or blocked: keep working in memory */ }
}
function remove(key: string): void {
  try { localStorage.removeItem('mw.' + key); } catch { /* nothing to remove */ }
}

interface SavedSide {
  pulse?: { hist?: { v: number }[] };
  crm?: { deals?: unknown[] };
  timeline?: { days?: number | string; buf?: number | string };
}

// Sample CRM deals and pulse days, used to clean browsers that saved them as their own (see scrubSample).
const SAMPLE_DEALS = ['Sharma Hardware', 'BuildRight Supplies', 'Patel Paints & Tools', 'Metro Fasteners', 'Gupta Building Mart', 'City Tiles'];
const SAMPLE_DAYS = ['2026-10-19', '2026-10-26', '2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23', '2026-11-30'];
const KEEP: (keyof Profile)[] = ['cash', 'burn', 'mrr', 'growth', 'cur'];

/** One-time clean-up for browsers that saved sample fields as their own. Mirrors scrubSample in web/js/core.js. */
function scrubSample(): void {
  if (get<number>('v', 0) >= 2) return;
  if (!get<boolean>('sample', false)) {
    const p = get<Partial<Profile> | null>('p', null);
    if (p && p.name === SAMPLE.name && p.oneLiner === SAMPLE.oneLiner) {
      const out: Record<string, unknown> = { ...p };
      for (const k of Object.keys(SAMPLE) as (keyof Profile)[]) if (!KEEP.includes(k) && p[k] === SAMPLE[k]) out[k] = BLANK[k];
      set('p', out);
    }
    const s = get<{ crm?: { deals?: { n?: string }[] }; pulse?: { hist?: { d?: string }[] } } | null>('s', null);
    if (s && typeof s === 'object') {
      if (Array.isArray(s.crm?.deals)) s.crm.deals = s.crm.deals.filter(d => !SAMPLE_DEALS.includes(d?.n ?? ''));
      if (Array.isArray(s.pulse?.hist)) s.pulse.hist = s.pulse.hist.filter(h => !SAMPLE_DAYS.includes(h?.d ?? ''));
      set('s', s);
    }
  }
  set('v', 2);
}

function load(): Workbench {
  scrubSample();
  const sample = get<boolean>('sample', false) === true;
  const saved = get<Partial<Profile> | null>('p', null);
  const profile: Profile = saved ? { ...BLANK, ...saved } : { ...(sample ? SAMPLE : BLANK) };
  if (!CURRENCIES.includes(profile.cur)) profile.cur = 'USD';
  const s = get<SavedSide | null>('s', null);
  const side: Side = s
    ? { pulse: s.pulse?.hist?.at(-1)?.v ?? null, deals: s.crm?.deals?.length ?? 0, raiseDays: num(s.timeline?.days ?? RAISE_DAYS_DEFAULT), buffer: num(s.timeline?.buf ?? BLANK_SIDE.buffer) }
    : sample ? SAMPLE_SIDE : BLANK_SIDE;
  return { profile, side, sample, ready: true };
}
function emit(next: Workbench): void { state = next; listeners.forEach(l => l()); }

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => { if (!e.key || e.key.startsWith('mw.')) emit(load()); };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(listener); window.removeEventListener('storage', onStorage); };
}
const snapshot = (): Workbench => (state ??= load());

/**
 * The founder's numbers. The first render (on the server, and while the page hydrates) uses the empty
 * profile, so the HTML matches. The catch-up to this browser's saved numbers is a transition: React spreads
 * that re-render over short tasks instead of one long one that would hold up a slow phone. Later changes
 * (typing in a field, another tab saving) apply at once.
 */
export function useWorkbench(): Workbench {
  const [s, setS] = useState<Workbench>(SERVER_STATE);
  useEffect(() => {
    startTransition(() => setS(snapshot()));
    return subscribe(() => setS(snapshot()));
  }, []);
  return s;
}

export type NumberField = 'cash' | 'burn' | 'mrr' | 'growth';

/** Change one number. The first edit while the sample shows replaces it with the founder's own, empty profile. */
export function setNumber(field: NumberField, value: number): void {
  const cur = snapshot();
  // While the sample shows, the first change starts an empty profile: no sample field is kept as the founder's own.
  const fresh = cur.sample;
  const profile = fresh ? { ...BLANK, cur: cur.profile.cur, [field]: value } : { ...cur.profile, [field]: value };
  set('p', profile); set('sample', false);
  if (fresh) set('s', {});
  emit({ ...cur, profile, side: fresh ? BLANK_SIDE : cur.side, sample: false });
}
export function setCurrency(cur: Currency): void {
  const now = snapshot();
  const profile = { ...now.profile, cur };
  set('p', profile); set('sample', now.sample);
  emit({ ...now, profile });
}
export function loadSample(): void {
  remove('p'); remove('s'); set('sample', true);
  emit({ profile: SAMPLE, side: SAMPLE_SIDE, sample: true, ready: true });
}
export function startBlank(): void {
  set('p', BLANK); set('s', {}); set('sample', false);
  emit({ profile: BLANK, side: BLANK_SIDE, sample: false, ready: true });
}
