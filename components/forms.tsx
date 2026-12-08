'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { ApiError, EMAIL_RE, sendLead, track, type Lead } from '@/lib/api';
import { cn } from '@/lib/cn';
import { Arrow, Button, EASE } from './ui';

const INPUT = 'w-full rounded-lg border border-rule bg-card px-3.5 py-2.5 text-[15px] outline-none transition-[border-color,box-shadow] placeholder:text-soft focus:border-ink/60 focus:shadow-[0_0_0_3px_rgb(18_18_18/0.06)]';

export function Field({ label, name, type = 'text', required, wide, options, placeholder, autoComplete, defaultValue }: {
  label: string; name: string; type?: 'text' | 'email' | 'url' | 'select' | 'textarea'; required?: boolean; wide?: boolean; options?: readonly string[]; placeholder?: string; autoComplete?: string; defaultValue?: string;
}) {
  const id = useId();
  return (
    <div className={cn(wide && 'sm:col-span-2')}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium">{label}{required && <span className="text-accent"> *</span>}</label>
      {type === 'select'
        ? <select id={id} name={name} required={required} defaultValue={defaultValue} key={defaultValue} className={cn(INPUT, 'appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2016%2016%27%20fill=%27none%27%20stroke=%27%2362646b%27%20stroke-width=%271.5%27%3E%3Cpath%20d=%27m4%206%204%204%204-4%27/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9')}>{options?.map(o => <option key={o}>{o}</option>)}</select>
        : type === 'textarea'
          ? <textarea id={id} name={name} rows={3} placeholder={placeholder} className={cn(INPUT, 'resize-y')} />
          : <input id={id} name={name} type={type} required={required} placeholder={placeholder} autoComplete={autoComplete} className={INPUT} />}
    </div>
  );
}

/** A lead form (sponsor or done-for-you work). Posts to the API and shows a plain confirmation. */
export function LeadForm({ kind, title, intro, submit, note, done, extra, children }: {
  kind: Lead['kind']; title: string; intro: string; submit: string; note: string; done: string; extra?: (data: Record<string, string>) => Partial<Lead>; children: ReactNode;
}) {
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [error, setError] = useState('');
  const [name, setName] = useState('');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (data.hp) return; // filled only by bots
    if (!data.name?.trim()) return setError('Add your name.');
    if (!EMAIL_RE.test(data.email ?? '')) return setError('Check the email address.');
    setError(''); setState('busy');
    try {
      await sendLead({ kind, name: data.name, email: data.email ?? '', company: data.company, website: data.website, topic: [data.topic, data.tool && data.tool !== 'Any' ? data.tool : ''].filter(Boolean).join(' · '), message: data.message, ...extra?.(data) });
      track('lead', kind);
      setName(data.name.trim().split(' ')[0] ?? '');
      setState('sent');
    } catch (err) {
      setState('idle');
      setError(err instanceof ApiError ? err.message : 'Could not send. Check your connection and try again.');
    }
  }

  return (
    <div className="rounded-xl border border-rule bg-card p-6 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {state === 'sent' ? (
          <motion.div key="sent" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="py-10 text-center" role="status">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-alive/10 text-alive">
              <svg viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m3 8.5 3.2 3L13 4.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <h3 className="mt-5 text-[24px] font-medium tracking-[-0.02em]">Thanks{name ? `, ${name}` : ''}.</h3>
            <p className="mx-auto mt-2 max-w-[36ch] text-mute">{done}</p>
          </motion.div>
        ) : (
          <motion.form key="form" exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }} onSubmit={onSubmit} noValidate>
            <h3 className="text-[24px] font-medium tracking-[-0.02em]">{title}</h3>
            <p className="mt-1.5 text-[15px] text-mute">{intro}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">{children}</div>
            <input name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Button type="submit" size="lg" disabled={state === 'busy'}>{state === 'busy' ? 'Sending…' : submit} <Arrow /></Button>
              <span className={cn('text-sm', error ? 'text-dead' : 'text-soft')} role={error ? 'alert' : undefined}>{error || note}</span>
            </div>
            <p className="mt-4 text-[12px] text-soft">We use these details only to reply to you. See our <a href="/privacy" className="underline decoration-rule underline-offset-2 hover:text-ink">Privacy Policy</a>.</p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
