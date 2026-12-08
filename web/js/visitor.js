// "You're the 1,284th visitor." The workbench's copy of the landing page badge (components/visitor.tsx).
// Both use the same browser storage key, so a visitor keeps one number across the whole site.
import { esc } from './core.js';

const KEY = 'mw.visitor', HIDE = 'mw.visitor.hide';
const ordinal = n => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n.toLocaleString('en-US') + (s[(v - 20) % 10] || s[v] || s[0]); };
const milestone = n => n === 1 || (n < 1000 ? n % 100 === 0 : n % 1000 === 0);
const CUP = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true" class="vb-cup"><path d="M2.5 6h9v3.5a3.5 3.5 0 0 1-3.5 3.5H6a3.5 3.5 0 0 1-3.5-3.5V6Z" stroke-linejoin="round"/><path d="M11.5 7h.8a1.7 1.7 0 0 1 0 3.4h-1" stroke-linecap="round"/></svg>';
const FLAME = '<svg viewBox="0 0 20 30" aria-hidden="true" class="vb-flame"><path d="M10 0c5 7 9 11 9 18a9 9 0 1 1-18 0C1 12 6 8 10 0Z" fill="#ff4f00"/><path d="M10 12c2.4 3.3 4.2 5.2 4.2 8.2a4.2 4.2 0 1 1-8.4 0c0-2.9 2.2-4.8 4.2-8.2Z" fill="#ffd27a"/></svg>';

export async function initVisitor(track) {
  let mine = null;
  try { const v = Number(localStorage.getItem(KEY)); if (Number.isInteger(v) && v > 0) mine = v; } catch (e) {}
  let r;
  try {
    const res = await fetch('/api/visit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(mine ? { n: mine } : {}) });
    r = await res.json();
  } catch (e) { return; }
  const n = r.n || mine;
  if (!n) return;
  if (r.n && r.n !== mine) { try { localStorage.setItem(KEY, String(r.n)); } catch (e) {} }
  try { if (sessionStorage.getItem(HIDE)) return; } catch (e) {}
  const coffee = typeof r.coffee === 'string' && /^https:\/\//i.test(r.coffee) ? r.coffee : null;
  const note = milestone(n) ? (n === 1 ? 'The very first. Screenshot it and tag @monthwick.' : 'A round number. Screenshot it and tag @monthwick.') : mine === n ? 'Thanks for coming back.' : 'Thanks for stopping by.';
  const el = document.createElement('aside');
  el.className = 'vbadge' + (milestone(n) ? ' big' : '');
  el.setAttribute('aria-label', 'Visitor number');
  el.innerHTML = `<button type="button" class="vb-x" aria-label="Close">×</button>
    <p>${FLAME}<span>You're the <b>${ordinal(n)}</b> visitor. <span class="vb-mut">${note}</span></span></p>
    ${coffee ? `<a class="vb-coffee" href="${esc(coffee)}" target="_blank" rel="noopener">${CUP}Monthwick is free. Buy us a coffee</a>` : ''}`;
  el.querySelector('.vb-x').addEventListener('click', () => { el.remove(); try { sessionStorage.setItem(HIDE, '1'); } catch (e) {} });
  el.querySelector('.vb-coffee')?.addEventListener('click', () => track('coffee', 'workbench'));
  setTimeout(() => { document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on')); }, 1600);
  if (matchMedia('(max-width: 640px)').matches) setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 500); }, 11600); // phones: tuck away

}
