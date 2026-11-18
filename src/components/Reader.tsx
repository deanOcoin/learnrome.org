// the reading surface beside the globe. a sheet of glass you can fold away to the margin when
// you want the planet to yourself; folded, it keeps the date and the title in view

import { useEffect, useRef, type ReactNode } from 'react';
import { useApp } from '../lib/useAppState';
import { formatYear } from '../types';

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
  // the same neighbours the arrows go to, which skip whatever the theme filter hides
  const near = (dir: 1 | -1) => {
    let i = app.index + dir;
    while (i >= 0 && i < app.events.length && app.visibleSet && !app.visibleSet.has(i)) i += dir;
    return i >= 0 && i < app.events.length ? app.events[i] : null;
  };
  const prev = near(-1);
  const next = near(1);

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
        className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full text-ink-dim transition-colors hover:bg-panel-3 hover:text-ink"
        aria-label="Fold the reading panel away"
        title="Fold away, keep the globe"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M4.5 2 8.5 6l-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="scroll-slim fade-b min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-5">{children}</div>
      <nav className="flex shrink-0 items-stretch border-t border-line/70 text-[12px]" aria-label="Neighboring events">
        <StepButton dir={-1} label={prev ? prev.title : 'The beginning'} year={prev?.year} disabled={!prev} onClick={() => app.step(-1)} />
        <span className="w-px bg-line/70" aria-hidden="true" />
        <StepButton dir={1} label={next ? next.title : 'The end'} year={next?.year} disabled={!next} onClick={() => app.step(1)} />
      </nav>
    </aside>
  );
}

function StepButton({ dir, label, year, disabled, onClick }: { dir: 1 | -1; label: string; year?: number; disabled: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={dir < 0 ? 'Previous event (←)' : 'Next event (→)'}
      className={`group flex min-h-[52px] min-w-0 flex-1 items-center gap-2 px-4 transition-colors hover:bg-panel-3/60 disabled:opacity-35 disabled:hover:bg-transparent ${dir > 0 ? 'flex-row-reverse text-right' : 'text-left'}`}
    >
      <span className="text-accent/70 transition-colors group-hover:text-accent" aria-hidden="true">
        {dir < 0 ? '←' : '→'}
      </span>
      <span className="min-w-0">
        <span className="tnum block text-[10px] uppercase tracking-[0.12em] text-ink-dim">{dir < 0 ? 'Before' : 'Next'}{year != null ? ` · ${formatYear(year)}` : ''}</span>
        <span className="block truncate text-ink">{label}</span>
      </span>
    </button>
  );
}
