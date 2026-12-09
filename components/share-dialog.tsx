'use client';
import { useEffect, useRef, useState } from 'react';
import { track } from '@/lib/api';
import { metrics, wickCode } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { Button, toast } from './ui';
import { CoffeeLink } from './visitor';
import { useVisitor } from '@/lib/visitor';

let open: (() => void) | null = null;
/** Opens the "Share my wick" dialog from anywhere on the page. */
export const openShare = (): void => open?.();

function shareText(code: string): string {
  const [months, state] = code.split('-');
  if (months === 'inf') return 'We are not burning cash: revenue covers spend. How many months of wick does your startup have?';
  return state === 'alive'
    ? `My startup has ${months} months of wick left, and we are default alive. How many months are on yours?`
    : `My startup has ${months} months of wick left. Default dead, for now. Working on it. How many months are on yours?`;
}

export function ShareDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const { profile, side, sample } = useWorkbench();
  const [code, setCode] = useState<string | null>(null);
  const { coffee } = useVisitor();

  useEffect(() => {
    open = () => {
      const next = wickCode(metrics(profile, side));
      if (sample || !next) {
        toast(sample ? 'These are sample numbers. Type your own, then share.' : 'Add your cash, spend and revenue first, then share.');
        const box = document.getElementById('instrument');
        box?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => box?.querySelector<HTMLInputElement>('input[inputmode]')?.focus({ preventScroll: true }), 450);
        return;
      }
      setCode(next);
      ref.current?.showModal();
      track('share', 'open');
    };
    return () => { open = null; };
  }, [profile, side, sample]);

  const url = code ? `${typeof location === 'undefined' ? '' : location.origin}/w/${code}` : '';
  const text = code ? shareText(code) : '';
  const q = encodeURIComponent;
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${text} ${url}`); toast('Copied to clipboard'); } catch { toast('Select the text and copy it'); }
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="share-title"
      onClick={e => { if (e.target === ref.current) ref.current?.close(); }}
      className="m-auto w-[min(560px,calc(100vw-24px))] rounded-xl bg-card p-0 text-ink shadow-2xl backdrop:bg-ink/60 backdrop:backdrop-blur-sm open:animate-[pop_0.35s_var(--ease-out-expo)]"
    >
      {code && (
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 id="share-title" className="text-xl font-semibold tracking-tight">Share your wick</h2>
            <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="grid size-8 place-items-center rounded-full hover:bg-mist">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" strokeLinecap="round" /></svg>
            </button>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- drawn on demand by the API, not a static asset */}
          <img src={`/og/w/${code}.png`} width={1200} height={630} alt={`Card: ${code.startsWith('inf') ? 'not burning cash' : `${code.split('-')[0]} months of wick left`}, default ${code.split('-')[1]}`} className="mt-4 h-auto w-full rounded-lg bg-night" />
          <p className="mt-3 text-[13px] text-mute">The link carries two things: months of runway and the verdict. No cash, revenue or name.</p>
          <div className="mt-4 rounded-lg bg-mist p-4 text-sm leading-relaxed">
            {text}
            <span className="mt-1 block break-all font-mono text-xs text-mute">{url}</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button href={`https://twitter.com/intent/tweet?text=${q(text)}&url=${q(url)}`} target="_blank" rel="noopener" onClick={() => track('share', 'x')}>Post on X</Button>
            <Button variant="ghost" href={`https://www.linkedin.com/sharing/share-offsite/?url=${q(url)}`} target="_blank" rel="noopener" onClick={() => track('share', 'linkedin')}>LinkedIn</Button>
            <Button variant="ghost" href={`https://wa.me/?text=${q(`${text} ${url}`)}`} target="_blank" rel="noopener" onClick={() => track('share', 'whatsapp')}>WhatsApp</Button>
            <Button variant="ghost" onClick={copy}>Copy</Button>
            <Button variant="ghost" href={`/og/w/${code}.png`} download="my-wick.png" target="_blank" onClick={() => track('share', 'image')}>Save image</Button>
          </div>
          {coffee && (
            <p className="mt-5 border-t border-line pt-4 text-[13px] text-mute">
              Monthwick is free, with no sign-up and no ad tracking.{' '}
              <CoffeeLink place="share" className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink">If it saved you a spreadsheet, buy us a coffee</CoffeeLink>
            </p>
          )}
        </div>
      )}
    </dialog>
  );
}
