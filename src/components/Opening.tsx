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
}

export default function Opening({ shown, place, onHeight, onPaths, onExplore }: Props) {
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

  // Escape is a choice too: the reader would rather look around. only while it is up and nothing
  // modal sits over it (the paths themselves close on Escape and hand back to this)
  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.querySelector('[aria-modal="true"]')) return;
      onExplore();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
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
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-dim">
        {countWord(TOURS.length, true)} paths walk you through the story stop by stop, and the globe turns to each place in its
        year.
        {/* on a short phone the planet needs the room more than the second sentence */}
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
