'use client';
// A split-flap display, like a station departures board. Each tile spins through its characters until
// it lands on the target, tiles starting a beat apart. With reduced motion the text is shown at once.
import { Fragment, useEffect, useState, type CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';
import { cn } from '@/lib/cn';

const DIGITS = ' 0123456789';
const LETTERS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const STEP_MS = 80;   // one flip per tile per step
const STAGGER_MS = 55; // each tile starts this long after the one before

/** The next character a tile shows on its way to `to`. */
function step(from: string, to: string): string {
  const set = DIGITS.includes(to) ? DIGITS : LETTERS.includes(to) ? LETTERS : null;
  if (!set || !set.includes(from)) return to; // punctuation, or a tile from another set: land directly
  return set.charAt((set.indexOf(from) + 1) % set.length);
}

function Tile({ ch }: { ch: string }) {
  const [s, setS] = useState({ cur: ch, prev: ch, k: 0 });
  if (ch !== s.cur) setS({ cur: ch, prev: s.cur, k: s.k + 1 }); // a new character: flip from the old one
  return (
    <span className="flap" aria-hidden="true">
      <span className="flap-half top"><span>{s.cur}</span></span>
      <span className="flap-half bottom"><span>{s.prev}</span></span>
      {s.k > 0 && (
        <Fragment key={s.k}>
          <span className="flap-half top flap-leaf"><span>{s.prev}</span></span>
          <span className="flap-half bottom flap-leaf"><span>{s.cur}</span></span>
        </Fragment>
      )}
    </span>
  );
}

/**
 * One row of tiles. `text` is right-aligned in `length` tiles (blank tiles fill the left, as on a real
 * board). Nothing moves until `run` is true; then the row spins up to the text.
 */
export function FlapRow({ text, length, run, height, label, className }: {
  text: string; length?: number; run: boolean; height: string; label: string; className?: string;
}) {
  const reduce = useReducedMotion();
  const target = text.toUpperCase().padStart(Math.max(length ?? 0, text.length), ' ');
  const [shown, setShown] = useState(() => ' '.repeat(target.length));

  useEffect(() => {
    if (!run) return;
    if (reduce) { setShown(target); return; }
    const t0 = performance.now();
    const id = setInterval(() => {
      const elapsed = performance.now() - t0;
      setShown(prev => {
        const cur = prev.padStart(target.length, ' ').slice(-target.length);
        let next = '', moving = false;
        for (let i = 0; i < target.length; i++) {
          const c = cur.charAt(i), want = target.charAt(i);
          if (c === want || elapsed < i * STAGGER_MS) { next += c; if (c !== want) moving = true; continue; }
          const n = step(c, want);
          next += n; if (n !== want) moving = true;
        }
        if (!moving) clearInterval(id);
        return next;
      });
    }, STEP_MS);
    return () => clearInterval(id);
  }, [run, target, reduce]);

  return (
    <span role="img" aria-label={label} className={cn('flex gap-[3px]', className)} style={{ '--fh': height } as CSSProperties}>
      {[...shown.padStart(target.length, ' ').slice(-target.length)].map((c, i) => <Tile key={i} ch={c} />)}
    </span>
  );
}
