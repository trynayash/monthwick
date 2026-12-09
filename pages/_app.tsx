// The homepage is the one Pages Router page (pages/index.tsx): it ships as plain HTML with no React in the
// browser. Same stylesheet as the app's layout (app/layout.tsx); the faces are set in pages/_document.tsx.
import type { AppProps } from 'next/app';
import '@/app/globals.css';
// Imported here so the faces' CSS reaches the page; the document only puts their class names on <html>.
import '@/lib/fonts';

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
