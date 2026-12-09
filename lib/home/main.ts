// The homepage's script. The page is server HTML with no framework in the browser (pages/index.tsx), so it
// loads fast on a phone; this module brings it to life: the four numbers and everything drawn from them, the
// story, the header, sharing, the weekly letter and the small page-wide duties. It is TypeScript, stripped
// of its types into plain browser modules at build time (scripts/build-home.js), and it draws with the same
// functions as the server (lib/home-view.ts), so what the founder sees after typing matches the first HTML.
import { arrival } from '../../web/js/source.js';
import { bindTheme } from '../../web/js/theme.js';
import { ApiError, EMAIL_RE, subscribe as subscribeLetter, track } from '../api.ts';
import { CANDLE, candleView, FIELDS, fieldText, howView, instrumentView, passportView, shareText, slider, type View } from '../home-view.ts';
import { BLANK, BLANK_SIDE, metrics, num, SYMBOL, wickCode } from '../model.ts';
import { HEADER_CLEAR, HEADER_SOLID, MENU_ICON_OPEN, MENU_ICON_SHUT, MENU_OPEN, MENU_SHUT, TOAST_HIDDEN, TOAST_SHOWN } from '../ui-classes.ts';
import { onVisitor, ordinal } from '../visitor.ts';
import { loadSample, setCurrency, setNumber, snapshot, startBlank, subscribe, type Workbench } from '../workbench.ts';
import { attr, css, hook, hooks, replay, reducedMotion, show, swap, text } from './dom.ts';
import { initStory } from './story.ts';

const view = (w: Workbench): View => ({ profile: w.profile, side: w.side, sample: w.sample });

/* ---------- Toast ---------- */
let toastTimer = 0;
function toast(message: string): void {
  const el = hook('toast');
  if (!el) return;
  text(el, message);
  swap(el, true, TOAST_SHOWN, TOAST_HIDDEN);
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => swap(el, false, TOAST_SHOWN, TOAST_HIDDEN), 2400);
}

/* ---------- The four numbers: fields in the hero and in the instrument ---------- */
const drafting = new WeakSet<HTMLInputElement>();

function bindFields(): void {
  for (const box of document.querySelectorAll<HTMLElement>('[data-field]')) {
    const f = FIELDS.find(x => x.key === box.dataset.field);
    const input = hook<HTMLInputElement>('num', box), range = hook<HTMLInputElement>('range', box);
    if (!f || !input) continue;
    // While a field has focus it shows the plain number being typed; on blur it is formatted again.
    input.addEventListener('focus', () => {
      const v = snapshot().profile[f.key], start = v ? String(v) : '';
      drafting.add(input);
      input.value = start;
      requestAnimationFrame(() => { if (input.value === start) input.select(); });
    });
    input.addEventListener('input', () => setNumber(f.key, num(input.value)));
    input.addEventListener('blur', () => { drafting.delete(input); input.value = fieldText(f, snapshot().profile); });
    range?.addEventListener('input', () => setNumber(f.key, Number(range.value)));
  }
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-cur]')) {
    b.addEventListener('click', () => setCurrency(b.dataset.cur as Workbench['profile']['cur']));
  }
  hook('instrument')?.addEventListener('click', e => {
    const act = (e.target as Element).closest<HTMLElement>('[data-act]')?.dataset.act;
    if (act === 'sample') { loadSample(); track('sample'); }
    else if (act === 'blank') startBlank();
    else if (act === 'share') openShare();
  });
}

function drawFields(w: Workbench): void {
  const p = w.profile;
  for (const box of document.querySelectorAll<HTMLElement>('[data-field]')) {
    const f = FIELDS.find(x => x.key === box.dataset.field);
    if (!f) continue;
    const input = hook<HTMLInputElement>('num', box), range = hook<HTMLInputElement>('range', box);
    if (input && !drafting.has(input)) { const v = fieldText(f, p); if (input.value !== v) input.value = v; }
    text(hook('sym', box), SYMBOL[p.cur]);
    if (range) {
      const s = slider(f, p);
      attr(range, 'max', s.max); attr(range, 'step', s.step);
      if (range.value !== String(s.value)) range.value = String(s.value);
      css(range, '--fill', s.fill);
    }
  }
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-cur]')) {
    const on = b.dataset.cur === p.cur;
    attr(b, 'aria-pressed', String(on));
    swap(b, on, 'bg-card text-ink shadow-sm', 'text-soft');
  }
}

/* ---------- Fig. 1, the candle ---------- */
function drawCandle(w: Workbench): void {
  const root = hook('candle');
  if (!root) return;
  const v = candleView(w.profile, w.side), base = CANDLE.BASE;
  const box = (el: Element | null, y: number) => { attr(el, 'y', y); attr(el, 'height', base - y); css(el, 'y', `${y}px`); css(el, 'height', `${base - y}px`); };
  const path = (el: Element | null, d: string) => { attr(el, 'd', d); css(el, 'd', `path("${d}")`); };
  const at = (el: Element | null, y: number) => css(el, 'transform', `translateY(${y}px)`);
  attr(hook('aria', root), 'aria-label', v.aria);
  for (const el of hooks('top', root)) box(el, v.top);
  const raiseBox = hook('raise-box', root);
  box(raiseBox, v.raiseY); show(raiseBox, v.showRaise);
  show(hook('waiting', root), v.empty);
  const wick = hook('wick', root);
  at(wick, v.top); css(wick, '--from', `${base - v.top}px`);
  show(hook('dimension', root), !v.empty);
  path(hook('ticks', root), v.ticks); path(hook('arrow', root), v.arrow);
  at(hook('mid', root), (v.top + base) / 2);
  text(hook('label', root), v.label); text(hook('sub', root), v.sub);
  show(hook('raise', root), v.showRaise);
  path(hook('raise-line', root), v.raiseLine); at(hook('raise-at', root), v.raiseY);
  text(hook('start-by', root), v.startBy);
  text(hook('caption', root), v.caption);
}

/* ---------- The instrument ---------- */
let shownTitle = hook('verdict')?.textContent ?? '';
let runwayShown: number | null = null, runwayRaf = 0;

/** Runway rolls to its new value instead of jumping. */
function rollRunway(el: HTMLElement | null, to: number): void {
  if (!el) return;
  cancelAnimationFrame(runwayRaf);
  const from = runwayShown;
  runwayShown = to;
  if (from === null || from === to || reducedMotion()) { text(el, to.toFixed(1)); return; }
  const t0 = performance.now();
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / 550), eased = 1 - Math.pow(1 - k, 4);
    text(el, (from + (to - from) * eased).toFixed(1));
    if (k < 1) runwayRaf = requestAnimationFrame(step);
  };
  runwayRaf = requestAnimationFrame(step);
}

function drawInstrument(w: Workbench): void {
  const root = hook('instrument');
  if (!root) return;
  const v = instrumentView(view(w)), c = v.chart, h = (n: string) => hook(n, root);
  text(h('title'), v.title);
  const verdict = h('verdict');
  text(verdict, v.verdict);
  for (const t of ['text-alive', 'text-dead', 'text-soft']) swap(verdict, t === v.tone, t, '');
  // A new verdict rises into place; the first one is simply there.
  if (v.verdict !== shownTitle) { shownTitle = v.verdict; replay(verdict); }

  for (const stop of hooks('stop', root)) attr(stop, 'stop-color', c.color);
  const area = h('area'), line = h('line');
  attr(area, 'd', c.area); css(area, 'd', `path("${c.area}")`);
  attr(line, 'd', c.d); css(line, 'd', `path("${c.d}")`); css(line, 'stroke', c.color);
  const mark = h('mark');
  show(mark, !!c.mark);
  if (c.mark) {
    css(mark, 'transform', `translate(${c.mark.x}px, ${c.mark.y}px)`);
    attr(h('dot'), 'stroke', c.color);
    const label = h('mark-label');
    attr(label, 'x', c.dx); attr(label, 'text-anchor', c.anchor); text(label, c.mark.label);
  }
  text(h('end'), c.end);
  text(h('chart-caption'), `Cash balance projected ${c.horizon} months ahead, holding spend flat and growing revenue at the monthly rate entered.`);

  const runway = h('runway');
  if (typeof v.runway === 'number') rollRunway(runway, v.runway);
  else { cancelAnimationFrame(runwayRaf); runwayShown = null; text(runway, v.runway); }
  show(h('runway-unit'), typeof v.runway === 'number');
  text(h('runway-note'), v.runwayNote);
  text(h('zero'), v.zero); text(h('zero-note'), v.zeroNote);
  const start = h('start');
  text(start, v.startBy); swap(start, v.late, 'text-dead', ''); text(h('start-note'), v.startNote);
  text(h('say-text'), v.say.text); text(h('say-strong'), v.say.strong); text(h('say-tail'), v.say.tail);
}

/* ---------- How it works, the tools ledger and the passport ---------- */
function drawHow(w: Workbench): void {
  const v = howView(w.profile, w.side);
  hooks('how-number').forEach((el, i) => text(el, v.numbers[i]?.[1] ?? ''));
  const curve = hook('how-curve');
  attr(curve, 'd', v.curve); attr(curve, 'stroke', v.alive ? '#0b7a4b' : '#c8301e');
  const verdict = hook('how-verdict');
  text(verdict, v.verdict); swap(verdict, v.alive, 'fill-alive', 'fill-dead');
  text(hook('how-move'), v.firstMove);
  for (const el of document.querySelectorAll<HTMLElement>('[data-tool]')) {
    const value = v.tools[el.dataset.tool ?? ''] ?? null;
    text(el, value ?? ''); show(el, !!value);
  }
}

function drawPassport(w: Workbench): void {
  const v = passportView(w.profile, w.side);
  for (const el of hooks('slug')) text(el, v.slug);
  const card = hook('passport');
  if (!card) return;
  text(hook('kicker', card), v.kicker); text(hook('name', card), v.name); text(hook('line', card), v.line);
  const badge = hook('badge', card);
  show(badge, !!v.badge); text(hook('badge-text', card), v.badge ?? '');
  swap(badge, v.alive, 'border-alive/30 text-alive', 'border-dead/30 text-dead');
  hooks('cell', card).forEach((el, i) => text(el, v.cells[i]?.[1] ?? ''));
}

/* ---------- Share my wick ---------- */
function openShare(): void {
  const w = snapshot(), dialog = hook<HTMLDialogElement>('share');
  const code = wickCode(metrics(w.profile, w.side));
  if (w.sample || !code) {
    toast(w.sample ? 'These are sample numbers. Type your own, then share.' : 'Add your cash, spend and revenue first, then share.');
    const box = document.getElementById('instrument');
    box?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => box?.querySelector<HTMLInputElement>('input[inputmode]')?.focus({ preventScroll: true }), 450);
    return;
  }
  if (!dialog) return;
  const [months, state] = code.split('-');
  const url = `${location.origin}/w/${code}`, message = shareText(code), q = encodeURIComponent;
  const img = hook<HTMLImageElement>('share-img', dialog);
  attr(img, 'src', `/og/w/${code}.png`);
  attr(img, 'alt', `Card: ${months === 'inf' ? 'not burning cash' : `${months} months of wick left`}, default ${state}`);
  text(hook('share-text', dialog), message);
  text(hook('share-url', dialog), url);
  const links: Record<string, string> = {
    x: `https://twitter.com/intent/tweet?text=${q(message)}&url=${q(url)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${q(url)}`,
    whatsapp: `https://wa.me/?text=${q(`${message} ${url}`)}`,
    image: `/og/w/${code}.png`,
  };
  for (const a of dialog.querySelectorAll<HTMLAnchorElement>('a[data-share]')) attr(a, 'href', links[a.dataset.share ?? ''] ?? '#');
  dialog.dataset.copy = `${message} ${url}`;
  dialog.showModal();
  track('share', 'open');
}

function bindShare(): void {
  const dialog = hook<HTMLDialogElement>('share');
  if (!dialog) return;
  dialog.addEventListener('click', async e => {
    if (e.target === dialog) return dialog.close();
    const el = (e.target as Element).closest<HTMLElement>('[data-act], [data-share]');
    if (el?.dataset.act === 'close') return dialog.close();
    const kind = el?.dataset.share;
    if (kind === 'copy') {
      try { await navigator.clipboard.writeText(dialog.dataset.copy ?? ''); toast('Copied to clipboard'); } catch { toast('Select the text and copy it'); }
    } else if (kind) track('share', kind);
  });
}

/* ---------- The visitor's number and the coffee link ---------- */
function bindVisitor(): void {
  const welcome = hook('welcome');
  const close = () => show(welcome, false);
  welcome?.querySelector('[data-act="close"]')?.addEventListener('click', close);
  hook('welcome-life')?.addEventListener('animationend', close);
  document.addEventListener('click', e => {
    const a = (e.target as Element).closest<HTMLElement>('[data-h="coffee"]');
    if (a) track('coffee', a.dataset.place ?? '');
  });
  let greeted = false;
  onVisitor(s => {
    if (s.coffee) { show(hook('share-coffee'), true); attr(hook('coffee'), 'href', s.coffee); }
    // First visit only: one line with the visitor's own number, then it goes.
    if (greeted || !s.ready || !s.fresh || !s.n || !welcome) return;
    greeted = true;
    text(hook('welcome-n', welcome), ordinal(s.n));
    setTimeout(() => show(welcome, true), 1200);
    // With reduced motion the life line does not run, so a timer closes it instead.
    if (reducedMotion()) setTimeout(close, 8200);
  });
}

/* ---------- The weekly letter ---------- */
function bindLetter(): void {
  const form = hook<HTMLFormElement>('letter'), note = hook('letter-note'), button = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (!form || !note) return;
  const say = (message: string, tone: 'ok' | 'bad') => {
    text(note, message);
    note.classList.remove('text-[#fbfaf7]', 'text-ember', 'text-white/55');
    note.classList.add(tone === 'ok' ? 'text-[#fbfaf7]' : 'text-ember');
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = new FormData(form);
    if (data.get('hp')) return;
    const email = String(data.get('email') ?? '').trim();
    if (!EMAIL_RE.test(email)) return say('Check the email address.', 'bad');
    if (button) button.disabled = true;
    text(hook('letter-button', form), 'Adding…');
    try {
      const r = await subscribeLetter(email);
      track('subscribe', 'landing');
      form.reset();
      say(r.confirm ? 'Check your inbox to confirm. One click and you are in.' : 'You are on the list. The next letter comes to you.', 'ok');
    } catch (err) {
      say(err instanceof ApiError ? err.message : 'Could not subscribe. Check your connection and try again.', 'bad');
    } finally {
      if (button) button.disabled = false;
      text(hook('letter-button', form), 'Subscribe');
    }
  });
}

/* ---------- The header ---------- */
function bindNav(): void {
  const header = hook('header'), button = hook('menu-button'), menu = hook('menu');
  const nav = menu?.querySelector('nav'), icon = button?.querySelector('path'), backdrop = hook('menu-backdrop');
  let open = false, scrolled = false;
  const paint = () => swap(header, scrolled || open, HEADER_SOLID, HEADER_CLEAR);
  const setOpen = (next: boolean) => {
    open = next;
    attr(button, 'aria-expanded', String(open)); attr(icon, 'd', open ? MENU_ICON_OPEN : MENU_ICON_SHUT);
    swap(menu, open, MENU_OPEN, MENU_SHUT); if (nav) nav.hidden = !open; if (backdrop) backdrop.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    paint();
  };
  const onScroll = () => { const next = scrollY > 12; if (next !== scrolled) { scrolled = next; paint(); } };
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });
  button?.addEventListener('click', () => setOpen(!open));
  backdrop?.addEventListener('click', () => setOpen(false));
  nav?.addEventListener('click', e => { if ((e.target as Element).closest('a')) setOpen(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && open) setOpen(false); });
  // The launch banner's close button. A visitor who closes it never sees it again (components/launch-banner.tsx).
  hook('banner-close')?.addEventListener('click', () => {
    try { localStorage.setItem('mw-banner-launch-2026-12', '1'); } catch { /* private mode: closed for this page only */ }
    document.documentElement.setAttribute('data-banner-off', '');
  });
}

/* ---------- Page-wide duties ---------- */
/** Releases the scroll entrances (data-rv, globals.css): elements below the fold when the page loads are held
 *  (data-wait) until they scroll into view. Positions come from the observer's first report, so nothing here
 *  forces a layout while the page starts. With reduced motion, nothing is held. */
function bindReveal(): void {
  if (reducedMotion() || !('IntersectionObserver' in window)) return;
  const seen = new WeakSet<Element>();
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const first = !seen.has(e.target); seen.add(e.target);
      if (e.isIntersecting) { e.target.removeAttribute('data-wait'); io.unobserve(e.target); }
      else if (first) {
        if (e.boundingClientRect.top > innerHeight) e.target.setAttribute('data-wait', '');
        else io.unobserve(e.target);
      }
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-rv]').forEach(el => io.observe(el));
}

/** Counts where this tab's visit came from (web/js/source.js), clicks on data-cta links, and hides a launch
 *  badge whose image fails to load, together with its link. */
function bindArrival(): void {
  arrival((_name: string, key: string) => track('arrival', key));
  document.addEventListener('click', e => {
    const el = (e.target as Element | null)?.closest?.<HTMLElement>('[data-cta]');
    if (el?.dataset.cta) track('cta', el.dataset.cta);
  });
  const hide = (img: HTMLImageElement) => { const li = img.closest('li'); if (li) li.hidden = true; };
  document.addEventListener('error', e => { const t = e.target; if (t instanceof HTMLImageElement && t.hasAttribute('data-badge')) hide(t); }, true);
  document.querySelectorAll<HTMLImageElement>('img[data-badge]').forEach(i => { if (i.complete && !i.naturalWidth) hide(i); });
}

/* ---------- Start ---------- */
function draw(w: Workbench): void {
  drawFields(w); drawCandle(w); drawInstrument(w); drawHow(w); drawPassport(w); redrawStory(view(w));
}

function start(): void {
  const first = snapshot();
  redrawStory = initStory(view(first));
  bindNav(); bindTheme(); bindReveal(); bindFields(); bindShare(); bindLetter(); bindVisitor(); bindArrival();
  // The server drew the page for the empty profile. Redraw only what this browser's saved numbers change:
  // a new visitor's page is already right, so it costs nothing.
  const blank = !first.sample && JSON.stringify(first.profile) === JSON.stringify(BLANK) && JSON.stringify(first.side) === JSON.stringify(BLANK_SIDE);
  if (blank) drawFields(first); else draw(first);
  subscribe(() => draw(snapshot()));
}

let redrawStory: (v: View) => void = () => {};
// In production the page ships without React, and it loads this script only after its own load event
// (pages/index.tsx), so the first style and layout pass is long done and reading matchMedia or scrollY here
// costs nothing: start at once. `next dev` ships React and hydrates the page anyway; there, start once React
// has taken the markup over (its fiber is on the header), so the two never touch it at the same time.
const hydrated = () => { const el = hook('header'); return !!el && Object.keys(el).some(k => k.startsWith('__reactFiber')); };
if (!document.getElementById('__NEXT_DATA__')) start();
else {
  let tries = 0;
  const wait = () => { if (hydrated() || ++tries > 100) start(); else setTimeout(wait, 50); };
  wait();
}
