import type { Metadata } from 'next';
import { Footer } from '@/components/closing';
import { Nav } from '@/components/nav';
import { Toaster } from '@/components/ui';
import { WorkPage } from '@/components/work';

export const metadata: Metadata = {
  title: 'Work with us · Monthwick',
  description: 'Fundraise prep, runway rescue, launch week and go-to-market sprints for a few founders each month, built from your Monthwick numbers.',
  alternates: { canonical: '/work' },
};

export default function Page() {
  return (
    <>
      <Nav />
      <main id="main" className="rails"><WorkPage /></main>
      <Footer />
      <Toaster />
    </>
  );
}
