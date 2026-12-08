import type { Metadata } from 'next';
import { Footer } from '@/components/closing';
import { Nav } from '@/components/nav';
import { StatsPage } from '@/components/stats';
import { Toaster } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Live stats · Monthwick',
  description: "Monthwick's own traffic, live: visitors, return visits, tools opened, passports and shares. Counted with no cookies and no tracking pixels.",
  alternates: { canonical: '/stats' },
};

export default function Page() {
  return (
    <>
      <Nav />
      <main id="main" className="rails"><StatsPage /></main>
      <Footer />
      <Toaster />
    </>
  );
}
