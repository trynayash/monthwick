// The end of the homepage: questions, the closing band and the footer. Server HTML; the letter's form is the
// only part that runs in the browser (components/letter-form.tsx).
import { cn } from '@/lib/cn';
import { FAQ } from '@/lib/faq';
import { LetterForm } from './letter-form';
import { Arrow, Button, Flame, Heading, Label, Mark, Reveal, Streak } from './ui';

/** Native disclosure: one answer open at a time (details name), the first open to start. It opens with a
 *  height transition where the browser can animate to auto (globals.css .faq). */
export function Faq() {
  return (
    <section id="faq" className="py-16 sm:py-32">
      <div className="wrap grid items-start gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <div className="lg:sticky lg:top-28">
          <Reveal><Label>Questions</Label></Reveal>
          <Heading className="mt-5">Plain answers.</Heading>
          <Reveal as="p" delay={0.1} className="mt-6 max-w-[36ch] text-[17px] leading-relaxed text-mute">
            Something else? Write to <a className="text-ink underline decoration-rule underline-offset-4 hover:decoration-ink" href="mailto:yashsuthar.dev@gmail.com">yashsuthar.dev@gmail.com</a>. A person replies.
          </Reveal>
        </div>
        <Reveal delay={0.05} className="border-t border-ink">
          {FAQ.map(([q, a], i) => (
            <details key={q} name="faq" open={i === 0} className="faq group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left [&::-webkit-details-marker]:hidden">
                <h3 className="text-[17px] font-medium tracking-[-0.01em] transition-colors group-hover:text-mute">{q}</h3>
                <svg viewBox="0 0 16 16" className="size-3.5 shrink-0 text-mute transition-transform duration-300 ease-out-expo group-open:rotate-45" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M8 2v12M2 8h12" strokeLinecap="round" /></svg>
              </summary>
              <p className="max-w-[62ch] pb-6 text-[16px] leading-relaxed text-mute">{a}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/** The last screen: one sentence, the workbench, and the weekly letter. On wider screens the band opens out
 *  to full width as it rises (globals.css .inset-in). */
export function Closing() {
  return (
    <section id="letter" className="inset-in relative overflow-hidden bg-night text-[#fbfaf7]">
      <div className="wrap py-24 sm:py-36">
        <div className="flex items-end gap-3">
          <Flame className="h-9 w-6" />
          <span className="mb-1 h-px flex-1 bg-white/15" />
        </div>
        <Heading className="mt-10 max-w-[18ch] text-[clamp(38px,6vw,84px)] leading-[0.98]">Find out how many months you have.</Heading>
        <Reveal delay={0.1} className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button href="#instrument" variant="light" size="lg" className="relative" data-cta="closing"><Streak />Measure your wick <Arrow /></Button>
          <Button href="/app" variant="dark" size="lg" data-cta="closing-workbench">Open the workbench</Button>
        </Reveal>

        <Reveal delay={0.15} className="mt-20 grid grid-cols-[minmax(0,1fr)] gap-6 border-t border-white/15 pt-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <LetterForm />
        </Reveal>
      </div>
    </section>
  );
}

const COLUMNS: [string, [string, string][]][] = [
  ['Tools', [['All 24 tools', '/tools'], ['Runway calculator', '/tools/runway'], ['Default alive check', '/tools/alive'], ['SAFE calculator', '/tools/safe'], ['Dilution calculator', '/tools/dilution'], ['Startup Passport', '/tools/passport']]],
  ['Company', [['About', '/about'], ['Methodology', '/methodology'], ['Runway spreadsheet vs Monthwick', '/compare/runway-spreadsheet'], ['Guides', '/guides'], ['Glossary', '/glossary'], ['Sponsor a tool', '/sponsors'], ['Work with us', '/work'], ['Weekly letter', '/#letter']]],
  ['Contact', [['yashsuthar.dev@gmail.com', 'mailto:yashsuthar.dev@gmail.com']]],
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

// A badge whose image fails to load is hidden with its link (components/arrival.tsx watches img[data-badge]).
export function Footer() {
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
                <a href={href} target="_blank" rel={rel} title={alt} className="block max-w-full rounded-md opacity-90 transition-opacity hover:opacity-100 dark:bg-[#fbfaf7]">
                  <img data-badge src={src} alt={alt} loading="lazy" decoding="async" className={cn('block h-8 w-auto max-w-full sm:h-9', extra)} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-line py-8 text-[12px] leading-relaxed text-soft md:flex-row md:justify-between">
          <p className="max-w-[90ch]">Sources: Paul Graham, &ldquo;Default Alive or Default Dead?&rdquo; (2015). David Sacks, &ldquo;The Burn Multiple&rdquo; (2020). Christoph Janz, &ldquo;Five ways to build a $100 million business&rdquo; (2014). Seedforge analysis of 4,690 founder posts (2026), citing Carta&apos;s 142-day median seed round. The Lonely Entrepreneur founder survey (2026). Monthwick is a planning tool, not financial, legal or tax advice.</p>
          <span className="flex shrink-0 items-center gap-4"><a href="/privacy" className="inline-block py-1 hover:text-ink">Privacy</a><a href="/terms" className="inline-block py-1 hover:text-ink">Terms</a><span>© {new Date().getFullYear()} Monthwick</span></span>
        </div>
      </div>
    </footer>
  );
}
