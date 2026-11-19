// every event that ever changed this region's status, as jump links

import { useEffect, useRef } from 'react';
import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import type { ControlTimeline } from '../lib/resolveControl';
import { STATUS_LABEL, formatYear, type RegionId, type RomeEvent } from '../types';

interface Props {
  region: RegionId;
  events: RomeEvent[];
  timeline: ControlTimeline;
  currentIndex: number;
  onJump: (index: number) => void;
  onClose: () => void;
  /** the mobile sheet supplies its own scroll container and padding */
  bare?: boolean;
}

export default function RegionHistoryPanel({
  region,
  events,
  timeline,
  currentIndex,
  onJump,
  onClose,
  bare = false,
}: Props) {
  const meta = REGION_META[region];
  const history = timeline.historyOf(region);
  const nowStatus = timeline.stateAt(currentIndex)[region];
  // the name the globe shows for it now; Rome's own name for it follows when that differs
  const name = meta ? regionName(region, nowStatus ?? 'unshown', meta.name, events[currentIndex]?.year) : region;

  // a row in the reader hands focus to the reading as it goes; take it on to the title. a click
  // on the globe leaves focus on the page, and it stays there so Space still plays
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const a = document.activeElement;
    if (a instanceof HTMLElement && a.hasAttribute('data-reader-scroll') && a.contains(titleRef.current)) titleRef.current?.focus({ preventScroll: true });
  }, [region]);

  return (
    <div
      className={bare ? '' : 'scroll-slim h-full overflow-y-auto bg-panel px-5 py-5'}
      aria-label="Region history"
    >
      <button
        onClick={(e) => {
          // the history is about to be replaced by the event: keep focus in the reading
          (e.currentTarget.closest('[data-reader-scroll]') as HTMLElement | null)?.focus({ preventScroll: true });
          onClose();
        }}
        className="mb-4 text-[12px] text-ink-dim transition-colors hover:text-ink">
        ← Back to the event
      </button>
      <h1 ref={titleRef} tabIndex={-1} className="no-ring text-[28px] leading-[1.1] text-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 560, letterSpacing: '-0.01em' }}>
        {name}
      </h1>
      {meta && name !== meta.name && <div className="mt-1 text-[13px] text-ink-dim">As a Roman province, {meta.name}</div>}
      <div className="mt-1 text-[13px] text-ink-dim">{meta?.modernHint}</div>
      <div className="mt-2 text-[13px] text-ink">
        At this point in the story: <span className="font-medium">{STATUS_LABEL[nowStatus]}</span>
      </div>

      <div className="mt-5 text-[10px] uppercase tracking-wider text-ink-dim">
        Everything that ever happened to it
      </div>
      {history.length === 0 ? (
        <p className="prose-body mt-2 text-[13.5px] italic text-ink-dim">
          Nothing changes here in the whole story. It stays on the edge of things, watching.
        </p>
      ) : (
        <ol className="mt-2 space-y-2.5">
          {history.map((h) => {
            const e = events[h.index];
            const isPast = h.index <= currentIndex;
            return (
              <li key={h.index}>
                <button
                  onClick={() => onJump(h.index)}
                  className={`group w-full rounded-xl border px-3 py-2 text-left transition-colors ${
                    h.index === currentIndex
                      ? 'border-accent/60 bg-panel-2'
                      : 'border-line bg-panel-2/50 hover:border-accent/40'
                  }`}
                >
                  <div className="tnum text-[11px] text-accent">{formatYear(e.year)}</div>
                  <div className="text-[13.5px] font-medium text-ink group-hover:text-accent">{e.title}</div>
                  <div className={`mt-0.5 text-[12px] ${isPast ? 'text-ink-dim' : 'text-ink-dim/60'}`}>
                    {STATUS_LABEL[h.from]} → <span className="text-ink">{STATUS_LABEL[h.to]}</span>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
