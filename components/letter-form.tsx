'use client';
// The weekly letter's sign-up, in the homepage's closing band.
import { useState, type FormEvent } from 'react';
import { ApiError, EMAIL_RE, subscribe, track } from '@/lib/api';
import { cn } from '@/lib/cn';
import { Button } from './ui';

export function LetterForm() {
  const [note, setNote] = useState<{ text: string; tone: 'idle' | 'ok' | 'bad' }>({ text: 'One email a week: real numbers, one new tool. Unsubscribe in one click.', tone: 'idle' });
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form);
    if (data.get('hp')) return;
    const email = String(data.get('email') ?? '').trim();
    if (!EMAIL_RE.test(email)) return setNote({ text: 'Check the email address.', tone: 'bad' });
    setBusy(true);
    try {
      const r = await subscribe(email);
      track('subscribe', 'landing');
      form.reset();
      setNote({ text: r.confirm ? 'Check your inbox to confirm. One click and you are in.' : 'You are on the list. The next letter comes to you.', tone: 'ok' });
    } catch (err) {
      setNote({ text: err instanceof ApiError ? err.message : 'Could not subscribe. Check your connection and try again.', tone: 'bad' });
    } finally { setBusy(false); }
  }

  return (
    <>
      <div>
        <h3 className="text-[20px] font-medium tracking-[-0.015em]">The weekly letter</h3>
        <p className={cn('mt-1.5 text-[14px]', note.tone === 'ok' ? 'text-[#fbfaf7]' : note.tone === 'bad' ? 'text-ember' : 'text-white/55')} role="status">{note.text}</p>
        <p className="mt-1 text-[12px] text-white/55">Your email is used only for the letter. <a href="/privacy" className="underline decoration-white/30 underline-offset-2 hover:text-white/70">Privacy Policy</a></p>
      </div>
      <form onSubmit={onSubmit} noValidate className="flex items-center gap-2 border-b border-white/30 pb-2 transition-colors focus-within:border-white">
        <label htmlFor="letter-email" className="sr-only">Email address</label>
        <input id="letter-email" name="email" type="email" required autoComplete="email" placeholder="you@startup.com" className="h-11 min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-white/50" />
        <input name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
        <Button type="submit" variant="light" disabled={busy}>{busy ? 'Adding…' : 'Subscribe'}</Button>
      </form>
    </>
  );
}
