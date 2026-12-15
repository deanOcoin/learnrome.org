// what the opening's film is saying, where the card that follows it will stand, and its one
// control. any press or key stops the film (preludeRun.ts): the button is there so that this is
// said, and so the keyboard has somewhere to go. the words are for the eye, timed to the picture;
// the shell's live region says once that a film is playing

import { skipPrelude, usePreludeLine } from '../lib/prelude';

export default function PreludeLine({ place }: { place: React.CSSProperties }) {
  const line = usePreludeLine();
  return (
    <section aria-label="Opening film" className="prelude pointer-events-none absolute z-30" style={place}>
      <p aria-hidden="true" className="prelude-line text-balance text-center text-[15px] font-medium leading-snug text-ink">
        {/* keyed by its words, so each line comes in as a new one */}
        {line && <span key={line}>{line}</span>}
      </p>
      <button type="button" onClick={skipPrelude} className="glass btn-glass prelude-skip pointer-events-auto rounded-full px-3.5 py-1.5 text-[12px] text-ink-dim">
        Skip
      </button>
    </section>
  );
}
