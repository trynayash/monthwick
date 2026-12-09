'use client';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ApiError, EMAIL_RE, subscribe, track } from '@/lib/api';
import { cn } from '@/lib/cn';
import { FAQ } from '@/lib/faq';
import { Arrow, Button, EASE, Flame, Heading, Label, Mark, Reveal, Streak } from './ui';
import { VisitorCounter } from './visitor';

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="py-24 sm:py-32">
      <div className="wrap grid items-start gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <div className="lg:sticky lg:top-28">
          <Reveal><Label>Questions</Label></Reveal>
          <Heading className="mt-5">Plain answers.</Heading>
          <Reveal as="p" delay={0.1} className="mt-6 max-w-[36ch] text-[17px] leading-relaxed text-mute">
            Something else? Write to <a className="text-ink underline decoration-rule underline-offset-4 hover:decoration-ink" href="mailto:hello@monthwick.cv">hello@monthwick.cv</a>. A person replies.
          </Reveal>
        </div>
        <Reveal delay={0.05} className="border-t border-ink">
          {FAQ.map(([q, a], i) => {
            const on = open === i;
            return (
              <div key={q} className="border-b border-line">
                <h3>
                  <button type="button" aria-expanded={on} aria-controls={`faq-${i}`} onClick={() => setOpen(on ? null : i)} className="group flex w-full items-center justify-between gap-6 py-5 text-left text-[17px] font-medium tracking-[-0.01em]">
                    <span className="transition-colors group-hover:text-mute">{q}</span>
                    <svg viewBox="0 0 16 16" className={cn('size-3.5 shrink-0 text-mute transition-transform duration-300 ease-out-expo', on && 'rotate-45')} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M8 2v12M2 8h12" strokeLinecap="round" /></svg>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div id={`faq-${i}`} role="region" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
                      <p className="max-w-[62ch] pb-6 text-[16px] leading-relaxed text-mute">{a}</p>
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

/** The last screen: one sentence, the workbench, and the weekly letter. */
export function Closing() {
  const [note, setNote] = useState<{ text: string; tone: 'idle' | 'ok' | 'bad' }>({ text: 'One email a week: real numbers, one new tool. Unsubscribe in one click.', tone: 'idle' });
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start start'] });
  const inset = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const radius = useTransform(scrollYProgress, [0, 1], [20, 0]);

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
    <motion.section ref={ref} id="letter" style={reduce ? undefined : ({ '--inset': inset, '--radius': radius } as unknown as React.CSSProperties)} className="relative overflow-hidden bg-ink text-paper sm:mx-[calc(var(--inset,0)*1px)] sm:rounded-[calc(var(--radius,0)*1px)]">
      <div className="wrap py-24 sm:py-36">
        <div className="flex items-end gap-3">
          <Flame className="h-9 w-6" />
          <span className="mb-1 h-px flex-1 bg-white/15" />
        </div>
        <Heading className="mt-10 max-w-[18ch] text-[clamp(38px,6vw,84px)] leading-[0.98]">Find out how many months you have.</Heading>
        <Reveal delay={0.1} className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button href="#instrument" variant="light" size="lg" className="relative" onClick={() => track('cta', 'closing')}><Streak />Measure your wick <Arrow /></Button>
          <Button href="/app" variant="dark" size="lg" onClick={() => track('cta', 'closing-workbench')}>Open the workbench</Button>
        </Reveal>

        <Reveal delay={0.15} className="mt-20 grid gap-6 border-t border-white/15 pt-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <h3 className="text-[20px] font-medium tracking-[-0.015em]">The weekly letter</h3>
            <p className={cn('mt-1.5 text-[14px]', note.tone === 'ok' ? 'text-paper' : note.tone === 'bad' ? 'text-ember' : 'text-white/55')} role="status">{note.text}</p>
            <p className="mt-1 text-[12px] text-white/40">Your email is used only for the letter. <a href="/privacy" className="underline decoration-white/30 underline-offset-2 hover:text-white/70">Privacy Policy</a></p>
          </div>
          <form onSubmit={onSubmit} noValidate className="flex items-center gap-2 border-b border-white/30 pb-2 transition-colors focus-within:border-white">
            <label htmlFor="letter-email" className="sr-only">Email address</label>
            <input id="letter-email" name="email" type="email" required autoComplete="email" placeholder="you@startup.com" className="h-11 min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-white/50" />
            <input name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
            <Button type="submit" variant="light" disabled={busy}>{busy ? 'Adding…' : 'Subscribe'}</Button>
          </form>
        </Reveal>
      </div>
    </motion.section>
  );
}

const COLUMNS: [string, [string, string][]][] = [
  ['Tools', [['All 24 tools', '/tools'], ['Runway calculator', '/tools/runway'], ['Default alive check', '/tools/alive'], ['SAFE calculator', '/tools/safe'], ['Dilution calculator', '/tools/dilution'], ['Startup Passport', '/tools/passport']]],
  ['Company', [['About', '/about'], ['Methodology', '/methodology'], ['Runway spreadsheet vs Monthwick', '/compare/runway-spreadsheet'], ['Guides', '/guides'], ['Sponsor a tool', '/sponsors'], ['Work with us', '/work'], ['Live stats', '/stats'], ['Weekly letter', '/#letter']]],
  ['Contact', [['hello@monthwick.cv', 'mailto:hello@monthwick.cv']]],
];

// Launch-directory badges, all shown at one height (h-9) so the row reads as one set.
// GreatestStartups only serves a dark badge, so it is flipped to light here (invert, then hue-rotate to
// bring its blue icon back) with a hairline shadow so it does not melt into the page.
const LIGHTEN = '[filter:invert(1)_hue-rotate(180deg)_brightness(1.15)_drop-shadow(0_0_1px_rgb(0_0_0/0.3))]';
const BADGES: [href: string, src: string, alt: string, rel: string, extra?: string][] = [
  ['https://startupbase.io/products/monthwick?utm_source=startupbase&utm_medium=badge&utm_campaign=launch-badge-light', 'https://statics.startupbase.io/site/badges/launched-on-sb.svg', 'Launched on StartupBase', 'noopener noreferrer'],
  ['https://greateststartups.com/products/monthwick', 'https://greateststartups.com/api/badge/monthwick', 'Launched on GreatestStartups', 'noopener', LIGHTEN],
  ['https://startupfa.me/s/monthwick?utm_source=www.monthwick.cv', 'https://startupfa.me/badge?t=classic&theme=default', 'Monthwick - Featured on Startup Fame', 'noopener'],
  ['https://another.directory/tools/monthwick', 'https://another.directory/badges/listed-light.svg', 'Listed on Another Directory', 'noopener'],
  ['https://neeed.directory/products/monthwick?utm_source=monthwick', 'https://neeed.directory/badges/neeed-badge-light.svg', 'Featured on neeed.directory', 'noopener'],
];

export function Footer() {
  // A badge whose image failed before hydration never fires onError, so sweep once after mount.
  useEffect(() => {
    document.querySelectorAll<HTMLImageElement>('img[data-badge]').forEach(i => { if (i.complete && !i.naturalWidth) { const li = i.closest('li'); if (li) li.hidden = true; } });
  }, []);
  return (
    <footer className="pt-20">
      <div className="wrap">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <a href="/" className="flex w-fit items-center gap-2 text-[15px] font-medium tracking-tight"><Mark />Monthwick</a>
            <p className="mt-4 max-w-[34ch] text-[14px] leading-relaxed text-mute">The free workbench for founders, built around the decisions that keep a company alive.</p>
          </div>
          {COLUMNS.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2 className="text-[13px] font-normal text-soft">{title}</h2>
              <ul className="mt-3 text-[14px] sm:mt-4 sm:space-y-2.5">
                {links.map(([label, href]) => <li key={label}><a href={href} className="inline-block py-2 text-ink/80 transition-colors hover:text-ink sm:py-0">{label}</a></li>)}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-8 md:flex-row md:items-center md:gap-8">
          <h2 className="shrink-0 text-[13px] font-normal text-soft">Featured on</h2>
          <ul className="flex min-w-0 max-w-full flex-wrap items-center gap-2 sm:gap-2.5">
            {BADGES.map(([href, src, alt, rel, extra]) => (
              <li key={alt} className="min-w-0 max-w-full">
                <a href={href} target="_blank" rel={rel} title={alt} className="block max-w-full rounded-md opacity-90 transition-opacity hover:opacity-100">
                  <img data-badge src={src} alt={alt} loading="lazy" decoding="async" onError={e => { const li = e.currentTarget.closest('li'); if (li) li.hidden = true; }} className={cn('block h-8 w-auto max-w-full sm:h-9', extra)} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <VisitorCounter />

        <div className="mt-16 flex flex-col gap-4 border-t border-line py-8 text-[12px] leading-relaxed text-soft md:flex-row md:justify-between">
          <p className="max-w-[90ch]">Sources: Paul Graham, &ldquo;Default Alive or Default Dead?&rdquo; (2015). David Sacks, &ldquo;The Burn Multiple&rdquo; (2020). Christoph Janz, &ldquo;Five ways to build a $100 million business&rdquo; (2014). Seedforge analysis of 4,690 founder posts (2026), citing Carta&apos;s 142-day median seed round. The Lonely Entrepreneur founder survey (2026). Monthwick is a planning tool, not financial, legal or tax advice.</p>
          <span className="flex shrink-0 gap-4"><a href="/privacy" className="hover:text-ink">Privacy</a><a href="/terms" className="hover:text-ink">Terms</a><span suppressHydrationWarning>© {new Date().getFullYear()} Monthwick</span></span>
        </div>
      </div>
    </footer>
  );
}
