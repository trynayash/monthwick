import { Suspense } from 'react';
import { Closing, Faq, Footer } from '@/components/closing';
import { Hero } from '@/components/hero';
import { Nav } from '@/components/nav';
import { Passport } from '@/components/passport';
import { Companies, How, Tools, Try } from '@/components/sections';
import { ShareDialog } from '@/components/share-dialog';
import { Story } from '@/components/story';
import { Arrow, Label, Rule, Toaster } from '@/components/ui';
import { WelcomeToast } from '@/components/visitor';
import { FAQ } from '@/lib/faq';
import { ARTICLES } from '@/lib/articles';
import { ORG } from '@/lib/guides';
import { TOOLS } from '@/lib/tools';

// The page is static; rebuilt hourly so the dates in the sample are never stale.
export const revalidate = 3600;

const SITE = (process.env.BASE_URL || 'https://www.monthwick.cv').replace(/\/$/, '');
const DESCRIPTION = 'A free workbench for founders: 24 tools on one set of numbers. Runway, default alive, round planning and a shareable Startup Passport. No sign-up.';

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

/** The launch announcement for the homepage banner. The page is rebuilt hourly, so the wording moves
 *  from "launching" to "today" to "launched" on its own, by the date in India. Remove <Nav banner> to take it down. */
function launchBanner() {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()); // YYYY-MM-DD
  const lead = today < '2026-12-09' ? 'Monthwick launches on 9 December' : today === '2026-12-09' ? 'Monthwick launches today' : 'Monthwick has launched';
  return { lead, text: '24 free founder tools on one set of numbers. No sign-up.' };
}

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

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED).replace(/</g, '\\u003c') }} />
      <Nav banner={launchBanner()} />
      {/* Each section is its own Suspense boundary, so React hydrates them one at a time and lets the
          browser breathe in between: the same HTML, without one long block of script on a slow phone. */}
      <main id="main">
        <div className="rails">
          <Suspense><Hero /></Suspense>
          <Rule />
          <Suspense><Try /></Suspense>
          <Rule />
          <Suspense><Story /></Suspense>
          <Rule />
          <Suspense><How /></Suspense>
          <Rule />
          <Suspense><Tools /></Suspense>
          <Guides />
          <Rule />
          <Suspense><Passport /></Suspense>
          <Rule />
          <Suspense><Companies /></Suspense>
          <Rule />
          <Suspense><Faq /></Suspense>
        </div>
        <Suspense><Closing /></Suspense>
      </main>
      <Suspense><Footer /></Suspense>
      <Suspense><ShareDialog /></Suspense>
      <Suspense><WelcomeToast /></Suspense>
      <Toaster />
    </>
  );
}
