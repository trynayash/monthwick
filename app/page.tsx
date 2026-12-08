import { Bento } from '@/components/bento';
import { Burn } from '@/components/burn';
import { Faq, Footer, Letter } from '@/components/closing';
import { Hero } from '@/components/hero';
import { Moves } from '@/components/moves';
import { Nav } from '@/components/nav';
import { Passport } from '@/components/passport';
import { ShareDialog } from '@/components/share-dialog';
import { Sponsors } from '@/components/sponsors';
import { ToolIndex } from '@/components/tool-index';
import { SectionHead, Toaster } from '@/components/ui';
import { VisitorBadge } from '@/components/visitor';
import { Work } from '@/components/work';
import { FAQ } from '@/lib/faq';

// The page is static; rebuilt hourly so the dates in the sample are never stale.
export const revalidate = 3600;

const SITE = (process.env.BASE_URL || 'https://www.monthwick.cv').replace(/\/$/, '');
const DESCRIPTION = 'A free workbench for founders: 24 tools on one set of numbers. Runway, default alive, round planning and a shareable Startup Passport. No sign-up.';

/** Structured data for search engines: who we are, what the app is, and the questions answered on the page. */
const STRUCTURED = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Monthwick', url: SITE, logo: `${SITE}/icon.png`, email: 'hello@monthwick.cv' },
    { '@type': 'WebSite', '@id': `${SITE}/#site`, url: SITE, name: 'Monthwick', description: DESCRIPTION, publisher: { '@id': `${SITE}/#org` } },
    { '@type': 'WebApplication', name: 'Monthwick', url: SITE, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', description: DESCRIPTION, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@id': `${SITE}/#org` } },
    { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED).replace(/</g, '\\u003c') }} />
      <Nav />
      <main id="main">
        <Hero />
        <Burn />
        <section id="tools" className="py-24 sm:py-32">
          <div className="wrap">
            <SectionHead eyebrow="01 · The workbench" title="One set of numbers." muted="Twenty-four tools that read it.">
              Type your cash, spend and revenue once. Every tool recalculates from the same profile, so your runway, your round plan and your investor update never disagree.
            </SectionHead>
            <Bento />
            <ToolIndex />
          </div>
        </section>
        <Moves />
        <Passport />
        <Sponsors />
        <Work />
        <Faq />
        <Letter />
      </main>
      <Footer />
      <ShareDialog />
      <VisitorBadge />
      <Toaster />
    </>
  );
}
