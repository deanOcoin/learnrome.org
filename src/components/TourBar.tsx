// tours are not a separate mode, just this bar over the normal interface.
// position comes in derived from the current event, never counted here.

import { useLayoutEffect, useRef } from 'react';
import type { Tour } from '../types';
import { useApp } from '../lib/useAppState';
import { useStepCadence } from '../lib/motion';
import { preloadStory, storyMinutes, useRulerIndex } from '../lib/rulers';
import { coinSrc, storyAt, watchWords } from '../lib/pathStories';
import { ArrowGlyph, CloseGlyph, RouteGlyph } from './ui';

interface Props {
  tour: Tour;
  /** -1 when the reader has wandered off the path */
  step: number;
  stepCount: number;
  onStep: (dir: 1 | -1) => void;
  /** off the path: the way back to the stop the reader left, when there is one to go back to */
  onRejoin?: () => void;
  onExit: () => void;
  /** its height, which grows by a line at a stop with a note or a story */
  onHeight?: (h: number) => void;
}

// the bar goes with the path, and focus would fall to the page. it waits on play (the side dock),
// else on the reading (the sheet at half or full), else on the sheet's own toggle (at a peek the
// reading is inert and won't take it), else on the menu. each is tried until one holds it
function keepFocus() {
  for (const sel of ['[data-play]', '[data-reader-scroll]', '[data-sheet-toggle]', '[data-menu]']) {
    const el = document.querySelector<HTMLElement>(sel);
    el?.focus({ preventScroll: true });
    if (el && document.activeElement === el) return;
  }
}

// when Carry on was pressed from the keyboard: the bar that takes the offer's place gives its Next
// the focus, the way on, rather than leaving it on play at the far end of the page. a moment's
// grace only, so a bar that mounts later for some other reason never takes it
let handOnAt = -Infinity;

/** the bar about to come up takes the focus on its Next: 'Start at the beginning' on the opening,
 * whose card goes as the bar comes (the reading, opening beside it, took it to its fold button) */
export function handOnToBar() {
  handOnAt = performance.now();
}

export default function TourBar({ tour, step, stepCount, onStep, onRejoin, onExit, onHeight }: Props) {
  const app = useApp();
  const nextRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (performance.now() - handOnAt > 500) return;
    handOnAt = -Infinity;
    nextRef.current?.focus({ preventScroll: true });
  }, []);
  useLayoutEffect(() => {
    const el = barRef.current;
    if (!el || !onHeight) return;
    const measure = () => onHeight(Math.round(el.offsetHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      ro.disconnect();
      onHeight(0);
    };
  }, [onHeight]);
  // at a stop: the path's line about it, and the story its event offers. the path waits while the
  // story plays, and closing it comes back here (a story over the app leaves the reading alone)
  const ix = useRulerIndex();
  const here = step < 0 ? undefined : app.events[app.index];
  const note = here ? tour.notes?.[here.id] : undefined;
  const offer = storyAt(ix, here);
  // a held key runs through the stops; the bar keeps up rather than chasing them
  const cadence = useStepCadence(app.index);
  const offPath = step < 0;
  // the last stop offers somewhere to go next instead of a dead Next
  const atEnd = !offPath && step >= stepCount - 1;
  const pct = offPath ? 0 : (step + 1) / stepCount;

  return (
    // the count and the icon buttons share the bar's dim colour, set once here. it arrives rather
    // than blinks in (tour-arrive, shell.css)
    <div ref={barRef} className={`glass path-bar tour-arrive z-20 w-full max-w-2xl py-1.5 pl-4 pr-2 text-ink-dim ${note || offer ? 'rounded-[22px]' : 'rounded-full'}`}>
      <div className="flex items-center gap-2 @md:gap-3">
      <span className="text-gold min-w-0 shrink truncate text-[12px] font-semibold">{tour.title}</span>
      {/* in a narrow bar the progress line goes first (off the path it reads zero anyway), and a
          spacer keeps the buttons at the right-hand end */}
      <div className={`path-track h-1 min-w-10 flex-1 overflow-hidden rounded-full ${offPath ? 'hidden @md:block' : 'hidden @sm:block'}`} aria-hidden="true">
        <div
          className="tour-fill h-full w-full"
          style={{ transform: `scaleX(${pct})`, transitionDuration: cadence === 'fast' ? '0ms' : undefined }}
        />
      </div>
      <span className={offPath ? 'flex-1 @md:hidden' : 'flex-1 @sm:hidden'} aria-hidden="true" />
      <span className={`tnum shrink-0 text-[11.5px] ${offPath ? 'hidden @md:inline' : 'hidden @3xs:inline'}`}>
        {/* the stop you're at in full ink, the length of the path quieter */}
        {offPath ? (
          'you’ve wandered off'
        ) : (
          <>
            <span className="font-semibold text-ink">{step + 1}</span> of {stepCount}
          </>
        )}
      </span>
      {/* dim at the first stop with aria-disabled, not disabled: pressed at stop 2 it went dim under
          the reader's focus, and that dropped focus to the page */}
      <button
        type="button"
        onClick={() => step !== 0 && onStep(-1)}
        aria-disabled={step === 0 || undefined}
        className="btn-ghost path-step tap flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
        aria-label="Previous stop"
        title="Previous stop"
      >
        <ArrowGlyph dir="left" />
      </button>
      <button
        ref={nextRef}
        type="button"
        onClick={() => {
          if (offPath && onRejoin) return onRejoin();
          if (!atEnd) return onStep(1);
          // the welcome gives focus back, when it closes, to where it found it: somewhere that
          // outlasts the bar
          keepFocus();
          app.setTour(null);
          app.setShowLanding(true);
        }}
        className="btn-accent tap flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-accent/45 bg-accent/12 py-1 pl-3 pr-2.5 text-[12px] font-medium text-accent"
      >
        {atEnd ? (
          <>
            {/* the long label pushed the close button out of a 320px phone's bar */}
            <span className="@xs:hidden">Other paths</span>
            <span className="hidden @xs:inline">Choose another path</span>
          </>
        ) : offPath ? (
          <>
            <span className="@3xs:hidden">Back</span>
            <span className="hidden @3xs:inline">Back to the path</span>
          </>
        ) : (
          'Next'
        )}
        <ArrowGlyph dir="right" size={10} />
      </button>
      <button
        type="button"
        onClick={() => {
          keepFocus();
          onExit();
        }}
        className="btn-ghost tap flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
        aria-label="Leave the path"
        title="Leave the path"
      >
        <CloseGlyph size={11} />
      </button>
      </div>
      {(note || offer) && (
        // a second line, under the name: what to notice at this stop, then its story
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pb-0.5 pr-2 pt-1">
          {note && <p className="min-w-0 flex-[1_1_16rem] text-pretty text-[12.5px] leading-snug text-ink">{note}</p>}
          {offer && (
            <button
              type="button"
              onClick={() => app.playStory(offer.id)}
              onPointerEnter={() => preloadStory(offer.id)}
              onPointerDown={() => preloadStory(offer.id)}
              onFocus={() => preloadStory(offer.id)}
              className="group tap ml-auto flex shrink-0 items-center gap-2 rounded-full py-0.5 text-left text-[12.5px] text-accent"
            >
              <img src={coinSrc(offer.id)} alt="" width={22} height={22} className="h-[22px] w-[22px] shrink-0 rounded-full" />
              <span className="underline-offset-[3px] group-hover:underline">
                {watchWords(offer)}
                <span className="tnum text-ink-dim" aria-hidden="true">
                  , {storyMinutes(offer.minutes)}
                </span>
                <span className="sr-only">, {offer.minutes} minutes</span>
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

interface OfferProps {
  title: string;
  /** the stop it was left at (0-based), of how many */
  at: number;
  of: number;
  /** fade in as the bar does (never on first paint) */
  arrive: boolean;
  onCarryOn: () => void;
  onClose: () => void;
}

// a path left part way, offered back in the bar's own place when a returning visitor opens the
// bare address: which path, where it stopped, and the way on. quieter than the bar it becomes
// (only the button is gold), and the same size, so Carry on swaps one for the other in place
export function PathOffer({ title, at, of, arrive, onCarryOn, onClose }: OfferProps) {
  const ref = useRef<HTMLDivElement>(null);
  // whatever takes it away (a close, Carry on, a step taken from the keyboard while it had focus),
  // focus would fall to the page with it: it goes where the bar's would
  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      if (el?.contains(document.activeElement)) keepFocus();
    };
  }, []);
  // in the welcome's words for the same thing, so a path left part way reads alike in both
  const stopped = `Stopped at ${at + 1} of ${of}`;
  return (
    <div ref={ref} data-path-offer="" className={`glass z-20 flex w-full max-w-2xl items-center gap-2 rounded-full py-1.5 pl-4 pr-2 text-ink-dim @md:gap-3 ${arrive ? 'tour-arrive' : ''}`}>
      <span className="hidden shrink-0 @md:block">
        <RouteGlyph />
      </span>
      {/* the name over where it stopped in a narrow bar, so the stop is never the part cut off */}
      <span className="min-w-0 flex-1 leading-tight @md:flex @md:items-baseline @md:gap-2">
        <span className="block truncate text-[12px] font-semibold text-ink @md:min-w-0">{title}</span>
        <span className="tnum block shrink-0 text-[11px]">{stopped}</span>
      </span>
      <button
        type="button"
        onClick={(e) => {
          if (e.currentTarget.matches(':focus-visible')) handOnAt = performance.now();
          onCarryOn();
        }}
        aria-label={`Carry on: ${title}, stop ${at + 1} of ${of}`}
        className="btn-accent tap flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-accent/45 bg-accent/12 py-1 pl-3 pr-2.5 text-[12px] font-medium text-accent"
      >
        Carry on
        <ArrowGlyph dir="right" size={10} />
      </button>
      <button type="button" onClick={onClose} className="btn-ghost tap flex h-8 w-8 shrink-0 items-center justify-center rounded-full" aria-label="Not now" title="Not now">
        <CloseGlyph size={11} />
      </button>
    </div>
  );
}
