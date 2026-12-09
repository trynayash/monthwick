import type { Metadata, Viewport } from 'next';
import { Caveat, Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Arrival } from '@/components/arrival';
import { ScrollReveal } from '@/components/scroll-reveal';

const SITE = (process.env.BASE_URL || 'https://www.monthwick.cv').replace(/\/$/, '');
const TITLE = 'Monthwick: Free Startup Runway Calculator and Founder Tools';
const DESCRIPTION =
  'Free startup runway calculator and 24 connected founder tools: know the month your cash runs out, if you are default alive, and when to start raising. No sign-up.';

// Fonts are served from this site in their Latin subsets only, which hold every character the pages use
// (the dotless ı that the flame sits on in "wick" included); anything rarer falls back to the system face.
// That keeps the preloaded fonts small, which matters most on a phone on a slow connection.
const sans = Geist({ subsets: ['latin'], variable: '--font-geist-sans', display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });
// The hand: a handwritten secondary face, used only in the hero, like a pencil note on the drawing.
const hand = Caveat({ subsets: ['latin'], weight: ['500', '700'], variable: '--font-caveat', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: TITLE, template: '%s' },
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
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large' } },
  // Search Console and Bing Webmaster Tools ownership tokens, set in the host's environment.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    other: {
      // GreatestStartups listing ownership (greateststartups.com/monthwick).
      'greateststartups-verification': 'YHw3FUSsX5IgEqPQP84tNr',
      ...(process.env.BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } : {}),
    },
  },
};

export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#fbfaf7' }, { media: '(prefers-color-scheme: dark)', color: '#121211' }], width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${hand.variable}`}>
      <body className="font-sans">{children}<Arrival /><ScrollReveal /></body>
    </html>
  );
}
