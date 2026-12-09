// The scrollytelling candle (components/story.tsx). One passive scroll listener, active only while the section
// is on screen, eases a progress value towards the scroll position and writes the figures into the DOM.
import { STAGE_TITLES, STORY, storyView, type Stage, type View } from '../home-view.ts';
import { attr, hook, replay, swap, text } from './dom.ts';

const SVG = 'http://www.w3.org/2000/svg';

export function initStory(start: View): (v: View) => void {
  const section = hook('story');
  if (!section) return () => {};
  const el = (n: string) => hook(n, section);
  const monthEl = el('story-month'), dateEl = el('story-date'), bankEl = el('story-bank');
  const bodyEl = el('story-body'), burntEl = el('story-burnt'), topEl = el('story-top'), flameEl = el('story-flame'), smokeEl = el('story-smoke');
  const stageEl = el('stage'), titleEl = el('stage-title'), copyEl = el('stage-body');
  const raiseEl = el('story-raise'), raiseLabel = el('story-raise-label'), ticksEl = el('story-ticks');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let s = storyView(start), shown = -1, target = 0, raf = 0, stage: Stage = 0;
  const key = (x: typeof s) => JSON.stringify([x.own, x.total, x.raiseFrac, x.body]);
  let drawn = key(s);

  const setStage = (next: Stage, force = false) => {
    if (next === stage && !force) return;
    const moved = next !== stage;
    stage = next;
    text(titleEl, STAGE_TITLES[next]);
    swap(titleEl, next === 2, 'text-accent', '');
    swap(titleEl, next === 3, 'text-dead', '');
    text(copyEl, s.body[next]);
    swap(bankEl, next === 3, 'text-dead', '');
    swap(raiseLabel, next >= 2, 'fill-accent', 'fill-soft');
    // A new stage rises into place; the first one is simply there.
    if (moved && next) replay(stageEl); else if (moved) stageEl?.classList.remove('enter');
  };

  const paint = (v: number) => {
    const f = s.frame(v);
    text(monthEl, f.month); text(dateEl, f.date); text(bankEl, f.bank);
    attr(bodyEl, 'y', f.y); attr(bodyEl, 'height', f.h);
    attr(burntEl, 'd', f.burnt);
    attr(topEl, 'transform', `translate(0 ${f.lift})`);
    attr(flameEl, 'opacity', f.flame); attr(smokeEl, 'opacity', f.smoke);
    setStage(f.stage);
  };
  const measure = () => {
    const r = section.getBoundingClientRect();
    const raw = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    return Math.min(1, Math.max(0, (raw - 0.06) / 0.84));
  };
  const tick = () => {
    // Ease towards the scroll position, like a light spring: fast to follow, no overshoot.
    shown = reduce || shown < 0 ? target : shown + (target - shown) * 0.2;
    if (Math.abs(target - shown) < 0.0005) shown = target;
    paint(shown);
    raf = shown === target ? 0 : requestAnimationFrame(tick);
  };
  const onScroll = () => { target = measure(); if (!raf) raf = requestAnimationFrame(tick); };

  // Listen only while the section is on screen.
  new IntersectionObserver(([e]) => {
    if (e?.isIntersecting) { addEventListener('scroll', onScroll, { passive: true }); onScroll(); }
    else removeEventListener('scroll', onScroll);
  }).observe(section);

  /** Redraws the parts that depend on whose numbers the story runs on. */
  return (v: View) => {
    const next = storyView(v);
    if (key(next) === drawn) return;
    s = next; drawn = key(s);
    text(el('story-button'), s.button); text(el('story-note'), s.note);
    const { X0, X1 } = STORY;
    attr(raiseEl, 'd', `M${X0 - 34} ${s.raiseY}H${X1 + 10}`);
    attr(raiseLabel, 'y', s.raiseY + 4);
    if (ticksEl) {
      ticksEl.replaceChildren(...s.ticks.map(t => {
        const line = document.createElementNS(SVG, 'line');
        line.setAttribute('x1', String(X0 - 10)); line.setAttribute('x2', String(X0));
        line.setAttribute('y1', String(t.y)); line.setAttribute('y2', String(t.y));
        line.setAttribute('stroke', '#121212'); line.setAttribute('stroke-opacity', t.major ? '0.5' : '0.2');
        return line;
      }));
    }
    paint(Math.max(0, shown));
    setStage(stage, true);
  };
}
