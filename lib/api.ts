'use client';
// Calls to the Monthwick API (served by the Hono app in server/index.js).

export interface Sponsor { id: number; name: string; line: string; url: string; placement: string }
export interface Founding { slots: number; taken: number }
export interface Boot { sponsors: Sponsor[]; booking?: string | null; founding?: Founding }

export class ApiError extends Error {}

async function post<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = (await r.json().catch(() => ({}))) as T & { error?: string };
  if (!r.ok) throw new ApiError(j.error || 'Something went wrong. Try again.');
  return j;
}

export async function boot(): Promise<Boot> {
  const r = await fetch('/api/boot');
  if (!r.ok) throw new ApiError('Could not load');
  return (await r.json()) as Boot;
}

export interface Lead {
  kind: 'sponsor' | 'client';
  name: string; email: string; company?: string; website?: string; topic?: string; message?: string; snapshot?: string; hp?: string;
}
export const sendLead = (lead: Lead) => post<{ ok: true }>('/api/leads', { ...lead, utm: location.search.slice(1, 200) });
export const subscribe = (email: string) => post<{ confirm?: boolean }>('/api/subscribe', { email, source: 'landing' });

export interface Visit { n: number | null; total: number; coffee: string | null }
/** Sends back this browser's visitor number (or none on a first visit) and gets the running total. */
export async function visit(n: number | null): Promise<Visit> {
  const r = await fetch('/api/visit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(n ? { n } : {}) });
  if (!r.ok) throw new ApiError('Could not count the visit');
  return (await r.json()) as Visit;
}

type EventName = 'cta' | 'sample' | 'share' | 'lead' | 'subscribe' | 'coffee' | 'book' | 'arrival';
/** Counts an action as a daily total. No cookies, no identifiers. */
export function track(name: EventName, key = ''): void {
  try { navigator.sendBeacon('/api/events', new Blob([JSON.stringify({ name, key })], { type: 'application/json' })); } catch { /* counting is optional */ }
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
