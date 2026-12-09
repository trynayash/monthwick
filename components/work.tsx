'use client';
import { useEffect, useMemo, useState } from 'react';
import { boot, track } from '@/lib/api';
import { metrics, money, monthsShort, pct, verdict } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { Field, LeadForm } from './forms';
import { Arrow, Heading, Label, Reveal, Rule } from './ui';

const SERVICES: [string, string][] = [
  ['Fundraise prep', 'Financial model, deck, investor list and data room, ready for the first meeting.'],
  ['Runway rescue', 'A plan from default dead to default alive: spend, pricing and growth, with dates.'],
  ['Launch week', 'Positioning, launch assets and the posts for Product Hunt, Hacker News, X and LinkedIn.'],
  ['Go-to-market sprint', 'Thirty days on one channel: list, scripts, outreach and a weekly review.'],
];

export function WorkPage() {
  const { profile: p, side, sample } = useWorkbench();
  const m = useMemo(() => metrics(p, side), [p, side]);
  // Only real numbers are worth attaching: not the sample, and not an empty profile.
  const hasOwn = !sample && !m.empty;
  // The booking link comes from the server (BOOKING_URL); without it the button does not show.
  const [booking, setBooking] = useState<string | null>(null);
  useEffect(() => { boot().then(b => setBooking(b.booking ?? null)).catch(() => {}); }, []);
  const snapshot = () =>
    `${p.name || 'Unnamed startup'} (${p.stage}, ${p.cur}). ${verdict(m).title}. Runway ${monthsShort(m.flat)} at flat revenue. Revenue ${money(p.mrr, p.cur)}/mo growing ${pct(p.growth, p.cur)}/mo, ${Math.round(p.customers)} customers, burn ${money(p.burn, p.cur)}/mo, cash ${money(p.cash, p.cur)}.${p.raise ? ` Raising ${money(p.raise, p.cur)} at ${money(p.pre, p.cur)} pre.` : ''}`;

  return (
    <>
      <section className="pb-20 pt-32 sm:pt-40">
        <div className="wrap grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Reveal><Label>Work with us</Label></Reveal>
            <Heading as="h1" className="mt-6 text-[clamp(40px,5.6vw,76px)] font-medium leading-[1] tracking-[-0.04em]">Want it done with you?</Heading>
          </div>
          <Reveal as="p" delay={0.1} className="max-w-[44ch] text-[17px] leading-relaxed text-mute">
            The team behind the workbench takes on a few founders each month for hands-on work, built from your Monthwick numbers.
          </Reveal>
        </div>
      </section>
      <Rule />
      <section className="py-20 sm:py-28">
        <div className="wrap grid items-start gap-14 lg:grid-cols-2 lg:gap-20">
          <ol className="border-t border-ink">
            {SERVICES.map(([title, text], i) => (
              <Reveal as="li" key={title} delay={i * 0.06} className="grid grid-cols-[40px_1fr] gap-4 border-b border-line py-7">
                <span className="font-mono text-[12px] text-soft">0{i + 1}</span>
                <div>
                  <h2 className="text-[20px] font-medium tracking-[-0.015em]">{title}</h2>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-mute">{text}</p>
                </div>
              </Reveal>
            ))}
            {booking && (
              <li className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-6 text-[15px]">
                <span className="text-mute">Need eyes on your numbers first?</span>
                <a href={booking} target="_blank" rel="noopener" onClick={() => track('book', 'work')} className="group/link font-medium text-ink underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink">Book a 15-min review <Arrow className="ml-1 inline-block align-[-2px]" /></a>
              </li>
            )}
          </ol>
          <Reveal delay={0.1}>
            <LeadForm kind="client" title="Tell us where you are" intro="A short note is enough. If it is a fit, we suggest a 30-minute call." submit="Send" note="We read every message." done="We read every message and reply within two working days." extra={d => ({ snapshot: d.snap && hasOwn ? snapshot() : '' })}>
              <Field label="Your name" name="name" required autoComplete="name" />
              <Field label="Startup" name="company" autoComplete="organization" />
              <Field label="Email" name="email" type="email" required wide autoComplete="email" />
              <Field label="What do you need?" name="topic" type="select" required wide options={[...SERVICES.map(s => s[0]), 'Something else']} />
              <Field label="Anything we should know?" name="message" type="textarea" wide placeholder="Stage, timeline, what you have tried" />
              {hasOwn && (
                <label className="flex items-start gap-3 text-sm text-mute sm:col-span-2">
                  <input type="checkbox" name="snap" defaultChecked className="mt-0.5 size-4 accent-ink" />
                  Attach my Monthwick snapshot (runway, verdict, revenue and growth)
                </label>
              )}
            </LeadForm>
          </Reveal>
        </div>
      </section>
    </>
  );
}
