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

function saved(): number | null {
  try { const v = Number(localStorage.getItem(KEY)); return Number.isInteger(v) && v > 0 ? v : null; } catch { return null; }
}

async function start(): Promise<void> {
  const mine = saved();
  try {
    const r = await visit(mine);
    if (r.n && r.n !== mine) { try { localStorage.setItem(KEY, String(r.n)); } catch { /* private mode: show it this time only */ } }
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
