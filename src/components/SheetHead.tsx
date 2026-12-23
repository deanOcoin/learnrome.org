// the phone and tablet sheet's header: the arrows that step (or walk a tour's path) and the
// year and title between them, which also grow and shrink the sheet. its own file so the reading
// layer can change it without touching the shell.
// the large-title pattern: while the article's own heading is in view the header doesn't repeat
// it, and each arrow says where it goes instead; once the heading has scrolled up under the
// header or sits below what the sheet shows, or the sheet is down at a peek, the year and title
// come into the middle

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { formatYear, type RomeEvent } from '../types';
import { useApp } from '../lib/useAppState';
import { motionOK, useStepCadence } from '../lib/motion';
import { timePassed } from '../lib/timeWords';
import { lensOpen, subscribeLens } from '../lib/lensBridge';
import { useHeadingPlace, useNeighbours, useReadingProgress } from './Reader';
import { useSheetScroller, type SnapId } from './BottomSheet';
import { usePageTurn } from './PanelContent';
import { ArrowGlyph } from './ui';
import WayBack from './WayBack';

/**
 * on a phone the path's bar is a row of this header, not a box over the globe: the bar (TourBar,
 * which loads with the path) hands over the shell's own ways to leave the path, and while it is
 * mounted the header uses them. at full height the shell takes the bar away, and the header
 * leaves the path itself
 */
export interface PathWays {
  /** byKey: Leave was pressed from the keyboard */
  onExit: (byKey: boolean) => void;
  /** the list of the path's stops, and whether it is open */
  onStops?: () => void;
  stopsOpen?: boolean;
}
let pathWays: PathWays | null = null;
const pathSubs = new Set<() => void>();
export function setPathWays(w: PathWays | null): void {
  pathWays = w;
  for (const s of pathSubs) s();
}
const subscribePath = (fn: () => void) => {
  pathSubs.add(fn);
  return () => void pathSubs.delete(fn);
};

// `shown`: while the opening's film or Rome's growth has the globe, the entry the globe and the big
// year are on, named without the arrows (the page is not the reader's yet): the sheet had named the
// first entry under a film already in 114 CE
export default function SheetHead({ snap, onToggleSize, shown }: { snap: SnapId; onToggleSize: () => void; shown?: RomeEvent | null }) {
  const app = useApp();
  const nb = useNeighbours();
  const scroller = useSheetScroller();
  const heading = useHeadingPlace(scroller);
  // a history's heading is its region's or its power's name. the header used to keep the event's
  // there, but the row under it now says 'Back to' that event, and the two said one name twice:
  // the header names what is open, as it does for an event
  const onEvent = !app.selectedRegion && !app.selectedPolity;
  // half the heading out of sight is when the header takes over, whether it went up under the
  // header or is still below what the sheet shows: the title is never nowhere
  const compact = snap === 'peek' || heading.place !== 'shown';
  const barRef = useRef<HTMLSpanElement>(null);
  // the header marks itself while the reading is scrolled, so the text can fade in under its foot
  const headRef = useRef<HTMLDivElement>(null);
  useReadingProgress(scroller, barRef, headRef);
  const titleRef = useRef<HTMLSpanElement>(null);
  usePageTurn(titleRef, 8, 'event');
  // a step lands the new event at the top of its reading, where its own heading shows, so the
  // chip only has the compact title to sit beside at a peek or in a history
  const chip = useTimeChip(snap === 'peek' && onEvent && !shown);
  const event = shown ?? app.event;
  const arrowStyle = shown ? ({ visibility: 'hidden' } as const) : undefined;
  // a path's stop: the header is the path's row, 'Stop 1 of 30 · Next: The Traditional Founding
  // of Rome', and the arrows walk it. 'Stop 2' beside the arrow read as where the reader was
  const path = onEvent && nb.onPath && !shown ? app.activeTour : null;
  const ways = usePathWays();
  const stopCount = app.tourSteps.length;
  // the path's line for its stop, where it has one (the first path's first eight, on how the app
  // works). here and not in the reading: most are about the globe, and the sheet folds to a peek for
  // them (Tour.globe), which took the line away with the reading it stood in. not while the time
  // lens has the map: its own words stand over the sheet, and need the room
  const lensUp = useSyncExternalStore(subscribeLens, lensOpen, () => false);
  const hint = path && !lensUp ? path.notes?.[app.event.id] : undefined;

  const prevLabel = nb.prev && !nb.onPath ? formatYear(nb.prev.year) : '';
  const nextLabel = nb.next && !nb.onPath ? formatYear(nb.next.year) : '';
  // an arrow with nowhere to go is aria-disabled rather than disabled: the one that took a keyboard
  // there keeps the focus (a disabled button drops it to the page, where Space starts playback)
  return (
    // a new reading starts as it stands (data-instant). the row keeps to the reading's column, so on
    // a tablet the title sits over the text and the arrows beside what they step
    <div ref={headRef} className="sheet-head px-3 pb-2" data-compact={compact || undefined} data-instant={heading.instant || undefined}>
      {/* at a peek the reading is inert, its heading with it: the entry is still the page's heading
          for a screen reader, which jumps by them, as the desktop's folded card keeps it. not while
          the opening has the globe on another entry, where the desktop's card is out of sight too */}
      {snap === 'peek' && !shown && <h1 className="sr-only">{onEvent ? event.title : heading.text || app.event.title}</h1>}
      <div className="mx-auto flex w-full max-w-[36rem] items-center gap-2">
        {/* the arrows step events. under a region's or a power's history they are left out: beside
            a heading that named the region they read as the region before and the one after, and
            they sat right over the way back, a second arrow pointing left that meant something else */}
        {onEvent && (
          <button
            type="button"
            onClick={nb.prev ? () => nb.go(-1) : undefined}
            aria-disabled={!nb.prev || undefined}
            aria-label={nb.onPath ? (nb.prev ? `Previous stop, stop ${app.tourPos}: ${nb.prev.title}` : 'Start of the path') : nb.prev ? `Previous event, ${prevLabel}` : 'Previous event'}
            style={arrowStyle}
            className="sheet-arrow btn-ghost relative z-[1] flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-dim"
          >
            <ArrowGlyph dir="left" size={14} />
            {prevLabel && (
              <span className="sheet-nb sheet-nb-prev tnum" aria-hidden="true">
                {prevLabel}
              </span>
            )}
          </button>
        )}
        {/* on a path the middle is the path's own: where the reader is on the date line, the stop's
            title whole under it (up to two lines) */}
        {path ? (
          <PathMiddle event={event} snap={snap} onToggleSize={onToggleSize} titleRef={titleRef} chip={chip} next={nb.next} pos={app.tourPos} count={stopCount} ways={ways} />
        ) : (
        <>
        {/* data-sheet-toggle: at a peek the reading is inert and this is what brings it up, so
            whatever has to hand focus on there (the path bar) finds it by this */}
        {/* under a history this row has nothing to say (no arrows, and the history's own heading
            is in the reading): it closes up to a sliver, still there for a keyboard to resize the
            sheet by. at a peek, where the reading can't be seen, it names what is open. never by
            how far the reading is scrolled: a header that grew as the heading left moved the list
            under the finger */}
        <button
          type="button"
          data-sheet-toggle=""
          onClick={onToggleSize}
          className={`relative flex min-w-0 flex-1 flex-col justify-center text-left ${onEvent ? 'min-h-[44px]' : snap === 'peek' ? 'min-h-[44px] pl-3' : 'h-[6px] overflow-hidden'}`}
        >
          {/* never display:none: hidden, it still names the button */}
          <span className="sheet-compact min-w-0">
            <span ref={titleRef} className="block min-w-0">
              <span className="flex items-baseline gap-2">
                <span className="tnum text-[12px] font-semibold leading-tight text-accent">{onEvent ? formatYear(event.year) : app.selectedRegion ? 'A region’s story' : 'Beyond Rome'}</span>
                {chip && (
                  <span key={chip.key} className="sheet-chip tnum text-[10.5px] font-semibold leading-tight" aria-hidden="true">
                    {chip.text}
                  </span>
                )}
              </span>
              <span className="reader-title block truncate text-[15px] leading-tight text-ink">{onEvent ? event.title : heading.text || app.event.title}</span>
            </span>
          </span>
          <span className="sr-only">{snap === 'full' ? ', collapse the reading' : ', expand the reading'}</span>
        </button>
        </>
        )}
        {onEvent && (
          <button
            type="button"
            onClick={nb.next ? () => nb.go(1) : undefined}
            data-path-next={path ? '' : undefined}
            aria-disabled={!nb.next || undefined}
            aria-label={nb.onPath ? (nb.next ? `Next stop, stop ${app.tourPos + 2}: ${nb.next.title}` : 'End of the path') : nb.next ? `Next event, ${nextLabel}` : 'Next event'}
            style={arrowStyle}
            className="sheet-arrow btn-ghost relative z-[1] flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-dim"
          >
            {nextLabel && (
              <span className="sheet-nb sheet-nb-next tnum" aria-hidden="true">
                {nextLabel}
              </span>
            )}
            <ArrowGlyph dir="right" size={14} />
          </button>
        )}
        {/* no way out of the path in this row: beside Next, in the thumb's own corner, a reach a
            little long for Next left the path. it is in the list of stops the count opens */}
      </div>
      {hint && <p className="sheet-path-hint mx-auto w-full max-w-[36rem] pb-1 pl-[52px] pr-3 text-[12.5px] leading-snug text-ink-dim">{hint}</p>}
      {/* under the arrows and part of the header, so it shows at a peek too: the way back to the
          reader's place while the sheet shows anything else */}
      <WayBack barHidden={snap === 'full'} className="mx-auto w-full max-w-[36rem] pl-3 pr-1" />
      <span ref={barRef} className="sheet-progress" aria-hidden="true" />
    </div>
  );
}

/** the ways the shell has handed over for the path being walked on a phone (the list of stops
 * reads its way out of the path from here) */
export function usePathWays(): PathWays | null {
  return useSyncExternalStore(subscribePath, () => pathWays, () => null);
}

/**
 * the header's middle on a path: '1000 BCE · Stop 1 of 30' on the date line, the stop's title
 * under it with the whole width between the arrows and two lines (beside the count and the way
 * out, a 320px phone's row read 'Iron Ag...'). the count opens the list of stops; anywhere else
 * grows and shrinks the sheet. a button can't hold a button, so the two are siblings: the toggle
 * lies under the lines, and the count stands over it. while the entry's own heading is in view
 * the title gives way to what comes next
 */
function PathMiddle({ event, snap, onToggleSize, titleRef, chip, next, pos, count, ways }: { event: RomeEvent; snap: SnapId; onToggleSize: () => void; titleRef: RefObject<HTMLSpanElement | null>; chip: { key: number; text: string } | null; next: RomeEvent | null; pos: number; count: number; ways: PathWays | null }) {
  const year = formatYear(event.year);
  const where = (
    <>
      Stop <span className="font-semibold text-ink">{pos + 1}</span> of {count}
    </>
  );
  // the step's chip after the count, whole or not at all: on a narrow phone '247 years earlier' ran
  // over the Next arrow, and off a 320px screen. measured before it is painted; one that doesn't
  // fit is left out (the year and the count already say where the reader is)
  const lineRef = useRef<HTMLSpanElement>(null);
  const chipRef = useRef<HTMLSpanElement>(null);
  // the chip itself, not its key: the same stop reached from the other side says a longer thing
  const [cramped, setCramped] = useState<typeof chip>(null);
  useLayoutEffect(() => {
    const line = lineRef.current?.getBoundingClientRect();
    const box = chipRef.current?.getBoundingClientRect();
    if (chip && line && box && box.right > line.right + 0.5) setCramped(chip);
  }, [chip]);
  return (
    // as tall as the line and a title of two rows (55px), so the peek holds still from stop to stop
    <div className="relative flex min-h-[56px] min-w-0 flex-1 flex-col justify-center">
      {/* data-sheet-toggle: at a peek the reading is inert and this is what brings it up */}
      <button
        type="button"
        data-sheet-toggle=""
        onClick={onToggleSize}
        aria-label={`${year}, ${event.title}${ways?.onStops ? '' : `, stop ${pos + 1} of ${count}`}${snap === 'full' ? ', collapse the reading' : ', expand the reading'}`}
        className="absolute inset-0 rounded-lg"
      />
      <span ref={lineRef} className="pointer-events-none relative flex min-w-0 items-center gap-1.5 whitespace-nowrap text-[12px] leading-[1.3]">
        <span className="tnum font-semibold text-accent" aria-hidden="true">
          {year}
        </span>
        <span className="text-ink-dim" aria-hidden="true">
          ·
        </span>
        {ways?.onStops ? (
          <button
            type="button"
            onClick={ways.onStops}
            aria-haspopup="dialog"
            aria-expanded={!!ways.stopsOpen}
            aria-label={`Stop ${pos + 1} of ${count}. Show the path’s stops`}
            title="The path’s stops"
            className="path-count path-count-line tnum pointer-events-auto relative flex items-center gap-1 rounded-sm font-medium text-ink-dim"
          >
            <span>{where}</span>
            <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true" className="shrink-0 opacity-70">
              <path d="M1.6 2.9 4 5.3l2.4-2.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ) : (
          <span className="tnum font-medium text-ink-dim" aria-hidden="true">
            {where}
          </span>
        )}
        {chip && cramped !== chip && (
          <span key={chip.key} ref={chipRef} className="sheet-chip tnum text-[10.5px] font-semibold leading-tight" aria-hidden="true">
            {chip.text}
          </span>
        )}
      </span>
      <span className="pointer-events-none relative mt-0.5 block min-w-0" aria-hidden="true">
        <span className="sheet-compact block min-w-0">
          <span ref={titleRef} className="reader-title line-clamp-2 text-balance text-[15px] leading-[1.25] text-ink">
            {event.title}
          </span>
        </span>
        <span className="sheet-path tnum block min-w-0 truncate text-[13px] leading-tight text-ink-dim">
          {next ? (
            <>
              Next: <span className="text-ink">{next.title}</span>
            </>
          ) : (
            'the end of the path'
          )}
        </span>
      </span>
    </div>
  );
}

/**
 * how much time a deliberate step covered ('+1 year', '84 years earlier'), for a moment after
 * it. one at a time: the next step replaces it. not for playback, which would flicker one every
 * few seconds, nor while the steps come fast
 */
function useTimeChip(where: boolean): { key: number; text: string } | null {
  const app = useApp();
  const cadence = useStepCadence(app.index);
  const [chip, setChip] = useState<{ key: number; text: string } | null>(null);
  const whereRef = useRef(where);
  whereRef.current = where;
  const fastRef = useRef(cadence === 'fast');
  fastRef.current = cadence === 'fast';
  useEffect(() => {
    const { arrival } = app;
    const from = arrival.from >= 0 ? app.events[arrival.from] : undefined;
    const text = from && arrival.by === 'step' && !app.playing && whereRef.current && !fastRef.current ? timePassed(from.year, app.event.year) : '';
    if (!text) {
      setChip(null);
      return;
    }
    setChip({ key: app.index, text });
    // the fade takes it away after 1.6 s; without motion it simply stays a little longer
    const t = window.setTimeout(() => setChip(null), motionOK() ? 1800 : 2000);
    return () => window.clearTimeout(t);
    // a new event is the only thing that brings one
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.index]);
  return chip;
}
