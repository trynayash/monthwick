'use client';
// The few shared pieces that need the browser: numbers that roll, text drawn from saved numbers, the toast.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useWorkbench } from '@/lib/store';

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/** A number that rolls to its new value instead of jumping. */
export function Ticker({ value, format, className }: { value: number; format: (v: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || !Number.isFinite(value)) return;
    const from = Number.isFinite(shown.current) ? shown.current : value;
    if (from === value || reduced()) { shown.current = value; el.textContent = format(value); return; }
    const t0 = performance.now(), dur = 550;
    let raf = requestAnimationFrame(function step(now) {
      const k = Math.min(1, (now - t0) / dur);
      shown.current = from + (value - from) * easeOut(k);
      el.textContent = format(shown.current);
      if (k < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [value, format]);
  return <span ref={ref} className={cn('tnum', className)} suppressHydrationWarning>{format(value)}</span>;
}

/**
 * Text that depends on today's date or on saved numbers. The server renders it with the empty
 * profile; once the browser has loaded the founder's own numbers it is drawn again.
 */
export function Live({ children, className, as: Tag = 'span' }: { children: ReactNode; className?: string; as?: 'span' | 'div' | 'p' | 'b' | 'h3' | 'dd' | 'strong' }) {
  const { ready } = useWorkbench();
  return <Tag key={ready ? 'browser' : 'server'} className={className} suppressHydrationWarning>{children}</Tag>;
}

/* ---------- Toast ---------- */
let pushToast: ((text: string) => void) | null = null;
export const toast = (text: string): void => pushToast?.(text);

export function Toaster() {
  const [text, setText] = useState<string | null>(null);
  const [last, setLast] = useState(' ');
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    pushToast = t => { setText(t); setLast(t); clearTimeout(timer); timer = setTimeout(() => setText(null), 2400); };
    return () => { pushToast = null; clearTimeout(timer); };
  }, []);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4">
      <div className={cn('rounded-lg bg-ink px-4 py-2.5 text-sm text-paper shadow-lg transition-[opacity,transform] duration-300 ease-out-expo', text ? 'translate-y-0 opacity-100' : 'translate-y-2.5 opacity-0')}>
        {text ?? last}
      </div>
    </div>
  );
}
