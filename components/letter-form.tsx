// The weekly letter's sign-up, in the homepage's closing band. Server HTML; the homepage's script
// (lib/home/main.ts, letter) sends it to the API.
import { Button } from './ui';

export const LETTER_NOTE = 'One email a week: real numbers, one new tool. Unsubscribe in one click.';

export function LetterForm() {
  return (
    <>
      <div>
        <h3 className="text-[20px] font-medium tracking-[-0.015em]">The weekly letter</h3>
        <p data-h="letter-note" className="mt-1.5 text-[14px] text-white/55" role="status">{LETTER_NOTE}</p>
        <p className="mt-1 text-[12px] text-white/55">Your email is used only for the letter. <a href="/privacy" className="underline decoration-white/30 underline-offset-2 hover:text-white/70">Privacy Policy</a></p>
      </div>
      <form data-h="letter" noValidate className="flex items-center gap-2 border-b border-white/30 pb-2 transition-colors focus-within:border-white">
        <label htmlFor="letter-email" className="sr-only">Email address</label>
        <input id="letter-email" name="email" type="email" required autoComplete="email" placeholder="you@startup.com" className="h-11 min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-white/50" />
        <input name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
        <Button type="submit" variant="light"><span data-h="letter-button">Subscribe</span></Button>
      </form>
    </>
  );
}
