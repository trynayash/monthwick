import type { Metadata } from 'next';
import { ContentPage, Hero, Section, link } from '@/components/content';
import { ORG, SITE, ld } from '@/lib/guides';
import { GRIEVANCE_EMAIL, GRIEVANCE_OFFICER, LEGAL_UPDATED, LEGAL_UPDATED_LABEL } from '@/lib/legal';

const TITLE = 'Terms of Use';
const DESCRIPTION = 'The terms for using Monthwick: a free planning tool, not financial, legal or tax advice, provided as is. Rules for passports, sponsors and acceptable use.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/terms' },
  openGraph: { title: `Monthwick ${TITLE}`, description: DESCRIPTION, url: '/terms', type: 'website', siteName: 'Monthwick', images: [{ url: '/og/default.png', width: 1200, height: 630, alt: 'Monthwick terms of use' }] },
};

// Legal sections hold several paragraphs and lists, so space them out.
function S({ title, children }: { title: string; children: React.ReactNode }) {
  return <Section title={title}><div className="space-y-4">{children}</div></Section>;
}

export default function Page() {
  const json = ld({
    '@context': 'https://schema.org',
    '@graph': [ORG, { '@type': 'WebPage', '@id': `${SITE}/terms#page`, url: `${SITE}/terms`, name: `Monthwick ${TITLE}`, description: DESCRIPTION, dateModified: LEGAL_UPDATED, publisher: { '@id': `${SITE}/#org` } }],
  });
  return (
    <ContentPage jsonLd={json}>
      <Hero crumbs={[['Monthwick', '/'], ['Terms']]} label={`Legal · Updated ${LEGAL_UPDATED_LABEL}`} title="Terms of Use">
        <p>These terms apply when you use monthwick.cv and its tools (&ldquo;Monthwick&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;). By using the site you agree to them. If you do not agree, please do not use Monthwick.</p>
      </Hero>

      <S title="1. What Monthwick is">
        <p>Monthwick is a free web workbench of planning tools for founders. You do not need an account, and you may use the tools for your own business or for clients. We may add, change or remove tools and features at any time, and we may stop offering Monthwick altogether.</p>
      </S>

      <S title="2. Not advice">
        <p><strong>Monthwick is a planning tool, not financial, investment, legal, tax or accounting advice.</strong> Its results are estimates. They are calculated from the numbers you enter, the assumptions explained on each tool page and the <a className={link} href="/methodology">methodology page</a>, and published sources that may be out of date or may not fit your situation.</p>
        <p>Nothing on Monthwick is an offer or a recommendation to buy or sell securities, or to make any particular business or funding decision. Check important decisions with a qualified accountant, lawyer or adviser. You are responsible for the decisions you make and for the accuracy of the numbers you enter.</p>
      </S>

      <S title="3. Your numbers and your Startup Passport">
        <p>The numbers you enter stay in your browser (see the <a className={link} href="/privacy">Privacy Policy</a>). If you publish a Startup Passport, it can be seen by anyone who has its link, and you confirm that:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>you are allowed to share what it contains, and it is not confidential to anyone else;</li>
          <li>it is not false or misleading, and it is not intended to induce anyone to invest; and</li>
          <li>it does not infringe anyone&apos;s rights or break any law.</li>
        </ul>
        <p>You keep ownership of what you publish. You give us permission to store it, display it at its link and create its preview image, for as long as it is published. We may remove any passport that breaks these terms. To delete a passport, email us its link.</p>
      </S>

      <S title="4. Acceptable use">
        <p>Do not:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>attack, probe, scan or test the security of Monthwick, or try to get around its rate limits or firewall (good-faith security research is covered in the <a className={link} href="/privacy">Privacy Policy</a>);</li>
          <li>overload the site, run automated traffic that degrades it, or scrape it in bulk (search engines and AI assistants following robots.txt are welcome);</li>
          <li>try to get into the admin area, other people&apos;s passports or any part of the site that is not public;</li>
          <li>use the forms to send spam, malware or false information, or to impersonate someone;</li>
          <li>inflate visitor, usage or sponsor counts; or</li>
          <li>use Monthwick for anything illegal, fraudulent or harmful.</li>
        </ul>
        <p>We may block access from anyone who breaks these rules.</p>
      </S>

      <S title="5. Sponsors, paid work and other sites">
        <p>Sponsored slots are clearly labelled &ldquo;Sponsor&rdquo;. A sponsor slot is not an endorsement by us. We are not responsible for sponsors&apos; products, or for any other site we link to, including launch directories and share buttons. Your dealings with them are between you and them.</p>
        <p>Sponsorships and paid work for founders are agreed separately, in writing, with the price, scope and payment terms set out there. If those terms conflict with these, the written agreement wins. We may decline or remove sponsor content that is misleading, unlawful or a poor fit for founders.</p>
      </S>

      <S title="6. Our content">
        <p>The Monthwick name, logo, site design, code, text, guides and images belong to us or our licensors. You may quote and link to our guides and results with credit to Monthwick, and use the outputs of the tools for your own business. You may not copy or republish the site, or present a substantial part of it as your own. The formulas we use are credited to their authors on the methodology page.</p>
      </S>

      <S title="7. No warranty">
        <p>Monthwick is provided free, <strong>&ldquo;as is&rdquo; and &ldquo;as available&rdquo;</strong>. To the fullest extent the law allows, we make no promises, express or implied, that it will be accurate, complete, uninterrupted, error-free, secure or fit for any particular purpose. Data kept in your browser can be lost if you clear it, so keep your own records.</p>
      </S>

      <S title="8. Limitation of liability">
        <p>To the fullest extent the law allows, Monthwick and the people behind it are not liable for any indirect, incidental, special or consequential loss, or for any loss of profits, revenue, funding, data, business or goodwill, that arises from your use of the site or your reliance on its results. Our total liability for any claim about Monthwick is limited to the greater of (a) the amount you paid us in the 12 months before the claim and (b) INR 5,000.</p>
        <p>Nothing in these terms limits liability that cannot be limited by law, such as liability for fraud or for death or personal injury caused by negligence, or rights you have as a consumer that cannot be waived.</p>
      </S>

      <S title="9. Indemnity">
        <p>If you break these terms, or publish something on Monthwick that infringes someone&apos;s rights, you agree to cover the reasonable costs and losses we suffer from any claim that results.</p>
      </S>

      <S title="10. Changes, law and disputes">
        <p>We may update these terms. The date at the top shows the latest version, and using Monthwick after a change means you accept the updated terms. These terms are governed by the laws of India. Before going to court, please write to us so we can try to resolve the problem. Any dispute will be heard by the competent courts in India, unless the law of the country where you live as a consumer gives you the right to bring the claim there. If any part of these terms cannot be enforced, the rest still applies.</p>
      </S>

      <S title="11. Contact">
        <p>Questions, complaints or notices: <a className={link} href="mailto:yashsuthar.dev@gmail.com">yashsuthar.dev@gmail.com</a>. We aim to reply within a few working days.</p>
        <p>Grievance Officer (India): <strong>{GRIEVANCE_OFFICER}</strong>, <a className={link} href={`mailto:${GRIEVANCE_EMAIL}`}>{GRIEVANCE_EMAIL}</a>. Complaints are acknowledged within 24 hours and resolved within 15 days, as described in the <a className={link} href="/privacy">Privacy Policy</a>.</p>
      </S>
    </ContentPage>
  );
}
