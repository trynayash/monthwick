// The site's three faces, served from this site and cut down to the characters the pages draw
// (scripts/subset-fonts.js makes the files). Used by the app's layout and by the homepage (pages/_app.tsx).
import localFont from 'next/font/local';

export const sans = localFont({ src: '../app/fonts/geist.woff2', weight: '100 900', variable: '--font-geist-sans', display: 'swap' });
export const mono = localFont({ src: '../app/fonts/geist-mono.woff2', weight: '100 900', variable: '--font-geist-mono', display: 'swap' });
// The hand: lowercase notes in the hero only, like pencil on the drawing.
export const hand = localFont({ src: '../app/fonts/caveat.woff2', weight: '500 700', variable: '--font-caveat', display: 'swap' });

/** The three variables, for an element's className. */
export const fontVars = `${sans.variable} ${mono.variable} ${hand.variable}`;
