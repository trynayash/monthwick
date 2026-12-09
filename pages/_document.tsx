import { Head, Html, Main, NextScript } from 'next/document';
import { fontVars } from '@/lib/fonts';
import { THEME_BOOT } from '@/web/js/theme.js';

export default function Document() {
  return (
    // The font variables go on <html>, as in app/layout.tsx: the theme's --font-sans is resolved at the root.
    <Html lang="en" className={fontVars}>
      <Head>
        {/* The saved or system theme, on <html> before the first paint (web/js/theme.js). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </Head>
      <body className="font-sans">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
