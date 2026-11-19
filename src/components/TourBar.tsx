// tours are not a separate mode, just this bar over the normal interface.
// position comes in derived from the current event, never counted here.

import type { Tour } from '../types';
import { useApp } from '../lib/useAppState';

interface Props {
  tour: Tour;
  /** -1 when the reader has wandered off the path */
  step: number;
  stepCount: number;
  onStep: (dir: 1 | -1) => void;
  onExit: () => void;
}

export default function TourBar({ tour, step, stepCount, onStep, onExit }: Props) {
  const app = useApp();
  const offPath = step < 0;
  // the last stop offers somewhere to go next instead of a dead Next
  const atEnd = !offPath && step >= stepCount - 1;
  const pct = offPath ? 0 : ((step + 1) / stepCount) * 100;

  return (
    <div className="glass z-20 flex w-full max-w-2xl items-center gap-2 rounded-full py-1.5 pl-4 pr-2 @md:gap-3">
      <span className="min-w-0 shrink truncate text-[12px] font-medium text-accent">{tour.title}</span>
      {/* in a narrow bar the progress line goes first (off the path it reads zero anyway), and a
          spacer keeps the buttons at the right-hand end */}
      <div className={`h-1 min-w-10 flex-1 overflow-hidden rounded-full bg-line ${offPath ? 'hidden @md:block' : 'hidden @sm:block'}`}>
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={offPath ? 'flex-1 @md:hidden' : 'flex-1 @sm:hidden'} aria-hidden="true" />
      <span className={`tnum shrink-0 text-[11.5px] text-ink-dim ${offPath ? 'hidden @md:inline' : 'hidden @3xs:inline'}`}>
        {offPath ? 'you’ve wandered off' : `${step + 1} of ${stepCount}`}
      </span>
      <button
        onClick={() => onStep(-1)}
        disabled={step === 0}
        className="shrink-0 rounded-full border border-line px-2.5 py-1 text-[12px] text-ink-dim hover:text-ink disabled:opacity-30"
        aria-label="Previous stop"
      >
        ←
      </button>
      <button
        onClick={() => {
          if (!atEnd) return onStep(1);
          // the bar goes with the tour; the sheet hands focus back to the reading
          document.querySelector<HTMLElement>('[data-reader-scroll]')?.focus({ preventScroll: true });
          app.setTour(null);
          app.setShowLanding(true);
        }}
        className="shrink-0 whitespace-nowrap rounded-full border border-accent/45 bg-accent/12 px-3 py-1 text-[12px] text-accent hover:bg-accent/20"
      >
        {atEnd ? (
          <>
            {/* the long label pushed the close button out of a 320px phone's bar */}
            <span className="@xs:hidden">Other paths →</span>
            <span className="hidden @xs:inline">Choose another path →</span>
          </>
        ) : offPath ? (
          <>
            <span className="@3xs:hidden">Back →</span>
            <span className="hidden @3xs:inline">Back to the path →</span>
          </>
        ) : (
          'Next →'
        )}
      </button>
      <button onClick={onExit} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-dim hover:text-ink" aria-label="Leave the tour" title="Leave the tour">
        ×
      </button>
    </div>
  );
}
