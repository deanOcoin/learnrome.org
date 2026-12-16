// the strip across the top: the name, one way to find anything, the rulers and a menu. it
// stands on the scrim's top fade rather than in a bar, so the globe runs to the edge; three
// controls and no boxes. the paths, Common mistakes and At a glance are rows in the menu (their
// keys and their links go on as before)

import { useApp } from '../lib/useAppState';
import { preloadRulers } from '../lib/rulers';

interface Props {
  compact: boolean;
  /** a wide side dock (the search field has its full width) */
  wide?: boolean;
  onMenu: () => void;
}

// heavier and tighter than before at the same width, so nothing beside it moves; Rome in a gold
// that fades along the word
export function Wordmark({ size = 19 }: { size?: number }) {
  return (
    <span className="wordmark leading-none text-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 660, letterSpacing: '-0.03em', fontSize: size }}>
      Learn<span className="text-gold">Rome</span>
    </span>
  );
}

export default function TopBar({ compact, onMenu }: Props) {
  const app = useApp();
  const mac = typeof navigator !== 'undefined' && /Mac|iP(hone|ad|od)/.test(navigator.platform);
  // a finger's 44px on a phone, 36 under a mouse
  const box = compact ? 'h-11 min-w-11' : 'h-9 min-w-9';
  return (
    <header className="topbar pad-top-safe pad-x-safe pointer-events-none absolute inset-x-0 top-0 z-30">
      <div className="flex h-14 items-center gap-3 px-3 sm:px-4">
        <button
          type="button"
          onClick={() => app.setShowLanding(true)}
          // a finger's height on a phone, where the name is a button like the others
          className={`pointer-events-auto flex gap-2.5 rounded-md pr-1 ${compact ? 'min-h-11 items-center' : 'items-baseline py-1'}`}
          title="Start somewhere: the guided paths"
        >
          <Wordmark size={compact ? 17 : 19} />
          {!compact && <span className="over-globe top-range tnum hidden text-[11px] font-medium text-ink-dim md:inline">1000 BCE to 476 CE</span>}
        </button>

        <div className="flex min-w-0 flex-1 justify-center">
          {!compact && (
            <button
              type="button"
              onClick={() => app.setShowPalette(true)}
              className="top-search top-pill pointer-events-auto flex h-9 w-full max-w-[420px] items-center gap-2.5 rounded-[6px] px-3.5 text-left text-[13px]"
              title={`Search everything (${mac ? '⌘' : 'Ctrl+'}K)`}
            >
              <SearchGlyph />
              <span className="min-w-0 flex-1 truncate">Search for an event, a person, a place or a year</span>
              <kbd className="kbd-soft rounded-[4px] px-1.5 text-[10.5px] leading-[1.5]">{mac ? '⌘K' : 'Ctrl K'}</kbd>
            </button>
          )}
        </div>

        <nav className="pointer-events-auto flex items-center gap-1" aria-label="Main">
          {compact && (
            <button type="button" onClick={() => app.setShowPalette(true)} aria-label="Search" title="Search" className={`top-icon top-pill flex items-center justify-center rounded-[6px] ${box}`}>
              <SearchGlyph />
            </button>
          )}
          {/* the rulers beside search: named in words (an unnamed wreath was easy to miss), on the
              fade with no box. on the narrowest phones the wreath goes and the word stays */}
          <button
            type="button"
            onClick={() => app.openRulers(null)}
            onPointerEnter={preloadRulers}
            onPointerDown={preloadRulers}
            onFocus={preloadRulers}
            title="Rulers (R)"
            className={`top-icon top-pill flex items-center justify-center gap-1.5 rounded-[6px] text-[13px] ${compact ? 'h-11 px-2.5 max-[359px]:px-2' : 'h-9 px-2.5'}`}
          >
            <span className="max-[359px]:hidden">
              <RulersGlyph />
            </span>
            <span className="top-pill-label">Rulers</span>
          </button>
          {/* data-menu: where the path bar leaves focus when nothing nearer can take it */}
          <button type="button" onClick={onMenu} data-menu="" aria-label="Menu" title="Menu" className={`top-icon top-pill flex items-center justify-center rounded-[6px] ${box}`}>
            <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </button>
        </nav>
      </div>
    </header>
  );
}

export function SearchGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="4.6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10.6 10.6 14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * the rulers: a laurel wreath, four leaves a side, open at the top. filled, as the key's swatch
 * and the path's stops are: drawn as strokes at 14px the leaves read as a ring of ticks
 */
export function RulersGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M5.9 12.5Q5.9 9.9 3.3 9.4Q3.3 12 5.9 12.5ZM8.1 12.5Q10.7 12 10.7 9.4Q8.1 9.9 8.1 12.5ZM3.1 10.9Q4.6 8.8 2.8 6.9Q1.3 9.1 3.1 10.9ZM10.9 10.9Q12.7 9.1 11.2 6.9Q9.4 8.8 10.9 10.9ZM1.8 8Q4.2 7.1 3.8 4.6Q1.4 5.5 1.8 8ZM12.2 8Q12.6 5.5 10.2 4.6Q9.8 7.1 12.2 8ZM2.3 4.9Q4.9 5.6 6 3.2Q3.5 2.6 2.3 4.9ZM11.7 4.9Q10.5 2.6 8 3.2Q9.1 5.6 11.7 4.9Z"
        fill="currentColor"
      />
    </svg>
  );
}
