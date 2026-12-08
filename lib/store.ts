'use client';
// The founder's numbers, kept in this browser only. The landing page and the workbench read and
// write the same localStorage keys, so numbers typed here are already filled in when a tool opens.
import { useSyncExternalStore } from 'react';
import { BLANK, BLANK_SIDE, CURRENCIES, RAISE_DAYS_DEFAULT, SAMPLE, SAMPLE_SIDE, num, type Currency, type Profile, type Side } from './model.ts';

export interface Workbench { profile: Profile; side: Side; sample: boolean; ready: boolean }

const SERVER_STATE: Workbench = { profile: SAMPLE, side: SAMPLE_SIDE, sample: true, ready: false };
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

function load(): Workbench {
  const saved = get<Partial<Profile>>('p', {});
  const profile: Profile = { ...SAMPLE, ...saved };
  if (!CURRENCIES.includes(profile.cur)) profile.cur = 'USD';
  const s = get<SavedSide | null>('s', null);
  const side: Side = s
    ? { pulse: s.pulse?.hist?.at(-1)?.v ?? null, deals: s.crm?.deals?.length ?? 0, raiseDays: num(s.timeline?.days ?? RAISE_DAYS_DEFAULT), buffer: num(s.timeline?.buf ?? BLANK_SIDE.buffer) }
    : SAMPLE_SIDE;
  return { profile, side, sample: get<boolean>('sample', true), ready: true };
}
function emit(next: Workbench): void { state = next; listeners.forEach(l => l()); }

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => { if (!e.key || e.key.startsWith('mw.')) emit(load()); };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(listener); window.removeEventListener('storage', onStorage); };
}
const snapshot = (): Workbench => (state ??= load());

export function useWorkbench(): Workbench {
  return useSyncExternalStore(subscribe, snapshot, () => SERVER_STATE);
}

export type NumberField = 'cash' | 'burn' | 'mrr' | 'growth';

/** Change one number. The first edit turns the sample into the founder's own profile. */
export function setNumber(field: NumberField, value: number): void {
  const cur = snapshot();
  const profile = { ...cur.profile, [field]: value };
  set('p', profile); set('sample', false);
  emit({ ...cur, profile, sample: false });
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
