// tours are not a separate mode, just this bar over the normal interface.
// position comes in derived from the current event, never counted here.

import type { Tour } from '../types';
import { useApp } from '../lib/useAppState';
import { useStepCadence } from '../lib/motion';
import { ArrowGlyph, CloseGlyph } from './ui';

interface Props {
  tour: Tour;
  /** -1 when the reader has wandered off the path */
  step: number;
  stepCount: number;
  onStep: (dir: 1 | -1) => void;
  onExit: () => void;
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

export default function TourBar({ tour, step, stepCount, onStep, onExit }: Props) {
  const app = useApp();
  // a held key runs through the stops; the bar keeps up rather than chasing them
  const cadence = useStepCadence(app.index);
  const offPath = step < 0;
  // the last stop offers somewhere to go next instead of a dead Next
  const atEnd = !offPath && step >= stepCount - 1;
  const pct = offPath ? 0 : (step + 1) / stepCount;

  return (
    // the count and the icon buttons share the bar's dim colour, set once here. it arrives rather
    // than blinks in (tour-arrive, shell.css)
    <div className="glass tour-arrive z-20 flex w-full max-w-2xl items-center gap-2 rounded-full py-1.5 pl-4 pr-2 text-ink-dim @md:gap-3">
      <span className="min-w-0 shrink truncate text-[12px] font-medium text-accent">{tour.title}</span>
      {/* in a narrow bar the progress line goes first (off the path it reads zero anyway), and a
          spacer keeps the buttons at the right-hand end */}
      <div className={`h-1 min-w-10 flex-1 overflow-hidden rounded-full bg-line ${offPath ? 'hidden @md:block' : 'hidden @sm:block'}`} aria-hidden="true">
        <div
          className="tour-fill h-full w-full bg-accent"
          style={{ transform: `scaleX(${pct})`, transitionDuration: cadence === 'fast' ? '0ms' : undefined }}
        />
      </div>
      <span className={offPath ? 'flex-1 @md:hidden' : 'flex-1 @sm:hidden'} aria-hidden="true" />
      <span className={`tnum shrink-0 text-[11.5px] ${offPath ? 'hidden @md:inline' : 'hidden @3xs:inline'}`}>
        {offPath ? 'you’ve wandered off' : `${step + 1} of ${stepCount}`}
      </span>
      {/* dim at the first stop with aria-disabled, not disabled: pressed at stop 2 it went dim under
          the reader's focus, and that dropped focus to the page */}
      <button
        type="button"
        onClick={() => step !== 0 && onStep(-1)}
        aria-disabled={step === 0 || undefined}
        className="btn-ghost tap flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line"
        aria-label="Previous stop"
        title="Previous stop"
      >
        <ArrowGlyph dir="left" />
      </button>
      <button
        type="button"
        onClick={() => {
          if (!atEnd) return onStep(1);
          // the welcome gives focus back, when it closes, to where it found it: somewhere that
          // outlasts the bar
          keepFocus();
          app.setTour(null);
          app.setShowLanding(true);
        }}
        className="btn-accent tap flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-accent/45 bg-accent/12 py-1 pl-3 pr-2.5 text-[12px] text-accent"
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
  );
}
