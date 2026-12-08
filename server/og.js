// Preview images (1200×630 PNG) for links shared on X, LinkedIn, WhatsApp and Slack.
// Drawn as SVG and rasterised with resvg, using the same Geist fonts as the site.
// Same look as the site: paper ground, hairline rules with registration marks, ink type, and the
// runway drawn as a candle the way an engineer draws a part. Orange is kept for the flame.
import { Resvg } from '@resvg/resvg-js';
import { resolve } from 'node:path';
import { money, pct, LOC, CURS, RAISE_DAYS_DEFAULT } from '../web/js/core.js';

const dir = resolve(/*turbopackIgnore: true*/ 'server/fonts') + '/'; // relative to the project root, so it also works when bundled
const FONTS = ['Geist-Regular.ttf', 'Geist-Medium.ttf', 'Geist-SemiBold.ttf', 'GeistMono-Medium.ttf'].map(f => dir + f);
const W = 1200, H = 630;
const C = { paper: '#fbfaf7', card: '#ffffff', ink: '#121212', mute: '#5f5d58', soft: '#706d66', line: '#e4e0d8', rule: '#d6d1c6', alive: '#0b7a4b', dead: '#c8301e', flame: '#ff4f00', core: '#ffc46b' };
const L = 56, R = W - 56, TOP = 108, BOT = H - 100; // page rails and the two rules
const x = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sans = (size, weight = 400, fill = C.ink, ls = 0) => `font-family="Geist" font-weight="${weight}" font-size="${size}" fill="${fill}"${ls ? ` letter-spacing="${ls}"` : ''}`;
const mono = (size, fill = C.soft, ls = 0) => `font-family="Geist Mono" font-weight="500" font-size="${size}" fill="${fill}"${ls ? ` letter-spacing="${ls}"` : ''}`;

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

const mark = (invert = false) => `<rect x="1" y="1" width="22" height="22" rx="5" fill="${invert ? C.paper : C.ink}"/><path d="M12 11.6v6.9M7.5 18.5h9" stroke="${invert ? C.ink : C.paper}" stroke-width="2.2" fill="none"/><rect x="10.1" y="5.1" width="3.8" height="3.8" rx=".6" fill="${C.flame}" transform="rotate(45 12 7)"/>`;
const cross = (cx, cy) => `<path d="M${cx - 9} ${cy}H${cx + 9}M${cx} ${cy - 9}V${cy + 9}" stroke="${C.ink}" stroke-opacity=".55" stroke-width="1.25"/>`;

/** The page: rails, two rules with registration marks, a labelled header and the brand in the footer. */
function page({ label, aside = 'monthwick.cv', foot = 'The free founder workbench', inner }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" stroke="${C.ink}" stroke-opacity=".3" stroke-width="1.25"/></pattern>
    <pattern id="ground" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="10" stroke="${C.ink}" stroke-opacity=".2" stroke-width="1.25"/></pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="${C.paper}"/>
  <path d="M${L} 0V${H}M${R} 0V${H}M0 ${TOP}H${W}M0 ${BOT}H${W}" stroke="${C.line}" stroke-width="1.5"/>
  ${cross(L, TOP)}${cross(R, TOP)}${cross(L, BOT)}${cross(R, BOT)}
  <path d="M${L + 40} 64H${L + 64}" stroke="${C.ink}" stroke-width="1.5"/>
  <text x="${L + 76}" y="70" ${sans(20, 500, C.ink)}>${x(label)}</text>
  <text x="${R - 40}" y="70" text-anchor="end" ${mono(17, C.soft, 0.5)}>${x(aside)}</text>
  ${inner}
  <g transform="translate(${L + 40} ${BOT + 28}) scale(1.3)">${mark()}</g>
  <text x="${L + 82}" y="${BOT + 51}" ${sans(24, 600, C.ink, -0.4)}>Monthwick</text>
  <text x="${L + 220}" y="${BOT + 51}" ${sans(22, 400, C.mute)}>${x(foot)}</text>
  <text x="${R - 40}" y="${BOT + 50}" text-anchor="end" ${mono(17, C.soft, 0.5)}>Free · No sign-up</text>
</svg>`;
}

function render(svg) {
  return new Resvg(svg, { font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'Geist' }, fitTo: { mode: 'width', value: W } }).render().asPng();
}

/**
 * The runway drawn as a candle, as on the home page (Fig. 1): a two-year dashed outline with a tick a
 * month, the candle to scale, the hatched time a round takes, and a dimension line with the months.
 */
function candle({ x0, base, unit, months, infinite = false, raise = null }) {
  const span = 24, w = 120, x1 = x0 + w, cx = x0 + w / 2;
  const m = infinite ? span : Math.max(0, Math.min(span, months));
  const top = base - Math.max(0.35, m) * unit;
  let s = `<rect x="${x0 - 64}" y="${base}" width="${w + 240}" height="14" fill="url(#ground)"/><path d="M${x0 - 64} ${base}H${x1 + 176}" stroke="${C.ink}" stroke-width="1.5"/>`;
  s += `<path d="M${x0} ${base}V${base - span * unit}H${x1}V${base}" stroke="${C.rule}" stroke-width="1.25" stroke-dasharray="4 5" fill="none"/>`;
  for (let i = 0; i <= span; i++) {
    const y = base - i * unit, major = i % 6 === 0;
    s += `<path d="M${x0 - (major ? 14 : 7)} ${y}H${x0}" stroke="${major ? C.ink : C.rule}" stroke-opacity="${major ? 0.5 : 1}" stroke-width="1.25"/>`;
    if (major && i > 0) s += `<text x="${x0 - 22}" y="${y + 5}" text-anchor="end" ${mono(14)}>${i === span ? '24 mo' : i}</text>`;
  }
  s += `<rect x="${x0}" y="${top}" width="${w}" height="${base - top}" fill="${C.card}"/>`;
  if (raise != null && !infinite) {
    const ry = base - Math.min(raise, m) * unit;
    s += `<rect x="${x0}" y="${ry}" width="${w}" height="${base - ry}" fill="url(#hatch)"/>`;
    if (raise < m) s += `<path d="M${x0 - 4} ${ry}H${x1}" stroke="${C.flame}" stroke-width="1.5" stroke-dasharray="5 4"/><circle cx="${x0 - 4}" cy="${ry}" r="3" fill="${C.flame}"/>`;
  }
  s += `<rect x="${x0}" y="${top}" width="${w}" height="${base - top}" fill="none" stroke="${C.ink}" stroke-width="2"/>`;
  s += `<path d="M${cx} ${top}V${top - 16}" stroke="${C.ink}" stroke-width="2.25" stroke-linecap="round"/>`;
  s += `<g transform="translate(${cx - 14} ${top - 56}) scale(1.4)"><path d="M10 0c5 7 9 11 9 18a9 9 0 1 1-18 0C1 12 6 8 10 0Z" fill="${C.flame}"/><path d="M10 12c2.4 3.3 4.2 5.2 4.2 8.2a4.2 4.2 0 1 1-8.4 0c0-2.9 2.2-4.8 4.2-8.2Z" fill="${C.core}"/></g>`;
  const dx = x1 + 44, mid = Math.min((top + base) / 2, base - 38);
  s += `<path d="M${x1 + 10} ${top}H${x1 + 56}M${x1 + 10} ${base}H${x1 + 56}" stroke="${C.ink}" stroke-opacity=".45" stroke-width="1.25"/>`;
  s += `<path d="M${dx} ${top + 1}V${base - 1}M${dx - 5} ${top + 10}L${dx} ${top + 1}L${dx + 5} ${top + 10}M${dx - 5} ${base - 10}L${dx} ${base - 1}L${dx + 5} ${base - 10}" stroke="${C.ink}" stroke-width="1.5" fill="none"/>`;
  s += `<text x="${x1 + 66}" y="${mid + 2}" ${mono(28, C.ink, -0.5)}>${infinite ? 'No limit' : m.toFixed(1) + ' mo'}</text>`;
  s += `<text x="${x1 + 66}" y="${mid + 26}" ${mono(15)}>${infinite ? 'covers spend' : 'to zero cash'}</text>`;
  return s;
}

const RAISE = RAISE_DAYS_DEFAULT / 30.4375 + 3; // a seed round plus three months of cushion

/** Outlined verdict stamp, as in the workbench. */
function stamp(text, color, sx, sy) {
  const w = 40 + text.length * 11.4;
  return `<rect x="${sx}" y="${sy}" width="${w}" height="40" rx="6" fill="none" stroke="${color}" stroke-width="1.75"/><text x="${sx + 20}" y="${sy + 26}" ${mono(17, color, 1.2)}>${x(text.toUpperCase())}</text>`;
}

export function passportPng(d) {
  const c = CURS.includes(d.c) ? d.c : 'USD', cells = [];
  if (d.r != null) cells.push(['Monthly revenue', money(+d.r || 0, true, c)]);
  if (d.g != null) cells.push(['Growth', (+d.g >= 0 ? '+' : '') + pct(+d.g || 0) + '/mo']);
  if (d.u != null) cells.push(['Customers', (+d.u || 0).toLocaleString(LOC(c))]);
  if (d.w != null) cells.push(['Runway', +d.w < 0 ? 'Cash positive' : (+d.w).toFixed(1) + ' mo']);
  if (d.ra != null && cells.length < 4) cells.push(['Raising', money(+d.ra || 0, true, c)]);
  const n = Math.max(1, Math.min(cells.length, 4)), cw = (R - L) / n;
  const one = wrap(d.o, 56, 2);
  const verdict = d.a == null ? '' : d.a === 1 ? stamp('Default alive', C.alive, R - 40 - (40 + 13 * 11.4), 140) : stamp('Default dead', C.dead, R - 40 - (40 + 12 * 11.4), 140);
  const T = 344, B = BOT;
  const inner = `
  ${verdict}
  <text x="${L + 36}" y="214" ${sans(80, 500, C.ink, -3.2)}>${x(String(d.n || 'Your startup').slice(0, 24))}</text>
  ${one.map((l, i) => `<text x="${L + 40}" y="${262 + i * 36}" ${sans(26, 400, C.mute)}>${x(l)}</text>`).join('')}
  <path d="M0 ${T}H${W}" stroke="${C.line}" stroke-width="1.5"/>${cross(L, T)}${cross(R, T)}
  ${cells.slice(0, 4).map((k, i) => `${i ? `<path d="M${L + i * cw} ${T}V${B}" stroke="${C.line}" stroke-width="1.5"/>` : ''}<text x="${L + i * cw + 40}" y="${T + 52}" ${sans(19, 400, C.mute)}>${x(k[0])}</text><text x="${L + i * cw + 40}" y="${T + 120}" ${sans(50, 500, C.ink, -1.8)}>${x(k[1])}</text>`).join('')}`;
  return render(page({ label: (d.s ? d.s + ' · ' : '') + 'Startup Passport', foot: 'One link instead of thirty retellings', inner }));
}

export function defaultPng() {
  const inner = `
  <text x="${L + 36}" y="214" ${sans(70, 500, C.ink, -2.8)}>How many months</text>
  <text x="${L + 36}" y="292" ${sans(70, 500, C.ink, -2.8)}>are left on your</text>
  <text x="${L + 36}" y="370" ${sans(70, 500, C.ink, -2.8)}>wick?</text>
  <text x="${L + 40}" y="436" ${sans(24, 400, C.mute)}>Runway, default alive, the day to start raising</text>
  <text x="${L + 40}" y="468" ${sans(24, 400, C.mute)}>and 21 more tools, on one set of numbers.</text>
  ${candle({ x0: 800, base: 490, unit: 13, months: 14.6, raise: RAISE })}`;
  return render(page({ label: 'Fig. 1 · Runway, drawn as a candle', inner }));
}

export function toolPng(t, catName) {
  const title = wrap(t.name, 24, 2), desc = wrap(t.desc, 58, 3), y0 = title.length > 1 ? 384 : 306;
  const inner = `
  <text x="${R - 40}" y="${TOP + 104}" text-anchor="end" ${mono(84, C.rule, -2)}>${String(t.n).padStart(2, '0')}</text>
  ${title.map((l, i) => `<text x="${L + 36}" y="${214 + i * 84}" ${sans(76, 500, C.ink, -3)}>${x(l)}</text>`).join('')}
  ${desc.map((l, i) => `<text x="${L + 40}" y="${y0 + i * 38}" ${sans(28, 400, C.mute)}>${x(l)}</text>`).join('')}`;
  return render(page({ label: `${catName} · Tool ${t.n} of 24`, inner }));
}

/** Share card for "my wick": months of runway, the verdict, and the candle drawn to scale. */
export function wickPng(months, state) {
  const inf = months === Infinity, m = inf ? 24 : Math.max(0, Math.min(24, months));
  const alive = state === 'alive';
  const big = inf ? 'Not burning' : m.toFixed(1);
  const verdict = alive ? (inf ? 'Profitable' : 'Default alive') : 'Default dead';
  const inner = `
  <text x="${L + 30}" y="${inf ? 250 : 296}" ${sans(inf ? 104 : 200, 500, C.ink, inf ? -4 : -10)}>${big}</text>
  ${inf ? '' : `<text x="${L + 40}" y="356" ${sans(40, 400, C.mute, -1)}>months of wick left</text>`}
  ${stamp(verdict, alive ? C.alive : C.dead, L + 40, inf ? 290 : 392)}
  <text x="${L + 40}" y="486" ${sans(19, 400, C.soft)}>${inf ? 'Revenue covers spend, so the candle is not burning.' : `Hatched: the ${RAISE_DAYS_DEFAULT} days a seed round takes, plus 3 months of cushion.`}</text>
  ${candle({ x0: 800, base: 490, unit: 13, months: m, infinite: inf, raise: RAISE })}`;
  return render(page({ label: "My startup's runway", foot: 'How many months are on yours?', inner }));
}

/** Square app icon (favicon, home-screen icon). */
export function iconPng(size = 512) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"><rect width="24" height="24" rx="5.4" fill="${C.ink}"/><path d="M12 11.6v6.9M7.5 18.5h9" stroke="${C.paper}" stroke-width="2.2" fill="none"/><rect x="10.1" y="5.1" width="3.8" height="3.8" rx=".6" fill="${C.flame}" transform="rotate(45 12 7)"/></svg>`;
  return new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
}
