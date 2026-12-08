import type { Metadata } from 'next';
import { Footer } from '@/components/closing';
import { Nav } from '@/components/nav';
import { SponsorsPage } from '@/components/sponsors';
import { Toaster } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Sponsor a tool · Monthwick',
  description: 'Reach founders inside the tool they are using: runway, SAFE converter, Pocket CRM and 21 more. One sponsor per slot, clearly labelled, from $149 a month.',
  alternates: { canonical: '/sponsors' },
};

export default function Page() {
  return (
    <>
      <Nav />
      <main id="main" className="rails"><SponsorsPage /></main>
      <Footer />
      <Toaster />
    </>
  );
}
