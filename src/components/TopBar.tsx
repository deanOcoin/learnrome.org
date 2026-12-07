// the strip across the top: the name, one way to find anything, and a menu. it floats over
// space with a fade under it rather than sitting in a bar, so the globe runs to the edge

import { useApp } from '../lib/useAppState';
import { preloadRulers } from '../lib/rulers';
import { RouteGlyph, ErrataGlyph, PlatesGlyph } from './ui';

interface Props {
  compact: boolean;
  wide: boolean;
  onMenu: () => void;
  /** a first visit's opening is offering the paths: Paths lights to match */
  pathsLit?: boolean;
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

export default function TopBar({ compact, wide, onMenu, pathsLit = false }: Props) {
  const app = useApp();
  const mac = typeof navigator !== 'undefined' && /Mac|iP(hone|ad|od)/.test(navigator.platform);
  return (
    <header className="topbar pad-top-safe pad-x-safe pointer-events-none absolute inset-x-0 top-0 z-30">
      <div className="flex h-14 items-center gap-3 px-3 sm:px-4">
        <button
          type="button"
          onClick={() => app.setShowLanding(true)}
          className="pointer-events-auto flex items-baseline gap-2.5 rounded-md py-1 pr-1"
          title="Start somewhere: the guided paths"
        >
          <Wordmark size={compact ? 17 : 19} />
          {!compact && <span className="over-globe top-range tnum hidden text-[10.5px] font-medium tracking-[0.01em] text-ink-dim md:inline">1000 BCE to 476 CE</span>}
        </button>

        <div className="flex min-w-0 flex-1 justify-center">
          {!compact && (
            <button
              type="button"
              onClick={() => app.setShowPalette(true)}
              className="glass btn-glass top-pill top-search pointer-events-auto flex h-9 w-full max-w-[420px] items-center gap-2.5 rounded-full px-3.5 text-left text-[12.5px] text-ink-dim"
              title={`Search everything (${mac ? '⌘' : 'Ctrl+'}K)`}
            >
              <SearchGlyph />
              <span className="min-w-0 flex-1 truncate">Search for an event, a person, a place or a year</span>
              <kbd className="kbd-soft rounded-[5px] px-1.5 text-[10px] leading-[1.5]">{mac ? '⌘K' : 'Ctrl K'}</kbd>
            </button>
          )}
        </div>

        <nav className="pointer-events-auto flex items-center gap-1.5" aria-label="Main">
          {/* one sheet of glass for the three, rather than three pills side by side: the same
              buttons with less outline between them */}
          {wide && (
            <div className="glass top-group flex h-9 items-center rounded-full p-[3px]">
              {/* lit while a first visit's opening offers the paths: the same way in, up here */}
              <TextButton onClick={() => app.setShowLanding(true)} glyph={<RouteGlyph />} label="Paths" lit={pathsLit} />
              <span className="top-sep" aria-hidden="true" />
              {/* the rulers beside the paths: the two ways through the story */}
              <TextButton onClick={() => app.openRulers(null)} onIntent={preloadRulers} glyph={<RulersGlyph />} label="Rulers" />
              <span className="top-sep" aria-hidden="true" />
              <TextButton onClick={() => app.setShowMisconceptions(true)} glyph={<ErrataGlyph />} label="Common mistakes" />
              <span className="top-sep" aria-hidden="true" />
              <TextButton onClick={() => app.setShowGlance(true)} glyph={<PlatesGlyph />} label="At a glance" />
            </div>
          )}
          {compact && (
            <button type="button" onClick={() => app.setShowPalette(true)} aria-label="Search" className="glass btn-glass top-pill flex h-11 w-11 items-center justify-center rounded-full text-ink">
              <SearchGlyph />
            </button>
          )}
          {/* the segments don't fit a narrower bar: the rulers keep a way in beside search, the
              same glass as it, named in words (an unnamed wreath was easy to miss). the others are
              a row each in the menu. on the narrowest phones the wreath goes and the word stays */}
          {!wide && (
            <button
              type="button"
              onClick={() => app.openRulers(null)}
              onPointerEnter={preloadRulers}
              onPointerDown={preloadRulers}
              onFocus={preloadRulers}
              title="Rulers (R)"
              className={`glass btn-glass top-pill flex items-center justify-center gap-1.5 rounded-full text-[12.5px] text-ink ${compact ? 'h-11 px-3.5 max-[359px]:px-3' : 'h-9 px-3'}`}
            >
              <span className="max-[359px]:hidden">
                <RulersGlyph />
              </span>
              Rulers
            </button>
          )}
          {/* white like the other glass, not gold: only gold things turn gold. data-menu: where the
              path bar leaves focus when nothing nearer can take it */}
          <button
            type="button"
            onClick={onMenu}
            data-menu=""
            aria-label="Menu"
            className={`glass btn-glass top-pill flex items-center justify-center rounded-full text-ink ${compact ? 'h-11 w-11' : 'h-9 w-9'}`}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
        </nav>
      </div>
    </header>
  );
}

function TextButton({ onClick, onIntent, glyph, label, lit = false }: { onClick: () => void; onIntent?: () => void; glyph: React.ReactNode; label: string; lit?: boolean }) {
  return (
    // the label a step brighter than its glyph, both to full ink on hover (top-pill, shell.css)
    <button
      type="button"
      onClick={onClick}
      onPointerEnter={onIntent}
      onPointerDown={onIntent}
      onFocus={onIntent}
      className={`top-seg top-pill tap flex h-full items-center gap-1.5 rounded-full px-3 text-[12px] text-ink-dim ${lit ? 'top-pill-lit' : ''}`}
    >
      {glyph}
      <span className="top-pill-label whitespace-nowrap">{label}</span>
    </button>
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
