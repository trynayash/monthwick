'use client';
// A slim announcement strip at the top of the fixed header, on the homepage only. It is in the
// server-rendered HTML, so it shows without JavaScript. A visitor who closes it never sees it again:
// the small script below runs before first paint and hides it, so there is no flash on later visits.
// While it shows, :root has --banner (globals.css), which the hero and in-page anchors add to their offsets.

const KEY = 'mw-banner-launch-2026-12';
const HIDE = `try{localStorage.getItem('${KEY}')&&document.documentElement.setAttribute('data-banner-off','')}catch(e){}`;

/** live: close with React (the app's pages). The homepage passes false: its own script wires the button. */
export function LaunchBanner({ lead, text, live = true }: { lead: string; text: string; live?: boolean }) {
  const close = () => {
    try { localStorage.setItem(KEY, '1'); } catch {}
    document.documentElement.setAttribute('data-banner-off', '');
  };
  return (
    <div className="launch-banner relative h-9 bg-night text-[#fbfaf7]" role="region" aria-label="Announcement">
      <script dangerouslySetInnerHTML={{ __html: HIDE }} />
      <div className="wrap flex h-full items-center justify-center gap-2.5 pr-10 text-[13px] sm:pr-0">
        <span aria-hidden="true" className="size-[7px] shrink-0 rotate-45 rounded-[1px] bg-accent shadow-[0_0_8px_rgb(255_79_0/0.7)]" />
        <p className="truncate"><span className="font-medium">{lead}</span><span className="hidden text-white/70 sm:inline"> · {text}</span></p>
      </div>
      <button type="button" onClick={live ? close : undefined} data-h="banner-close" aria-label="Close announcement" className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white sm:right-4">
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" strokeLinecap="round" /></svg>
      </button>
    </div>
  );
}
