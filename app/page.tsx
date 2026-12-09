import { Suspense } from 'react';
import { Closing, Faq, Footer } from '@/components/closing';
import { Hero } from '@/components/hero';
import { Nav } from '@/components/nav';
import { Passport } from '@/components/passport';
import { Companies, How, Tools, Try } from '@/components/sections';
import { ShareDialog } from '@/components/share-dialog';
import { Story } from '@/components/story';
import { Rule, Toaster } from '@/components/ui';
import { WelcomeToast } from '@/components/visitor';
import { FAQ } from '@/lib/faq';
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
