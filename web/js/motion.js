// Motion: smooth scrolling, reveal on scroll, the hero candle, the floating nav and small touches.
// All of it is decoration. The page works the same without this file, and visitors whose system
// asks for reduced motion get a still page (no smooth scroll, no reveals, a still candle).
import Lenis from './vendor/lenis.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => RM.matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let lenis = null;

export function initMotion() {
  if (!reduced()) {
    document.documentElement.classList.add('mr');
    lenis = new Lenis({ autoRaf: true, lerp: 0.1, wheelMultiplier: 0.9, allowNestedScroll: true, prevent: n => n.id === 'layer' || n.classList?.contains('pview') });
  }
  reveal(); navMotion(); marquee(); spotlight(); passStage(); parallax(); wickInit(); burnInit();
  setTimeout(() => document.querySelectorAll('.intro:not([data-r]):not([data-rv]):not([data-io])').forEach(el => el.classList.remove('intro')), 3200);
}

/* ---------- Scrolling helpers used by the router ---------- */
export function scrollToEl(el) {
  if (lenis) lenis.scrollTo(el, { offset: -88, duration: 1.15 });
  else el.scrollIntoView();
}
export function scrollTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}
/** Freeze page scrolling while a dialog is open. */
export function lock(on) { if (lenis) on ? lenis.stop() : lenis.start(); }

/** Swap views with a cross-fade where the browser supports it. */
export function swap(fn) {
  if (reduced() || !document.startViewTransition) return fn();
  try { document.startViewTransition(fn); } catch (e) { fn(); }
}

/** Replay a short "value changed" animation on an element. */
export function bump(el, cls = 'bump') {
  if (!el || reduced()) return;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
}

/** Stagger the children of a freshly rendered page in. */
export function enter(el) {
  if (!el || reduced()) return;
  el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter');
  clearTimeout(el._enterT); el._enterT = setTimeout(() => el.classList.remove('enter'), 900);
}

/* ---------- Reveal on scroll ---------- */
// [data-r]: the element fades up. [data-rv]: its children fade up one after another.
// [data-io]: only gets .in, for effects styled in CSS. Elements with .intro lose it once their entrance has played,
// so content that re-renders on every keystroke does not animate again.
function reveal() {
  const els = document.querySelectorAll('[data-r], [data-rv], [data-io]');
  if (reduced() || !('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('seen')); return; }
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.classList.add('seen'); io.unobserve(el);
    if (el.classList.contains('intro')) setTimeout(() => el.classList.remove('intro'), 2600);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  els.forEach(el => io.observe(el));
}

/* ---------- Nav: hover highlight and the section you are reading ---------- */
function navMotion() {
  const nav = document.getElementById('nav'), list = nav?.querySelector('nav');
  if (!list) return;
  const links = [...list.querySelectorAll('a')];
  const hl = document.createElement('i'); hl.className = 'nav-hl'; hl.setAttribute('aria-hidden', 'true'); list.prepend(hl);
  links.forEach(a => a.addEventListener('pointerenter', () => {
    const first = !hl.classList.contains('on') && !hl.style.width;
    if (first) hl.style.transition = 'none';
    hl.style.width = a.offsetWidth + 'px'; hl.style.transform = `translateX(${a.offsetLeft}px)`;
    if (first) { void hl.offsetWidth; hl.style.transition = ''; }
    hl.classList.add('on');
  }));
  list.addEventListener('pointerleave', () => hl.classList.remove('on'));
  const byId = new Map(links.map(a => [a.getAttribute('href').replace(/^.*#/, ''), a]));
  const io = new IntersectionObserver(es => es.forEach(e => byId.get(e.target.id)?.classList.toggle('on', e.isIntersecting)), { rootMargin: '-45% 0px -50% 0px' });
  byId.forEach((a, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

/* ---------- Sources marquee: the list is doubled so it loops without a seam ---------- */
function marquee() {
  document.querySelectorAll('.marq-t').forEach(t => {
    if (t.dataset.dup) return;
    t.dataset.dup = '1';
    const copy = t.cloneNode(true);
    [...copy.children].forEach(c => { c.setAttribute('aria-hidden', 'true'); t.appendChild(c); });
  });
}

/* ---------- Cursor light on card borders ---------- */
function spotlight() {
  if (!fine) return;
  let raf = 0, ev = null;
  document.addEventListener('pointermove', e => {
    ev = e;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const el = ev.target.closest?.('.spot');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (ev.clientX - r.left).toFixed(0) + 'px');
      el.style.setProperty('--my', (ev.clientY - r.top).toFixed(0) + 'px');
    });
  }, { passive: true });
}

/* ---------- Passport: the card tilts toward the cursor ---------- */
function passStage() {
  const st = document.getElementById('pstage'), tilt = document.getElementById('ptilt');
  if (!st || !tilt || !fine || reduced()) return;
  st.addEventListener('pointermove', e => {
    const r = tilt.getBoundingClientRect();
    const x = clamp((e.clientX - r.left) / r.width, 0, 1) - 0.5, y = clamp((e.clientY - r.top) / r.height, 0, 1) - 0.5;
    tilt.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
    tilt.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
    tilt.style.setProperty('--sx', ((x + 0.5) * 100).toFixed(1) + '%');
    tilt.style.setProperty('--sy', ((y + 0.5) * 100).toFixed(1) + '%');
    tilt.classList.add('on');
  });
  st.addEventListener('pointerleave', () => { tilt.classList.remove('on'); tilt.style.setProperty('--rx', '0deg'); tilt.style.setProperty('--ry', '0deg'); });
}

/* ---------- Parallax: [data-px] gets --p from -1 (below centre) to 1 (above) ---------- */
function parallax() {
  const els = [...document.querySelectorAll('[data-px]')];
  if (!els.length || reduced()) return;
  let raf = 0;
  const update = () => {
    raf = 0;
    const vh = innerHeight;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      el.style.setProperty('--p', clamp(((r.top + r.height / 2) - vh / 2) / vh, -1, 1).toFixed(3));
    }
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  update();
}

/* ---------- The burn row ----------
   One candle per month of runway. They go out left to right as the row crosses the screen;
   the readout under it says which month you are in and what that month is for. */
const B = { info: null, k: -1, ready: false };
export function burnInfo(info) { B.info = info; B.k = -1; burnDraw(); }
function burnProgress() {
  const box = document.getElementById('months');
  if (!box) return 0;
  if (reduced()) return B.info && B.info.raiseAt > 0 ? B.info.raiseAt / B.info.n : 0;
  const r = box.getBoundingClientRect(), vh = innerHeight;
  return clamp((vh * 0.82 - r.top) / (vh * 0.56), 0, 1);
}
function burnDraw() {
  const box = document.getElementById('months'), read = document.getElementById('burnRead'), d = B.info;
  if (!box || !read || !d) return;
  const k = d.burning ? Math.round(burnProgress() * d.n) : 0;
  if (k === B.k) return;
  B.k = k;
  [...box.children].forEach((el, i) => el.classList.toggle('out', i < k));
  let b, s, c = '';
  if (d.empty) { b = 'Add your numbers'; s = 'Type cash, spend and revenue above and this row becomes your months.'; }
  else if (!d.burning) { b = 'Not burning'; s = 'Revenue covers spend, so no candle goes out. You raise when it suits you.'; c = 'alive'; }
  else if (k >= d.n) { b = `Zero cash · ${d.zero}`; s = d.alive ? `That is where flat revenue ends. At ${d.growth} monthly growth you reach profit in ${d.profit} first: default alive.` : `At ${d.growth} monthly growth the cash runs out before revenue catches spend. Change one number above and the row grows.`; c = d.alive ? 'alive' : 'dead'; }
  else if (d.raiseAt >= 0 && k > d.raiseAt) { b = `Month ${k} of ${d.n}${d.more ? '+' : ''} · raising`; s = `A seed round takes about 142 days. Every candle from here on is one you meant to spend closing it.`; c = 'acc'; }
  else if (d.raiseAt >= 0 && k === d.raiseAt) { b = `Start raising · ${d.start}`; s = 'This is the day. 142 days for the round, three months of cushion, counted back from zero.'; c = 'acc'; }
  else { b = k === 0 ? `${d.n}${d.more ? '+' : ''} months of wick` : `Month ${k} of ${d.n}${d.more ? '+' : ''} · building`; s = d.raiseAt > 0 ? `Time to build. The raise has to start by ${d.start}.` : 'Time to build.'; }
  read.className = 'burn-read ' + c;
  read.innerHTML = `<b>${b}</b><span>${s}</span>`;
}
function burnInit() {
  if (!document.getElementById('months')) return;
  let raf = 0;
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; burnDraw(); }); }, { passive: true });
  addEventListener('resize', () => { B.k = -1; burnDraw(); });
  burnDraw();
}

/* ---------- The wick ----------
   A candle drawn in dots, as tall as the runway typed into the hero (24 months fills the scale).
   It shrinks and grows as the numbers change; the flame flickers and leans away from the cursor. */
const MAXMO = 24, INK = '#0a0a0b';
const W = { cv: null, ctx: null, w: 0, h: 0, dpr: 1, bg: null, cur: 0, target: 12, state: 'empty', on: false, seen: false, lean: 0, leanT: 0, t0: 0, last: 0, tagTop: null, data: null };

export function wick(d) {
  W.data = d;
  W.target = d.empty ? 12 : Math.min(MAXMO, Math.max(0, d.months === Infinity ? MAXMO : d.months));
  W.state = d.empty ? 'empty' : d.state;
  if (reduced()) W.cur = W.target;
  const tag = document.getElementById('wickTag');
  if (tag) {
    const b = d.empty ? 'Add numbers' : d.months === Infinity ? 'Not burning' : d.months.toFixed(1);
    tag.className = 'wick-tag ' + W.state;
    tag.innerHTML = `<b>${b}</b>${d.empty || d.months === Infinity ? '' : '<span>months of wick</span>'}<small>${d.sub}</small>`;
  }
  if (W.ctx && (reduced() || !W.on)) frame(performance.now());
}

function wickInit() {
  const cv = document.getElementById('wick');
  if (!cv || !cv.getContext) return;
  W.cv = cv; W.ctx = cv.getContext('2d'); W.t0 = performance.now();
  if (reduced()) W.cur = W.target;
  const size = () => {
    const r = cv.getBoundingClientRect();
    if (!r.width) return;
    W.dpr = Math.min(2, devicePixelRatio || 1); W.w = r.width; W.h = r.height;
    cv.width = Math.round(r.width * W.dpr); cv.height = Math.round(r.height * W.dpr);
    drawBg(); frame(performance.now());
  };
  new ResizeObserver(size).observe(cv);
  document.fonts?.ready.then(size);
  new IntersectionObserver(es => { W.vis = es[0].isIntersecting; if (W.vis && !W.seen) { W.seen = true; W.last = performance.now() + 350; } loop(); }).observe(cv);
  document.addEventListener('visibilitychange', loop);
  if (fine) addEventListener('pointermove', e => {
    if (!W.vis) return;
    const r = cv.getBoundingClientRect();
    const dx = e.clientX - (r.left + geo().cx), dy = e.clientY - (r.top + r.height * 0.45), d = Math.hypot(dx, dy);
    W.leanT = d < 460 ? -Math.sign(dx) * (1 - d / 460) * 9 : 0;
  }, { passive: true });
}

function loop() {
  const go = W.vis && !document.hidden && !reduced();
  if (go && !W.on) { W.on = true; W.last = Math.max(W.last, performance.now()); requestAnimationFrame(tick); }
  if (!go) W.on = false;
}
function tick(now) {
  if (!W.on) return;
  const dt = Math.max(0, Math.min(0.05, (now - W.last) / 1000)); W.last = now;
  W.cur += (W.target - W.cur) * Math.min(1, dt * 2.6);
  W.lean += (W.leanT - W.lean) * Math.min(1, dt * 3);
  frame(now);
  requestAnimationFrame(tick);
}

// Geometry shared by the background and the candle
const geo = () => {
  const small = W.w < 440, rx = small ? 40 : 54;
  const cx = Math.round(W.w * (small ? 0.38 : 0.46)), base = W.h - 40, unit = (W.h - 40 - (small ? 84 : 96)) / MAXMO;
  return { cx, base, unit, rx, ruler: cx - rx - (small ? 30 : 42) };
};

function drawBg() {
  const c = document.createElement('canvas'); c.width = W.cv.width; c.height = W.cv.height;
  const x = c.getContext('2d'); x.setTransform(W.dpr, 0, 0, W.dpr, 0, 0);
  const { cx, base, unit, ruler } = geo(), cy = base - 110, S = 13;
  for (let gx = S / 2; gx < W.w; gx += S) for (let gy = S / 2; gy < W.h; gy += S) {
    const d = Math.hypot((gx - cx) / (W.w * 0.55), (gy - cy) / (W.h * 0.62));
    const a = 0.2 * clamp(1 - d, 0, 1);
    if (a < 0.015) continue;
    x.fillStyle = `rgba(10,10,11,${a.toFixed(3)})`; x.beginPath(); x.arc(gx, gy, 0.85, 0, 6.283); x.fill();
  }
  // Month ruler
  x.font = '500 10px "Geist Mono", ui-monospace, monospace'; x.textBaseline = 'middle'; x.textAlign = 'right';
  for (let m = 0; m <= MAXMO; m++) {
    const y = base - m * unit, maj = m % 6 === 0;
    x.fillStyle = maj ? '#8c8e95' : '#cfd0d4'; x.fillRect(ruler - (maj ? 9 : 4), y - 0.5, maj ? 9 : 4, 1);
    if (maj) { x.fillStyle = '#9a9ca3'; x.fillText(m === 0 ? 'Today' : m + ' mo', ruler - 14, y); }
  }
  x.fillStyle = '#e1e2e5'; x.fillRect(ruler, base - MAXMO * unit, 1, MAXMO * unit);
  // Table line
  for (let gx = cx - 150; gx <= cx + 150; gx += 5) { x.fillStyle = '#c9cacf'; x.fillRect(gx, base + 12, 2, 1); }
  W.bg = c;
}

function frame(now) {
  const ctx = W.ctx; if (!ctx || !W.w) return;
  const t = (now - W.t0) / 1000;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W.cv.width, W.cv.height);
  if (W.bg) ctx.drawImage(W.bg, 0, 0);
  ctx.setTransform(W.dpr, 0, 0, W.dpr, 0, 0);
  const { cx, base, unit, rx } = geo(), ry = 9, S = 6.5;
  const hgt = Math.max(0.4, W.cur) * unit, top = base - hgt;
  const empty = W.state === 'empty';
  const lit = !empty;

  // Shadow on the table
  ctx.fillStyle = 'rgba(10,10,11,.08)';
  ctx.beginPath(); ctx.ellipse(cx + 6, base + 12, rx + 26, 7, 0, 0, 6.283); ctx.fill();

  // Glow behind the flame
  const fx = cx, fBase = top - 12;
  if (lit) {
    const gr = 118 + Math.sin(t * 3.1) * 5;
    const g = ctx.createRadialGradient(fx, fBase - 18, 0, fx, fBase - 18, gr);
    g.addColorStop(0, 'rgba(255,79,0,.16)'); g.addColorStop(0.45, 'rgba(255,79,0,.06)'); g.addColorStop(1, 'rgba(255,79,0,0)');
    ctx.fillStyle = g; ctx.fillRect(fx - gr, fBase - 18 - gr, gr * 2, gr * 2);
  }

  // Candle body: halftone dots, larger where the cylinder turns away from the light
  ctx.fillStyle = empty ? '#c9cacf' : INK; ctx.beginPath();
  for (let x = cx - rx + S / 2; x < cx + rx; x += S) {
    const u = (x - cx) / rx, curve = ry * Math.sqrt(Math.max(0, 1 - u * u));
    const dark = clamp(0.3 + 0.7 * Math.abs(u + 0.4) / 1.4, 0, 1);
    const r = 0.55 + 2.15 * dark;
    for (let y = base + curve * 0.6; y > top + curve; y -= S) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.283); }
  }
  ctx.fill();

  // Wax top, lit from the flame
  for (let x = cx - rx + 3; x <= cx + rx - 3; x += 4.2) for (let y = top - ry; y <= top + ry; y += 3.4) {
    const e = ((x - cx) / (rx - 2)) ** 2 + ((y - top) / ry) ** 2;
    if (e > 1) continue;
    const warm = lit ? clamp(1 - Math.hypot(x - cx, (y - top) * 2.4) / 40, 0, 1) : 0;
    ctx.fillStyle = warm > 0.15 ? `rgba(255,${Math.round(150 - warm * 60)},${Math.round(90 - warm * 60)},${(0.35 + warm * 0.5).toFixed(2)})` : e > 0.72 ? (empty ? '#c9cacf' : '#55575e') : '#d4d5d9';
    ctx.beginPath(); ctx.arc(x, y, e > 0.72 ? 1.25 : 0.95, 0, 6.283); ctx.fill();
  }

  // Wick
  const lean = (W.lean + Math.sin(t * 2.3) * 1.4 + Math.sin(t * 5.3) * 0.6) * (lit ? 1 : 0.2);
  ctx.strokeStyle = '#2b2c30'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, top); ctx.quadraticCurveTo(cx, top - 7, cx + lean * 0.12, top - 13); ctx.stroke();

  if (lit) {
    // Flame: a teardrop of dots, hot in the core, flickering and leaning
    const fh = 64 * (1 + 0.07 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 13.1 + 1.3)), fw = 28 * (1 + 0.05 * Math.sin(t * 9.1 + 0.4));
    const step = 3.3, b0 = fBase + 2;
    for (let gy = b0; gy > b0 - fh; gy -= step) {
      const v = (b0 - gy) / fh;
      const hw = fw / 2 * (v < 0.3 ? Math.sqrt(Math.max(0, 1 - ((0.3 - v) / 0.3) ** 2)) : Math.pow(Math.max(0, 1 - (v - 0.3) / 0.7), 1.2));
      const c = fx + lean * v * v + Math.sin(t * 11 + v * 6) * 0.6 * v;
      for (let gx = fx - fw; gx <= fx + fw; gx += step) {
        const d = Math.abs(gx - c) / Math.max(0.01, hw);
        if (d > 1) continue;
        const heat = (1 - d) * (1 - v * 0.85);
        const a = v > 0.78 ? Math.max(0, 1 - (v - 0.78) / 0.22) : 1;
        ctx.fillStyle = heat > 0.58 ? `rgba(255,214,184,${a})` : heat > 0.34 ? `rgba(255,140,64,${a})` : `rgba(255,79,0,${a * 0.95})`;
        ctx.beginPath(); ctx.arc(gx, gy, 1.15 + 0.6 * (1 - d), 0, 6.283); ctx.fill();
      }
    }
    // Ember on the wick tip
    ctx.fillStyle = '#ff4f00'; ctx.beginPath(); ctx.arc(cx + lean * 0.12, top - 13, 1.8, 0, 6.283); ctx.fill();
  }

  // Leader line to the label
  const lx = cx + rx + 10;
  ctx.fillStyle = W.state === 'dead' ? '#d42e1c' : W.state === 'empty' ? '#b7b8be' : '#ff4f00';
  for (let gx = lx; gx < lx + 34; gx += 4) ctx.fillRect(gx, top - 0.5, 2, 1);
  ctx.beginPath(); ctx.arc(lx - 3, top, 2, 0, 6.283); ctx.fill();

  const tag = document.getElementById('wickTag');
  if (tag && W.tagTop !== Math.round(top)) {
    W.tagTop = Math.round(top);
    tag.style.transform = `translate(${lx + 42}px, ${W.tagTop}px) translateY(-50%)`;
  }
}
