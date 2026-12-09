// The Startup Passport section. Server HTML; the card and the link show the founder's own name and numbers,
// so those two are client islands. The card and the chat bubble drift at different speeds as the section
// scrolls past (a CSS scroll timeline, globals.css .drift-card and .drift-chat).
import { Arrow, Button, Heading, Label, Reveal } from './ui';
import { PassportCard, PassportSlug } from './passport-live';

const POINTS: [string, string][] = [
  ['A preview card', 'Your name, verdict and numbers, drawn as an image when the link is pasted into X, LinkedIn or WhatsApp.'],
  ['Every number is a switch', 'Show runway, hide revenue. Only what you switch on is published.'],
  ['A badge for your site', 'One line of HTML that links to the live page.'],
];

export function Passport() {
  return (
    <section id="passport" className="overflow-hidden py-16 sm:py-32">
      <div className="wrap grid grid-cols-[minmax(0,1fr)] items-center gap-16 lg:grid-cols-2 lg:gap-20">
        <div>
          <Reveal><Label>Startup Passport</Label></Reveal>
          <Heading className="mt-5">One link instead of thirty retellings.</Heading>
          <Reveal as="p" delay={0.1} className="mt-6 max-w-[46ch] text-[17px] leading-relaxed text-mute">
            Investors, customers and new hires ask the same five questions. Answer them once, with a page that shows only the numbers you choose.
          </Reveal>
          <Reveal delay={0.15} className="mt-8 flex max-w-md items-center gap-2 rounded-lg border border-rule bg-card p-1.5 pl-4">
            <code className="min-w-0 flex-1 truncate font-mono text-[13px]"><span className="text-soft">monthwick.cv/p/</span><PassportSlug /></code>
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

        <div className="relative mx-auto w-full max-w-[460px] pb-20">
          <div className="drift-card"><PassportCard /></div>
          <div aria-hidden="true" className="drift-chat absolute -bottom-2 left-2 w-64 rounded-xl border border-rule bg-card p-3 text-[12px] shadow-[0_20px_40px_-24px_rgb(0_0_0/0.35)] sm:-left-12">
            <p className="w-fit rounded-lg rounded-bl-sm bg-mist px-3 py-2 text-mute">Can you send your latest numbers?</p>
            <p className="ml-auto mt-1.5 w-fit rounded-lg rounded-br-sm bg-ink px-3 py-2 font-mono text-[11px] text-paper">monthwick.cv/p/<PassportSlug /></p>
          </div>
        </div>
      </div>
    </section>
  );
}
