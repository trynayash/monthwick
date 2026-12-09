// Monthwick app: routing, landing page, workbench shell, command palette, forms.
import {
  CONFIG, SERVER, LS, store, $, $$, esc, clamp, num, money, int, pct, moS, mo, fDate, fMon, calMon, addMo, monL, today,
  sim, verdict, summary, nextMoves, healthLabel, bmBand, F, CORE, MORE, fmtIn, inputHTML, pField, readField, passData, passCard,
  passportUrl, hashPassportUrl, siteBase, b64d, SYM, toast, copyText, api, track, toolHref, appHref, homeHref, MARK, or,
  backupData, readBackup, deviceLink, readDeviceLink
} from './core.js';
import { TOOLS, CATS, tool, sVal, drawCard } from './tools.js';
import { initVisitor } from './visitor.js';
import { arrival, currentSource } from './source.js';
import { initMotion, scrollToEl, scrollTop, lock, swap, bump, enter, wick, burnInfo } from './motion.js';

const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const ICON = {
  search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="7" cy="7" r="5"/><path d="m11 11 3.5 3.5"/></svg>',
  home: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2.5 6.5 8 2l5.5 4.5V14h-11z"/><path d="M6.5 14V9.5h3V14"/></svg>',
  pass: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2.5" y="2" width="11" height="12" rx="1.5"/><path d="M5 5.5h6M5 8h6M5 10.5h3.5"/></svg>',
  chev: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m5 6 3-3 3 3M5 10l3 3 3-3"/></svg>',
  menu: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 5h12M2 11h12"/></svg>',
  x: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m3 3 8 8M11 3l-8 8"/></svg>',
  out: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 3H3v10h10v-3M9 3h4v4M13 3 7.5 8.5"/></svg>'
};
let boot = { sponsors: [], stats: null, contact: CONFIG.contactEmail };
let route = { view: 'landing' };
const HAS_LANDING = !!document.getElementById('site');
const firstTool = { id: (location.pathname.match(/^\/tools\/([a-z0-9]+)\/?$/) || [])[1], title: document.title };
let instReady = false;

/* ---------- Routing ---------- */
function parseRoute() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('p=')) {
    // Workbench pages from the server carry no landing markup, so a passport link opens over the workbench.
    if (!HAS_LANDING) { const m = location.pathname.match(/^\/tools\/([a-z0-9]+)\/?$/); return m && tool(m[1]) ? { view: 'tool', id: m[1], pass: h.slice(2) } : { view: 'app', pass: h.slice(2) }; }
    return { view: 'pass', data: h.slice(2) };
  }
  if (h === 'app') return { view: 'app' };
  if (h.startsWith('t-') && tool(h.slice(2))) return { view: 'tool', id: h.slice(2) };
  if (SERVER) {
    const m = location.pathname.match(/^\/tools\/([a-z0-9]+)\/?$/);
    if (m && tool(m[1])) return { view: 'tool', id: m[1] };
    if (/^\/app\/?$/.test(location.pathname)) return { view: 'app' };
  }
  return { view: 'landing', anchor: h && h !== 'home' ? h : null };
}
function go(href) {
  if (SERVER && /^\/(?:$|[#?]|sponsors\b|work\b)/.test(href)) location.href = href; // the landing, sponsor and services pages are Next.js pages
  else if (SERVER && href.startsWith('/')) { history.pushState(null, '', href); navigate(); }
  else if (href.startsWith('#')) { if (location.hash === href) render(true); else location.hash = href.slice(1); }
  else location.href = href;
}
// Route changes between views cross-fade; jumps to a section of the landing page scroll smoothly.
function navigate() {
  const next = parseRoute();
  if (next.view === 'landing' && route.view === 'landing') render(true);
  else swap(() => render(true));
}
function render(nav) {
  const prev = route;
  route = parseRoute();
  closeLayer();
  document.body.classList.remove('side-open');
  if (route.view === 'app' || route.view === 'tool') {
    if (HAS_LANDING) $('#site').hidden = true;
    $('#app').hidden = false; document.body.classList.add('app-mode');
    renderApp();
    if (nav) enter($('#page'));
    if (route.view === 'tool' && (prev.view !== 'tool' || prev.id !== route.id)) { track('tool_open', route.id); track('tool_open_by', currentSource()); }
    if (nav) scrollTop();
    if (route.pass) showPassportView(route.pass);
  } else {
    if (!HAS_LANDING) { location.replace('/' + location.search + location.hash); return; } // the landing page lives at /
    $('#app').hidden = true; $('#site').hidden = false; document.body.classList.remove('app-mode');
    document.title = 'Monthwick · The free founder workbench';
    renderLanding();
    if (route.view === 'pass') showPassportView(route.data);
    else if (route.anchor) { const el = document.getElementById(route.anchor); if (el) requestAnimationFrame(() => scrollToEl(el)); }
    else if (nav) scrollTop();
  }
}

/* ---------- Landing ---------- */
function renderLanding() {
  renderInstrument(true);
  renderBurn();
  renderBento();
  renderIndex();
  renderWindow();
  renderPassDemo();
  renderTiers();
  renderStats();
  if (!$('#sponsorForm').dataset.ready) { renderForms(); $('#sponsorForm').dataset.ready = 1; }
}
function renderInstrument(withInputs) {
  const P = store.P, m = store.m, v = verdict(P, m);
  $$('[data-sym]').forEach(el => el.textContent = SYM[P.cur] || '$');
  if (withInputs) $$('#inst [data-p]').forEach(el => { if (el !== document.activeElement) el.value = fmtIn(P[el.dataset.p], F[el.dataset.p].t); });
  $('#instWho').textContent = store.sample ? 'Sample: Counterly, a made-up startup. Type to start your own.' : `${or(P.name, 'Your numbers')} · saved in this browser`;
  const set = (id, b, s, cls) => { const el = $(id), bel = el.querySelector('b'); if (bel.innerHTML !== b) { bel.innerHTML = b; if (instReady) bump(bel); } el.querySelector('span').textContent = s; if (cls !== undefined) el.className = cls; };
  set('#oVerdict', esc(v.t), m.empty ? 'Add cash, spend and revenue' : `Health ${m.health}/100 · ${healthLabel(m.health)}`, 'verdict ' + v.c);
  set('#oRunway', m.net <= 0 ? 'Not burning' : moS(m.flat), m.net <= 0 ? `revenue covers spend` : `net burn ${money(m.net, true)}/mo`);
  set('#oZero', m.zeroFlat ? fMon(m.zeroFlat) : 'None', m.zeroFlat ? (m.s.zero === null ? `never at ${pct(P.growth)} growth` : `${fMon(addMo(m.s.zero))} at ${pct(P.growth)} growth`) : 'not burning cash');
  set('#oStart', m.startBy ? (m.days > 0 ? fDate(m.startBy) : 'Now') : 'No rush', m.startBy ? (m.days > 0 ? `in ${m.days} days` : `${-m.days} days past the safe date`) : 'raise when it suits you');
  $('#oSay').innerHTML = summary(P, m);
  renderRuler();
  wick({ empty: m.empty, months: m.net <= 0 ? Infinity : m.flat, state: m.net <= 0 || m.alive ? 'alive' : 'dead',
    sub: m.empty ? 'type them in below' : m.net <= 0 ? 'revenue covers spend' : m.alive && m.s.profit ? `profit by ${fMon(calMon(m.s.profit))}` : `zero cash ${fMon(m.zeroFlat)}` });
  instReady = true;
}
function renderRuler() {
  const P = store.P, m = store.m, s = m.s, r = $('#ruler');
  const events = [isFinite(m.flat) ? m.flat : 0, m.alive ? (s.profit ?? 0) : (s.zero ?? 0)];
  const H = Math.max(...events) > 22 ? 36 : 24;
  const x = v => clamp(v / H * 100, 0, 100);
  r.querySelector('.ticks').innerHTML = Array.from({ length: H + 1 }, (_, i) => `<i class="${i % 3 === 0 ? 'maj' : ''}" style="--t:${i}"></i>`).join('');
  r.querySelector('.lbls').innerHTML = Array.from({ length: H / 3 + 1 }, (_, j) => `<span style="left:${x(j * 3)}%">${monL(j * 3)}</span>`).join('');
  const flat = m.net <= 0 ? H : (isFinite(m.flat) ? m.flat : H);
  const cash = r.querySelector('.cash'), grow = r.querySelector('.grow');
  cash.style.width = x(flat) + '%';
  cash.style.background = m.net <= 0 || m.alive ? 'var(--ink)' : 'var(--ink)';
  const gEnd = m.net <= 0 ? flat : (m.alive ? H : (s.zero ?? flat));
  grow.style.left = x(flat) + '%'; grow.style.width = Math.max(0, x(gEnd) - x(flat)) + '%';
  const pins = [];
  const raiseAt = m.startBy ? Math.max(0, m.days / 30.4375) : null;
  if (m.empty) pins.push({ at: 0, t: 'Add your numbers', c: 'ghost' });
  else if (m.net <= 0) pins.push({ at: 0, t: 'Profitable now', c: 'alive' });
  else {
    if (raiseAt === null || raiseAt > 0.6) pins.push({ at: 0, t: 'Today', c: 'ghost' });
    if (raiseAt !== null) pins.push({ at: raiseAt, t: raiseAt <= 0.6 ? 'Raise now' : `Raise by ${fMon(m.startBy)}`, c: 'acc' });
    if (m.alive && s.profit) pins.push({ at: s.profit, t: `Profitable · ${fMon(calMon(s.profit))}`, c: 'alive' });
    if (m.alive) pins.push({ at: flat, t: 'Zero if growth stops', c: 'ghost' });
    else pins.push({ at: s.zero ?? flat, t: `Zero cash · ${fMon(addMo(s.zero ?? flat))}`, c: 'dead' });
  }
  if ((r.clientWidth || 800) < 560) for (let i = pins.length - 1; i >= 0; i--) if (pins[i].c === 'ghost' && pins.length > 1) pins.splice(i, 1);
  pins.sort((a, b) => a.at - b.at);
  let lowEnd = -999, hiEnd = -999;
  const tw = r.querySelector('.track').clientWidth || 800;
  r.querySelector('.pins').innerHTML = pins.map((p, k) => {
    const beyond = p.at > H, left = x(Math.min(p.at, H)), px = left / 100 * tw, w = 16 + (p.t.length + (beyond ? 2 : 0)) * 6.8;
    const edge = px < w / 2 + 4 ? 'edge-l' : tw - px < w / 2 + 4 ? 'edge-r' : '';
    const a = edge === 'edge-l' ? px - 8 : edge === 'edge-r' ? px + 8 - w : px - w / 2, b = a + w;
    let row = '';
    if (a > lowEnd + 6) lowEnd = b; else if (a > hiEnd + 6) { row = 'hi'; hiEnd = b; } else lowEnd = b;
    return `<div class="pin ${p.c} ${row} ${edge}" style="left:${left}%;--k:${k}"><span>${beyond ? '→ ' : ''}${esc(p.t)}</span></div>`;
  }).join('');
}
/* The burn row: one candle per month of flat-revenue runway. motion.js puts them out as the page scrolls. */
function renderBurn() {
  const P = store.P, m = store.m, box = $('#months');
  if (!box) return;
  const burning = !m.empty && m.net > 0 && isFinite(m.flat);
  const n = burning ? clamp(Math.ceil(m.flat), 1, 24) : 12;
  const raiseAt = burning && m.startBy ? clamp(Math.floor(Math.max(0, m.days) / 30.4375), 0, n - 1) : -1;
  const sig = [n, raiseAt, burning, m.empty].join();
  if (box.dataset.sig !== sig) {
    box.dataset.sig = sig;
    box.innerHTML = Array.from({ length: n }, (_, i) => `<div class="mo${i === raiseAt ? ' raise' : ''}"><i class="fl"></i><i class="wx"></i>${i === raiseAt ? '<small>Start raising</small>' : i === 0 ? '<small>Today</small>' : i === n - 1 && burning ? '<small>Zero cash</small>' : ''}</div>`).join('');
  }
  box.classList.toggle('still', !burning);
  burnInfo({ n, raiseAt, burning, empty: m.empty, alive: m.alive, more: burning && m.flat > 24,
    zero: m.zeroFlat ? fMon(m.zeroFlat) : '', start: m.startBy ? (m.days > 0 ? fDate(m.startBy) : 'today') : '', growth: pct(P.growth), profit: m.s.profit ? fMon(calMon(m.s.profit)) : '' });
}

/* Bento: four tools drawn from the live numbers. */
function renderBento() {
  const box = $('#bento'); if (!box) return;
  const P = store.P, m = store.m, v = verdict(P, m), pts = m.s.pts.slice(0, 25);
  const W = 520, H = 132, line = (vals, lo, hi) => vals.map((y, i) => `${i ? 'L' : 'M'}${(i / (vals.length - 1) * W).toFixed(1)} ${(H - 6 - (clamp(y, lo, hi) - lo) / Math.max(1e-9, hi - lo) * (H - 16)).toFixed(1)}`).join(' ');
  const cash = pts.map(p => Math.max(0, p.c)), cmax = Math.max(...cash, 1);
  const cashD = line(cash, 0, cmax);
  const rev = pts.map(p => p.r), top = Math.max(P.burn, ...rev, 1) * 1.08, revD = line(rev, 0, top), burnY = (H - 6 - P.burn / top * (H - 16)).toFixed(1);
  const cross = m.s.profit != null && m.s.profit <= 24 ? m.s.profit : null;
  const post = P.pre + P.raise, inv = post > 0 ? P.raise / post * 100 : 0, pool = clamp(P.esop, 0, 60), fnd = Math.max(0, clamp(P.own, 0, 100) * (1 - inv / 100));
  const rest = Math.max(0, 100 - inv - pool - fnd);
  const bmPos = m.net <= 0 ? 2 : isFinite(m.bm) ? clamp(m.bm / 4 * 100, 2, 98) : 98;
  const card = (id, span, eyebrow, big, cls, sub, art) => `<a class="bc s${span}" href="${toolHref(id)}"><span class="eyebrow">${eyebrow}</span><b class="${cls}">${esc(big)}</b><p>${sub}</p><div class="art">${art}</div><span class="open">Open tool <span class="ar">→</span></span></a>`;
  box.innerHTML =
    card('runway', 7, '01 · Runway', m.empty ? '–' : m.net <= 0 ? 'Not burning' : mo(m.flat), '', m.empty ? 'Cash in the bank over the next 24 months.' : m.net <= 0 ? 'Revenue covers spend. The bank only grows.' : `Cash over the next 24 months at ${pct(P.growth)} growth. Net burn is ${money(m.net, true)} a month.`,
      `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="${cashD} L${W} ${H} L0 ${H} Z"/><path class="ln" pathLength="1" d="${cashD}"/><path class="base" d="M0 ${H - 6} H${W}"/></svg>`) +
    card('alive', 5, '02 · Default alive', v.t, v.c, m.empty ? 'Does revenue pass spend before the cash runs out?' : cross != null ? `Revenue meets spend in ${fMon(calMon(cross))}.` : 'Revenue does not reach spend inside 24 months.',
      `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="base dash" d="M0 ${burnY} H${W}"/><path class="ln ${v.c}" pathLength="1" d="${revD}"/>${cross != null ? `<circle class="dotc ${v.c}" cx="${(cross / 24 * W).toFixed(1)}" cy="${burnY}" r="5"/>` : ''}</svg><span class="lg"><i></i>Revenue<i class="d"></i>Spend</span>`) +
    card('dilution', 5, '09 · Round planner', post > 0 ? pct(fnd) : '–', '', post > 0 ? `What founders own after raising ${money(P.raise, true)} at ${money(P.pre, true)} pre-money.` : 'Add a round to see who owns what afterwards.',
      `<div class="ownbar"><i style="flex:${fnd.toFixed(1)}" class="f"><span>Founders</span></i><i style="flex:${inv.toFixed(1)}" class="i"><span>New</span></i><i style="flex:${pool.toFixed(1)}" class="p"><span>Pool</span></i>${rest > 0.5 ? `<i style="flex:${rest.toFixed(1)}" class="r"></i>` : ''}</div>`) +
    card('burnmult', 7, '04 · Burn multiple', m.empty ? '–' : m.net <= 0 ? '0×' : isFinite(m.bm) ? m.bm.toFixed(1) + '×' : '∞', isFinite(m.bm) && m.bm >= 3 ? 'dead' : '', m.empty ? 'Cash burned for each unit of new yearly revenue.' : `${bmBand(m.bm)}. Cash burned for each unit of new yearly revenue. Under 2× is the bar.`,
      `<div class="bmscale"><i>Amazing</i><i>Great</i><i>Good</i><i>Suspect</i><i>Bad</i><b style="left:${bmPos.toFixed(1)}%"></b></div>`);
}

function wickCode() {
  const m = store.m; if (m.empty) return null;
  return (m.net <= 0 ? 'inf' : clamp(m.flat, 0, 99.9).toFixed(1)) + '-' + (m.net <= 0 || m.alive ? 'alive' : 'dead');
}
function openShare() {
  const code = wickCode();
  if (store.sample || !code) { toast('Type your own numbers first, then share'); const el = $('#inst [data-p="cash"]'); if (el) { scrollToEl($('#inst')); setTimeout(() => { el.focus({ preventScroll: true }); el.select(); }, 500); } return; }
  const [mth, st] = code.split('-'), url = `${siteBase()}/w/${code}`;
  const text = mth === 'inf' ? 'We are not burning cash: revenue covers spend. How many months of wick does your startup have?' : st === 'alive' ? `My startup has ${mth} months of wick left, and we are default alive. How many months are on yours?` : `My startup has ${mth} months of wick left. Default dead, for now. Working on it. How many months are on yours?`;
  const q = encodeURIComponent, out = 'target="_blank" rel="noopener"';
  lastFocus = document.activeElement; lock(true);
  $('#layer').innerHTML = `<div class="scrim" id="share" role="dialog" aria-modal="true" aria-labelledby="shareH"><div class="pal share"><div class="sh"><h2 id="shareH">Share your wick</h2><button class="x" type="button" data-act="close" aria-label="Close">${ICON.x}</button></div>
    <img src="/og/w/${code}.png" alt="Card: ${esc(mth === 'inf' ? 'not burning cash' : mth + ' months of wick left')}, ${st === 'alive' ? 'default alive' : 'default dead'}" width="1200" height="630">
    <p class="mut small">The link carries two things: months of runway and the verdict. No cash, revenue or name.</p>
    <div class="cbx"><div class="ch">Post<button class="btn sm quiet" type="button" data-act="copytext" data-text="${esc(text + ' ' + url)}">Copy</button></div><pre>${esc(text)}
${esc(url)}</pre></div>
    <div class="share-row"><a class="btn" ${out} href="https://twitter.com/intent/tweet?text=${q(text)}&url=${q(url)}" data-track="share" data-key="x">Post on X</a><a class="btn ghost" ${out} href="https://www.linkedin.com/sharing/share-offsite/?url=${q(url)}" data-track="share" data-key="linkedin">LinkedIn</a><a class="btn ghost" ${out} href="https://wa.me/?text=${q(text + ' ' + url)}" data-track="share" data-key="whatsapp">WhatsApp</a><a class="btn ghost" href="/og/w/${code}.png" download="my-wick.png" target="_blank" data-track="share" data-key="image">Save image</a></div></div></div>`;
  const s = $('#share'); requestAnimationFrame(() => s.classList.add('on'));
  s.addEventListener('click', e => { if (e.target === s) closeLayer(); });
  track('share', 'open');
}

function renderIndex() {
  const P = store.P, m = store.m, box = $('#index');
  const before = new Map($$('a', box).map(a => [a.getAttribute('href'), a.querySelector('.v')?.textContent]));
  box.innerHTML = Object.entries(CATS).map(([c, name]) => {
    const ts = TOOLS.filter(t => t.cat === c);
    return `<div class="col"><h3>${name}<small>${String(ts.length).padStart(2, '0')}</small></h3>${ts.map(t => { let v = ''; try { v = t.mini(P, m)[0]; } catch (e) {} return `<a href="${toolHref(t.id)}"><span class="n">${t.n}</span><span>${esc(t.short)}</span><span class="v">${esc(v)}</span></a>`; }).join('')}</div>`;
  }).join('');
  // One set of numbers: rows whose value just changed light up for a moment.
  if (before.size) $$('a', box).forEach(a => { const was = before.get(a.getAttribute('href')); if (was !== undefined && was !== a.querySelector('.v')?.textContent) a.classList.add('flash'); });
}
function tilesHTML(P, m, n = 6) {
  const v = verdict(P, m);
  if (m.empty) return [['runway', 'Runway'], ['alive', 'Verdict'], ['timeline', 'Start raising'], ['alive', 'Health'], ['burnmult', 'Burn multiple'], ['unit', 'LTV : CAC']].slice(0, n === 3 ? 3 : 6)
    .map(([id, l]) => `<a href="${toolHref(id)}"><small>${l}</small><b>–</b><span>add your numbers</span></a>`).join('');
  const all = [
    ['runway', 'Runway', m.net <= 0 ? 'Cash +' : moS(m.flat), m.net <= 0 ? 'revenue covers spend' : 'at flat revenue', ''],
    ['alive', 'Verdict', v.short, m.s.profit ? `profit in ${fMon(calMon(m.s.profit))}` : (m.alive ? 'already profitable' : 'cash runs out first'), v.c],
    ['timeline', 'Start raising', m.startBy ? (m.days > 0 ? m.startBy.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : 'Now') : 'No rush', m.startBy ? (m.days > 0 ? `in ${m.days} days` : 'past the safe date') : 'not burning', m.startBy && m.days <= 0 ? 'dead' : ''],
    ['alive', 'Health', m.empty ? '–' : m.health + '/100', healthLabel(m.health), ''],
    ['burnmult', 'Burn multiple', m.net <= 0 ? '0×' : isFinite(m.bm) ? m.bm.toFixed(1) + '×' : '∞', bmBand(m.bm), isFinite(m.bm) && m.bm >= 3 ? 'dead' : ''],
    ['unit', 'LTV : CAC', m.ltvcac ? m.ltvcac.toFixed(1) + '×' : '–', isFinite(m.payback) ? `payback ${m.payback.toFixed(0)} mo` : 'add CAC and churn', m.ltvcac && m.ltvcac < 3 ? 'dead' : '']
  ];
  const pick = n === 3 ? [all[0], all[1], all[3]] : all;
  return pick.map(([id, l, b, s, c]) => `<a href="${toolHref(id)}"><small>${l}</small><b class="${c}">${esc(b)}</b><span>${esc(s)}</span></a>`).join('');
}
function movesHTML(P, m) {
  return `<div class="moves">${nextMoves(P, m).map((x, i) => `<div class="move${x.u ? ' u' : ''}"><span class="n">${i + 1}</span><div><b>${esc(x.t)}</b><p>${esc(x.d)}</p></div><a href="${toolHref(x.tool)}">Open</a></div>`).join('')}</div>`;
}
function renderWindow() {
  const P = store.P, m = store.m;
  $('#winName').textContent = or(P.name, 'Your startup');
  $('#winHealth').innerHTML = m.empty ? '' : `<span class="tag ${verdict(P, m).c}"><i></i>${esc(verdict(P, m).t)}</span>`;
  $('#winBody').innerHTML = `<div class="tiles" style="grid-template-columns:repeat(3,minmax(0,1fr));border:0;border-bottom:1px solid var(--line);border-radius:0;box-shadow:none;margin:0">${tilesHTML(P, m, 3)}</div><div class="blk"><h4>Next moves</h4>${movesHTML(P, m)}</div>`;
}
function renderPassDemo() {
  const d = passData(store.P, store.m);
  $('#passDemo').innerHTML = passCard(d);
  const pub = LS.get('pass', null);
  $('#passLink').innerHTML = pub?.slug ? `<span>${esc(location.host)}/p/</span>${esc(pub.slug)}` : `<span>monthwick.cv/p/</span>${esc(slugish(store.P.name) || 'your-startup')}`;
  $('#spDemoBig').textContent = store.m.net <= 0 ? 'Not burning' : moS(store.m.flat);
  $('#spDemoDate').textContent = fDate(store.m.zeroFlat);
}
const slugish = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24);
const foundingLeft = () => boot.founding ? Math.max(0, boot.founding.slots - boot.founding.taken) : 0;
const FOUNDING_TIER = { id: 'founding', n: 'Founding sponsor', p: 79, per: 'first 5 tool slots only', items: ['A tool slot at $79 a month instead of $149', 'Locked in for as long as you stay', 'Gone once five are booked'] };
function renderTiers() {
  const taken = t => t.id === 'founding' ? boot.founding.taken : boot.sponsors.filter(s => t.id === 'tool' ? s.placement.startsWith('tool:') : t.id === 'cat' ? s.placement.startsWith('cat:') : s.placement === 'headline').length;
  const tiers = foundingLeft() ? [{ ...FOUNDING_TIER, slots: boot.founding.slots }, ...CONFIG.tiers] : CONFIG.tiers;
  $('#tiers').innerHTML = tiers.map(t => {
    const left = Math.max(0, t.slots - taken(t));
    return `<tr><td><b>${t.n}</b><span>${t.slots} ${t.slots === 1 ? 'slot' : 'slots'}, ${t.per}</span></td><td><span class="price">$${t.p}<small>/mo</small></span></td><td><ul>${t.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></td><td><span class="avail">${left ? `${left} of ${t.slots} open` : 'Waitlist'}</span><br><button class="btn sm ghost" type="button" data-act="pick-tier" data-tier="${t.id}" style="margin-top:12px">Book <span class="ar">→</span></button></td></tr>`;
  }).join('');
}
function renderStats() {
  const s = boot.stats, sec = $('#numbers');
  if (!s || s.passports < 25) { sec.hidden = true; return; }
  sec.hidden = false;
  $('#band').innerHTML = [[s.passports, 'Passports published'], [s.passportViews, 'Passport views'], [s.toolOpens30d, 'Tool opens, 30 days'], [s.subscribers, 'Founders on the letter']].map(([n, l]) => `<div><b>${int(n)}</b><small>${l}</small></div>`).join('');
}

/* ---------- Forms (sponsor, work with us, letter) ---------- */
const fld = (name, label, type = 'text', opts = {}) => {
  const id = 'fm-' + name + '-' + (opts.form || '');
  const req = opts.req ? ' required' : '';
  let input;
  if (type === 'select') input = `<select class="in" id="${id}" name="${name}">${opts.o.map(o => `<option>${esc(o)}</option>`).join('')}</select>`;
  else if (type === 'textarea') input = `<textarea class="in" id="${id}" name="${name}" placeholder="${esc(opts.ph || '')}"${req}></textarea>`;
  else input = `<input class="in" id="${id}" name="${name}" type="${type}" placeholder="${esc(opts.ph || '')}" autocomplete="${opts.ac || 'off'}"${req}>`;
  return `<label class="f${opts.w ? ' w' : ''}" for="${id}"><span>${label}${opts.req ? '' : ' <span class="g">(optional)</span>'}</span>${input}</label>`;
};
function renderForms() {
  const slots = ['Tool slot: pick a tool', 'Category slot', 'Headline partner', 'Not sure yet', 'Founding sponsor: $79/mo tool slot'];
  $('#sponsorForm').innerHTML = `<form class="formcard" id="fSponsor" novalidate><h3>Book a slot</h3><p>Tell us who you want to reach. We reply within two working days with open slots and dates.</p><div class="fgrid">
    ${fld('name', 'Your name', 'text', { req: 1, form: 's', ac: 'name' })}${fld('company', 'Company', 'text', { req: 1, form: 's', ac: 'organization' })}
    ${fld('email', 'Work email', 'email', { req: 1, form: 's', ac: 'email', w: 1 })}${fld('website', 'Website', 'url', { form: 's', ph: 'https://', w: 1 })}
    ${fld('topic', 'Slot', 'select', { o: slots, form: 's', req: 1 })}${fld('tool', 'Tool or category', 'select', { o: ['Any', ...TOOLS.map(t => t.name)], form: 's', req: 1 })}
    ${fld('message', 'What do you offer founders?', 'textarea', { form: 's', w: 1, ph: 'A line about your product or offer' })}
    </div><input class="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="actions"><button class="btn" type="submit">Send request <span class="ar">→</span></button><small>No commitment. One reply from a person.</small></div></form>`;
  $('#workForm').innerHTML = `<form class="formcard" id="fWork" novalidate><h3>Tell us where you are</h3><p>A short note is enough. If it is a fit, we suggest a 30-minute call.</p><div class="fgrid">
    ${fld('name', 'Your name', 'text', { req: 1, form: 'w', ac: 'name' })}${fld('company', 'Startup', 'text', { form: 'w', ac: 'organization' })}
    ${fld('email', 'Email', 'email', { req: 1, form: 'w', ac: 'email', w: 1 })}
    ${fld('topic', 'What do you need?', 'select', { o: ['Fundraise prep', 'Runway rescue', 'Launch week', 'Go-to-market sprint', 'Something else'], form: 'w', req: 1, w: 1 })}
    ${fld('message', 'Anything we should know?', 'textarea', { form: 'w', w: 1, ph: 'Stage, timeline, what you have tried' })}
    </div><label class="tick" style="border:0;margin-top:8px"><input type="checkbox" name="snap" checked><span>Attach my Monthwick snapshot (runway, verdict, revenue and growth)</span></label><input class="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="actions"><button class="btn" type="submit">Send <span class="ar">→</span></button><small>We read every message.</small></div></form>`;
}
function snapshot() {
  const P = store.P, m = store.m;
  return `${or(P.name, 'Unnamed startup')} (${P.stage}, ${P.cur}). ${verdict(P, m).t}. Runway ${moS(m.flat)} at flat revenue. Revenue ${money(P.mrr)}/mo growing ${pct(P.growth)}/mo, ${int(P.customers)} customers, burn ${money(P.burn)}/mo, cash ${money(P.cash)}.${P.raise ? ` Raising ${money(P.raise)} at ${money(P.pre)} pre.` : ''}`;
}
async function submitLead(form, kind) {
  const fd = Object.fromEntries(new FormData(form));
  const missing = [...form.querySelectorAll('[required]')].find(el => !el.value.trim());
  if (missing) { missing.focus(); toast('Please fill in ' + missing.closest('label').querySelector('span').childNodes[0].textContent.trim().toLowerCase()); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fd.email || '')) { form.querySelector('[name=email]').focus(); toast('Check the email address'); return; }
  if (fd.hp) return;
  const lead = { kind, name: fd.name, email: fd.email, company: fd.company, website: fd.website, topic: [fd.topic, fd.tool && fd.tool !== 'Any' ? fd.tool : ''].filter(Boolean).join(' · '), message: fd.message, snapshot: kind === 'client' && fd.snap ? snapshot() : '', utm: location.search.slice(1, 200) };
  const btn = form.querySelector('[type=submit]'); btn.disabled = true;
  const holder = form.parentElement;
  try {
    await api('/api/leads', { body: lead });
    track('lead', kind);
    holder.innerHTML = `<div class="formok"><span class="tag alive"><i></i>Sent</span><h3 style="margin-top:14px">Thanks, ${esc(or(fd.name, '').split(' ')[0] || 'we have it')}.</h3><p>${kind === 'sponsor' ? 'We will reply within two working days with open slots and dates.' : 'We read every message and reply within two working days.'}</p></div>`;
  } catch (e) {
    if (e.message !== 'offline') { btn.disabled = false; toast(e.message); return; }
    const body = `${kind === 'sponsor' ? 'Sponsor slot request' : 'Work with us'}\n\nName: ${lead.name}\nEmail: ${lead.email}\nCompany: ${lead.company || '–'}\n${lead.website ? 'Website: ' + lead.website + '\n' : ''}Topic: ${lead.topic}\n\n${lead.message || ''}${lead.snapshot ? '\n\nSnapshot: ' + lead.snapshot : ''}`;
    holder.innerHTML = `<div class="formok"><span class="tag acc"><i></i>Almost there</span><h3 style="margin-top:14px">Send this to ${esc(boot.contact)}</h3><p>This preview runs without a server, so it cannot send forms. Copy the message and email it; a person replies within two working days.</p><pre>${esc(body)}</pre><div style="display:flex;gap:8px;margin-top:12px"><button class="btn sm" type="button" data-act="copytext" data-text="${esc(body)}">Copy message</button><button class="btn sm ghost" type="button" data-act="copytext" data-text="${esc(boot.contact)}">Copy address</button></div></div>`;
  }
}
async function submitLetter(form) {
  const email = form.email.value.trim(), note = $('#letterNote');
  if (form.hp.value) return;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { form.email.focus(); note.textContent = 'Check the email address.'; return; }
  try {
    const r = await api('/api/subscribe', { body: { email, source: 'landing' } });
    track('subscribe', 'landing');
    form.reset(); note.innerHTML = r.confirm ? '<b style="color:var(--ink)">Check your inbox</b> to confirm. One click and you are in.' : '<b style="color:var(--ink)">You are on the list.</b> First letter arrives this week.';
  } catch (e) {
    note.innerHTML = e.message === 'offline' ? `This preview cannot send email. Write to <b style="color:var(--ink)">${esc(boot.contact)}</b> and we will add you.` : esc(e.message);
  }
}

/* ---------- Workbench shell ---------- */
function shellHTML() {
  const P = store.P;
  const cats = Object.entries(CATS).map(([c, n]) => `<div class="grp"><span>${n}</span><span>${TOOLS.filter(t => t.cat === c).length}</span></div>${TOOLS.filter(t => t.cat === c && t.id !== 'passport').map(t => `<a href="${toolHref(t.id)}" data-nav="t-${t.id}"><span class="n">${t.n}</span>${esc(t.short)}</a>`).join('')}`).join('');
  return `<div class="shell"><aside class="side" id="side" aria-label="Workbench navigation">
    <div class="head"><a class="brand" href="${homeHref}">${MARK}Monthwick</a><span class="tag" id="sampleTag"${store.sample ? '' : ' hidden'}>Sample</span></div>
    <button class="ws" type="button" data-act="edit" aria-label="Edit your numbers"><span class="av" id="wsAv">${esc((or(P.name, 'Y'))[0].toUpperCase())}</span><div><b id="wsName">${esc(or(P.name, 'Your startup'))}</b><small id="wsMeta">${esc(P.stage)} · ${esc(P.cur)}</small></div>${ICON.chev}</button>
    <button class="find" type="button" data-act="palette">${ICON.search}Search tools<span class="kbd">${isMac ? '⌘K' : 'Ctrl K'}</span></button>
    <nav><a href="${appHref}" data-nav="app">${ICON.home}Overview</a><a href="${toolHref('passport')}" data-nav="t-passport">${ICON.pass}Startup Passport</a>${cats}</nav>
    <div class="bottom"><div class="spons" id="sideSpons"></div><a class="btn sm ghost" href="${SERVER ? '/sponsors' : '#sponsor'}">Sponsor a tool</a></div>
  </aside><div class="main"><div class="top"><button class="btn sm ghost sidebtn" type="button" data-act="side-open" aria-label="Open navigation">${ICON.menu}</button><div class="crumbs" id="crumbs"></div><div class="end"><button class="btn sm ghost" type="button" data-act="edit">Edit numbers</button><a class="btn sm" href="${toolHref('passport')}">Share passport</a></div></div><div class="page" id="page"></div></div></div>`;
}
function renderApp() {
  const app = $('#app');
  if (!app.querySelector('.shell:not(.boot)')) app.innerHTML = shellHTML(); // also replaces the server's skeleton
  const key = route.view === 'app' ? 'app' : 't-' + route.id;
  $$('.side nav a').forEach(a => a.classList.toggle('on', a.dataset.nav === key));
  const hs = boot.sponsors.find(s => s.placement === 'headline');
  $('#sideSpons').innerHTML = hs ? `<span class="tag acc" style="margin-bottom:6px">Headline partner</span><br><a href="${sponsorHref(hs)}" target="_blank" rel="sponsored noopener"><b>${esc(hs.name)}</b></a> · ${esc(hs.line)}` : '<b>Your name here.</b> Reach founders while they plan their runway and raise.';
  if (route.view === 'app') renderOverview(); else renderTool(route.id);
  placeGuide();
  refreshShell();
}
// Tool pages arrive with a server-rendered guide (method, example, questions). Show it under the tool it
// was written for; the tool's own heading is the page's h1 once the app is running.
function placeGuide() {
  const g = $('#guide'); if (!g) return;
  const main = $('#app .main');
  if (main && g.parentElement !== main) {
    main.appendChild(g);
    const h = g.querySelector('h1'); if (h) { const h2 = document.createElement('h2'); h2.id = h.id; h2.className = 'g-h'; h2.innerHTML = h.innerHTML; h.replaceWith(h2); }
  }
  g.hidden = !(route.view === 'tool' && route.id === g.dataset.tool);
}
function refreshShell() {
  const P = store.P;
  $('#wsName').textContent = or(P.name, 'Your startup'); $('#wsMeta').textContent = `${P.stage} · ${P.cur}`;
  $('#wsAv').textContent = or(P.name, 'Y')[0].toUpperCase();
  $('#sampleTag').hidden = !store.sample;
}
const sponsorHref = s => SERVER ? `/go/s/${s.id}` : s.url;

/* Overview */
function renderOverview() {
  const P = store.P;
  document.title = `${or(P.name, 'Workbench')} · Monthwick`;
  $('#crumbs').innerHTML = `<span>Workbench</span><i>/</i><b>Overview</b>`;
  $('#page').innerHTML = `
    <div id="ovBanner"></div>
    <div class="ph"><div><span class="eyebrow">Overview</span><h1 id="ovName"></h1><p id="ovOne"></p></div><div class="end"><button class="btn ghost" type="button" data-act="copy-pass">Copy passport link</button></div></div>
    <p class="say" id="ovSay"></p>
    <div class="tiles" id="ovTiles"></div>
    <div class="grid2">
      <section class="card"><div class="ch"><h2>Cash, next 24 months</h2><div class="end"><div class="seg" role="group" aria-label="Chart view"><button type="button" data-act="chart" data-mode="g" aria-pressed="${chartMode === 'g'}" class="${chartMode === 'g' ? 'on' : ''}">At your growth</button><button type="button" data-act="chart" data-mode="f" aria-pressed="${chartMode === 'f'}" class="${chartMode === 'f' ? 'on' : ''}">Flat revenue</button></div></div></div><div class="cb"><div id="chart" class="chart"></div><div class="legend"><span><i></i>Cash at the start of each month</span><span><i class="d"></i>Zero</span></div></div></section>
      <section class="card"><div class="ch"><h2>Next moves</h2><div class="end"><span class="mono small mut">Ranked from your numbers</span></div></div><div class="cb" id="ovMoves" style="padding-top:6px;padding-bottom:6px"></div><div id="ovSpons"></div></section>
    </div>
    <section class="card" style="margin-bottom:16px"><div class="ch"><h2>Your numbers</h2><div class="end"><span class="mono small mut">Shared by all 24 tools · saved in this browser</span></div></div><div class="cb"><div class="fgrid four">${CORE.map(k => pField(k, 'ov')).join('')}</div><details class="more"><summary>More: round, team and positioning</summary><div class="fgrid four">${MORE.map(k => pField(k, 'ov')).join('')}</div></details>${keepHTML()}</div></section>
    <div class="toolgrid" id="ovTools"></div>`;
  refreshOverview();
}
let chartMode = 'g';
function refreshOverview() {
  const P = store.P, m = store.m, v = verdict(P, m);
  $('#ovBanner').innerHTML = store.sample ? `<div class="banner"><span><b>These are sample numbers</b> for Counterly, a made-up startup. Put in your own to see your real runway.</span><span class="end"><button class="btn sm" type="button" data-act="start-own">Use my numbers</button></span></div>` : '';
  $('#ovName').innerHTML = `${esc(or(P.name, 'Your startup'))}<span class="tag">${esc(P.stage)}</span>${m.empty ? '' : `<span class="tag ${v.c}"><i></i>${esc(v.t)}</span>`}`;
  $('#ovOne').textContent = or(P.oneLiner, 'Add a one-liner under Edit numbers.');
  $('#ovSay').innerHTML = summary(P, m);
  $('#ovTiles').innerHTML = tilesHTML(P, m);
  $('#ovMoves').innerHTML = movesHTML(P, m);
  const hs = boot.sponsors.find(s => s.placement === 'headline');
  $('#ovSpons').innerHTML = hs ? sponsorLine(hs) : '';
  $('#ovTools').innerHTML = Object.entries(CATS).map(([c, n]) => `<section class="card"><div class="ch"><h2>${n}</h2></div>${TOOLS.filter(t => t.cat === c).map(t => { let v2 = ''; try { v2 = t.mini(P, m)[0]; } catch (e) {} return `<a href="${toolHref(t.id)}">${esc(t.short)}<span>${esc(v2)}</span></a>`; }).join('')}</section>`).join('');
  drawChart();
}
function drawChart() {
  const el = $('#chart'); if (!el) return;
  const P = store.P, m = store.m, W = el.clientWidth || 600, H = 300, N = 24;
  // No numbers yet: an empty frame with a way in, not a $0-to-$1 axis.
  if (m.empty) { el.innerHTML = `<div class="chart-empty"><svg viewBox="0 0 240 60" aria-hidden="true"><path d="M2 12C60 14 110 30 150 44s70 14 86 14" /></svg><p>Your cash, month by month, draws here once you add cash, spend and revenue.</p><button class="btn sm ghost" type="button" data-act="edit">Add my numbers</button></div>`; return; }
  const s = chartMode === 'g' ? m.s : sim(P, 0);
  const pts = s.pts.slice(0, N + 1).map(p => p.c);
  let lo = Math.min(0, ...pts), hi = Math.max(...pts, 1);
  const raw = (hi - lo) / 4, mag = 10 ** Math.max(0, Math.floor(Math.log10(raw || 1))), step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(v => v >= raw) || raw;
  lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
  const ticksN = Math.round((hi - lo) / step);
  const L = 58, R = 12, T = 14, B = 26, iw = W - L - R, ih = H - T - B;
  const X = i => L + i / N * iw, Y = v => T + (hi - v) / (hi - lo) * ih;
  const path = pts.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const area = `${path}L${X(N)},${Y(Math.max(lo, 0))}L${X(0)},${Y(Math.max(lo, 0))}Z`;
  const grid = Array.from({ length: ticksN + 1 }, (_, k) => lo + step * k).map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#f0f0f2"/><text x="${L - 8}" y="${Y(v) + 3.5}" text-anchor="end">${esc(money(v, true))}</text>`).join('');
  const every = W < 440 ? 12 : W < 640 ? 6 : 3;
  const xl = Array.from({ length: N / every + 1 }, (_, j) => `<text x="${X(j * every)}" y="${H - 6}" text-anchor="${j === 0 ? 'start' : j === N / every ? 'end' : 'middle'}">${esc(monL(j * every))}</text>`).join('');
  let marks = '';
  const zeroAt = s.zero;
  if (zeroAt !== null && zeroAt <= N) marks += `<line x1="${X(zeroAt)}" x2="${X(zeroAt)}" y1="${T}" y2="${T + ih}" stroke="#d42e1c" stroke-dasharray="3 3"/><circle cx="${X(zeroAt)}" cy="${Y(0)}" r="4.5" fill="#d42e1c" stroke="#fff" stroke-width="2"/><text class="lbl" x="${X(zeroAt) + (X(zeroAt) > W - 170 ? -8 : 8)}" y="${T + 12}" text-anchor="${X(zeroAt) > W - 170 ? 'end' : 'start'}" style="fill:#d42e1c">Zero cash · ${esc(fMon(addMo(zeroAt)))}</text>`;
  if (s.profit && s.profit <= N && (zeroAt === null || s.profit < zeroAt)) marks += `<circle cx="${X(s.profit)}" cy="${Y(pts[s.profit])}" r="4.5" fill="#0b7a4b" stroke="#fff" stroke-width="2"/><text class="lbl" x="${X(s.profit) + (X(s.profit) > W - 250 ? -8 : 8)}" y="${Y(pts[s.profit]) - 12}" text-anchor="${X(s.profit) > W - 250 ? 'end' : 'start'}" style="fill:#0b7a4b">Revenue passes spend · ${esc(fMon(calMon(s.profit)))}</text>`;
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cash balance over the next 24 months">${grid}<line x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}" stroke="#9a9ca3" stroke-dasharray="3 4"/><path d="${area}" fill="#0a0a0b" fill-opacity=".045"/><path d="${path}" fill="none" stroke="#0a0a0b" stroke-width="1.75" stroke-linejoin="round"/>${marks}${xl}</svg>`;
}

/* Tool page */
function sField(t, l) {
  const kind = l.t === 'text' || l.t === 'area' || l.t === 'sel' ? 'text' : 'num';
  const f = l.ex ? { ...l, ph: 'e.g. ' + l.ex } : l;
  return `<label class="f${l.w ? ' w' : ''}" for="s-${t.id}-${l.k}"><span>${l.l}</span>${inputHTML('s-' + t.id + '-' + l.k, `data-s="${l.k}" data-t="${t.id}" data-kind="${kind}"`, f, sVal(t, l))}</label>`;
}
const seenSponsors = new Set();
function sponsorLine(s) { if (!seenSponsors.has(s.id)) { seenSponsors.add(s.id); track('sponsor_view', String(s.id)); } return `<div class="sponsorline"><span class="tag acc">Sponsor</span><span><a class="s" href="${sponsorHref(s)}" target="_blank" rel="sponsored noopener">${esc(s.name)}</a> · ${esc(s.line)}</span></div>`; }
function toolSponsor(t) {
  const s = boot.sponsors.find(x => x.placement === 'tool:' + t.id) || boot.sponsors.find(x => x.placement === 'cat:' + t.cat);
  if (s) return sponsorLine(s);
  const left = foundingLeft();
  return `<div class="sponsorline"><span class="tag">Open slot</span><span>Reach founders who use ${esc(t.short.toLowerCase())}, ${left ? `$${FOUNDING_TIER.p} a month for founding sponsors (${left} of ${boot.founding.slots} left)` : `from $${CONFIG.tiers[0].p} a month`}.</span><a class="end" href="${SERVER ? '/sponsors' : '#sponsor'}">Sponsor this tool <span class="ar">→</span></a></div>`;
}
// A short paid review, offered only where a founder is looking at the numbers that worry them most.
const BOOK_TOOLS = new Set(['runway', 'alive', 'deck']);
const bookLine = place => boot.booking ? `<div class="bookline"><span>Need eyes on your numbers?</span><a href="${esc(boot.booking)}" target="_blank" rel="noopener" data-track="book" data-key="${esc(place)}">Book a 15-min review <span class="ar">→</span></a></div>` : '';
function renderTool(id) {
  const t = tool(id), i = TOOLS.indexOf(t), prev = TOOLS[(i - 1 + TOOLS.length) % TOOLS.length], next = TOOLS[(i + 1) % TOOLS.length];
  // Keep the server's search title for the tool this page was loaded for; other tools get a short one.
  document.title = id === firstTool.id ? firstTool.title : `${t.name} · Monthwick`;
  $('#crumbs').innerHTML = `<a href="${appHref}">Workbench</a><i>/</i><span>${CATS[t.cat]}</span><i>/</i><b>${esc(t.name)}</b>`;
  const hasIn = t.f.length || (t.l && t.l.length);
  $('#page').innerHTML = `
    <div class="ph"><div><span class="eyebrow">${CATS[t.cat]} · ${t.n} / 24</span><h1>${esc(t.name)}</h1><p>${esc(t.desc)}</p></div><div class="end"><a class="btn sm ghost" href="${toolHref(prev.id)}" aria-label="Previous tool: ${esc(prev.name)}">←</a><a class="btn sm ghost" href="${toolHref(next.id)}">Next: ${esc(next.short)} <span class="ar">→</span></a></div></div>
    ${store.sample && t.f.length ? `<div class="banner"><span><b>Sample numbers.</b> Change any field and the tool updates. Your numbers are shared with every tool.</span><span class="end"><button class="btn sm" type="button" data-act="start-own">Use my numbers</button></span></div>` : ''}
    <div class="${hasIn ? 'toolpage' : ''}">
      ${hasIn ? `<section class="card inputs"><div class="ch"><h2>Inputs</h2></div><div class="cb">
        ${t.f.length ? `<h3>Your numbers</h3><div class="fgrid">${t.f.map(k => pField(k, 'tp')).join('')}</div><p class="shared"><i></i>Shared with every tool</p>` : ''}
        ${t.l && t.l.length ? `<h3>${t.f.length ? 'This tool' : 'Settings'}</h3><div class="fgrid">${t.l.map(l => sField(t, l)).join('')}</div>` : ''}
      </div></section>` : ''}
      <section class="card out"><div id="toolOut"></div>${BOOK_TOOLS.has(t.id) ? bookLine('tool-' + t.id) : ''}${toolSponsor(t)}</section>
    </div>
    <div class="related">${TOOLS.filter(x => x.cat === t.cat && x.id !== t.id).map(x => `<a href="${toolHref(x.id)}">${esc(x.short)}<span>${esc((() => { try { return x.mini(store.P, store.m)[0]; } catch (e) { return ''; } })())}</span></a>`).join('')}</div>
    ${hasIn ? `<button class="peek" type="button" data-act="peek" aria-label="Jump to the result"><span class="pk-l">Result</span><b id="peekV">–</b><span class="pk-s" id="peekS"></span><span class="ar dn">→</span></button>` : ''}`;
  watchPeek();
  refreshTool();
}
/* On phones the inputs come first and the result sits below them. While the result is still below the
   screen, a small bar at the bottom shows its headline figure live, and a tap scrolls down to it. */
let peekIO = null;
function watchPeek() {
  peekIO?.disconnect(); peekIO = null;
  const pk = $('.peek'), out = $('#toolOut')?.closest('section');
  if (!pk || !out || !('IntersectionObserver' in window)) return;
  peekIO = new IntersectionObserver(([e]) => pk.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top > 0), { rootMargin: '0px 0px -25% 0px' });
  peekIO.observe(out);
}
function refreshTool() {
  const t = tool(route.id); if (!t) return;
  const out = $('#toolOut'); if (!out) return;
  const y = window.scrollY;
  out.innerHTML = t.out(store.P, store.m);
  if (Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y);
  if ($('#peekV')) { let mi = ['–', '']; try { mi = t.mini(store.P, store.m) || mi; } catch (e) {} $('#peekV').textContent = mi[0] ?? '–'; $('#peekS').textContent = mi[1] ?? ''; }
}

/* ---------- Data changes ---------- */
function syncInputs() {
  for (const el of $$('[data-p]')) {
    if (el === document.activeElement) continue;
    const k = el.dataset.p, f = F[k];
    const v = f.t === 'sel' || f.t === 'text' ? String(store.P[k] ?? '') : fmtIn(store.P[k], f.t);
    if (el.value !== v) el.value = v;
  }
}
function refresh(full) {
  store.recompute();
  if (route.view === 'app' || route.view === 'tool') {
    if (full) { renderApp(); return; }
    refreshShell();
    if (route.view === 'app') refreshOverview(); else refreshTool();
    syncInputs();
  } else {
    renderInstrument(false); renderBurn(); renderBento(); renderIndex(); renderWindow(); renderPassDemo();
  }
  if ($('#sheet')) syncInputs();
}
let saveT;
function changed(full) { clearTimeout(saveT); saveT = setTimeout(() => store.save(), 250); refresh(full); }

// First edit while the sample is showing: drop the sample text from the field
// and keep only what the person typed, so no sample content becomes their data.
function dropSample(e) {
  const el = e.target;
  if (!store.sample || el.tagName === 'SELECT' || el.type === 'range' || el.type === 'checkbox') return;
  const typed = String(e.inputType || '').startsWith('insert') ? (e.data ?? e.dataTransfer?.getData('text') ?? '') : '';
  el.value = typed;
}
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.p || el.dataset.s) dropSample(e);
  if (el.dataset.p) {
    const k = el.dataset.p, v = readField(el), fresh = store.own();
    store.P[k] = v;
    if (fresh) { toast('Sample cleared. These are your own numbers now.'); keepFocus(el, () => changed(true)); if (route.view === 'landing') renderInstrument(true); }
    else changed(k === 'cur');
    if (k === 'cur' && $('#sheet')) openSheet();
    if (k === 'cur') renderInstrument(true);
  } else if (el.dataset.s) {
    const id = el.dataset.t || route.id; if (!id) return;
    const fresh = store.own();
    const st = store.S[id] = store.S[id] || {};
    st[el.dataset.s] = el.type === 'range' ? num(el.value) : readField(el);
    if (el.type === 'range') { const b = el.parentElement.querySelector('b'); if (b) b.textContent = el.value; }
    if (fresh) { toast('Sample cleared. These are your own numbers now.'); keepFocus(el, () => changed(true)); }
    else changed(false);
  }
});
document.addEventListener('change', e => { if (e.target.dataset.p && F[e.target.dataset.p].t !== 'sel') syncInputsSoon(); });
document.addEventListener('focusout', e => { if (e.target.dataset?.p) setTimeout(syncInputs, 0); });
/** Re-render, then put the caret back in the field the person was typing in (same id after the re-render). */
function keepFocus(el, fn) {
  const id = el.id, pos = el.selectionStart;
  fn();
  const n = id && document.getElementById(id);
  if (n && n !== el) { n.focus({ preventScroll: true }); try { if (pos != null) n.setSelectionRange(pos, pos); } catch (e) { /* number and range inputs have no caret */ } }
}
function syncInputsSoon() { setTimeout(syncInputs, 0); }

/* ---------- Clicks ---------- */
document.addEventListener('click', async e => {
  const a = e.target.closest('a');
  const tr = e.target.closest('[data-track]'); if (tr) track(tr.dataset.track, tr.dataset.key || '');
  const act = e.target.closest('[data-act]');
  if (act) { await onAct(act.dataset.act, act, e); return; }
  const dt = e.target.closest('button[data-tool]'); if (dt) { go(toolHref(dt.dataset.tool)); return; }
  if (a && !a.target && !e.metaKey && !e.ctrlKey && !e.shiftKey && a.origin === location.origin) {
    const href = a.getAttribute('href') || '';
    if (SERVER && href.startsWith('/') && !href.startsWith('/go/') && !href.startsWith('/p/') && !href.startsWith('/admin')) { e.preventDefault(); go(href); }
    $('#nav')?.classList.remove('open');
  }
  if (document.body.classList.contains('side-open') && !e.target.closest('.side') && !e.target.closest('[data-act="side-open"]')) document.body.classList.remove('side-open');
});
async function onAct(act, el, e) {
  const P = store.P, m = store.m;
  switch (act) {
    case 'palette': openPalette(); break;
    case 'share-wick': openShare(); break;
    case 'menu': { const n = $('#nav'); n.classList.toggle('open'); el.setAttribute('aria-expanded', n.classList.contains('open')); break; }
    case 'inst-sample': store.loadSample(); track('sample'); renderInstrument(true); refresh(); toast('Sample numbers loaded'); break;
    case 'inst-clear': store.clear(); renderInstrument(true); refresh(); $('#inst [data-p="cash"]').focus(); break;
    case 'copy': copyText($('#' + el.dataset.id).textContent); break;
    case 'copytext': copyText(el.dataset.text); if (route.id === 'passport' || el.closest('.shortlink')) track('passport_copy'); break;
    case 'tick': { store.own(); const t = el.dataset.t, st = store.S[t] = store.S[t] || {}; st.done = st.done || {}; st.done[el.dataset.k] = el.checked; changed(false); break; }
    case 'crm-add': {
      const n = $('#crmN').value.trim(); if (!n) { $('#crmN').focus(); return; }
      store.own(); store.S.crm = store.S.crm || { deals: [] }; store.S.crm.deals = store.S.crm.deals || [];
      store.S.crm.deals.push({ n, v: num($('#crmV').value), st: 0, x: $('#crmX').value.trim() }); changed(false); toast('Deal added'); break;
    }
    case 'crm-mv': { const d = store.S.crm.deals[+el.dataset.i]; d.st = clamp(d.st + +el.dataset.d, 0, 4); changed(false); break; }
    case 'crm-del': store.S.crm.deals.splice(+el.dataset.i, 1); changed(false); break;
    case 'use-one': { const t = el.dataset.text; store.own(); store.P.oneLiner = t; changed(true); } toast('One-liner saved to your profile'); break;
    case 'pulse-save': { store.own(); const q = store.S.pulse = store.S.pulse || {}; q.hist = q.hist || []; const { pulseScore } = await import('./core.js'); const d = new Date().toISOString().slice(0, 10); q.hist = q.hist.filter(x => x.d !== d); q.hist.push({ d, v: pulseScore(q) }); changed(false); toast('Check-in saved'); break; }
    case 'preview': showPassportView(null, passData(P, m)); break;
    case 'card': { const url = await drawCard(passData(P, m)); const pub = LS.get('pass', null); $('#cardOut').innerHTML = `<img src="${url}" alt="Passport card image" style="width:100%;border:1px solid var(--line);border-radius:8px"><p class="mut small" style="margin-top:8px">${SERVER ? `<a class="link" href="${url}" download="${esc(slugish(P.name) || 'passport')}-passport.png">Download PNG</a> · ` : ''}Right-click or long-press the image to save it.${pub?.slug ? ' Your published link already shows this card when shared.' : ''}</p>`; break; }
    case 'publish': await publishPassport(el); break;
    case 'edit': openSheet(); break;
    case 'copy-pass': copyText(passportUrl(passData(P, m))); track('passport_copy'); break;
    case 'start-own': store.clear(); refresh(true); openSheet(); break;
    case 'peek': { const out = $('#toolOut')?.closest('section'); if (out) scrollToEl(out); break; }
    case 'sample-load': store.loadSample(); refresh(true); closeLayer(); toast('Sample numbers loaded'); break;
    case 'clear': if (confirmClear()) { store.clear(); refresh(true); openSheet(); } break;
    case 'close': closeLayer(); break;
    case 'backup': downloadBackup(); break;
    case 'restore': pickBackup(); break;
    case 'device-link': copyText(deviceLink(SERVER ? location.origin + '/app' : location.href.split('#')[0])); toast('Link copied. Open it on your other device.'); break;
    case 'side-open': document.body.classList.add('side-open'); break;
    case 'chart': chartMode = el.dataset.mode; $$('[data-act="chart"]').forEach(b => { b.classList.toggle('on', b === el); b.setAttribute('aria-pressed', String(b === el)); }); drawChart(); break;
    case 'pick-tier': { const f = $('#fSponsor'); if (!f) return; const map = { tool: 0, cat: 1, headline: 2, founding: 4 }; f.topic.selectedIndex = map[el.dataset.tier] ?? 3; scrollToEl(f); setTimeout(() => f.name.focus({ preventScroll: true }), 400); break; }
    case 'pview-close': closePview(); break;
  }
}
/* Keeping the numbers: they live in this browser only, so offer a file and a link to carry them elsewhere. */
function keepHTML() {
  return `<div class="keep"><div><b>Saved in this browser only</b><p class="mut small">Clearing browser data deletes them. Keep a copy, or open them on another device. No account needed.</p></div><div class="keep-acts"><button class="btn ghost sm" type="button" data-act="backup">Download a backup</button><button class="btn ghost sm" type="button" data-act="restore">Restore a backup</button><button class="btn ghost sm" type="button" data-act="device-link" title="Anyone with this link can see these numbers. Send it only to yourself.">Copy a link for another device</button></div></div>`;
}
function downloadBackup() {
  const name = (store.P.name || 'startup').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'startup';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(backupData(), null, 2)], { type: 'application/json' }));
  a.download = `monthwick-${name}-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('Backup downloaded');
}
function useBackup(b, from) {
  if (!b) { toast(`That ${from} is not a Monthwick backup`); return false; }
  let ok = true;
  try { ok = window.confirm(`Replace the numbers in this browser with ${b.p.name ? `the ones for ${b.p.name}` : `the ones in this ${from}`}?`); } catch (e) {}
  if (!ok) return false;
  store.apply(b); refresh(true); toast('Numbers restored');
  return true;
}
function pickBackup() {
  const i = document.createElement('input');
  i.type = 'file'; i.accept = 'application/json,.json';
  i.addEventListener('change', async () => {
    const f = i.files?.[0]; if (!f) return;
    let o = null; try { o = f.size < 2_000_000 ? JSON.parse(await f.text()) : null; } catch (e) {}
    if (useBackup(readBackup(o), 'file')) closeLayer();
  });
  i.click();
}
/** A link from "Copy a link for another device": take its numbers once, then drop it from the address bar. */
function takeDeviceLink() {
  if (!location.hash.startsWith('#restore=')) return;
  const b = readDeviceLink(location.hash);
  history.replaceState(null, '', location.pathname + location.search + (SERVER ? '' : '#app'));
  setTimeout(() => useBackup(b, 'link'), 300);
}

const confirmClear = () => { try { return window.confirm('Clear all your numbers, deals and check-ins from this browser?'); } catch (e) { return true; } };

/* Passport publishing (server only) */
async function publishPassport(btn) {
  const d = passData(store.P, store.m), pub = LS.get('pass', null);
  btn.disabled = true;
  try {
    if (pub?.slug) { await api(`/api/passports/${pub.slug}`, { method: 'PUT', body: { editKey: pub.editKey, data: d } }); toast('Live passport updated'); }
    else { const r = await api('/api/passports', { body: { data: d } }); LS.set('pass', { slug: r.slug, editKey: r.editKey }); track('passport_publish'); track('publish_by', currentSource()); toast('Published. Your short link is ready.'); }
    refreshTool();
  } catch (e) { btn.disabled = false; toast(e.message === 'offline' ? 'Publishing needs the live site' : e.message); }
}

/* ---------- Layers: palette, sheet, passport view ---------- */
function closeLayer() { const l = $('#layer'); if (!l.firstChild) return; lock(false); const s = l.firstElementChild; s.classList.remove('on'); setTimeout(() => { l.innerHTML = ''; }, 140); if (lastFocus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} lastFocus = null; } }
let lastFocus = null;
function openSheet() {
  lastFocus = document.activeElement; lock(true);
  $('#layer').innerHTML = `<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sheetH"><div class="body"><div class="sh"><h2 id="sheetH">Your numbers</h2><div class="end"><button class="x" type="button" data-act="close" aria-label="Close">${ICON.x}</button></div></div>
    <div class="sb"><p class="mut small">Every tool reads these. They are saved in this browser and never leave it unless you publish a passport.</p><div class="fgrid">${CORE.map(k => pField(k, 'e')).join('')}</div><details><summary>Round, team and positioning</summary><div class="fgrid">${MORE.map(k => pField(k, 'e')).join('')}</div></details>${keepHTML()}</div>
    <div class="sf"><button class="btn" type="button" data-act="close">Done</button><button class="btn ghost" type="button" data-act="sample-load">Load sample</button><button class="btn quiet" type="button" data-act="clear" style="margin-left:auto">Clear all</button></div></div></div>`;
  const s = $('#sheet'); requestAnimationFrame(() => s.classList.add('on'));
  s.addEventListener('click', e => { if (e.target === s) closeLayer(); });
  setTimeout(() => { const f = s.querySelector(store.P.name ? '[data-p="cash"]' : '[data-p="name"]'); f && f.focus(); }, 60);
}
function palItems() {
  const P = store.P, m = store.m, items = [];
  items.push({ g: 'Go to', t: 'Workbench overview', s: 'Verdict, runway, next moves', ic: 'OV', run: () => go(appHref) });
  TOOLS.forEach(t => { let v = ''; try { v = t.mini(P, m)[0]; } catch (e) {} items.push({ g: CATS[t.cat], t: t.name, s: t.desc, k: t.k + ' ' + t.short, ic: t.n, v, run: () => go(toolHref(t.id)) }); });
  items.push({ g: 'Actions', t: 'Edit your numbers', s: 'Cash, spend, revenue and more', ic: '⌘', run: () => openSheet() });
  items.push({ g: 'Actions', t: 'Copy passport link', s: 'One link with the numbers you choose', ic: '↗', run: () => { copyText(passportUrl(passData(P, m))); track('passport_copy'); } });
  items.push({ g: 'Actions', t: 'Load sample numbers', s: 'Counterly, a made-up pre-seed startup', ic: '↺', run: () => { store.loadSample(); refresh(true); toast('Sample numbers loaded'); } });
  items.push({ g: 'Site', t: 'Sponsor a tool', s: `From $${CONFIG.tiers[0].p} a month`, ic: '$', run: () => go(SERVER ? '/sponsors' : '#sponsor') });
  items.push({ g: 'Site', t: 'Work with us', s: 'Fundraise prep, runway rescue, launch week', ic: '→', run: () => go(SERVER ? '/work' : '#work') });
  return items;
}
function openPalette() {
  if ($('#pal')) return;
  lastFocus = document.activeElement; track('palette'); lock(true);
  const all = palItems(); let list = all, sel = 0;
  $('#layer').innerHTML = `<div class="scrim" id="pal"><div class="pal" role="dialog" aria-modal="true" aria-label="Search tools and actions"><div class="q">${ICON.search}<input id="palQ" placeholder="Search 24 tools and actions" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="palList"><span class="kbd">esc</span></div><div class="list" id="palList" role="listbox"></div><div class="ft"><span><span class="kbd">↑</span><span class="kbd">↓</span>move</span><span><span class="kbd">↵</span>open</span><span><span class="kbd">esc</span>close</span></div></div></div>`;
  const sc = $('#pal'), q = $('#palQ'), box = $('#palList');
  const draw = () => {
    if (!list.length) { box.innerHTML = `<div class="none">Nothing matches “${esc(q.value)}”. Try runway, SAFE or investor update.</div>`; return; }
    let g = '', h = '';
    list.forEach((it, i) => { if (it.g !== g) { g = it.g; h += `<div class="gh">${esc(g)}</div>`; } h += `<div class="it${i === sel ? ' on' : ''}" role="option" aria-selected="${i === sel}" data-i="${i}"><span class="ic">${esc(it.ic)}</span><div style="min-width:0;display:grid"><span>${esc(it.t)}</span><small>${esc(it.s)}</small></div>${it.v ? `<span class="v">${esc(it.v)}</span>` : ''}</div>`; });
    box.innerHTML = h;
    const on = box.querySelector('.it.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  const filter = () => {
    const s = q.value.trim().toLowerCase();
    if (!s) list = all;
    else {
      const words = s.split(/\s+/);
      list = all.map(it => { const hay = (it.t + ' ' + (it.k || '') + ' ' + it.s + ' ' + it.g).toLowerCase(); if (!words.every(w => hay.includes(w))) return null; return { it, sc: (it.t.toLowerCase().startsWith(s) ? 3 : 0) + (it.t.toLowerCase().includes(s) ? 2 : 0) + ((it.k || '').includes(s) ? 1 : 0) }; }).filter(Boolean).sort((a, b) => b.sc - a.sc).map(x => x.it);
    }
    sel = 0; draw();
  };
  const run = i => { const it = list[i]; if (!it) return; closeLayer(); setTimeout(() => it.run(), 10); };
  q.addEventListener('input', filter);
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(list.length - 1, sel + 1); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
  });
  box.addEventListener('click', e => { const it = e.target.closest('.it'); if (it) run(+it.dataset.i); });
  box.addEventListener('mousemove', e => { const it = e.target.closest('.it'); if (it && +it.dataset.i !== sel) { sel = +it.dataset.i; box.querySelectorAll('.it').forEach(x => x.classList.toggle('on', +x.dataset.i === sel)); } });
  sc.addEventListener('mousedown', e => { if (e.target === sc) closeLayer(); });
  draw(); requestAnimationFrame(() => sc.classList.add('on')); q.focus();
}
function showPassportView(raw, data) {
  let d = data;
  if (!d) { try { d = b64d(raw); } catch (e) { toast('That passport link is broken'); return; } }
  const own = !!data;
  const pv = document.createElement('div'); pv.className = 'pview'; pv.id = 'pview'; pv.setAttribute('role', 'dialog'); pv.setAttribute('aria-modal', 'true'); pv.setAttribute('aria-label', 'Startup passport');
  pv.innerHTML = `<div class="inner"><div class="row"><a class="brand" href="${homeHref}" data-act="pview-close">${MARK}Monthwick</a><button class="x" type="button" data-act="pview-close" aria-label="Close">${ICON.x}</button></div>${passCard(d)}<div class="panel cta"><h3>${own ? 'This is what investors see.' : 'Founders: make yours in sixty seconds.'}</h3><p>Monthwick is a free founder workbench: runway, default alive, round planning, outreach and a passport like this one. No sign-up. Your numbers stay in your browser.</p><button class="btn acc" type="button" data-act="pview-close" data-goto="${own ? 'back' : 'passport'}">${own ? 'Back to my passport' : 'Build my passport, free'} <span class="ar">→</span></button></div></div>`;
  document.body.appendChild(pv); document.body.style.overflow = 'hidden'; lock(true);
  pv.querySelector('.btn.acc').addEventListener('click', ev => { if (ev.currentTarget.dataset.goto === 'passport') { closePview(); go(toolHref('passport')); } });
}
function closePview() {
  const pv = $('#pview'); if (!pv) return; pv.remove(); document.body.style.overflow = ''; lock(false);
  if (location.hash.startsWith('#p=')) history.replaceState(null, '', location.pathname + location.search);
}

/* ---------- Keyboard ---------- */
document.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#pal') ? closeLayer() : openPalette(); return; }
  if (e.key === '/' && !typing && !$('#pal')) { e.preventDefault(); openPalette(); return; }
  if (e.key === 'Escape') { if ($('#pview')) closePview(); else if ($('#layer').firstChild) closeLayer(); else document.body.classList.remove('side-open'); }
  if (e.key === 'Enter' && e.target.matches?.('#crmN, #crmV, #crmX')) onAct('crm-add', e.target, e);
});

/* ---------- Boot ---------- */
async function loadBoot() {
  if (!SERVER) return;
  try { const b = await api('/api/boot'); boot = { ...boot, ...b }; } catch (e) {}
  if (document.documentElement.dataset.contact) boot.contact = document.documentElement.dataset.contact;
}
function init() {
  store.recompute();
  takeDeviceLink();
  // Another tab saved: take its numbers so this one never writes older ones back over them.
  addEventListener('storage', e => {
    if (e.key && !/^mw\.(p|s|sample)$/.test(e.key)) return;
    clearTimeout(saveT); store.reload();
    // Redraw everything unless someone is typing in this tab right now; then leave their field alone.
    const typing = document.hasFocus() && !document.hidden && document.activeElement?.matches?.('input, textarea, select');
    if (!typing) document.activeElement?.blur?.();
    refresh(!typing);
  });
  $$('[data-kbd]').forEach(k => k.textContent = isMac ? '⌘K' : 'Ctrl K');
  if ($('#yr')) $('#yr').textContent = new Date().getFullYear();
  if (SERVER) {
    $$('[data-server-only]').forEach(el => { el.hidden = false; });
    $$('a[data-app]').forEach(a => a.setAttribute('href', appHref));
    $$('a[data-tool]').forEach(a => a.setAttribute('href', toolHref(a.dataset.tool)));
    $$('a[data-home]').forEach(a => a.setAttribute('href', homeHref));
  }
  const nav = $('#nav');
  if (nav) addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 8), { passive: true });
  addEventListener('hashchange', navigate);
  addEventListener('popstate', navigate);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (route.view === 'app') drawChart(); if (route.view === 'landing') renderRuler(); }, 120); });
  $('#letterForm')?.addEventListener('submit', e => { e.preventDefault(); submitLetter(e.target); });
  document.addEventListener('submit', e => { if (e.target.id === 'fSponsor') { e.preventDefault(); submitLead(e.target, 'sponsor'); } if (e.target.id === 'fWork') { e.preventDefault(); submitLead(e.target, 'client'); } });
  if (SERVER) arrival(track); // before the first render, so the first tool open is credited to the right channel
  render(false);
  initMotion();
  if (SERVER) initVisitor();
  const footMail = () => { const f = $('#footMail'); if (f) f.innerHTML = `<a href="mailto:${esc(boot.contact)}">${esc(boot.contact)}</a>`; };
  loadBoot().then(() => {
    footMail();
    if (route.view === 'landing' || route.view === 'pass') { renderTiers(); renderStats(); } else renderApp();
    const svc = $('#work .svc'); if (svc && boot.booking && !$('#work .bookline')) svc.insertAdjacentHTML('afterend', bookLine('work'));
  });
  footMail();
}
init();
