'use client';
import { useEffect, useMemo, useState } from 'react';
import { boot, type Founding, type Sponsor } from '@/lib/api';
import { fullDate, metrics, monthsShort } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { TOOLS } from '@/lib/tools';
import { Field, LeadForm } from './forms';
import { Arrow, Button, Heading, Label, Live, Reveal, Rule } from './ui';

interface Tier { id: 'founding' | 'tool' | 'cat' | 'headline'; name: string; price: number; slots: number; per: string; items: string }
// The first five tool slots, at a price that stays for as long as the sponsor does. The row goes once all five are booked.
const FOUNDING: Tier = { id: 'founding', name: 'Founding sponsor', price: 79, slots: 5, per: 'First 5 tool slots only', items: 'A tool slot at $79 a month instead of $149, locked in for as long as you stay. For the first five sponsors.' };
const TIERS: Tier[] = [
  { id: 'tool', name: 'Tool slot', price: 149, slots: 24, per: 'One per tool', items: 'Your name, one line and a link inside one tool. Pick the tool your buyer already uses.' },
  { id: 'cat', name: 'Category slot', price: 299, slots: 4, per: 'One per category', items: 'Shown on every tool in Money, Fundraising, Customers or You, and in the workbench sidebar.' },
  { id: 'headline', name: 'Headline partner', price: 599, slots: 1, per: 'One partner', items: 'Beside the next moves on every workbench, named in the footer and the weekly letter, first pick of tool slots.' },
];
const taken = (t: Tier, sponsors: Sponsor[], founding: Founding | null): number =>
  t.id === 'founding' ? founding?.taken ?? 0 : sponsors.filter(s => (t.id === 'tool' ? s.placement.startsWith('tool:') : t.id === 'cat' ? s.placement.startsWith('cat:') : s.placement === 'headline')).length;
const slotLabel = (t: Tier): string => `${t.name} · $${t.price}/mo`;

export function SponsorsPage() {
  const { profile, side } = useWorkbench();
  const m = useMemo(() => metrics(profile, side), [profile, side]);
  const [sponsors, setSponsors] = useState<Sponsor[] | null>(null);
  const [founding, setFounding] = useState<Founding | null>(null);
  const [pick, setPick] = useState<string>(slotLabel(TIERS[0] as Tier));
  useEffect(() => { boot().then(b => { setSponsors(b.sponsors); setFounding(b.founding ?? null); }).catch(() => setSponsors(null)); }, []);
  // Founding slots show only once the server confirms some are still open, so the row never flashes and vanishes.
  const foundingOpen = !!founding && founding.taken < founding.slots;
  const tiers = foundingOpen ? [{ ...FOUNDING, slots: founding.slots }, ...TIERS] : TIERS;
  useEffect(() => { if (foundingOpen) setPick(slotLabel(FOUNDING)); }, [foundingOpen]);

  return (
    <>
      <section className="pb-20 pt-32 sm:pt-40">
        <div className="wrap grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Reveal><Label>Sponsors</Label></Reveal>
            <Heading as="h1" className="mt-6 text-[clamp(40px,5.6vw,76px)] font-medium leading-[1] tracking-[-0.04em]">Reach founders at the moment they decide.</Heading>
          </div>
          <Reveal as="p" delay={0.1} className="max-w-[44ch] text-[17px] leading-relaxed text-mute">
            A bank on the runway tool. A law firm on the SAFE converter. A CRM on Pocket CRM. One sponsor per slot, clearly labelled. No tracking pixels, no visitor data sold.
          </Reveal>
        </div>
      </section>
      <Rule />

      <section className="py-20 sm:py-28">
        <div className="wrap">
          <div className="hidden border-b border-ink pb-3 text-[13px] text-soft md:grid md:grid-cols-[1.2fr_0.8fr_2fr_0.8fr_auto] md:gap-8">
            <span>Slot</span><span>Price</span><span>What you get</span><span>Open</span><span className="w-[132px]" />
          </div>
          <ul>
            {tiers.map((t, i) => {
              const left = sponsors ? Math.max(0, t.slots - taken(t, sponsors, founding)) : null;
              const lead = foundingOpen ? t.id === 'founding' : t.id === 'cat';
              return (
                <Reveal as="li" key={t.id} delay={i * 0.07} className="grid gap-3 border-b border-line py-8 md:grid-cols-[1.2fr_0.8fr_2fr_0.8fr_auto] md:items-center md:gap-8">
                  <div>
                    <h2 className="flex items-center gap-2 text-[20px] font-medium tracking-[-0.015em]">{t.name}{t.id === 'founding' && <span className="rounded border border-rule bg-mist px-1.5 py-0.5 text-[11px] font-normal tracking-normal text-mute">Early</span>}</h2>
                    <p className="mt-0.5 text-[13px] text-soft">{t.per}</p>
                  </div>
                  <p className="font-mono text-[26px] tracking-tight">${t.price}<span className="text-[13px] text-soft"> /mo</span>{t.id === 'founding' && <span className="ml-2 text-[14px] text-soft line-through">$149</span>}</p>
                  <p className="text-[15px] leading-relaxed text-mute">{t.items}</p>
                  <p className="text-[14px] text-mute">{left === null ? `${t.slots} ${t.slots === 1 ? 'slot' : 'slots'}` : left ? `${left} of ${t.slots}${t.id === 'founding' ? ' left' : ''}` : 'Waitlist'}</p>
                  <Button href="#book" variant={lead ? 'ink' : 'ghost'} className="w-full md:w-[132px]" onClick={() => setPick(slotLabel(t))}>Book <Arrow /></Button>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>
      <Rule />

      <section className="py-20 sm:py-28">
        <div className="wrap grid items-start gap-14 lg:grid-cols-2 lg:gap-20">
          <div className="lg:sticky lg:top-28">
            <Reveal><Label>What a slot looks like</Label></Reveal>
            <Heading className="mt-5">One line, where the founder is reading.</Heading>
            <Reveal delay={0.1} className="mt-10 overflow-hidden rounded-xl border border-rule bg-card">
              <div className="border-b border-line px-5 py-3 text-[12px] text-soft">Money / <span className="text-ink">Runway and zero-cash date</span></div>
              <div className="px-5 py-6">
                <Live as="div" className="font-mono text-[44px] tracking-[-0.04em]">{m.empty ? '9.8 mo' : m.net <= 0 ? 'No limit' : monthsShort(m.flat)}</Live>
                <Live as="p" className="mt-2 text-[15px] text-mute">{m.zeroFlat ? `At today's revenue, the bank hits zero around ${fullDate(m.zeroFlat, profile.cur)}.` : 'Revenue covers spend, so the bank is not running down.'}</Live>
              </div>
              <div className="flex items-center gap-3 border-t border-dashed border-rule bg-mist px-5 py-3.5 text-[14px]">
                <span className="rounded border border-rule bg-card px-1.5 py-0.5 text-[11px] text-mute">Sponsor</span>
                <span className="text-mute"><b className="font-medium text-ink">Your company</b> · One line about the offer, written by you.</span>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <div id="book" className="scroll-mt-28">
              <LeadForm kind="sponsor" title="Book a slot" intro="Tell us who you want to reach. We reply within two working days with open slots and dates." submit="Send request" note="No commitment. One reply from a person." done="We will reply within two working days with open slots and dates.">
                <Field label="Your name" name="name" required autoComplete="name" />
                <Field label="Company" name="company" required autoComplete="organization" />
                <Field label="Work email" name="email" type="email" required wide autoComplete="email" />
                <Field label="Website" name="website" type="url" wide placeholder="https://" />
                <Field label="Slot" name="topic" type="select" required options={tiers.map(slotLabel)} defaultValue={pick} />
                <Field label="Tool or category" name="tool" type="select" options={['Any', ...TOOLS.map(t => t.name)]} />
                <Field label="What do you offer founders?" name="message" type="textarea" wide placeholder="A line about your product or offer" />
              </LeadForm>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
