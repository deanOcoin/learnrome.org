// shared chrome for the sheets that open over the app and the controls around them: glass that
// fades, edges lit from above, hairlines that fade at the ends, tabular figures (dialogs.css)

import { type ReactNode, type Ref } from 'react';
import { useModalFocus } from '../lib/useModalFocus';
import type { Exit } from '../lib/useExit';
import { makeTimelineScale, rebalanceSegments, TIMELINE_SEGMENTS } from '../lib/timelineScale';
import { EVENTS } from '../data/events';
import { ERAS, type Tag } from '../types';
import { TAG_FILTERS } from '../lib/useAppState';

/**
 * the timeline's own scale, rebalanced from the corpus the way the timeline, the rail and a
 * region's strip build theirs. the starting weights put the eras up to 6% of the width away from
 * the timeline drawn beneath. the light corpus, already in first paint
 */
export const timelineScale = makeTimelineScale(rebalanceSegments(TIMELINE_SEGMENTS, EVENTS.map((e) => e.year)));

// glyphs are drawn by hand so they sit with the map's marks: 14px, 1.3 strokes, round ends and joins

export function RouteGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M2 11.5c2.2 0 1.6-4.6 4-4.6s1.8-4.4 6-4.4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round" strokeLinejoin="round"
      />
      <circle cx="2" cy="11.5" r="1.5" fill="currentColor" />
      <circle cx="6.4" cy="6.6" r="1.2" fill="currentColor" opacity=".7" />
      <circle cx="12" cy="2.5" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function ErrataGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="5.4" stroke="currentColor" strokeWidth="1.3" opacity=".85" />
      <path d="M3.6 10.4 10.4 3.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function KeycapGlyph() {
  return (
    <svg width="15" height="14" viewBox="0 0 15 14" fill="none" aria-hidden="true">
      <rect x="0.75" y="0.75" width="13.5" height="10.5" rx="2.4" stroke="currentColor" strokeWidth="1.3" />
      {/* the cap's front edge, so it reads as a key and not a box */}
      <path d="M2.1 12.9h10.8" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" opacity="0.45" />
      {/* an arrow key, drawn like the app's other arrows rather than typed */}
      <path d="M4.6 6h5.4M8 4.1 10 6 8 7.9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlatesGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1" y="3.2" width="3.4" height="7.6" rx="1" stroke="currentColor" strokeWidth="1.25" />
      <rect x="5.3" y="1.8" width="3.4" height="10.4" rx="1" stroke="currentColor" strokeWidth="1.25" />
      <rect x="9.6" y="3.2" width="3.4" height="7.6" rx="1" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

/** every event in order: entries down a list, each with the timeline's tick */
export function ListGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2 2.6v1.8M2 6.1v1.8M2 9.6v1.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.9 3.5h7.6M4.9 7h7.6M4.9 10.5h5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity=".8" />
    </svg>
  );
}

/** the whole world. a copy of the globe controls' own, at the menu's 14px */
export function GlobeGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
      <ellipse cx="8" cy="8" rx="2.6" ry="6" stroke="currentColor" strokeWidth="1.3" opacity=".7" />
      <path d="M2.3 6h11.4M2.3 10h11.4" stroke="currentColor" strokeWidth="1.3" opacity=".7" />
    </svg>
  );
}

/** how to read the globe: a map's key, a filled swatch and an outlined one */
export function KeyGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1.3" y="2.2" width="3.6" height="3.6" rx=".7" fill="currentColor" opacity=".85" />
      <rect x="1.85" y="8.75" width="2.5" height="2.5" rx=".5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M7 4h5.5M7 10h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity=".8" />
    </svg>
  );
}

/** forget what this browser keeps: an eraser, and the line it has just taken off */
export function EraseGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M6 11.6 2.4 8a.9.9 0 0 1 0-1.3L7 2.1a.9.9 0 0 1 1.3 0L11.9 5.7a.9.9 0 0 1 0 1.3L7.3 11.6Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M4.6 4.5 9.5 9.4" stroke="currentColor" strokeWidth="1.3" opacity=".7" />
      <path d="M9.4 12.4h3.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity=".8" />
    </svg>
  );
}

/** fix the view: a frame put back square around its centre */
export function RecentreGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M1.6 4.6V2.4c0-.5.3-.8.8-.8h2.2M9.4 1.6h2.2c.5 0 .8.3.8.8v2.2M12.4 9.4v2.2c0 .5-.3.8-.8.8H9.4M4.6 12.4H2.4c-.5 0-.8-.3-.8-.8V9.4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round" strokeLinejoin="round"
      />
      <circle cx="7" cy="7" r="1.5" fill="currentColor" />
    </svg>
  );
}

// one arrow for every button that moves you (the side reader's chevron is the model): a ← or →
// typed as a button's label sits at a different size and weight in every font. text that reads
// as a sentence ('Keep reading →') keeps its character
const ARROW_PATH = {
  left: 'M7.5 2 3.5 6l4 4',
  right: 'M4.5 2 8.5 6l-4 4',
  up: 'M2 7.5 6 3.5l4 4',
  down: 'M2 4.5 6 8.5l4-4',
} as const;

export function ArrowGlyph({ dir, size = 12 }: { dir: keyof typeof ARROW_PATH; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden="true">
      <path d={ARROW_PATH[dir]} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** an arrow that turns back on itself: the way back to where the reader was. not the plain
 *  chevron, which is 'the one before' wherever else it is used */
export function ReturnGlyph({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden="true">
      <path d="M4.25 2 1.5 4.75 4.25 7.5M1.75 4.75H7.5a3 3 0 0 1 0 6H5.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CloseGlyph({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden="true">
      <path d="M1.5 1.5 10.5 10.5M10.5 1.5 1.5 10.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

// grey, not gold, on hover: only what is already gold turns gold. .tap gives a finger 44px. a
// round lens of glass lit along its top (.dlg-close, dialogs.css), its hover and press its own
export function CloseButton({ onClose, ref }: { onClose: () => void; ref?: Ref<HTMLButtonElement> }) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onClose()}
      aria-label="Close"
      title="Close (Esc)"
      className="dlg-close tap group -mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center"
    >
      <CloseGlyph />
    </button>
  );
}

// a dialog's heading is its name, once, in plain words: the name on the button that opened it.
// (each had a small gold label over its title as well, 'Common mistakes' over 'What you probably
// had wrong': a second name for the same thing, and the kicker-over-headline device the labels
// were being rid of)
export function SheetHeader({
  title,
  subtitle,
  onClose,
  right,
  subtitleClassName = '',
}: {
  title: string;
  subtitle: ReactNode;
  onClose: () => void;
  right?: ReactNode;
  /** extra classes for the subtitle, e.g. to drop it where a short screen needs the room */
  subtitleClassName?: string;
}) {
  return (
    <header>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          {/* where a sheet that opens on its 'heading' puts focus (useModalFocus): reachable by
              script only, never a tab stop */}
          <h1
            tabIndex={-1}
            data-autofocus
            className="sheet-title text-balance text-[26px] leading-[1.12] text-ink sm:text-[30px]"
            style={{ fontFamily: 'var(--font-display)', fontWeight: 650, letterSpacing: '-0.024em' }}
          >
            {title}
          </h1>
        </div>
        {/* the title's first line in height, whatever stands in it: a finger's taller field beside the
            close button moved the button down */}
        <div className="flex h-7 shrink-0 items-center gap-2">
          {right}
          <CloseButton onClose={onClose} />
        </div>
      </div>
      <p className={`prose-body mt-2 max-w-xl text-[13.5px] text-ink-dim ${subtitleClassName}`}>{subtitle}</p>
      <div className="rule-ticks mt-4" />
    </header>
  );
}

// same piecewise scale as the timeline so the two always agree. a gradient rather than a
// background colour, so forced colours (which repaint backgrounds) leave the span in place. the
// fill brightens toward its end, in a groove (.dlg-track) with the eras marked faintly
export function SpanBar({
  from,
  to,
  upTo,
  tone = 'ink',
}: {
  from: number;
  to: number;
  /** a path walked part way: the stretch up to this year fills, the rest waits, dimmer */
  upTo?: number;
  /** ivory, at about 60% (gold is Rome's and the year's, not a path's or a reign's), or patina */
  tone?: 'ink' | 'patina';
}) {
  const t0 = timelineScale.toT(from);
  const t1 = timelineScale.toT(to);
  const color = tone === 'patina' ? 'var(--color-patina)' : 'color-mix(in srgb, var(--color-ink) 62%, transparent)';
  const fill = `linear-gradient(90deg, color-mix(in srgb, ${color} 55%, transparent), ${color})`;
  const tu = upTo == null ? null : timelineScale.toT(Math.min(to, Math.max(from, upTo)));
  return (
    <div className="dlg-track relative h-[7px] w-full overflow-hidden rounded-full" aria-hidden="true">
      {ERAS.slice(1).map((e) => (
        <span
          key={e.id}
          className="dlg-track-tick absolute top-0 h-full w-px"
          style={{ left: `${timelineScale.toT(e.start) * 100}%` }}
        />
      ))}
      <span
        className="absolute top-0 h-full rounded-full transition-[left,width] duration-300"
        style={{
          left: `${t0 * 100}%`,
          width: `${Math.max(1.2, (t1 - t0) * 100)}%`,
          background: fill,
          opacity: tu == null ? 0.9 : 0.3,
        }}
      />
      {tu != null && (
        <span
          className="absolute top-0 h-full rounded-full"
          style={{
            left: `${t0 * 100}%`,
            width: `${Math.max(1.2, (tu - t0) * 100)}%`,
            background: fill,
            boxShadow: tone === 'patina' ? `0 0 8px color-mix(in srgb, ${color} 55%, transparent)` : undefined,
          }}
        />
      )}
    </div>
  );
}

/** Dean's name, wherever it appears, links to his GitHub */
export function AuthorLink() {
  return (
    <a
      href="https://github.com/deanOcoin"
      target="_blank"
      rel="noopener noreferrer"
      className="text-ink underline decoration-line-bright underline-offset-2 transition-colors hover:decoration-ink"
    >
      Dean Mostafa
    </a>
  );
}

/** a number that labels a thing, from 0: '1', '2' */
export function figure(n: number): string {
  return String(n + 1);
}

const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** a small count in words, the way a person says it ('seven'), from the data so it can't drift */
export function countWord(n: number, capital = false): string {
  const w = COUNT[n] ?? String(n);
  return capital ? w.charAt(0).toUpperCase() + w.slice(1) : w;
}

// a sheet's title, its close button and its controls stand outside the part that scrolls, and focus
// opens on one of them: the keys that scroll a page are handed on, or they would do nothing there
function scrollBody(e: React.KeyboardEvent<HTMLElement>) {
  const at = e.target as HTMLElement;
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || at.matches('input, textarea, select')) return;
  // whichever part shows less than it holds: in Paths and in Rulers that goes by the window's size.
  // pressed inside one, the browser scrolls it unasked
  const parts = [...e.currentTarget.querySelectorAll('.scroll-slim')].filter((p) => p.scrollHeight > p.clientHeight + 1 && getComputedStyle(p).overflowY !== 'visible');
  const body = parts[0];
  if (!body || parts.some((p) => p.contains(at))) return;
  const page = body.clientHeight * 0.9;
  const top = { PageDown: body.scrollTop + page, PageUp: body.scrollTop - page, ArrowDown: body.scrollTop + 40, ArrowUp: body.scrollTop - 40, Home: 0, End: body.scrollHeight }[e.key];
  if (top === undefined) return;
  e.preventDefault();
  body.scrollTo({ top });
}

/**
 * the backdrop every sheet opens on. its way out is the dialog's own (useExit): the backdrop,
 * Escape and the sheet's close button all play the exit before the dialog really closes. while
 * it leaves it is no longer modal, so the keys go on to the sheet or the page beneath
 */
export function Veil({
  exit,
  children,
  label,
  align = 'center',
  initialFocus = 'first',
}: {
  exit: Exit;
  children: ReactNode;
  label: string;
  align?: 'center' | 'top';
  /** where focus goes on open: the first control, or the sheet's title (useModalFocus) */
  initialFocus?: 'first' | 'heading';
}) {
  useModalFocus(exit.ref, initialFocus);
  return (
    <div
      ref={exit.ref}
      tabIndex={-1}
      onKeyDown={scrollBody}
      // on a phone the overlay is the screen, full bleed. the card treatment returns at sm
      className={`veil-in dlg dlg-veil fixed inset-0 z-50 flex justify-center overflow-y-auto pt-[env(safe-area-inset-top,0px)] pr-[env(safe-area-inset-right,0px)] pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)] sm:p-5 ${
        align === 'center' ? 'items-stretch sm:items-center' : 'items-stretch sm:items-start'
      }`}
      {...exit.backdrop}
      onAnimationStart={exit.onAnimationStart}
      onAnimationEnd={exit.onAnimationEnd}
      data-leaving={exit.leaving ? '' : undefined}
      data-kept={exit.kept ? '' : undefined}
      inert={exit.leaving}
      role="dialog"
      aria-modal={!exit.leaving}
      aria-label={label}
    >
      {children}
    </div>
  );
}

/** what a theme filter is called wherever it shows: "Only religion" */
export function onlyLabel(tag: Tag | 'all'): string {
  const label = TAG_FILTERS.find((t) => t.value === tag)?.label ?? tag;
  return `Only ${label.toLowerCase()}`;
}

/** the theme filter that's on, said where the timeline is, with a way to turn it off there */
export function FilterChip({ tag, onClear, className = '' }: { tag: Tag | 'all'; onClear: () => void; className?: string }) {
  return (
    <span className={`glass dlg-chip flex items-center gap-1 whitespace-nowrap rounded-full py-0.5 pl-3 pr-0.5 text-[12px] text-ink ${className}`}>
      {onlyLabel(tag)}
      <button
        type="button"
        onClick={onClear}
        className="btn-ghost tap flex h-7 w-7 items-center justify-center rounded-full text-ink-dim hover:text-ink"
        aria-label="Show every event again"
        title="Show every event again"
      >
        <CloseGlyph size={10} />
      </button>
    </span>
  );
}
