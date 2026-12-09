// The "Share my wick" dialog. Server HTML with empty slots; the homepage's script (lib/home/main.ts, share)
// fills in the card, the text and the links when it opens, from the founder's months and verdict only.
import { Button } from './ui';
import { Cup } from './visitor';

export function ShareDialog() {
  return (
    <dialog data-h="share" aria-labelledby="share-title"
      className="m-auto w-[min(560px,calc(100vw-24px))] rounded-xl bg-card p-0 text-ink shadow-2xl backdrop:bg-ink/60 backdrop:backdrop-blur-sm open:animate-[pop_0.35s_var(--ease-out-expo)]">
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 id="share-title" className="text-xl font-semibold tracking-tight">Share your wick</h2>
          <button type="button" data-act="close" aria-label="Close" className="grid size-8 place-items-center rounded-full hover:bg-mist">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" strokeLinecap="round" /></svg>
          </button>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn on demand by the API, not a static asset */}
        <img data-h="share-img" alt="" width={1200} height={630} className="mt-4 h-auto w-full rounded-lg bg-night" />
        <p className="mt-3 text-[13px] text-mute">The link carries two things: months of runway and the verdict. No cash, revenue or name.</p>
        <div className="mt-4 rounded-lg bg-mist p-4 text-sm leading-relaxed">
          <span data-h="share-text" />
          <span data-h="share-url" className="mt-1 block break-all font-mono text-xs text-mute" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button href="#" target="_blank" rel="noopener" data-share="x">Post on X</Button>
          <Button variant="ghost" href="#" target="_blank" rel="noopener" data-share="linkedin">LinkedIn</Button>
          <Button variant="ghost" href="#" target="_blank" rel="noopener" data-share="whatsapp">WhatsApp</Button>
          <Button variant="ghost" data-share="copy">Copy</Button>
          <Button variant="ghost" href="#" download="my-wick.png" target="_blank" data-share="image">Save image</Button>
        </div>
        <p data-h="share-coffee" hidden className="mt-5 border-t border-line pt-4 text-[13px] text-mute">
          Monthwick is free, with no sign-up and no ad tracking.{' '}
          <a data-h="coffee" data-place="share" href="#" target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
            <Cup />If it saved you a spreadsheet, buy us a coffee
          </a>
        </p>
      </div>
    </dialog>
  );
}
