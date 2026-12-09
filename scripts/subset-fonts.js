// Downloads the site's three faces from Google Fonts, cut down to the characters the pages draw, into
// app/fonts/. Run it again after adding text in a character outside these sets (node scripts/subset-fonts.js).
// A character missing from a face falls back to the system face for that one glyph, so nothing breaks, it
// just looks slightly different. Smaller files reach a phone sooner: about 66 KB for all three, against
// 156 KB for Google's full Latin and Latin Extended cuts.
import { writeFileSync, mkdirSync } from 'node:fs';

let ascii = '';
for (let i = 32; i < 127; i++) ascii += String.fromCharCode(i);
// The no-break space, and the punctuation, currency and maths signs the copy and the tools use (₹ € £ for
// the currencies).
const extra = '\u00a0©·×÷ı–—‘’“”…•←→↑↓−≈≤≥∞₹€£¥°±';

const FACES = [
  // The hand is used only for a few lowercase notes in the hero ("start here…", "wıck?"), so lowercase only.
  { file: 'caveat.woff2', family: 'Caveat:wght@500..700', text: " abcdefghijklmnopqrstuvwxyz,.-?!'ı" },
  { file: 'geist.woff2', family: 'Geist:wght@100..900', text: ascii + extra },
  { file: 'geist-mono.woff2', family: 'Geist+Mono:wght@100..900', text: ascii + extra },
];
// A current browser's user agent, so the API answers with WOFF2.
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';

mkdirSync('app/fonts', { recursive: true });
for (const f of FACES) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${f.family}&display=swap&text=${encodeURIComponent(f.text)}`, { headers: { 'user-agent': UA } })).text();
  const url = css.match(/url\((https:[^)]+)\)/)?.[1];
  if (!url) throw new Error(`No font file for ${f.family}:\n${css}`);
  const bytes = Buffer.from(await (await fetch(url, { headers: { 'user-agent': UA } })).arrayBuffer());
  writeFileSync(`app/fonts/${f.file}`, bytes);
  console.log(`app/fonts/${f.file}: ${(bytes.length / 1024).toFixed(1)} KB`);
}
