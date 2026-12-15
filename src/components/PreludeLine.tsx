// what the opening's film is saying, where the card that follows it will stand, and its one
// control. the film holds the page while it plays (preludeRun.ts), and Skip comes up at the first
// press, key or wheel: until then it is there for the keyboard and a screen reader, which find it
// without one. the words are for the eye, timed to the picture; the shell's live region says once
// that a film is playing

import { useRef } from 'react';
import { skipPrelude, usePreludeLine, usePreludeSkip } from '../lib/prelude';

export default function PreludeLine({ place }: { place: React.CSSProperties }) {
  const { line, seconds, leaving } = usePreludeLine();
  const offered = usePreludeSkip();
  const pressed = useRef(false);
  return (
    <section aria-label="Opening film" className="prelude pointer-events-none absolute z-30" data-leaving={leaving ? '' : undefined} style={place}>
      <span aria-hidden="true" className="prelude-time tnum select-none text-[12px] font-medium text-ink">
        {seconds} s left
      </span>
      <p aria-hidden="true" className="prelude-line text-balance text-center text-[15px] font-medium leading-snug text-ink">
        {/* keyed by its words, so each line comes in as a new one */}
        {line && <span key={line}>{line}</span>}
      </p>
      <button
        type="button"
        data-shown={offered ? '' : undefined}
        onPointerDown={() => {
          pressed.current = true;
        }}
        // the press that brought it up may lift over it, and a phone sends that click here: only a
        // press that began on it counts, or a key's, which has no press (detail 0)
        onClick={(e) => {
          if (pressed.current || e.detail === 0) skipPrelude();
        }}
        // not to be selected: an iPhone takes a long press on a word for itself, calls the press
        // off and starts a selection, which follows the finger onto the card
        className="glass btn-glass prelude-skip select-none rounded-full px-3.5 py-1.5 text-[12px] text-ink-dim"
      >
        Skip
      </button>
    </section>
  );
}
