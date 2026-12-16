// the strip across the top: the name, one way to find anything, the rulers and a menu. it
// stands on the scrim's top fade rather than in a bar, so the globe runs to the edge; three
// controls and no boxes. the paths, Common mistakes and At a glance are rows in the menu (their
// keys and their links go on as before)

import { useApp } from '../lib/useAppState';
import { preloadRulers } from '../lib/rulers';

interface Props {
  compact: boolean;
  /** a wide side dock. unused since search became a word on the fade like the others */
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
  // a finger's 44px on a phone and on any touch screen (an iPad on its side has the desktop's
  // bar), 36 under a mouse
  const box = compact ? 'h-11 min-w-11' : 'h-9 min-w-9 pointer-coarse:h-11 pointer-coarse:min-w-11';
  const tall = compact ? 'h-11' : 'h-9 pointer-coarse:h-11';
  return (
    <header className="topbar pad-top-safe pad-x-safe pointer-events-none absolute inset-x-0 top-0 z-30">
      <div className="flex h-14 items-center gap-3 px-3 sm:px-4">
        <button
          type="button"
          onClick={() => app.setShowLanding(true)}
          // a finger's height on a phone, where the name is a button like the others
          className={`pointer-events-auto flex gap-2.5 rounded-md pr-1 ${compact ? 'min-h-11 items-center' : 'items-baseline py-1 pointer-coarse:min-h-11 pointer-coarse:items-center'}`}
          title="Start somewhere: the guided paths"
        >
          <Wordmark size={compact ? 17 : 19} />
          {!compact && <span className="over-globe top-range tnum hidden text-[11px] font-medium text-ink-dim md:inline">1000 BCE to 476 CE</span>}
        </button>

        <div className="min-w-0 flex-1" />

        {/* three controls on the fade and no box round any of them: search, the rulers, the menu.
            search was a field across the middle with a keycap in it, the one thing up here that
            looked like every other web app; its shortcut is in its tooltip and in the list of keys */}
        <nav className="pointer-events-auto flex items-center gap-1" aria-label="Main">
          <button
            type="button"
            onClick={() => app.setShowPalette(true)}
            aria-label="Search"
            aria-keyshortcuts={mac ? 'Meta+K /' : 'Control+K /'}
            title={`Search for an event, a person, a place or a year (${mac ? '⌘K' : 'Ctrl+K'})`}
            className={`top-icon top-pill flex items-center justify-center gap-1.5 rounded-[6px] text-[13px] ${compact ? box : `${tall} px-2.5`}`}
          >
            <SearchGlyph />
            {!compact && <span className="top-pill-label">Search</span>}
          </button>
          {/* the rulers named in words, which say it better than a wreath did at this size (it read
              as a pair of brackets) */}
          <button
            type="button"
            onClick={() => app.openRulers(null)}
            onPointerEnter={preloadRulers}
            onPointerDown={preloadRulers}
            onFocus={preloadRulers}
            title="Rulers (R)"
            className={`top-icon top-pill flex items-center justify-center rounded-[6px] text-[13px] ${tall} ${compact ? 'px-2.5 max-[359px]:px-2' : 'px-2.5'}`}
          >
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
 * the rulers: the rayed crown an emperor wears on his coins, from Nero on. a laurel wreath at this
 * size read as a pair of brackets; a band and its rays read as a crown at 14px
 */
export function RulersGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.6 12.6h10.8M3 12.6 2.2 5.2l3.5 3 2.3-4.6 2.3 4.6 3.5-3-.8 7.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
