'use client';
import { motion, useInView, useMotionValueEvent, useReducedMotion, useSpring } from 'motion/react';
import { useEffect, useRef, useState, type ComponentProps, type ElementType, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useWorkbench } from '@/lib/store';

export const EASE = [0.16, 1, 0.3, 1] as const;

/* ---------- Brand mark ---------- */
export function Mark({ invert = false, className }: { invert?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('size-6 shrink-0', className)}>
      <rect x="1" y="1" width="22" height="22" rx="5" fill={invert ? '#fff' : '#0a0a0b'} />
      <path d="M12 11.6v6.9M7.5 18.5h9" stroke={invert ? '#0a0a0b' : '#fff'} strokeWidth="2.2" fill="none" strokeLinecap="square" />
      <rect x="10.1" y="5.1" width="3.8" height="3.8" rx=".6" fill="#ff4f00" transform="rotate(45 12 7)" />
    </svg>
  );
}

export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={cn('size-3.5 transition-transform duration-300 ease-out-expo group-hover/btn:translate-x-0.5', className)}>
      <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- Buttons ---------- */
const VARIANT = {
  ink: 'bg-ink text-white hover:bg-coal shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.3)]',
  accent: 'bg-accent text-white hover:brightness-110 shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_6px_20px_-6px_rgb(255_79_0/0.7)]',
  ghost: 'bg-white text-ink ring-1 ring-inset ring-line hover:ring-ink/40 hover:bg-mist',
  dark: 'bg-white/[0.06] text-white ring-1 ring-inset ring-white/15 hover:bg-white/[0.12]',
  light: 'bg-white text-ink hover:bg-mist',
} as const;
const SIZE = { sm: 'h-9 px-3.5 text-[13px]', md: 'h-10 px-4 text-sm', lg: 'h-12 px-6 text-[15px]' } as const;

type ButtonProps = { variant?: keyof typeof VARIANT; size?: keyof typeof SIZE; className?: string; children: ReactNode } &
  (({ href: string } & Omit<ComponentProps<'a'>, 'className' | 'children'>) | ({ href?: undefined } & Omit<ComponentProps<'button'>, 'className' | 'children'>));

export function Button({ variant = 'ink', size = 'md', className, children, ...rest }: ButtonProps) {
  const cls = cn(
    'group/btn inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-[background,box-shadow,filter,transform] duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none',
    VARIANT[variant], SIZE[size], className,
  );
  if (rest.href !== undefined) return <a className={cls} {...rest}>{children}</a>;
  return <button type="button" className={cls} {...(rest as ComponentProps<'button'>)}>{children}</button>;
}

/* ---------- Small text pieces ---------- */
export function Eyebrow({ children, dark = false, className }: { children: ReactNode; dark?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em]', dark ? 'text-white/60' : 'text-mute', className)}>
      <span className="size-1.5 rounded-full bg-accent" />
      {children}
    </span>
  );
}

export function SectionHead({ eyebrow, title, muted, children, dark = false, className }: { eyebrow: string; title: string; muted?: string; children?: ReactNode; dark?: boolean; className?: string }) {
  return (
    <Reveal className={cn('grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16', className)}>
      <div>
        <Eyebrow dark={dark}>{eyebrow}</Eyebrow>
        <h2 className={cn('mt-5 text-[clamp(30px,4.4vw,54px)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance', dark ? 'text-white' : 'text-ink')}>
          {title} {muted && <span className={dark ? 'text-white/40' : 'text-soft'}>{muted}</span>}
        </h2>
      </div>
      {children && <p className={cn('max-w-[46ch] text-[17px] leading-relaxed text-pretty', dark ? 'text-white/60' : 'text-mute')}>{children}</p>}
    </Reveal>
  );
}

/* ---------- Motion helpers ---------- */
/** Fades and lifts its content into place the first time it scrolls into view. */
export function Reveal({ children, delay = 0, className, as = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'section' }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y: 22, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}

/** A card with a soft light that follows the pointer. */
export function Spotlight({ children, className, tone = 'accent', as: Tag = 'div', ...rest }: { children: ReactNode; className?: string; tone?: 'accent' | 'white'; as?: ElementType } & Record<string, unknown>) {
  const move = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
  };
  return (
    <Tag onPointerMove={move} className={cn('group/spot relative isolate overflow-hidden', className)} {...rest}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{ background: `radial-gradient(420px circle at var(--x, 50%) var(--y, 50%), ${tone === 'accent' ? 'rgb(255 79 0 / 0.09)' : 'rgb(255 255 255 / 0.09)'}, transparent 65%)` }}
      />
      {children}
    </Tag>
  );
}

/** A number that rolls to its new value instead of jumping. */
export function Ticker({ value, format, className }: { value: number; format: (v: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const finite = Number.isFinite(value);
  const spring = useSpring(finite ? value : 0, { stiffness: 140, damping: 24, mass: 0.6 });
  useEffect(() => { if (finite) { if (reduce) spring.jump(value); else spring.set(value); } }, [value, finite, reduce, spring]);
  useMotionValueEvent(spring, 'change', v => { if (ref.current && finite) ref.current.textContent = format(v); });
  return <span ref={ref} className={cn('tnum', className)} suppressHydrationWarning>{format(value)}</span>;
}

/**
 * Text that depends on today's date or on saved numbers. The server renders it with the sample
 * profile; once the browser has loaded the founder's own numbers it is drawn again.
 */
export function Live({ children, className, as: Tag = 'span' }: { children: ReactNode; className?: string; as?: ElementType }) {
  const { ready } = useWorkbench();
  return <Tag key={ready ? 'browser' : 'server'} className={className} suppressHydrationWarning>{children}</Tag>;
}

export function useSeen<T extends Element>(margin = '0px 0px -15% 0px') {
  const ref = useRef<T>(null);
  const seen = useInView(ref, { once: true, margin: margin as `${number}px` });
  return [ref, seen] as const;
}

/* ---------- Toast ---------- */
let pushToast: ((text: string) => void) | null = null;
export const toast = (text: string): void => pushToast?.(text);

export function Toaster() {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    pushToast = t => { setText(t); clearTimeout(timer); timer = setTimeout(() => setText(null), 2400); };
    return () => { pushToast = null; clearTimeout(timer); };
  }, []);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4">
      <motion.div
        initial={false}
        animate={text ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
        transition={{ duration: 0.35, ease: EASE }}
        className="rounded-full bg-ink px-4 py-2.5 text-sm text-white shadow-2xl"
      >
        {text ?? ' '}
      </motion.div>
    </div>
  );
}

/* ---------- Illustration: the candle ---------- */
/** A candle whose height is the runway. `level` is 0 (burnt out) to 1 (full). */
export function Candle({ level, lit = true, className, dark = false }: { level: number; lit?: boolean; className?: string; dark?: boolean }) {
  const l = Math.max(0.06, Math.min(1, level));
  return (
    <span className={cn('relative flex h-full w-full flex-col items-center justify-end', className)} aria-hidden="true">
      <span className="relative flex w-full flex-col items-center transition-[height] duration-700 ease-out-expo" style={{ height: `${l * 100}%` }}>
        <span className={cn('absolute -top-[22%] left-1/2 block h-[26%] min-h-3 w-[58%] -translate-x-1/2 transition-opacity duration-500', lit ? 'opacity-100' : 'opacity-0')}>
          <span className="absolute inset-0 -z-10 scale-[2.6] rounded-full bg-accent/25 blur-md" />
          <svg viewBox="0 0 20 30" className="h-full w-full origin-bottom animate-flicker overflow-visible">
            <path d="M10 0c5 7 9 11 9 18a9 9 0 1 1-18 0C1 12 6 8 10 0Z" fill="#ff4f00" />
            <path d="M10 11c2.6 3.6 4.6 5.6 4.6 9a4.6 4.6 0 1 1-9.2 0c0-3.2 2.4-5.2 4.6-9Z" fill="#ffd27a" />
          </svg>
        </span>
        {!lit && <span className="absolute -top-4 left-1/2 h-3 w-[2px] -translate-x-1/2 animate-rise rounded-full bg-current opacity-30 blur-[1.5px]" />}
        <span className={cn('absolute -top-[5%] left-1/2 h-[7%] min-h-1.5 w-[2px] -translate-x-1/2 rounded-full', dark ? 'bg-white/70' : 'bg-ink/70')} />
        <span className={cn('block h-full w-full rounded-t-[3px] rounded-b-[2px] transition-colors duration-500', dark ? (lit ? 'bg-gradient-to-b from-white to-white/75' : 'bg-white/[0.14]') : (lit ? 'bg-gradient-to-b from-ink to-ink/80' : 'bg-ink/15'))} />
      </span>
    </span>
  );
}
