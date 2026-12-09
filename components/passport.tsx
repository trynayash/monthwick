'use client';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useMemo, useRef } from 'react';
import { metrics, money, pct, type Metrics, type Profile } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { cn } from '@/lib/cn';
import { Arrow, Button, Heading, Label, Live, Mark, Reveal } from './ui';

const POINTS: [string, string][] = [
  ['A preview card', 'Your name, verdict and numbers, drawn as an image when the link is pasted into X, LinkedIn or WhatsApp.'],
  ['Every number is a switch', 'Show runway, hide revenue. Only what you switch on is published.'],
  ['A badge for your site', 'One line of HTML that links to the live page.'],
];

function slug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'your-startup';
}

function Card({ p, m }: { p: Profile; m: Metrics }) {
  // Until numbers are added the card claims nothing: dashes, not "$0" and "Cash positive".
  const cells: [string, string][] = [
    ['Monthly revenue', m.empty ? '–' : money(p.mrr, p.cur, true)],
    ['Growth', m.empty ? '–' : `${p.growth >= 0 ? '+' : ''}${pct(p.growth, p.cur)}/mo`],
    ['Paying customers', p.customers > 0 ? Math.round(p.customers).toLocaleString('en-US') : '–'],
    ['Runway', m.empty ? '–' : m.net <= 0 ? 'Cash positive' : Number.isFinite(m.flat) ? `${m.flat.toFixed(1)} months` : '–'],
  ];
  return (
    <article className="rounded-xl border border-rule bg-card p-6 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_40px_80px_-50px_rgb(0_0_0/0.35)] sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Live as="p" className="text-[12px] text-soft">{`${p.stage || 'Startup'} · Startup Passport`}</Live>
          <Live as="h3" className="mt-2 truncate text-[28px] font-medium tracking-[-0.03em]">{p.name || 'Your startup'}</Live>
          <Live as="p" className="mt-1 text-[14px] text-mute">{p.oneLiner || 'What you do, in one line'}</Live>
        </div>
        {!m.empty && (
          <Live className={cn('mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 text-[11.5px] font-medium', m.alive ? 'border-alive/30 text-alive' : 'border-dead/30 text-dead')}>
            <i className="size-1.5 rounded-full bg-current" />{m.alive ? 'Default alive' : 'Default dead'}
          </Live>
        )}
      </div>
      <dl className="mt-6 grid grid-cols-2 border-t border-line">
        {cells.map(([k, v], i) => (
          <div key={k} className={cn('border-b border-line py-3.5', i % 2 ? 'pl-4' : 'border-r pr-4')}>
            <dt className="text-[11.5px] text-soft">{k}</dt>
            <Live as="dd" className="mt-1 font-mono text-[18px] tracking-tight">{v}</Live>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex items-center justify-between text-[12px] text-soft">
        <span>Only the numbers you switch on</span>
        <span className="flex items-center gap-1.5 font-medium text-ink"><Mark className="size-4" />Monthwick</span>
      </div>
    </article>
  );
}

export function Passport() {
  const { profile, side } = useWorkbench();
  const m = useMemo(() => metrics(profile, side), [profile, side]);
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const cardY = useTransform(scrollYProgress, [0, 1], [70, -50]);
  const cardR = useTransform(scrollYProgress, [0, 0.5], [-3, 0]);
  const chatY = useTransform(scrollYProgress, [0, 1], [140, -90]);

  return (
    <section id="passport" className="overflow-hidden py-24 sm:py-32">
      <div className="wrap grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
        <div>
          <Reveal><Label>Startup Passport</Label></Reveal>
          <Heading className="mt-5">One link instead of thirty retellings.</Heading>
          <Reveal as="p" delay={0.1} className="mt-6 max-w-[46ch] text-[17px] leading-relaxed text-mute">
            Investors, customers and new hires ask the same five questions. Answer them once, with a page that shows only the numbers you choose.
          </Reveal>
          <Reveal delay={0.15} className="mt-8 flex max-w-md items-center gap-2 rounded-lg border border-rule bg-card p-1.5 pl-4">
            <code className="min-w-0 flex-1 truncate font-mono text-[13px]"><span className="text-soft">monthwick.cv/p/</span><Live>{slug(profile.name)}</Live></code>
            <Button href="/tools/passport" size="sm">Make mine <Arrow /></Button>
          </Reveal>
          <dl className="mt-10 border-t border-line">
            {POINTS.map(([k, v], i) => (
              <Reveal key={k} delay={0.1 + i * 0.06} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[200px_1fr] sm:gap-6">
                <dt className="text-[15px] font-medium">{k}</dt>
                <dd className="text-[15px] leading-relaxed text-mute">{v}</dd>
              </Reveal>
            ))}
          </dl>
        </div>

        <div ref={ref} className="relative mx-auto w-full max-w-[460px] pb-20">
          <motion.div style={reduce ? undefined : { y: cardY, rotate: cardR }}>
            <Card p={profile} m={m} />
          </motion.div>
          <motion.div style={reduce ? undefined : { y: chatY }} aria-hidden="true" className="absolute -bottom-2 left-2 w-64 rounded-xl border border-rule bg-card p-3 text-[12px] shadow-[0_20px_40px_-24px_rgb(0_0_0/0.35)] sm:-left-12">
            <p className="w-fit rounded-lg rounded-bl-sm bg-mist px-3 py-2 text-mute">Can you send your latest numbers?</p>
            <Live as="p" className="ml-auto mt-1.5 w-fit rounded-lg rounded-br-sm bg-ink px-3 py-2 font-mono text-[11px] text-paper">{`monthwick.cv/p/${slug(profile.name)}`}</Live>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
