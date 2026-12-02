// a first visit's opening: the planet has the window to itself for a moment, then this offers
// the paths over it. not a dialog: the globe stays live under it, to turn and to press. a path,
// 'Explore on my own', Escape or any move to another event ends the opening (useAppState)

import { useEffect, useLayoutEffect, useRef } from 'react';
import { TOURS } from '../data/tours';
import { RouteGlyph, countWord } from './ui';

interface Props {
  /** up, or still waiting for the planet's moment (laid out and measured all the same) */
  shown: boolean;
  /** where the shell puts it */
  place: React.CSSProperties;
  /** its height, so the globe can frame itself above it */
  onHeight: (h: number) => void;
  onPaths: () => void;
  onExplore: () => void;
  /** words for the app's live region: the offer is said once as it comes up */
  onSay?: (text: string) => void;
}

const LEAD = `${countWord(TOURS.length, true)} paths walk you through the story stop by stop, and the globe turns to each place in its year.`;

export default function Opening({ shown, place, onHeight, onPaths, onExplore, onSay }: Props) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => onHeight(Math.round(el.offsetHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      ro.disconnect();
      onHeight(0);
    };
  }, [onHeight]);

  // the offer is hidden from a screen reader until it is up, then comes up without a word: it is
  // said once, as the path row's offer is
  const said = useRef(false);
  useEffect(() => {
    if (!shown || said.current) return;
    said.current = true;
    onSay?.(`Take a guided path. ${LEAD} Choose a path, or explore on your own.`);
  }, [shown, onSay]);

  // Escape is a choice too: the reader would rather look around. only while it is up and Escape
  // has nothing else to close: a dialog (the paths themselves close on it and hand back to this),
  // a card on the globe. that is seen before anything closes, as the app's own Escape sees it
  useEffect(() => {
    if (!shown) return;
    let busy = false;
    const see = (e: KeyboardEvent) => {
      if (e.key === 'Escape') busy = !!document.querySelector('[aria-modal="true"], [role="dialog"]:not(.reader-sheet), .globe-tip, .rc-peek');
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onExplore();
    };
    window.addEventListener('keydown', see, true);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', see, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [shown, onExplore]);

  return (
    <section
      ref={ref}
      aria-labelledby="opening-title"
      data-shown={shown ? '' : undefined}
      // until it is up it is laid out (the globe frames itself above it) but out of reach
      inert={!shown}
      className="opening glass-strong pointer-events-auto absolute z-30 rounded-2xl px-5 pb-4 pt-[18px]"
      style={place}
    >
      <h2 id="opening-title" className="opening-title text-[19px] leading-tight text-ink">
        Take a guided path
      </h2>
      {/* on a short screen the planet needs the room more than the second sentence, and on a
          phone held sideways more than any: the title and the two buttons say enough */}
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-dim [@media(max-height:480px)]:hidden">
        {LEAD}
        <span className="[@media(max-height:700px)]:hidden">
          {' '}
          The first goes from the huts on the Palatine to the fall of Constantinople.
        </span>
      </p>
      <div className="mt-3.5 flex flex-wrap items-center gap-2.5 text-[13px]">
        <button type="button" onClick={onPaths} className="btn-accent tap inline-flex items-center gap-2 rounded-full border px-4 py-2 font-medium text-accent">
          <RouteGlyph />
          Choose a path
        </button>
        <button type="button" onClick={onExplore} className="dlg-btn tap rounded-full px-3.5 py-2">
          Explore on my own
        </button>
      </div>
    </section>
  );
}
