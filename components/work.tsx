'use client';
import { useMemo } from 'react';
import { metrics, money, monthsShort, pct, verdict } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { Field, LeadForm } from './forms';
import { Eyebrow, Reveal } from './ui';

const SERVICES: [string, string][] = [
  ['Fundraise prep', 'Financial model, deck, investor list and data room, ready for the first meeting.'],
  ['Runway rescue', 'A plan from default dead to default alive: spend, pricing and growth, with dates.'],
  ['Launch week', 'Positioning, launch assets and the posts for Product Hunt, Hacker News, X and LinkedIn.'],
  ['Go-to-market sprint', 'Thirty days on one channel: list, scripts, outreach and a weekly review.'],
];

export function Work() {
  const { profile: p, side } = useWorkbench();
  const m = useMemo(() => metrics(p, side), [p, side]);
  const snapshot = () =>
    `${p.name || 'Unnamed startup'} (${p.stage}, ${p.cur}). ${verdict(m).title}. Runway ${monthsShort(m.flat)} at flat revenue. Revenue ${money(p.mrr, p.cur)}/mo growing ${pct(p.growth, p.cur)}/mo, ${Math.round(p.customers)} customers, burn ${money(p.burn, p.cur)}/mo, cash ${money(p.cash, p.cur)}.${p.raise ? ` Raising ${money(p.raise, p.cur)} at ${money(p.pre, p.cur)} pre.` : ''}`;

  return (
    <section id="work" className="py-24 sm:py-32">
      <div className="wrap grid items-start gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <Eyebrow>05 · Work with us</Eyebrow>
          <h2 className="mt-5 text-[clamp(30px,4.4vw,54px)] font-semibold leading-[1.02] tracking-[-0.035em]">Want it done <span className="text-soft">with you?</span></h2>
          <p className="mt-5 max-w-[48ch] text-[17px] leading-relaxed text-mute">The team behind the workbench takes on a few founders each month for hands-on work, built from your Monthwick numbers.</p>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2">
            {SERVICES.map(([title, text], i) => (
              <li key={title} className="bg-white p-6 transition-colors hover:bg-mist">
                <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</span>
                <b className="mt-3 block text-[17px] font-semibold tracking-tight">{title}</b>
                <p className="mt-1.5 text-sm leading-relaxed text-mute">{text}</p>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.1}>
          <LeadForm kind="client" title="Tell us where you are" intro="A short note is enough. If it is a fit, we suggest a 30-minute call." submit="Send" note="We read every message." done="We read every message and reply within two working days." extra={d => ({ snapshot: d.snap ? snapshot() : '' })}>
            <Field label="Your name" name="name" required autoComplete="name" />
            <Field label="Startup" name="company" autoComplete="organization" />
            <Field label="Email" name="email" type="email" required wide autoComplete="email" />
            <Field label="What do you need?" name="topic" type="select" required wide options={[...SERVICES.map(s => s[0]), 'Something else']} />
            <Field label="Anything we should know?" name="message" type="textarea" wide placeholder="Stage, timeline, what you have tried" />
            <label className="flex items-start gap-3 text-sm text-mute sm:col-span-2">
              <input type="checkbox" name="snap" defaultChecked className="mt-0.5 size-4 accent-ink" />
              Attach my Monthwick snapshot (runway, verdict, revenue and growth)
            </label>
          </LeadForm>
        </Reveal>
      </div>
    </section>
  );
}
