import type { Metadata } from 'next';
import { ContentPage, Hero, Rows, Section, link } from '@/components/content';
import { ORG, SITE, ld } from '@/lib/guides';
import { GRIEVANCE_EMAIL, GRIEVANCE_OFFICER, LEGAL_UPDATED, LEGAL_UPDATED_LABEL } from '@/lib/legal';

// Every statement here must match what the code does: server/index.js (routes, rate limits), server/db.js
// (tables), server/mail.js (email), lib/store.ts and web/js/core.js (browser storage). Change this page
// in the same commit as any change to what is collected, and move LEGAL_UPDATED in lib/legal.ts.

const TITLE = 'Privacy Policy';
const DESCRIPTION = 'What Monthwick collects, why, who processes it and how long it is kept. Your tool numbers stay in your browser; Monthwick sets no cookies and sells no data.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/privacy' },
  openGraph: { title: `Monthwick ${TITLE}`, description: DESCRIPTION, url: '/privacy', type: 'website', siteName: 'Monthwick', images: [{ url: '/og/default.png', width: 1200, height: 630, alt: 'Monthwick privacy policy' }] },
};

const SHORT: [string, string][] = [
  ['Your tool numbers', 'Stay in your browser. They are never sent to us unless you publish a Startup Passport.'],
  ['Cookies', 'None. No advertising or analytics cookies, and no tracking pixels.'],
  ['Selling data', 'Never. We do not sell, rent or trade personal data.'],
  ['Sign-up', 'None needed. We only get an email address if you type it into a form.'],
  ['Questions or requests', 'yashsuthar.dev@gmail.com'],
];

const COLLECTED: [string, string][] = [
  ['Startup Passport (only if you publish one)', 'The fields you switch on: startup name, one-line description, stage, currency, date, and any of revenue, growth, users, runway and amount raised. Anyone with the link can see a published passport. Passports are hidden from search engines (noindex).'],
  ['Sponsor and work enquiries', 'Your name, email, and anything you choose to add: company, website, topic, message, a snapshot of numbers you attach, and the campaign tag of the link you arrived from.'],
  ['Weekly letter', 'Your email address, where you signed up, and whether you confirmed and when you unsubscribed.'],
  ['Visitor number', 'Your browser gets a visitor number on its first visit and keeps it in its own storage, so we can say "you are our 1,284th visitor" once. We store only the running total, not who holds which number.'],
  ['Usage counts', 'Daily totals such as how many times a tool was opened, and a coarse traffic channel such as "search:google" or "social:x". No full referrer URLs, no IP addresses, nothing typed into a tool, and nothing that identifies a person.'],
  ['Technical data', 'Like every website, our host receives your IP address, browser type and the page requested in order to serve the page, block attacks and enforce rate limits. We do not combine this with anything else.'],
];

const PROCESSORS: [string, string][] = [
  ['Vercel Inc.', 'Hosting, content delivery and firewall. Receives technical data for every request.'],
  ['Turso', 'Our database: passports, enquiries, letter subscribers and the daily totals above.'],
  ['Our email provider', 'Sends the confirmation and weekly emails, and our replies to enquiries.'],
  ['Launch directories', 'The badges in the footer (StartupBase, GreatestStartups, Startup Fame, Another Directory, neeed) are images loaded from those sites, so your browser sends them its IP address and the usual request headers when a page loads.'],
];

// Legal sections hold several paragraphs and lists, so space them out.
function S({ title, children }: { title: string; children: React.ReactNode }) {
  return <Section title={title}><div className="space-y-4">{children}</div></Section>;
}

export default function Page() {
  const json = ld({
    '@context': 'https://schema.org',
    '@graph': [ORG, { '@type': 'WebPage', '@id': `${SITE}/privacy#page`, url: `${SITE}/privacy`, name: `Monthwick ${TITLE}`, description: DESCRIPTION, dateModified: LEGAL_UPDATED, publisher: { '@id': `${SITE}/#org` } }],
  });
  return (
    <ContentPage jsonLd={json}>
      <Hero crumbs={[['Monthwick', '/'], ['Privacy']]} label={`Legal · Updated ${LEGAL_UPDATED_LABEL}`} title="Privacy Policy">
        <p>This policy explains what Monthwick (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects when you use monthwick.cv, why, and what you can ask us to do with it. Monthwick is built to need as little of your data as possible.</p>
      </Hero>

      <S title="In short">
        <Rows rows={SHORT} />
      </S>

      <S title="What stays on your device">
        <p>The numbers you type into the tools (cash, spending, revenue, growth and the rest) are saved in your browser&apos;s local storage on this device so they are there when you come back. They are not sent to us. The same storage holds your visitor number, whether you closed the launch banner, and the private edit key for any passport you published. Session storage, which your browser clears when you close the tab, remembers that you were already counted during this visit.</p>
        <p>Local storage is not a cookie and is only read by Monthwick in your own browser. Clearing your browser&apos;s site data removes all of it. Because none of it is used for tracking or advertising, we do not show a cookie banner.</p>
      </S>

      <S title="What we collect, and only when">
        <Rows rows={COLLECTED} />
      </S>

      <S title="Why we use it">
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>To provide what you asked for:</strong> host your passport, reply to your enquiry, send the letter you subscribed to.</li>
          <li><strong>With your consent:</strong> the weekly letter is double opt-in. You confirm by email, and every email has a one-click unsubscribe.</li>
          <li><strong>To keep the site working and safe:</strong> technical data is used to serve pages, stop abuse and enforce rate limits.</li>
          <li><strong>To improve Monthwick:</strong> anonymous daily totals tell us which tools are used. They cannot identify you.</li>
        </ul>
        <p>We do not sell personal data, use it for advertising, build profiles of visitors, or make automated decisions about you.</p>
      </S>

      <S title="Business outreach">
        <p>We sometimes email people at companies that might want to sponsor a tool or partner with us, using work contact details that are publicly listed for that purpose. Each email says who we are, carries our postal address and has a one-click link that puts the address on our do-not-contact list for good. You can also reply &ldquo;unsubscribe&rdquo; or write to yashsuthar.dev@gmail.com and we will remove you and stop all contact.</p>
      </S>

      <S title="Who processes it for us">
        <p>We share data only with the service providers below, only for running Monthwick, and under their own data protection terms. Some of them are in the United States or other countries, so your data may be processed outside the country you live in, with the safeguards those providers offer.</p>
        <Rows rows={PROCESSORS} />
        <p>We may disclose data if the law requires it, or to protect Monthwick or its users from fraud or attack. If Monthwick is ever sold or merged, this policy will continue to apply to data collected under it.</p>
      </S>

      <S title="How long we keep it">
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Passports:</strong> until you ask us to delete one.</li>
          <li><strong>Enquiries:</strong> while we are talking with you, and for no more than two years after the last message, unless they lead to an agreement that needs longer records.</li>
          <li><strong>Letter subscribers:</strong> until you unsubscribe. After that we keep only the email address on a suppression list, so we never email you again by mistake.</li>
          <li><strong>Do-not-contact list:</strong> kept for as long as we send any email, because removing an address from it would let it be emailed again.</li>
          <li><strong>Daily totals:</strong> kept indefinitely, as they contain no personal data.</li>
          <li><strong>Technical logs:</strong> kept by our host for its standard, short retention period.</li>
        </ul>
      </S>

      <S title="Your rights">
        <p>Wherever you live, you can ask us to tell you what we hold about you, correct it, delete it, or stop using it, and you can withdraw consent (for example, by unsubscribing) at any time. Depending on where you are, laws such as India&apos;s Digital Personal Data Protection Act 2023, the EU and UK GDPR and the California Consumer Privacy Act give you these rights. We honour them for everyone.</p>
        <p>Write to <a className={link} href="mailto:yashsuthar.dev@gmail.com">yashsuthar.dev@gmail.com</a> from the address the request is about, or tell us the passport link. We reply within 30 days and do not charge for it. If you are unhappy with our answer, you can complain to your data protection authority, such as the Data Protection Board of India or your EU or UK supervisory authority.</p>
      </S>

      <S title="Security">
        <p>All traffic is encrypted with HTTPS (HSTS). Forms are rate-limited and protected by a web application firewall. The admin area needs a secret token and locks out repeated wrong attempts. Database queries are parameterised, and the database can only be reached with credentials held by our server. Each passport has a private edit key that only the publishing browser holds. No system is perfectly secure. If a breach ever affects your data, we will tell you and the relevant authorities as the law requires.</p>
        <p>Found a security issue? Please email yashsuthar.dev@gmail.com with the details and give us reasonable time to fix it before disclosing it. We will not take action against good-faith research that avoids harm to users and data.</p>
      </S>

      <S title="Children">
        <p>Monthwick is made for founders and business owners. It is not meant for anyone under 18, and we do not knowingly collect data from children. If you think a child has sent us personal data, tell us and we will delete it.</p>
      </S>

      <S title="Changes and contact">
        <p>If we change what we collect, we will update this page and the date at the top before the change takes effect. For a significant change, we will also tell letter subscribers by email.</p>
        <p>Questions and requests: <a className={link} href="mailto:yashsuthar.dev@gmail.com">yashsuthar.dev@gmail.com</a>. See also our <a className={link} href="/terms">Terms of Use</a>.</p>
      </S>

      <S title="Grievance Officer">
        <p>In line with the Information Technology Act 2000 and the rules made under it, and the Digital Personal Data Protection Act 2023, complaints about your personal data or anything published on Monthwick can be sent to our Grievance Officer:</p>
        <p><strong>{GRIEVANCE_OFFICER}</strong>, Grievance Officer, Monthwick<br />Email: <a className={link} href={`mailto:${GRIEVANCE_EMAIL}`}>{GRIEVANCE_EMAIL}</a></p>
        <p>We acknowledge complaints within 24 hours and resolve them within 15 days of receipt.</p>
      </S>
    </ContentPage>
  );
}
