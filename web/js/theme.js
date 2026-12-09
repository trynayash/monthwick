// Light and dark theme, shared by every page: the Next.js pages, the script-only homepage, the workbench
// and the server pages. The choice lives on <html data-theme>, which every stylesheet keys its dark colours
// on. A visitor who never touched the switch follows their system setting, live; once they press it, their
// choice is kept in this browser (localStorage) and wins.
//
// The switch is a small candle (web/css/theme.css). Going dark, the room's light is drawn into the candle and
// then the wick catches. Going light, the flame is snuffed, a curl of smoke rises, and the light spreads back
// out from the wick. The page itself swaps inside a View Transition, so nothing re-colours piece by piece.

const KEY = 'mw.theme';
const PAPER = { light: '#fbfaf7', dark: '#121211' };

/** Runs in <head> before first paint (inline), so a dark-mode visitor never sees a white flash. Keep it ES5. */
export const THEME_BOOT = `(function(){try{var d=document.documentElement,t=localStorage.getItem('${KEY}');if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.setAttribute('data-theme',t);d.style.colorScheme=t}catch(e){}})()`;

/** The button. One markup for every page; theme.css draws it and its animations. */
export const THEME_TOGGLE_HTML = `<button type="button" class="theme-toggle" data-theme-toggle aria-label="Dark theme" title="Lights out">`
  + `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">`
  + `<path class="tt-smoke" pathLength="1" d="M12 8.4c-1.6-1.2.7-2.4-.5-3.9-1.1-1.4 1.1-2.4.4-4-.5-1.1.4-2 1.2-2.4"/>`
  + `<path class="tt-wick" d="M12 11.3V8.5"/>`
  + `<g class="tt-flame"><path d="M12 .9c2 2.3 3.1 3.7 3.1 5.3a3.1 3.1 0 0 1-6.2 0c0-1.6 1.1-3 3.1-5.3Z" fill="#ff4f00"/><path d="M12 4.7c.9 1.1 1.4 1.7 1.4 2.5a1.4 1.4 0 0 1-2.8 0c0-.8.5-1.4 1.4-2.5Z" fill="#ffc46b"/></g>`
  + `<path class="tt-body" d="M8 12.5c0-.7.5-1.2 1.2-1.2h5.6c.7 0 1.2.5 1.2 1.2V21H8Z"/>`
  + `<path class="tt-shine" d="M10.2 14.2v3.6"/>`
  + `<path class="tt-base" d="M5.5 21h13"/>`
  + `</svg></button>`;

const root = () => document.documentElement;
const saved = () => { try { const t = localStorage.getItem(KEY); return t === 'dark' || t === 'light' ? t : null; } catch { return null; } };
const system = () => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The theme the page shows now. */
export const theme = () => (root().getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

/** Brings every switch on the page, and the browser bar colour, in line with the theme. */
export function syncToggles() {
  const dark = theme() === 'dark';
  for (const b of document.querySelectorAll('[data-theme-toggle]')) {
    b.setAttribute('aria-pressed', String(dark));
    b.title = dark ? 'Lights on' : 'Lights out';
  }
  let metas = document.querySelectorAll('meta[name="theme-color"]');
  if (!metas.length) { const m = document.createElement('meta'); m.name = 'theme-color'; document.head.append(m); metas = [m]; }
  // Each tag is rewritten, not removed: on the Next.js pages React owns them.
  metas.forEach(m => { m.removeAttribute('media'); m.content = PAPER[theme()]; });
}

function apply(t) {
  root().setAttribute('data-theme', t);
  root().style.colorScheme = t;
  syncToggles();
}

/** Switches theme, animated from the button that was pressed. */
export function toggleTheme(from) {
  const next = theme() === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(KEY, next); } catch { /* private mode: this page only */ }
  const html = root();
  // The candle's own moment: snuffed (smoke) or lit (the flame pops after the room has gone dark).
  html.setAttribute('data-theme-switch', next === 'dark' ? 'lit' : 'out');
  clearTimeout(toggleTheme.t);
  toggleTheme.t = setTimeout(() => html.removeAttribute('data-theme-switch'), 1600);

  const btn = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null;
  if (!document.startViewTransition || reduced() || !btn) {
    // No View Transition: re-colour in one frame, with every colour transition held so nothing lags behind.
    html.setAttribute('data-theme-instant', '');
    apply(next);
    requestAnimationFrame(() => requestAnimationFrame(() => html.removeAttribute('data-theme-instant')));
    return;
  }
  const x = btn.left + btn.width / 2, y = btn.top + btn.height / 2.6; // the flame sits above the button's middle
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  html.setAttribute('data-theme-vt', next);
  html.setAttribute('data-theme-instant', '');
  const vt = document.startViewTransition(() => apply(next));
  const spot = (radius) => `circle(${radius}px at ${x}px ${y}px)`;
  let wipe = null;
  vt.ready.then(() => {
    html.removeAttribute('data-theme-instant'); // the new colours are painted: transitions may run again
    // Dark: the old, light page shrinks into the candle. Light: the new, light page spreads out of it.
    const dark = next === 'dark';
    wipe = html.animate({ clipPath: dark ? [spot(r), spot(0)] : [spot(0), spot(r)] }, {
      duration: dark ? 680 : 760,
      easing: dark ? 'cubic-bezier(.55,0,.75,.2)' : 'cubic-bezier(.2,.75,.25,1)',
      pseudoElement: dark ? '::view-transition-old(root)' : '::view-transition-new(root)',
      fill: 'forwards',
    });
  }).catch(() => {});
  // The wipe holds its last frame until the transition ends, then must go: an animation left on the html
  // element's pseudo would still clip the next switch's snapshot.
  vt.finished.finally(() => { wipe?.cancel(); html.removeAttribute('data-theme-vt'); html.removeAttribute('data-theme-instant'); });
  vt.ready.catch(() => html.removeAttribute('data-theme-instant'));
}

let bound = false;
/** Wires every switch on the page, present and future (one delegated listener), and follows the system
 *  setting for visitors who have not chosen. Safe to call more than once. */
export function bindTheme() {
  syncToggles();
  if (bound) return;
  bound = true;
  document.addEventListener('click', e => {
    const b = e.target instanceof Element ? e.target.closest('[data-theme-toggle]') : null;
    if (b) { e.preventDefault(); toggleTheme(b); }
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!saved()) apply(system()); });
  // Another tab switched: follow it.
  addEventListener('storage', e => { if (e.key === KEY) apply(saved() || system()); });
}
