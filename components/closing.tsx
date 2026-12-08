'use client';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { ApiError, EMAIL_RE, subscribe, track } from '@/lib/api';
import { cn } from '@/lib/cn';
import { FAQ } from '@/lib/faq';
import { Arrow, Button, EASE, Eyebrow, Mark, Reveal } from './ui';
import { CoffeeLink, VisitorLine } from './visitor';

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="bg-mist py-24 sm:py-32">
      <div className="wrap grid items-start gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <Reveal className="lg:sticky lg:top-28">
          <Eyebrow>06 · Questions</Eyebrow>
          <h2 className="mt-5 text-[clamp(30px,4.4vw,54px)] font-semibold leading-[1.02] tracking-[-0.035em]">Plain answers.</h2>
          <p className="mt-5 max-w-[36ch] text-[17px] leading-relaxed text-mute">Something else on your mind? Write to <a className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink" href="mailto:hello@monthwick.cv">hello@monthwick.cv</a>.</p>
        </Reveal>
        <Reveal delay={0.08} className="overflow-hidden rounded-3xl border border-line bg-white">
          {FAQ.map(([q, a], i) => {
            const on = open === i;
            return (
              <div key={q} className="border-b border-line last:border-b-0">
                <h3>
                  <button type="button" aria-expanded={on} aria-controls={`faq-${i}`} onClick={() => setOpen(on ? null : i)} className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left text-[17px] font-medium tracking-tight transition-colors hover:bg-mist/60">
                    {q}
                    <span className={cn('grid size-7 shrink-0 place-items-center rounded-full border border-line transition-[transform,background,color] duration-300', on && 'rotate-45 border-ink bg-ink text-white')}>
                      <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M8 3v10M3 8h10" strokeLinecap="round" /></svg>
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div id={`faq-${i}`} role="region" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
                      <p className="max-w-[62ch] px-6 pb-6 text-[16px] leading-relaxed text-mute">{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}

export function Letter() {
  const [note, setNote] = useState<{ text: string; tone: 'idle' | 'ok' | 'bad' }>({ text: 'Unsubscribe in one click. Your address is never shared.', tone: 'idle' });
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
    <section id="letter" className="px-3 py-3">
      <div className="relative overflow-hidden rounded-[36px] bg-night px-6 py-24 text-center text-white sm:py-32">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="dot-grid absolute inset-0 text-white opacity-30 [mask-image:radial-gradient(ellipse_60%_70%_at_50%_100%,#000,transparent)]" />
          <div className="absolute bottom-[-45%] left-1/2 h-[640px] w-[1000px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_79_0/0.38),transparent)] blur-3xl" />
        </div>
        <Reveal className="relative mx-auto max-w-[760px]">
          <Eyebrow dark>The weekly letter</Eyebrow>
          <h2 className="mt-6 text-[clamp(34px,5.6vw,72px)] font-semibold leading-[0.98] tracking-[-0.04em] text-balance">One email a week. <span className="text-white/40">Real numbers, one new tool, nothing else.</span></h2>
          <form onSubmit={onSubmit} noValidate className="mx-auto mt-10 flex max-w-md items-center gap-2 rounded-full bg-white/[0.07] p-1.5 pl-5 ring-1 ring-inset ring-white/15 transition-shadow focus-within:ring-white/40">
            <label htmlFor="letter-email" className="sr-only">Email address</label>
            <input id="letter-email" name="email" type="email" required autoComplete="email" placeholder="you@startup.com" className="h-10 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-white/35" />
            <input name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
            <Button type="submit" variant="accent" disabled={busy}>{busy ? 'Adding…' : 'Subscribe'} <Arrow /></Button>
          </form>
          <p className={cn('mt-4 text-sm', note.tone === 'ok' ? 'text-white' : note.tone === 'bad' ? 'text-ember' : 'text-white/45')} role="status">{note.text}</p>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-3 border-t border-white/10 pt-10">
            <span className="text-white/60">Or skip the email and start now.</span>
            <Button href="/app" variant="light" onClick={() => track('cta', 'closing')}>Open the workbench <Arrow /></Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const COLUMNS: [string, [string, string][]][] = [
  ['Workbench', [['Open the workbench', '/app'], ['Runway', '/tools/runway'], ['Default alive', '/tools/alive'], ['Round planner', '/tools/dilution'], ['Startup Passport', '/tools/passport']]],
  ['Company', [['Sponsor a tool', '#sponsor'], ['Work with us', '#work'], ['Weekly letter', '#letter'], ['Questions', '#faq']]],
  ['Contact', [['hello@monthwick.cv', 'mailto:hello@monthwick.cv'], ['Partnerships', '#sponsor']]],
];

export function Footer() {
  return (
    <footer className="overflow-hidden pt-20">
      <div className="wrap">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <span className="flex items-center gap-2 text-[15px] font-semibold tracking-tight"><Mark />Monthwick</span>
            <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed text-mute">The free workbench for founders, built around the decisions that keep a company alive.</p>
            <CoffeeLink place="footer-brand" className="mt-5 h-9 rounded-full bg-ink px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-coal">Free forever. Buy us a coffee</CoffeeLink>
          </div>
          {COLUMNS.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-soft">{title}</h4>
              <ul className="mt-4 space-y-2.5 text-[15px]">
                {links.map(([label, href]) => <li key={label}><a href={href} className="text-mute transition-colors hover:text-ink">{label}</a></li>)}
              </ul>
            </nav>
          ))}
        </div>

        <div aria-hidden="true" className="mt-16 select-none whitespace-nowrap text-center text-[clamp(60px,17.4vw,232px)] font-semibold leading-[0.82] tracking-[-0.06em] text-ink">
          Monthw
          <span className="relative inline-block">
            ı
            <span className="absolute bottom-[0.6em] left-1/2 block h-[0.3em] w-[0.2em] -translate-x-1/2">
              <span className="absolute inset-0 scale-[3] rounded-full bg-accent/30 blur-2xl" />
              <svg viewBox="0 0 20 30" className="relative h-full w-full origin-bottom animate-flicker overflow-visible">
                <path d="M10 0c5 7 9 11 9 18a9 9 0 1 1-18 0C1 12 6 8 10 0Z" fill="#ff4f00" />
                <path d="M10 12c2.4 3.3 4.2 5.2 4.2 8.2a4.2 4.2 0 1 1-8.4 0c0-2.9 2.2-4.8 4.2-8.2Z" fill="#ffd27a" />
              </svg>
            </span>
          </span>
          ck
        </div>

        <div className="flex flex-col gap-4 border-t border-line py-8 text-xs leading-relaxed text-soft md:flex-row md:justify-between">
          <p className="max-w-[90ch]">Sources: Paul Graham, &ldquo;Default Alive or Default Dead?&rdquo; (2015). David Sacks, &ldquo;The Burn Multiple&rdquo; (2020). Christoph Janz, &ldquo;Five ways to build a $100 million business&rdquo; (2014). Seedforge analysis of 4,690 founder posts (2026), citing Carta&apos;s 142-day median seed round. The Lonely Entrepreneur founder survey (2026). Monthwick is a planning tool, not financial, legal or tax advice.</p>
          <span className="flex shrink-0 flex-col gap-1 md:items-end"><VisitorLine /><span>© {new Date().getFullYear()} Monthwick</span></span>
        </div>
      </div>
    </footer>
  );
}
