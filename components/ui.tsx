// Shared building blocks. This module has no 'use client': server components render these as plain HTML,
// and client components bundle them as ordinary functions. Movement is CSS (app/globals.css): entrances
// that wait for the scroll carry data-rv, and components/scroll-reveal.tsx releases them in view.
import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { TOAST_HIDDEN } from '@/lib/ui-classes';

export { Live, Toaster, toast } from './ui-client';
export const INK = '#121212';
export const LINE = '#d6d1c6';

/* ---------- Brand ---------- */
export function Mark({ invert = false, className }: { invert?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('brand-mark size-6 shrink-0', className)}>
      <rect x="1" y="1" width="22" height="22" rx="5" fill={invert ? '#fbfaf7' : INK} />
      <path d="M12 11.6v6.9M7.5 18.5h9" stroke={invert ? INK : '#fbfaf7'} strokeWidth="2.2" fill="none" strokeLinecap="square" />
      <rect x="10.1" y="5.1" width="3.8" height="3.8" rx=".6" fill="#ff4f00" transform="rotate(45 12 7)" />
    </svg>
  );
}

export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className={cn('size-3.5 shrink-0 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover/btn:translate-x-0.5 group-hover/link:translate-x-0.5', className)}>
      <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The flame: the only warm colour on the page. */
export function Flame({ className, still = false }: { className?: string; still?: boolean }) {
  return (
    <svg viewBox="0 0 20 30" aria-hidden="true" className={cn('origin-bottom overflow-visible', !still && 'animate-flicker', className)}>
      <path d="M10 0c5 7 9 11 9 18a9 9 0 1 1-18 0C1 12 6 8 10 0Z" fill="#ff4f00" />
      <path d="M10 12c2.4 3.3 4.2 5.2 4.2 8.2a4.2 4.2 0 1 1-8.4 0c0-2.9 2.2-4.8 4.2-8.2Z" fill="#ffc46b" />
    </svg>
  );
}

/* ---------- Buttons ---------- */
const VARIANT = {
  ink: 'bg-ink text-paper hover:bg-coal',
  ghost: 'bg-card text-ink ring-1 ring-inset ring-rule hover:ring-ink/50',
  // Only used on night panels, which stay dark in both colour schemes, so its colours are fixed.
  light: 'bg-[#fbfaf7] text-[#121212] hover:bg-white',
  dark: 'text-[#fbfaf7] ring-1 ring-inset ring-white/25 hover:ring-white/60',
  text: 'px-0! text-ink underline decoration-rule underline-offset-[6px] hover:decoration-ink',
} as const;
const SIZE = { sm: 'h-8 px-3 text-[13px]', md: 'h-10 px-4 text-sm', lg: 'h-12 px-5 text-[15px]' } as const;

type ButtonProps = { variant?: keyof typeof VARIANT; size?: keyof typeof SIZE; className?: string; children: ReactNode } &
  (({ href: string } & Omit<ComponentProps<'a'>, 'className' | 'children'>) | ({ href?: undefined } & Omit<ComponentProps<'button'>, 'className' | 'children'>));

export function Button({ variant = 'ink', size = 'md', className, children, ...rest }: ButtonProps) {
  const cls = cn(
    'group/btn inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-[background,box-shadow,color,text-decoration-color] duration-200 active:translate-y-px disabled:opacity-50 disabled:pointer-events-none',
    VARIANT[variant], SIZE[size], className,
  );
  if (rest.href !== undefined) return <a className={cls} {...rest}>{children}</a>;
  return <button type="button" className={cls} {...(rest as ComponentProps<'button'>)}>{children}</button>;
}

/* ---------- Type ---------- */
/** A quiet section label: a short rule and a word. */
export function Label({ children, dark = false, className }: { children: ReactNode; dark?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-3 text-[13px] font-medium', dark ? 'text-white/55' : 'text-mute', className)}>
      <span className={cn('h-px w-6', dark ? 'bg-white/30' : 'bg-rule')} />
      {children}
    </span>
  );
}

const H2 = 'text-[clamp(32px,4.2vw,56px)] font-medium leading-[1.04] tracking-[-0.035em] text-balance';
/** Inline custom properties for the CSS entrances: --d is the delay in seconds. */
export const rv = (delay = 0, extra: Record<string, string> = {}) => ({ '--d': `${delay}s`, ...extra }) as CSSProperties;

/** A heading that slides up from behind a mask the first time it is scrolled to. */
export function Heading({ children, as: Tag = 'h2', className, delay = 0 }: { children: ReactNode; as?: 'h1' | 'h2' | 'h3'; className?: string; delay?: number }) {
  return (
    <Tag className={cn(Tag === 'h2' && H2, className)}>
      <span data-rv="mask" style={rv(delay)} className="block overflow-hidden pb-[0.08em]"><span className="block">{children}</span></span>
    </Tag>
  );
}

/* ---------- Entrances ---------- */
/** Fades and lifts its content into place the first time it scrolls into view. */
export function Reveal({ children, delay = 0, className, as: Tag = 'div', y = 10, id }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'section' | 'p'; y?: number; id?: string }) {
  return <Tag id={id} data-rv="up" style={rv(delay, { '--y': `${y}px` })} className={className}>{children}</Tag>;
}

/** Children rise into place one after another, 60ms apart, the first time the group scrolls into view.
 *  Each child is an Item; give it its index (i) for the stagger. */
export function Stagger({ children, className, as: Tag = 'div', delay = 0 }: { children: ReactNode; className?: string; as?: 'div' | 'ul' | 'ol' | 'dl'; delay?: number }) {
  return <Tag data-rv="list" style={rv(delay)} className={className}>{children}</Tag>;
}
/** One item of a Stagger group. */
export function Item({ children, className, as: Tag = 'div', i = 0 }: { children: ReactNode; className?: string; as?: 'div' | 'li' | 'a' | 'article'; i?: number }) {
  return <Tag style={{ '--i': i } as CSSProperties} className={className}>{children}</Tag>;
}

/** A light that runs around a button's border, like a lit fuse. Put it inside a relatively positioned, rounded element. */
export function Streak() {
  return <span aria-hidden="true" className="streak" />;
}

/** A full-width hairline that draws itself from the left, with registration marks where it meets the rails. */
export function Rule({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <div aria-hidden="true" className={cn('relative mx-auto h-px max-w-[1200px]', className)}>
      <div data-rv="rule" className={cn('absolute inset-0 origin-left', dark ? 'bg-white/15' : 'bg-line')} />
      {(['left-0', 'right-0'] as const).map(side => (
        <span key={side} className={cn('absolute top-0 hidden size-[11px] -translate-y-1/2 xl:block', side === 'left-0' ? '-translate-x-1/2' : 'translate-x-1/2', side)}>
          <span className={cn('absolute left-1/2 top-0 h-full w-px -translate-x-1/2', dark ? 'bg-white/40' : 'bg-rule')} />
          <span className={cn('absolute left-0 top-1/2 h-px w-full -translate-y-1/2', dark ? 'bg-white/40' : 'bg-rule')} />
        </span>
      ))}
    </div>
  );
}

/** Props for an SVG stroke that draws itself in when its section is revealed (CSS .dr in globals.css). */
export const draw = (delay = 0, duration = 1.4) => ({ pathLength: 1, className: 'dr', style: rv(delay, { '--dur': `${duration}s` }) });

/** The toast's box, empty and hidden, for the homepage: its script (lib/home/main.ts, toast) fills and shows it.
 *  The React pages use Toaster (components/ui-client.tsx), which looks the same. */
export function ToastBox() {
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4">
      <div data-h="toast" className={cn('rounded-lg bg-ink px-4 py-2.5 text-sm text-paper shadow-lg transition-[opacity,transform] duration-300 ease-out-expo', TOAST_HIDDEN)}>{' '}</div>
    </div>
  );
}
