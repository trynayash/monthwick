// Small DOM helpers for the homepage's script. Each write is skipped when nothing would change, so redrawing
// the page with the same numbers costs the browser no layout.

/** The element(s) carrying data-h="name" inside root. */
export const hook = <T extends Element = HTMLElement>(name: string, root: ParentNode = document): T | null => root.querySelector<T>(`[data-h="${name}"]`);
export const hooks = <T extends Element = HTMLElement>(name: string, root: ParentNode = document): T[] => [...root.querySelectorAll<T>(`[data-h="${name}"]`)];

export function text(el: Element | null | undefined, v: string): void {
  if (el && el.textContent !== v) el.textContent = v;
}
export function attr(el: Element | null | undefined, name: string, v: string | number | null): void {
  if (!el) return;
  if (v === null) { if (el.hasAttribute(name)) el.removeAttribute(name); return; }
  const s = String(v);
  if (el.getAttribute(name) !== s) el.setAttribute(name, s);
}
export function css(el: Element | null | undefined, prop: string, v: string): void {
  const style = (el as HTMLElement | null)?.style;
  if (style && style.getPropertyValue(prop) !== v) style.setProperty(prop, v);
}
/** Shows or hides: the hidden attribute for HTML, display="none" for SVG. */
export function show(el: Element | null | undefined, on: boolean): void {
  if (!el) return;
  if (el instanceof HTMLElement) { if (el.hidden === on) el.hidden = !on; }
  else attr(el, 'display', on ? null : 'none');
}
/** Swaps between two sets of classes. */
export function swap(el: Element | null | undefined, on: boolean, yes: string, no: string): void {
  if (!el) return;
  el.classList.remove(...(on ? no : yes).split(' ').filter(Boolean));
  el.classList.add(...(on ? yes : no).split(' ').filter(Boolean));
}
/** Plays the .enter entrance again (globals.css), as when an element is drawn anew. */
export function replay(el: Element | null | undefined, cls = 'enter'): void {
  if (!el) return;
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
}
export const reducedMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
