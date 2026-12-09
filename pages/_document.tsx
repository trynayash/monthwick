import { Head, Html, Main, NextScript } from 'next/document';
import { fontVars } from '@/lib/fonts';

export default function Document() {
  return (
    // The font variables go on <html>, as in app/layout.tsx: the theme's --font-sans is resolved at the root.
    <Html lang="en" className={fontVars}>
      <Head />
      <body className="font-sans">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
