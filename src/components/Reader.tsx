// the reading surface beside the globe. a sheet of glass you can fold away to the margin when
// you want the planet to yourself; folded, it keeps the date and the title in view

import { useEffect, useRef, type ReactNode } from 'react';
import { useApp } from '../lib/useAppState';
import { formatYear, type RomeEvent } from '../types';
import { useNewReadingAtTop } from './BottomSheet';

/** the folded reader's widest; the tour bar keeps clear of it */
export const FOLDED_W = 320;

interface Props {
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  style?: React.CSSProperties;
}

export default function SideReader({ open, onToggle, children, style }: Props) {
  const app = useApp();
  const foldRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  // folding swaps one button for another; keep keyboard focus on whichever is there now
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (!document.activeElement || document.activeElement === document.body) (open ? foldRef : openRef).current?.focus();
  }, [open]);
  const { onPath, prev, next, go } = useNeighbours();
  const scrollRef = useRef<HTMLDivElement>(null);
  useNewReadingAtTop(scrollRef);

  if (!open) {
    return (
      <div className="pointer-events-auto absolute z-20" style={style}>
        <button
          ref={openRef}
          onClick={onToggle}
          className="glass group flex items-center gap-3 rounded-2xl py-2.5 pl-4 pr-3 text-left"
          style={{ maxWidth: FOLDED_W }}
          aria-label={`Open the reading panel: ${formatYear(app.event.year)}, ${app.event.title}`}
        >
          <span className="min-w-0">
            <span className="tnum block text-[11px] text-accent">{formatYear(app.event.year)}</span>
            <span className="block truncate text-[14px] text-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 560 }}>
              {app.event.title}
            </span>
          </span>
          <span className="ml-1 flex h-8 shrink-0 items-center gap-1 rounded-full border border-line px-2.5 text-[11.5px] text-ink-dim transition-colors group-hover:border-accent/50 group-hover:text-accent">
            Read
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <path d="M6.5 1.5 3 5l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>
      </div>
    );
  }

  return (
    <aside className="glass-strong pointer-events-auto absolute z-20 flex flex-col overflow-hidden rounded-2xl" style={style} aria-label="Reading">
      <button
        ref={foldRef}
        onClick={onToggle}
        className="hit absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full text-ink-dim transition-colors hover:bg-panel-3 hover:text-ink"
        aria-label="Fold the reading panel away"
        title="Fold away, keep the globe"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M4.5 2 8.5 6l-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {/* focusable so Space, Page Down and End scroll the reading, and a click in the prose
          leaves focus here rather than on the page, where those keys step the story */}
      <div
        ref={scrollRef}
        tabIndex={0}
        role="region"
        aria-label="Reading"
        data-reader-scroll=""
        className="scroll-slim fade-b min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-5 focus-visible:outline-offset-[-2px] [@media(max-height:440px)]:pt-3"
      >
        {children}
      </div>
      {/* a landscape phone has no height to spare, and the timeline dock's arrows do the same job */}
      <nav className="flex shrink-0 items-stretch border-t border-line/70 text-[12px] [@media(max-height:440px)]:hidden" aria-label={onPath ? 'Neighboring stops' : 'Neighboring events'}>
        {onPath && !prev ? (
          <div className="flex min-h-[52px] min-w-0 flex-1 items-center px-4 text-ink-dim">Start of the path</div>
        ) : (
          <StepButton dir={-1} onPath={onPath} event={prev} onClick={() => go(-1)} />
        )}
        <span className="w-px bg-line/70" aria-hidden="true" />
        {onPath && !next ? (
          <div className="flex min-h-[52px] min-w-0 flex-1 items-center justify-end px-4 text-right text-ink-dim">End of the path</div>
        ) : (
          <StepButton dir={1} onPath={onPath} event={next} onClick={() => go(1)} />
        )}
      </nav>
    </aside>
  );
}

/**
 * where Before and Next go. on a tour, and standing on one of its stops, they walk the path;
 * anywhere else they go to the neighbouring event the arrows would, skipping whatever the
 * theme filter hides. the phone sheet's arrows can share this
 */
export function useNeighbours(): { onPath: boolean; prev: RomeEvent | null; next: RomeEvent | null; go: (dir: 1 | -1) => void } {
  const app = useApp();
  if (app.tour && app.tourPos >= 0) {
    const stop = (p: number) => (p >= 0 && p < app.tourSteps.length ? app.events[app.tourSteps[p]] : null);
    return { onPath: true, prev: stop(app.tourPos - 1), next: stop(app.tourPos + 1), go: (dir) => app.tourStep(dir) };
  }
  const near = (dir: 1 | -1) => {
    let i = app.index + dir;
    while (i >= 0 && i < app.events.length && app.visibleSet && !app.visibleSet.has(i)) i += dir;
    return i >= 0 && i < app.events.length ? app.events[i] : null;
  };
  return { onPath: false, prev: near(-1), next: near(1), go: (dir) => app.step(dir) };
}

function StepButton({ dir, onPath, event, onClick }: { dir: 1 | -1; onPath: boolean; event: RomeEvent | null; onClick: () => void }) {
  const kicker = onPath ? (dir < 0 ? 'Stop before' : 'Next stop') : dir < 0 ? 'Before' : 'Next';
  const label = event ? event.title : dir < 0 ? 'The beginning' : 'The end';
  return (
    <button
      onClick={onClick}
      disabled={!event}
      title={`${dir < 0 ? (onPath ? 'Previous stop' : 'Previous event') : onPath ? 'Next stop' : 'Next event'} (${dir < 0 ? '←' : '→'})`}
      className={`group flex min-h-[52px] min-w-0 flex-1 items-center gap-2 px-4 transition-colors hover:bg-panel-3/60 disabled:opacity-35 disabled:hover:bg-transparent ${dir > 0 ? 'flex-row-reverse text-right' : 'text-left'}`}
    >
      <span className="text-accent/70 transition-colors group-hover:text-accent" aria-hidden="true">
        {dir < 0 ? '←' : '→'}
      </span>
      <span className="min-w-0">
        {/* the word gives way before the year does */}
        <span className={`tnum flex min-w-0 gap-1 text-[10px] uppercase tracking-[0.12em] text-ink-dim ${dir > 0 ? 'justify-end' : ''}`}>
          <span className="truncate">{kicker}</span>
          {event && <span className="shrink-0">· {formatYear(event.year)}</span>}
        </span>
        <span className="block truncate text-ink">{label}</span>
      </span>
    </button>
  );
}
