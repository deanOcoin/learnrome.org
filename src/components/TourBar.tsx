// tours are not a separate mode, just this bar over the normal interface.
// position comes in derived from the current event, never counted here.

import type { Tour } from '../types';

interface Props {
  tour: Tour;
  /** -1 when the reader has wandered off the path */
  step: number;
  stepCount: number;
  onStep: (dir: 1 | -1) => void;
  onExit: () => void;
}

export default function TourBar({ tour, step, stepCount, onStep, onExit }: Props) {
  const offPath = step < 0;
  const pct = offPath ? 0 : ((step + 1) / stepCount) * 100;

  return (
    <div className="glass z-20 flex w-full max-w-2xl items-center gap-3 rounded-full py-1.5 pl-4 pr-2">
      <span className="min-w-0 shrink truncate text-[12px] font-medium text-accent">{tour.title}</span>
      <div className="h-1 min-w-16 flex-1 overflow-hidden rounded-full bg-line">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="tnum shrink-0 text-[11.5px] text-ink-dim">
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
        onClick={() => onStep(1)}
        disabled={!offPath && step >= stepCount - 1}
        className="shrink-0 rounded-full border border-accent/45 bg-accent/12 px-3 py-1 text-[12px] text-accent hover:bg-accent/20 disabled:opacity-30"
      >
        {offPath ? 'Back to the path →' : 'Next →'}
      </button>
      <button onClick={onExit} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-dim hover:text-ink" aria-label="Leave the tour" title="Leave the tour">
        ×
      </button>
    </div>
  );
}
