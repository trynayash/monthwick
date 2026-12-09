// The homepage. Rendered on the server to plain HTML and sent with no React and no Next.js runtime in the
// browser (config.unstable_runtimeJS below): on a slow phone the page is readable and usable as soon as it
// arrives, with nothing to download and run first. Everything that moves is CSS; everything that reacts to the
// founder's numbers is one small script, lib/home/main.ts, built into public/h/ by scripts/build-home.js.
// It is the one page in pages/: every other page is in app/.
import type { GetStaticProps, PageConfig } from 'next';
import Head from 'next/head';
import modules from '@/public/h/modules.json';

import { Closing, Faq, Footer } from '@/components/closing';
import { Hero } from '@/components/hero';
import { NavBar } from '@/components/nav';
import { Passport } from '@/components/passport';
import { Companies, How, Tools, Try } from '@/components/sections';
import { ShareDialog } from '@/components/share-dialog';
import { Story } from '@/components/story';
import { Arrow, Label, Rule, ToastBox } from '@/components/ui';
import { WelcomeToast } from '@/components/visitor';
import { ARTICLES } from '@/lib/articles';
import { FAQ } from '@/lib/faq';
import { ORG } from '@/lib/guides';
import { TOOLS } from '@/lib/tools';

// No React or Next.js runtime in the browser (read by next/dist/server/render.js in production). runtime is the
// default; it is listed because the build's generated route types expect one of the documented keys.
export const config: PageConfig = { runtime: 'nodejs', unstable_runtimeJS: false };

// Fetches the page's script once the page has loaded (see the note where it is used).
const LOADER = `(function(){var f=${JSON.stringify(modules.files)};function go(){f.forEach(function(h){var l=document.createElement('link');l.rel='modulepreload';l.href=h;document.head.appendChild(l)});import(${JSON.stringify(modules.entry)})}if(document.readyState==='complete')setTimeout(go);else addEventListener('load',function(){setTimeout(go)})})()`;

const SITE = (process.env.BASE_URL || 'https://www.monthwick.cv').replace(/\/$/, '');
const TITLE = 'Monthwick: Free Startup Runway Calculator and Founder Tools';
const META_DESCRIPTION = 'Free startup runway calculator and 24 connected founder tools: know the month your cash runs out, if you are default alive, and when to start raising. No sign-up.';
const SHARE_DESCRIPTION = 'Runway, default alive, round planning and a shareable Startup Passport. 24 tools, one set of numbers, no sign-up.';
const DESCRIPTION = 'A free workbench for founders: 24 tools on one set of numbers. Runway, default alive, round planning and a shareable Startup Passport. No sign-up.';
const OG_IMAGE = `${SITE}/og/default.png`, OG_ALT = 'Monthwick: the free founder workbench';

/** Structured data for search engines: who we are, what the app is, and the questions answered on the page. */
const STRUCTURED = {
  '@context': 'https://schema.org',
  '@graph': [
    ORG,
    { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: 'Monthwick', alternateName: 'monthwick.cv', description: DESCRIPTION, inLanguage: 'en', publisher: { '@id': `${SITE}/#org` } },
    { '@type': 'WebApplication', '@id': `${SITE}/#app`, name: 'Monthwick', url: `${SITE}/`, applicationCategory: 'BusinessApplication', applicationSubCategory: 'Startup finance and fundraising calculators', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, description: DESCRIPTION, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, featureList: TOOLS.map(t => t.name), publisher: { '@id': `${SITE}/#org` } },
    { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ],
};

interface Props { banner: { lead: string; text: string } }

/** The launch announcement for the homepage banner. The page is rebuilt hourly, so the wording moves from
 *  "launching" to "today" to "launched" on its own, by the date in India. Drop the banner prop to take it down. */
export const getStaticProps: GetStaticProps<Props> = () => {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()); // YYYY-MM-DD
  const lead = today < '2026-12-09' ? 'Monthwick launches on 9 December' : today === '2026-12-09' ? 'Monthwick launches today' : 'Monthwick has launched';
  // Rebuilt hourly, so the dates drawn in the sample are never stale.
  return { props: { banner: { lead, text: '24 free founder tools on one set of numbers. No sign-up.' } }, revalidate: 3600 };
};

/** The written analysis behind the tools: server-rendered links, so the guides sit one click from home. */
function Guides() {
  return (
    <section aria-labelledby="guides-h" className="pb-16 sm:pb-24">
      <div className="wrap">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-t border-line pt-10">
          <div>
            <Label>Guides</Label>
            <h2 id="guides-h" className="mt-4 text-[clamp(22px,2.4vw,30px)] font-medium leading-tight tracking-[-0.025em]">The numbers behind the tools, written up.</h2>
          </div>
          <a href="/guides" className="inline-flex items-center gap-2 py-2 text-[15px] font-medium text-ink underline decoration-rule underline-offset-4 hover:decoration-ink">All guides <Arrow /></a>
        </div>
        <ul className="mt-8 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {ARTICLES.map(a => (
            <li key={a.path} className="bg-paper">
              <a href={a.path} className="group/g flex h-full flex-col gap-2 p-5 transition-colors hover:bg-mist/70">
                <span className="text-[15.5px] font-medium leading-snug text-ink">{a.title}</span>
                <span className="line-clamp-2 text-[14px] leading-relaxed text-mute max-sm:hidden">{a.description}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[14px] text-mute">New to the terms? The <a href="/glossary" className="text-ink underline decoration-rule underline-offset-4 hover:decoration-ink">glossary</a> defines runway, burn multiple, default alive and 23 more.</p>
      </div>
    </section>
  );
}

export default function Home({ banner }: Props) {
  return (
    <>
      <Head>
        <title>{TITLE}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#fbfaf7" />
        <meta name="description" content={META_DESCRIPTION} />
        <meta name="application-name" content="Monthwick" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="robots" content="index, follow" />
        <meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1" />
        <link rel="canonical" href={SITE} />
        {process.env.GOOGLE_SITE_VERIFICATION && <meta name="google-site-verification" content={process.env.GOOGLE_SITE_VERIFICATION} />}
        {/* GreatestStartups listing ownership (greateststartups.com/monthwick). */}
        <meta name="greateststartups-verification" content="YHw3FUSsX5IgEqPQP84tNr" />
        {process.env.BING_SITE_VERIFICATION && <meta name="msvalidate.01" content={process.env.BING_SITE_VERIFICATION} />}
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={SHARE_DESCRIPTION} />
        <meta property="og:url" content={SITE} />
        <meta property="og:site_name" content="Monthwick" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={OG_ALT} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={SHARE_DESCRIPTION} />
        <meta name="twitter:image" content={OG_IMAGE} />
        <meta name="twitter:image:alt" content={OG_ALT} />
        <link rel="icon" href="/icon.svg" />
        <link rel="apple-touch-icon" href="/icon.png" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED).replace(/</g, '\\u003c') }} />
      </Head>
      <NavBar banner={banner} />
      <main id="main">
        <div className="rails">
          <Hero />
          <Rule />
          <Try />
          <Rule />
          <Story />
          <Rule />
          <How />
          <Rule />
          <Tools />
          <Guides />
          <Rule />
          <Passport />
          <Rule />
          <Companies />
          <Rule />
          <Faq />
        </div>
        <Closing />
      </main>
      <Footer />
      <ShareDialog />
      <WelcomeToast />
      <ToastBox />
      {/* The page is complete as served; its script only makes it respond. So it is fetched once the page has
          loaded, never competing with the fonts and styles for the first paint, and every module it imports is
          asked for at the same time rather than one import after another. */}
      <script dangerouslySetInnerHTML={{ __html: LOADER }} />
    </>
  );
}
