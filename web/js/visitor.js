// Visitor number for the workbench and tool pages. It shares one browser storage key with the landing
// page (lib/visitor.ts), so a visitor keeps one number across the site. Only a browser's very first visit
// gets the welcome toast; the running count lives on the board in the landing page footer.
const KEY = 'mw.visitor';
const ordinal = n => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n.toLocaleString('en-US') + (s[(v - 20) % 10] || s[v] || s[0]); };
const milestone = n => n === 1 || (n < 1000 ? n % 100 === 0 : n % 1000 === 0);

// One check-in per browser session (see lib/visitor.ts, which shares these keys).
const SESSION = 'mw.visit.s', SESSION_MS = 30 * 60000;
const num = v => { const n = Number(v); return Number.isInteger(n) && n > 0 ? n : null; };

export async function initVisitor() {
  let mine = null;
  try { mine = num(localStorage.getItem(KEY)); } catch (e) {}
  if (!mine) try { mine = num(sessionStorage.getItem(KEY)); } catch (e) {}
  if (mine) { try { const c = JSON.parse(sessionStorage.getItem(SESSION) || 'null'); if (c && Date.now() - c.at < SESSION_MS) return; } catch (e) {} }
  let r;
  try {
    const res = await fetch('/api/visit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(mine ? { n: mine } : {}) });
    r = await res.json();
  } catch (e) { return; }
  try { sessionStorage.setItem(SESSION, JSON.stringify({ at: Date.now(), total: r.total, coffee: r.coffee })); } catch (e) {}
  if (!r.n || r.n === mine) return; // a returning visitor, or no number given (bots)
  try { localStorage.setItem(KEY, String(r.n)); } catch (e) {}
  try { sessionStorage.setItem(KEY, String(r.n)); } catch (e) {}
  setTimeout(() => welcome(r.n), 1200);
}

function welcome(n) {
  const digits = n.toLocaleString('en-US');
  const el = document.createElement('div');
  el.className = 'vtoast';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<div class="vt-in"><span class="vt-board" aria-hidden="true">${[...digits].map(c => `<i>${c}</i>`).join('')}</span>
    <div><p class="vt-h">You're our ${ordinal(n)} visitor.</p><p class="vt-s">${milestone(n) ? 'A round number. Worth a screenshot.' : 'Welcome to Monthwick. Thanks for stopping by.'}</p></div></div>
    <button type="button" class="vt-x" aria-label="Close"><svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3l10 10M13 3 3 13" stroke-linecap="round"/></svg></button>
    <span class="vt-life" aria-hidden="true"></span>`;
  const close = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 400); };
  el.querySelector('.vt-x').addEventListener('click', close);
  const life = el.querySelector('.vt-life');
  life.addEventListener('animationend', close);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(close, 7000);
  document.body.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
}
