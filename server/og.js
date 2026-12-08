// Preview images (1200×630 PNG) for links shared on X, LinkedIn, WhatsApp and Slack.
// Drawn as SVG and rasterised with resvg, using the same Geist fonts as the site.
import { Resvg } from '@resvg/resvg-js';
import { resolve } from 'node:path';
import { money, pct, LOC, CURS } from '../web/js/core.js';

const dir = resolve(/*turbopackIgnore: true*/ 'server/fonts') + '/'; // relative to the project root, so it also works when bundled
const FONTS = ['Geist-Regular.ttf', 'Geist-Medium.ttf', 'Geist-SemiBold.ttf', 'GeistMono-Medium.ttf'].map(f => dir + f);
const W = 1200, H = 630;
const x = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function wrap(text, maxChars, maxLines) {
  const words = String(text || '').split(/\s+/).filter(Boolean), lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars && line) { lines.push(line); line = w; if (lines.length === maxLines) break; }
    else line = (line + ' ' + w).trim();
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…';
  return lines;
}
const frame = inner => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#e2e3e6"/></pattern></defs>
  <rect width="${W}" height="${H}" fill="#f7f7f8"/><rect width="${W}" height="${H}" fill="url(#dots)"/>
  <rect x="48" y="48" width="${W - 96}" height="${H - 96}" rx="18" fill="#fff" stroke="#e7e7ea" stroke-width="2"/>
  ${inner}
  <g transform="translate(88 ${H - 120})"><rect width="26" height="26" rx="6" fill="#0a0a0b"/><path d="M13 12.6v7.4M8.1 20h9.8" stroke="#fff" stroke-width="2.4" fill="none"/><rect x="10.9" y="5.5" width="4.2" height="4.2" fill="#ff4f00" transform="rotate(45 13 7.6)"/>
  <text x="38" y="20" font-family="Geist" font-weight="600" font-size="24" fill="#0a0a0b">Monthwick</text></g>
  <text x="${W - 88}" y="${H - 101}" text-anchor="end" font-family="Geist Mono" font-weight="500" font-size="17" fill="#66686f" letter-spacing="1">FREE FOUNDER WORKBENCH · NO SIGN-UP</text>
</svg>`;

function render(svg) {
  return new Resvg(svg, { font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'Geist' }, fitTo: { mode: 'width', value: W } }).render().asPng();
}

export function passportPng(d) {
  const c = CURS.includes(d.c) ? d.c : 'USD', cells = [];
  if (d.r != null) cells.push(['MONTHLY REVENUE', money(+d.r || 0, true, c)]);
  if (d.g != null) cells.push(['GROWTH', (+d.g >= 0 ? '+' : '') + pct(+d.g || 0) + '/mo']);
  if (d.u != null) cells.push(['CUSTOMERS', (+d.u || 0).toLocaleString(LOC(c))]);
  if (d.w != null) cells.push(['RUNWAY', +d.w < 0 ? 'Cash positive' : (+d.w).toFixed(1) + ' mo']);
  if (d.ra != null && cells.length < 4) cells.push(['RAISING', money(+d.ra || 0, true, c)]);
  const n = Math.max(1, Math.min(cells.length, 4)), cw = (W - 96) / n;
  const one = wrap(d.o, 52, 2);
  const stamp = d.a == null ? '' : (() => {
    const t = d.a === 1 ? 'DEFAULT ALIVE' : 'DEFAULT DEAD', w = 56 + t.length * 13.2, bx = W - 88 - w;
    return `<rect x="${bx}" y="84" width="${w}" height="46" rx="23" fill="${d.a === 1 ? '#e8f5ee' : '#fdeeec'}" stroke="${d.a === 1 ? '#c7e6d5' : '#f5cbc5'}"/><circle cx="${bx + 26}" cy="107" r="5.5" fill="${d.a === 1 ? '#0b7a4b' : '#d42e1c'}"/><text x="${bx + 42}" y="114" font-family="Geist Mono" font-weight="500" font-size="20" letter-spacing="1" fill="${d.a === 1 ? '#0b7a4b' : '#d42e1c'}">${t}</text>`;
  })();
  const inner = `
  <rect x="88" y="98" width="10" height="10" fill="#ff4f00"/>
  <text x="110" y="108" font-family="Geist Mono" font-weight="500" font-size="19" letter-spacing="1.2" fill="#66686f">${x(((d.s ? d.s + ' · ' : '') + 'Startup passport').toUpperCase())}</text>
  ${stamp}
  <text x="84" y="196" font-family="Geist" font-weight="600" font-size="80" letter-spacing="-3.5" fill="#0a0a0b">${x(String(d.n || 'Your startup').slice(0, 24))}</text>
  ${one.map((l, i) => `<text x="88" y="${246 + i * 38}" font-family="Geist" font-size="28" fill="#66686f">${x(l)}</text>`).join('')}
  <line x1="48" x2="${W - 48}" y1="330" y2="330" stroke="#e7e7ea" stroke-width="2"/>
  ${cells.slice(0, 4).map((k, i) => `${i ? `<line x1="${48 + i * cw}" x2="${48 + i * cw}" y1="330" y2="470" stroke="#e7e7ea" stroke-width="2"/>` : ''}<text x="${48 + i * cw + 40}" y="378" font-family="Geist Mono" font-weight="500" font-size="17" letter-spacing="1" fill="#66686f">${k[0]}</text><text x="${48 + i * cw + 40}" y="440" font-family="Geist" font-weight="500" font-size="48" letter-spacing="-1.8" fill="#0a0a0b">${x(k[1])}</text>`).join('')}
  <line x1="48" x2="${W - 48}" y1="470" y2="470" stroke="#e7e7ea" stroke-width="2"/>`;
  return render(frame(inner));
}

export function defaultPng() {
  const ticks = Array.from({ length: 25 }, (_, i) => `<line x1="${88 + i * 42}" x2="${88 + i * 42}" y1="${i % 3 ? 432 : 424}" y2="440" stroke="${i % 3 ? '#c9cace' : '#8c8e95'}" stroke-width="2"/>`).join('');
  const inner = `
  <rect x="88" y="98" width="10" height="10" fill="#ff4f00"/>
  <text x="110" y="108" font-family="Geist Mono" font-weight="500" font-size="19" letter-spacing="1.2" fill="#66686f">24 FREE TOOLS · ONE SET OF NUMBERS</text>
  <text x="80" y="250" font-family="Geist" font-weight="600" font-size="132" letter-spacing="-8" fill="#0a0a0b">Default alive<tspan fill="#ff4f00">?</tspan></text>
  <text x="88" y="318" font-family="Geist" font-weight="500" font-size="34" letter-spacing="-1" fill="#9a9ca3">Know the month your cash runs out, <tspan fill="#0a0a0b">and the moves that change it.</tspan></text>
  <rect x="88" y="410" width="520" height="10" rx="2" fill="#0a0a0b"/>
  <rect x="608" y="410" width="400" height="10" fill="#0a0a0b" opacity=".18"/>
  ${ticks}
  <rect x="560" y="364" width="226" height="32" rx="6" fill="#0b7a4b"/><text x="575" y="386" font-family="Geist Mono" font-weight="500" font-size="16" fill="#fff">Profitable · month 16</text>
  <line x1="600" x2="600" y1="396" y2="410" stroke="#0b7a4b" stroke-width="2"/>
  <rect x="150" y="364" width="196" height="32" rx="6" fill="#ff4f00"/><text x="165" y="386" font-family="Geist Mono" font-weight="500" font-size="16" fill="#fff">Start raising here</text>
  <line x1="190" x2="190" y1="396" y2="410" stroke="#ff4f00" stroke-width="2"/>`;
  return render(frame(inner));
}

export function toolPng(t, catName) {
  const desc = wrap(t.desc, 54, 3);
  const inner = `
  <rect x="88" y="98" width="10" height="10" fill="#ff4f00"/>
  <text x="110" y="108" font-family="Geist Mono" font-weight="500" font-size="19" letter-spacing="1.2" fill="#66686f">${x((catName + ' · Tool ' + t.n + ' of 24').toUpperCase())}</text>
  ${wrap(t.name, 26, 2).map((l, i) => `<text x="84" y="${214 + i * 84}" font-family="Geist" font-weight="600" font-size="80" letter-spacing="-3.5" fill="#0a0a0b">${x(l)}</text>`).join('')}
  ${desc.map((l, i) => `<text x="88" y="${(t.name.length > 26 ? 380 : 296) + i * 40}" font-family="Geist" font-size="30" fill="#66686f">${x(l)}</text>`).join('')}`;
  return render(frame(inner));
}

/** Share card for "my wick": months of runway and the verdict, drawn as the dot candle on a dark ground. */
export function wickPng(months, state) {
  const inf = months === Infinity, m = inf ? 24 : Math.max(0, Math.min(24, months));
  const alive = state === 'alive', col = alive ? '#6ee7a8' : '#ff8a7a';
  const cx = 930, base = 500, unit = 13.5, rx = 62, top = base - Math.max(0.6, m) * unit, S = 9;
  let dots = '';
  for (let gx = cx - rx + S / 2; gx < cx + rx; gx += S) {
    const u = (gx - cx) / rx, r = (0.9 + 2.6 * Math.min(1, 0.3 + 0.7 * Math.abs(u + 0.4) / 1.4)).toFixed(2);
    for (let gy = base; gy > top; gy -= S) dots += `<circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="${r}"/>`;
  }
  let ruler = '';
  for (let k = 0; k <= 24; k += 1) { const y = base - k * unit, maj = k % 6 === 0; ruler += `<rect x="${790 - (maj ? 14 : 6)}" y="${y - 1}" width="${maj ? 14 : 6}" height="2" fill="${maj ? '#6f717a' : '#3a3b40'}"/>${maj ? `<text x="766" y="${y + 5}" text-anchor="end" font-family="Geist Mono" font-weight="500" font-size="14" fill="#6f717a">${k === 0 ? 'Today' : k + ' mo'}</text>` : ''}`; }
  const big = inf ? 'Not burning' : m.toFixed(1), fs = inf ? 104 : 190;
  const stamp = alive ? (inf ? 'PROFITABLE' : 'DEFAULT ALIVE') : 'DEFAULT DEAD', sw = 60 + stamp.length * 13.4;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><pattern id="d" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#26272b"/></pattern>
  <radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff4f00" stop-opacity=".38"/><stop offset=".5" stop-color="#ff4f00" stop-opacity=".1"/><stop offset="1" stop-color="#ff4f00" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="#141517"/><rect width="${W}" height="${H}" fill="url(#d)"/>
  <rect x="88" y="92" width="10" height="10" fill="#ff4f00"/>
  <text x="110" y="102" font-family="Geist Mono" font-weight="500" font-size="19" letter-spacing="1.2" fill="#8c8e95">MY STARTUP'S RUNWAY</text>
  <text x="80" y="${inf ? 262 : 290}" font-family="Geist" font-weight="600" font-size="${fs}" letter-spacing="${inf ? -5 : -11}" fill="#fff">${big}</text>
  ${inf ? '' : `<text x="88" y="350" font-family="Geist" font-weight="500" font-size="44" letter-spacing="-1.6" fill="#8c8e95">months of wick left</text>`}
  <rect x="88" y="${inf ? 300 : 388}" width="${sw}" height="46" rx="23" fill="none" stroke="${col}" stroke-opacity=".45" stroke-width="2"/><circle cx="114" cy="${(inf ? 300 : 388) + 23}" r="5.5" fill="${col}"/><text x="130" y="${(inf ? 300 : 388) + 30}" font-family="Geist Mono" font-weight="500" font-size="20" letter-spacing="1" fill="${col}">${stamp}</text>
  <rect x="790" y="${base - 24 * unit}" width="2" height="${24 * unit}" fill="#2e2f34"/>${ruler}
  <circle cx="${cx}" cy="${top - 40}" r="150" fill="url(#g)"/>
  <ellipse cx="${cx + 8}" cy="${base + 14}" rx="${rx + 34}" ry="8" fill="#000" opacity=".35"/>
  <g fill="#f3f3f5">${dots}</g>
  <ellipse cx="${cx}" cy="${top}" rx="${rx - 2}" ry="11" fill="#55575e"/><ellipse cx="${cx}" cy="${top}" rx="26" ry="5" fill="#ff8c40" opacity=".75"/>
  <path d="M${cx} ${top} v-16" stroke="#d8d9dc" stroke-width="3" stroke-linecap="round"/>
  <path d="M${cx} ${top - 92} C ${cx + 30} ${top - 52}, ${cx + 22} ${top - 14}, ${cx} ${top - 12} C ${cx - 22} ${top - 14}, ${cx - 30} ${top - 52}, ${cx} ${top - 92} Z" fill="#ff4f00"/>
  <path d="M${cx} ${top - 66} C ${cx + 17} ${top - 42}, ${cx + 13} ${top - 17}, ${cx} ${top - 15} C ${cx - 13} ${top - 17}, ${cx - 17} ${top - 42}, ${cx} ${top - 66} Z" fill="#ff8c40"/>
  <path d="M${cx} ${top - 44} C ${cx + 8} ${top - 30}, ${cx + 7} ${top - 19}, ${cx} ${top - 18} C ${cx - 7} ${top - 19}, ${cx - 8} ${top - 30}, ${cx} ${top - 44} Z" fill="#ffe2cc"/>
  <g transform="translate(88 ${H - 104})"><rect width="26" height="26" rx="6" fill="#fff"/><path d="M13 12.6v7.4M8.1 20h9.8" stroke="#0a0a0b" stroke-width="2.4" fill="none"/><rect x="10.9" y="5.5" width="4.2" height="4.2" fill="#ff4f00" transform="rotate(45 13 7.6)"/>
  <text x="38" y="20" font-family="Geist" font-weight="600" font-size="24" fill="#fff">Monthwick</text>
  <text x="176" y="20" font-family="Geist" font-weight="500" font-size="22" fill="#8c8e95">How many months are on yours?</text></g>
</svg>`;
  return render(svg);
}

/** Square app icon (favicon, home-screen icon). */
export function iconPng(size = 512) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"><rect width="24" height="24" rx="5.4" fill="#0a0a0b"/><path d="M12 11.6v6.9M7.5 18.5h9" stroke="#fff" stroke-width="2.2" fill="none"/><rect x="10.1" y="5.1" width="3.8" height="3.8" rx=".6" fill="#ff4f00" transform="rotate(45 12 7)"/></svg>`;
  return new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
}
