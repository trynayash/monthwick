'use client';
// The few shared pieces that need the browser on the React pages: text drawn from saved numbers, the toast.
import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { TOAST_HIDDEN, TOAST_SHOWN } from '@/lib/ui-classes';
import { useWorkbench } from '@/lib/store';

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
      <div data-h="toast" className={cn('rounded-lg bg-ink px-4 py-2.5 text-sm text-paper shadow-lg transition-[opacity,transform] duration-300 ease-out-expo', text ? TOAST_SHOWN : TOAST_HIDDEN)}>
        {text ?? last}
      </div>
    </div>
  );
}
