'use client';
import { motion, useMotionTemplate, useReducedMotion, useSpring } from 'motion/react';
import { useMemo, type PointerEvent } from 'react';
import { metrics, money, pct, type Metrics, type Profile } from '@/lib/model';
import { useWorkbench } from '@/lib/store';
import { Steps } from './moves';
import { Button, Arrow, Eyebrow, Live, Mark, Reveal } from './ui';

const STEPS: [string, string][] = [
  ['Preview card on X, LinkedIn and WhatsApp', 'Your name, your verdict and your numbers, drawn as an image when the link is shared.'],
  ['You choose what shows', 'Hide revenue, show runway. Every number is a switch.'],
  ['A badge for your website', 'One line of HTML that links to your live passport.'],
];

function slug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'your-startup';
}

function Card({ p, m }: { p: Profile; m: Metrics }) {
  const cells: [string, string][] = [
    ['Monthly revenue', money(p.mrr, p.cur, true)],
    ['Growth', `${p.growth >= 0 ? '+' : ''}${pct(p.growth, p.cur)}/mo`],
    ['Paying customers', Math.round(p.customers).toLocaleString('en-US')],
    ['Runway', m.net <= 0 ? 'Cash positive' : Number.isFinite(m.flat) ? `${m.flat.toFixed(1)} months` : '–'],
  ];
  return (
    <article className="w-full rounded-[26px] bg-white p-7 text-ink shadow-[0_50px_100px_-30px_rgb(0_0_0/0.6)]">
      <div className="flex flex-wrap-reverse items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <Eyebrow className="whitespace-nowrap"><Live>{`${p.stage || 'Startup'} · Passport`}</Live></Eyebrow>
          <Live as="h3" className="mt-3 truncate text-3xl font-semibold tracking-[-0.03em]">{p.name || 'Your startup'}</Live>
          <Live as="p" className="mt-1 text-sm text-mute">{p.oneLiner || 'What you do, in one line'}</Live>
        </div>
        {!m.empty && (
          <Live className={`mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em] ${m.alive ? 'bg-alive/10 text-alive' : 'bg-dead/10 text-dead'}`}>
            <i className="size-1.5 rounded-full bg-current" />{m.alive ? 'Default alive' : 'Default dead'}
          </Live>
        )}
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-line">
        {cells.map(([k, v]) => (
          <div key={k} className="bg-mist p-4">
            <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-soft">{k}</dt>
            <Live as="dd" className="mt-1 font-mono text-xl font-medium tracking-tight">{v}</Live>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex items-center justify-between text-xs text-soft">
        <span>Only the numbers you switch on</span>
        <span className="flex items-center gap-1.5 font-medium text-ink"><Mark className="size-4" />Monthwick</span>
      </div>
    </article>
  );
}

export function Passport() {
  const { profile, side } = useWorkbench();
  const m = useMemo(() => metrics(profile, side), [profile, side]);
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 150, damping: 18 }), ry = useSpring(0, { stiffness: 150, damping: 18 });
  const gx = useSpring(50, { stiffness: 150, damping: 18 }), gy = useSpring(50, { stiffness: 150, damping: 18 });
  const sheen = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${gy}%, rgb(255 255 255 / 0.5), transparent 60%)`;
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    ry.set((x - 0.5) * 14); rx.set((0.5 - y) * 12); gx.set(x * 100); gy.set(y * 100);
  };
  const leave = () => { rx.set(0); ry.set(0); gx.set(50); gy.set(50); };

  return (
    <section id="passport" className="relative overflow-hidden bg-night py-24 text-white sm:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="dot-grid absolute inset-0 text-white opacity-30 [mask-image:radial-gradient(ellipse_50%_60%_at_25%_50%,#000,transparent)]" />
        <div className="absolute left-[18%] top-1/2 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_79_0/0.22),transparent)] blur-3xl" />
      </div>
      <div className="wrap relative grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative mx-auto mb-16 w-full max-w-[460px] [perspective:1400px] lg:mb-0">
          <motion.div onPointerMove={move} onPointerLeave={leave} style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }} className="relative">
            <Card p={profile} m={m} />
            <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[26px] mix-blend-soft-light" style={{ background: sheen }} />
            <motion.div aria-hidden="true" style={{ translateZ: 60 }} className="absolute -right-3 -top-6 rounded-2xl bg-white/95 px-3.5 py-2.5 text-xs text-ink shadow-2xl sm:-right-10">
              <span className="flex items-center gap-2"><i className="grid size-4 place-items-center rounded-full bg-alive text-[9px] text-white">✓</i>Link copied</span>
            </motion.div>
            <motion.div aria-hidden="true" style={{ translateZ: 90 }} className="absolute -bottom-20 -left-3 w-56 rounded-2xl bg-coal p-3 text-xs shadow-2xl ring-1 ring-white/10 sm:-left-12">
              <p className="w-fit rounded-xl rounded-bl-sm bg-white/10 px-3 py-2 text-white/80">Can you send your latest numbers?</p>
              <Live as="p" className="ml-auto mt-1.5 w-fit rounded-xl rounded-br-sm bg-alive px-3 py-2 font-mono text-[11px] text-white">{`monthwick.cv/p/${slug(profile.name)}`}</Live>
            </motion.div>
          </motion.div>
        </Reveal>

        <Reveal delay={0.1}>
          <Eyebrow dark>03 · Startup Passport</Eyebrow>
          <h2 className="mt-5 text-[clamp(30px,4.4vw,54px)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance">One link instead of <span className="text-white/40">thirty retellings.</span></h2>
          <p className="mt-5 max-w-[48ch] text-[17px] leading-relaxed text-white/60">Investors, customers and new hires ask the same five questions. Answer them once, with a page that shows only the numbers you choose.</p>
          <div className="mt-8 flex max-w-md items-center gap-2 rounded-full bg-white/[0.06] p-1.5 pl-5 ring-1 ring-inset ring-white/15">
            <code className="min-w-0 flex-1 truncate font-mono text-sm"><span className="text-white/40">monthwick.cv/p/</span><Live>{slug(profile.name)}</Live></code>
            <Button href="/tools/passport" variant="light" size="sm">Make mine <Arrow /></Button>
          </div>
          <Steps items={STEPS} dark />
        </Reveal>
      </div>
    </section>
  );
}
