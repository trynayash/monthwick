'use client';
import { useEffect, useMemo, useState } from 'react';
import { boot, type Sponsor } from '@/lib/api';
import { cn } from '@/lib/cn';
import { fullDate, metrics, monthsShort } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { TOOLS } from '@/lib/tools';
import { Field, LeadForm } from './forms';
import { Arrow, Button, Live, Reveal, SectionHead, Spotlight } from './ui';

interface Tier { id: 'tool' | 'cat' | 'headline'; name: string; price: number; slots: number; per: string; items: string[]; featured?: boolean }
const TIERS: Tier[] = [
  { id: 'tool', name: 'Tool slot', price: 149, slots: 24, per: 'one per tool', items: ['Your name, one line and a link inside one tool', 'Pick the tool your buyer already uses', 'Shown every time that tool opens'] },
  { id: 'cat', name: 'Category slot', price: 299, slots: 4, per: 'one per category', items: ['Shown on every tool in one category', 'Money, Fundraising, Customers or You', 'Listed in the sidebar of the workbench'], featured: true },
  { id: 'headline', name: 'Headline partner', price: 599, slots: 1, per: 'one partner', items: ['Beside the next moves on every workbench', 'Named in the footer and the weekly letter', 'First pick of tool slots'] },
];
const taken = (t: Tier, sponsors: Sponsor[]): number =>
  sponsors.filter(s => (t.id === 'tool' ? s.placement.startsWith('tool:') : t.id === 'cat' ? s.placement.startsWith('cat:') : s.placement === 'headline')).length;
const slotLabel = (t: Tier): string => `${t.name} · $${t.price}/mo`;

export function Sponsors() {
  const { profile, side } = useWorkbench();
  const m = useMemo(() => metrics(profile, side), [profile, side]);
  const [sponsors, setSponsors] = useState<Sponsor[] | null>(null);
  const [pick, setPick] = useState<string>(slotLabel(TIERS[0] as Tier));
  useEffect(() => { boot().then(b => setSponsors(b.sponsors)).catch(() => setSponsors(null)); }, []);

  return (
    <section id="sponsor" className="bg-mist py-24 sm:py-32">
      <div className="wrap">
        <SectionHead eyebrow="04 · Sponsors" title="Reach founders" muted="at the moment they decide.">
          A bank on the runway tool. A law firm on the SAFE converter. A CRM on Pocket CRM. One sponsor per slot, clearly labelled. No tracking pixels, no visitor data sold.
        </SectionHead>

        <div className="mt-14 grid gap-4 lg:grid-cols-3">
          {TIERS.map((t, i) => {
            const left = sponsors ? Math.max(0, t.slots - taken(t, sponsors)) : null;
            return (
              <Reveal key={t.id} delay={i * 0.07}>
                <Spotlight tone={t.featured ? 'white' : 'accent'} className={cn('flex h-full flex-col rounded-3xl p-7', t.featured ? 'bg-ink text-white shadow-[0_40px_80px_-40px_rgb(10_10_11/0.6)]' : 'border border-line bg-white')}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold tracking-tight">{t.name}</h3>
                    <span className={cn('rounded-full px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em]', t.featured ? 'bg-white/10 text-white/80' : 'bg-mist text-mute')}>
                      {left === null ? `${t.slots} ${t.slots === 1 ? 'slot' : 'slots'}` : left ? `${left} of ${t.slots} open` : 'Waitlist'}
                    </span>
                  </div>
                  <p className="mt-5 font-mono text-5xl font-medium tracking-[-0.04em]">${t.price}<span className={cn('ml-1 text-base tracking-normal', t.featured ? 'text-white/50' : 'text-soft')}>/mo</span></p>
                  <p className={cn('mt-1 text-sm', t.featured ? 'text-white/50' : 'text-soft')}>{t.per}, booked by the month</p>
                  <ul className={cn('mb-8 mt-6 flex-1 space-y-3 border-t pt-6 text-[15px]', t.featured ? 'border-white/10 text-white/80' : 'border-line text-mute')}>
                    {t.items.map(item => (
                      <li key={item} className="flex gap-3">
                        <svg viewBox="0 0 16 16" className="mt-1 size-3.5 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m3 8.5 3.2 3L13 4.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Button href="#book" variant={t.featured ? 'accent' : 'ghost'} className="w-full" onClick={() => setPick(slotLabel(t))}>Book this slot <Arrow /></Button>
                </Spotlight>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-20 grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <h3 className="text-3xl font-semibold tracking-[-0.03em]">What a slot looks like</h3>
            <p className="mt-3 max-w-[44ch] text-[17px] leading-relaxed text-mute">One line under the tool&apos;s result, where the founder is reading. Your name, your line, your link.</p>
            <div className="mt-8 overflow-hidden rounded-3xl border border-line bg-white shadow-[0_30px_60px_-40px_rgb(10_10_11/0.35)]">
              <div className="border-b border-line px-5 py-3 font-mono text-[11px] uppercase tracking-[0.1em] text-soft">Money / <span className="text-ink">Runway and zero-cash date</span></div>
              <div className="px-5 py-6">
                <Live as="div" className="font-mono text-5xl font-medium tracking-[-0.04em]">{m.empty ? '9.8 mo' : m.net <= 0 ? 'No limit' : monthsShort(m.flat)}</Live>
                <Live as="p" className="mt-2 text-mute">{m.zeroFlat ? `At today's revenue, the bank hits zero around ${fullDate(m.zeroFlat, profile.cur)}.` : 'Revenue covers spend, so the bank is not running down.'}</Live>
              </div>
              <div className="flex items-center gap-3 border-t border-dashed border-line bg-accent/[0.04] px-5 py-3.5 text-sm">
                <span className="rounded-full bg-accent px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-white">Sponsor</span>
                <span className="text-mute"><b className="font-medium text-ink underline decoration-line underline-offset-4">Your company</b> · One line about the offer, written by you.</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="scroll-mt-28">
            <div id="book" className="scroll-mt-28">
              <LeadForm kind="sponsor" title="Book a slot" intro="Tell us who you want to reach. We reply within two working days with open slots and dates." submit="Send request" note="No commitment. One reply from a person." done="We will reply within two working days with open slots and dates.">
                <Field label="Your name" name="name" required autoComplete="name" />
                <Field label="Company" name="company" required autoComplete="organization" />
                <Field label="Work email" name="email" type="email" required wide autoComplete="email" />
                <Field label="Website" name="website" type="url" wide placeholder="https://" />
                <Field label="Slot" name="topic" type="select" required options={TIERS.map(slotLabel)} defaultValue={pick} />
                <Field label="Tool or category" name="tool" type="select" options={['Any', ...TOOLS.map(t => t.name)]} />
                <Field label="What do you offer founders?" name="message" type="textarea" wide placeholder="A line about your product or offer" />
              </LeadForm>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
