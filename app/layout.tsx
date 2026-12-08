import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';

const SITE = (process.env.BASE_URL || 'https://www.monthwick.cv').replace(/\/$/, '');
const TITLE = 'Monthwick · The free founder workbench';
const DESCRIPTION =
  'Know the month your cash runs out, and the three moves that change it. 24 free founder tools on one set of numbers: runway, default alive, round planner, SAFE converter, investor updates and a shareable Startup Passport. No sign-up.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: 'Monthwick',
  alternates: { canonical: '/' },
  manifest: '/site.webmanifest',
  icons: { icon: '/icon.svg', apple: '/icon.png' },
  openGraph: {
    type: 'website',
    siteName: 'Monthwick',
    locale: 'en_US',
    url: '/',
    title: TITLE,
    description: 'Runway, default alive, round planning and a shareable Startup Passport. 24 tools, one set of numbers, no sign-up.',
    images: [{ url: '/og/default.png', width: 1200, height: 630, alt: 'Monthwick: the free founder workbench' }],
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
