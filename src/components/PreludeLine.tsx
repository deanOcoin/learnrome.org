// what the opening's film is saying, where the card that follows it will stand, how long it has
// left, and its controls. the film holds the page while it plays (preludeRun.ts), and Skip comes
// up beside the count at the first press, key or wheel: until then it is there for the keyboard and
// a screen reader, which find it without one. the timed words are for the eye; a screen reader has
// the whole script as a list to read at its own pace, and the shell's live region says once that a
// film is playing

import { MusicButton } from './MusicButton';
import { useRef } from 'react';
import { offerPreludeSkip, skipPrelude, usePreludeLine, usePreludeSkip } from '../lib/prelude';
// this chunk is fetched only as the film starts, with the script already in
import { LINES } from '../lib/preludeScript';

// the ring's circumference, for a radius of 5.5
const RING = 2 * Math.PI * 5.5;

export default function PreludeLine({ place }: { place: React.CSSProperties }) {
  const { line, seconds, leaving, lineLeaving } = usePreludeLine();
  const offered = usePreludeSkip();
  const pressed = useRef(false);
  // the first count is the whole film, so the ring is full when it begins
  const total = useRef(0);
  if (seconds > total.current) total.current = seconds;
  const left = total.current ? seconds / total.current : 0;
  return (
    <section aria-label="Opening film" className="prelude pointer-events-none absolute z-30" data-leaving={leaving ? '' : undefined} style={place}>
      <p aria-hidden="true" data-fading={lineLeaving || undefined} className="prelude-line text-balance text-center text-[15px] font-medium leading-snug text-ink">
        {/* keyed by its words, so each line comes in as a new one */}
        {line && <span key={line}>{line}</span>}
      </p>
      <ol className="sr-only">
        {LINES.map(([, , words]) => (
          <li key={words}>{words}</li>
        ))}
      </ol>
      {/* the count and the way out stand together, the count where it always was and Skip beside it */}
      <div className="prelude-side" onClick={offerPreludeSkip}>
        <span aria-hidden="true" className="prelude-time tnum select-none">
          <svg viewBox="0 0 14 14" width="14" height="14" className="prelude-ring">
            <circle cx="7" cy="7" r="5.5" className="prelude-ring-track" />
            <circle cx="7" cy="7" r="5.5" className="prelude-ring-left" strokeDasharray={RING} strokeDashoffset={RING * (1 - left)} />
          </svg>
          {seconds} s
        </span>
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
          className="glass btn-glass prelude-skip select-none rounded-full px-3.5 py-1.5 text-[12px] text-ink"
        >
          Skip
        </button>
        <MusicButton />
      </div>
    </section>
  );
}
