'use client';
// This browser's visitor number ("You are the 1,284th visitor"), kept in its own storage so it never
// changes, and the Buy Me a Coffee link if one is set. Fetched once per page load and shared by every
// component that shows it.
import { useSyncExternalStore } from 'react';
import { visit } from './api.ts';

/** fresh: this browser was given its number just now, on its very first visit. */
export interface VisitorState { n: number | null; total: number; returning: boolean; fresh: boolean; coffee: string | null; ready: boolean }

const KEY = 'mw.visitor';
const EMPTY: VisitorState = { n: null, total: 0, returning: false, fresh: false, coffee: null, ready: false };
const listeners = new Set<() => void>();
let state: VisitorState = EMPTY;
let started = false;

// One check-in per browser session: page views inside SESSION_MS reuse the last answer, so browsing ten
// pages costs the server one request, not ten. Session storage also holds the number when local storage
// is blocked, so a private window is not counted again on every page.
const SESSION = 'mw.visit.s', SESSION_MS = 30 * 60_000;
const num = (v: unknown): number | null => { const n = Number(v); return Number.isInteger(n) && n > 0 ? n : null; };

function saved(): number | null {
  try { const v = num(localStorage.getItem(KEY)); if (v) return v; } catch { /* storage blocked */ }
  try { return num(sessionStorage.getItem(KEY)); } catch { return null; }
}
function keep(n: number): void {
  try { localStorage.setItem(KEY, String(n)); } catch { /* private mode */ }
  try { sessionStorage.setItem(KEY, String(n)); } catch { /* storage blocked: show it this time only */ }
}
function cached(): { total: number; coffee: string | null } | null {
  try {
    const c = JSON.parse(sessionStorage.getItem(SESSION) || 'null');
    return c && Date.now() - c.at < SESSION_MS && Number.isFinite(c.total) ? { total: c.total, coffee: typeof c.coffee === 'string' ? c.coffee : null } : null;
  } catch { return null; }
}

async function start(): Promise<void> {
  const mine = saved();
  const c = mine ? cached() : null;
  if (mine && c) { state = { n: mine, total: Math.max(c.total, mine), returning: true, fresh: false, coffee: c.coffee, ready: true }; listeners.forEach(l => l()); return; }
  try {
    const r = await visit(mine);
    if (r.n && r.n !== mine) keep(r.n);
    try { sessionStorage.setItem(SESSION, JSON.stringify({ at: Date.now(), total: r.total, coffee: r.coffee })); } catch { /* fine without it */ }
    state = { n: r.n ?? mine, total: r.total, returning: !!mine && r.n === mine, fresh: !!r.n && r.n !== mine, coffee: r.coffee, ready: true };
  } catch {
    state = { ...EMPTY, n: mine, returning: !!mine, ready: true }; // offline or no server: still greet a known visitor
  }
  listeners.forEach(l => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!started) { started = true; void start(); }
  return () => { listeners.delete(listener); };
}

export function useVisitor(): VisitorState {
  return useSyncExternalStore(subscribe, () => state, () => EMPTY);
}

/** 1 → "1st", 12 → "12th", 1284 → "1,284th". */
export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n.toLocaleString('en-US') + (s[(v - 20) % 10] || s[v] || s[0]);
}

/** Round numbers worth a screenshot: every 100 up to 1,000, then every 1,000. */
export const isMilestone = (n: number): boolean => n === 1 || (n < 1000 ? n % 100 === 0 : n % 1000 === 0);
