// what the shell sets over the map around a path and around play: the offer to carry a path on,
// where the keyboard goes as the path's bar comes and leaves, the play controls, and the entry the
// opening's film has reached

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../lib/useAppState';
import { restStepFrom } from '../lib/useRomeGrows';
import { useFilmIndex } from '../lib/prelude';
import { useTourMemory, type TourMark } from '../lib/tourMemory';
import { TOURS } from '../data/tours';
import { eventIndexById } from '../data/events';
import type { RomeEvent } from '../types';
import { useNextStep } from '../lib/landing';
import { useMotionOK } from '../lib/motion';
import { useNeighbours } from './Reader';
import { PlayGlyph } from './MobileTimelineRail';
import { ArrowGlyph, CloseGlyph, RouteGlyph } from './ui';

// the bar goes with the path, and focus would fall to the page. it waits on play (the side dock),
// else on the reading (the sheet at half or full), else on the sheet's own toggle (at a peek the
// reading is inert and won't take it), else on the menu. each is tried until one holds it
export function keepFocus() {
  for (const sel of ['[data-play]', '[data-reader-scroll]', '[data-sheet-toggle]', '[data-menu]']) {
    const el = document.querySelector<HTMLElement>(sel);
    el?.focus({ preventScroll: true });
    if (el && document.activeElement === el) return;
  }
}

// when Carry on was pressed from the keyboard: the bar that takes the offer's place gives its Next
// the focus, the way on, rather than leaving it on play at the far end of the page. a few
// seconds' grace only (the bar's code may still be arriving the first time), so a bar that
// mounts later for some other reason never takes it
let handOnAt = -Infinity;

/** the bar about to come up takes the focus on its Next: 'Start at the beginning' on the opening,
 * whose card goes as the bar comes (the reading, opening beside it, took it to its fold button) */
export function handOnToBar() {
  handOnAt = performance.now();
}

/** asked by the bar as it comes up: whether its Next takes the focus (once) */
export function barTakesFocus(): boolean {
  const yes = performance.now() - handOnAt < 3000;
  handOnAt = -Infinity;
  return yes;
}

interface PathOfferProps {
  title: string;
  /** the stop it was left at (0-based), of how many */
  at: number;
  of: number;
  /** fade in as the bar does (never on first paint) */
  arrive: boolean;
  onCarryOn: () => void;
  onClose: () => void;
}

// a path left part way, offered back in the bar's own place when a returning visitor opens the
// bare address: which path, where it stopped, and the way on. quieter than the bar it becomes
// (only the button is gold), and the same size, so Carry on swaps one for the other in place
function PathOffer({ title, at, of, arrive, onCarryOn, onClose }: PathOfferProps) {
  const ref = useRef<HTMLDivElement>(null);
  // whatever takes it away (a close, Carry on, a step taken from the keyboard while it had focus),
  // focus would fall to the page with it: it goes where the bar's would
  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      if (el?.contains(document.activeElement)) keepFocus();
    };
  }, []);
  // in the welcome's words for the same thing, so a path left part way reads alike in both
  const stopped = `Stopped at ${at + 1} of ${of}`;
  return (
    <div ref={ref} data-path-offer="" className={`glass z-20 flex w-full max-w-2xl items-center gap-2 rounded-full py-1.5 pl-4 pr-2 text-ink-dim @md:gap-3 ${arrive ? 'tour-arrive' : ''}`}>
      <span className="hidden shrink-0 @md:block">
        <RouteGlyph />
      </span>
      {/* the name over where it stopped in a narrow bar, so the stop is never the part cut off */}
      <span className="min-w-0 flex-1 leading-tight @md:flex @md:items-baseline @md:gap-2">
        <span className="block truncate text-[12px] font-semibold text-ink @md:min-w-0">{title}</span>
        <span className="tnum block shrink-0 text-[11px]">{stopped}</span>
      </span>
      <button
        type="button"
        onClick={(e) => {
          if (e.currentTarget.matches(':focus-visible')) handOnToBar();
          onCarryOn();
        }}
        aria-label={`Carry on: ${title}, stop ${at + 1} of ${of}`}
        className="btn-accent tap flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-accent/45 bg-accent/12 py-1 pl-3 pr-2.5 text-[12px] font-medium text-accent"
      >
        Carry on
        <ArrowGlyph dir="right" size={10} />
      </button>
      <button type="button" onClick={onClose} className="btn-ghost tap flex h-8 w-8 shrink-0 items-center justify-center rounded-full" aria-label="Not now" title="Not now">
        <CloseGlyph size={11} />
      </button>
    </div>
  );
}

interface Offer {
  id: string;
  title: string;
  /** the stop it was left at (0-based), of how many */
  at: number;
  of: number;
}

// the path a returning visitor left part way, counted as the welcome counts it (past its first
// stop, short of its last): the one whose stop the visit opened on (the last event read), else one
// that event is a stop of, else the first in the welcome's order
function partWayPath(memory: Readonly<Record<string, TourMark>>, open: number): Offer | null {
  const left = TOURS.map((t) => {
    const stops = t.eventIds.map(eventIndexById).filter((i) => i >= 0);
    const mark = memory[t.id];
    return { t, stops, at: mark ? Math.min(mark.at, stops.length - 1) : 0 };
  }).filter((p) => p.at > 0 && p.at < p.stops.length - 1);
  const p = left.find((x) => x.stops[x.at] === open) ?? left.find((x) => x.stops.includes(open)) ?? left[0];
  return p ? { id: p.t.id, title: p.t.title, at: p.at, of: p.stops.length } : null;
}

// a returning visitor who left a path part way gets it offered back, in the path bar's place: the
// welcome, which says the same under Carry on, only greets a first visit. only on the bare address
// (a link to an event or to the rulers is someone's choice of where to start), so it is read as the page opens,
// before the address gains its ?e=. it goes for good on a close, any move, play, a path starting
// or the welcome. a component of its own, so following the paths' progress (it changes at every
// new stop) re-renders this and not the shell
export function OfferSlot({ place, hidden, onShown, onSay }: { place: React.CSSProperties; hidden: boolean; onShown: (shown: boolean) => void; onSay: (text: string) => void }) {
  const app = useApp();
  const memory = useTourMemory();
  const [offer, setOffer] = useState<Offer | null>(() => {
    const at = new URLSearchParams(window.location.search);
    return !at.get('e') && !at.has('r') && !app.isFirstVisit && !app.tour && !app.showLanding ? partWayPath(memory, app.index) : null;
  });
  const from = useRef(app.index);
  useEffect(() => {
    if (offer && (app.index !== from.current || app.tour || app.playing || app.showLanding || app.rulers || app.story)) setOffer(null);
  }, [offer, app.index, app.tour, app.playing, app.showLanding, app.rulers, app.story]);
  // said once, a moment after the page opens, so it isn't lost under the page being read out
  useEffect(() => {
    if (!offer) return;
    const t = window.setTimeout(() => onSay(`Carry on where you stopped: ${offer.title}, stop ${offer.at + 1} of ${offer.of}.`), 1000);
    return () => window.clearTimeout(t);
  }, [offer, onSay]);
  const shown = !!offer && !hidden;
  // the shell keeps the globe's framing and its names clear of it, as it does for the bar
  useLayoutEffect(() => onShown(shown), [shown, onShown]);
  // the first time it is simply there (nothing moves on first paint); back from under a sheet at
  // full height it arrives as the bar does
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
  }, []);
  if (!offer || !shown) return null;
  return (
    <div className="pointer-events-none absolute z-30 flex justify-center pl-[max(12px,env(safe-area-inset-left,0px))] pr-3" style={place}>
      <div className="@container pointer-events-auto flex w-full max-w-2xl justify-center">
        <PathOffer
          title={offer.title}
          at={offer.at}
          of={offer.of}
          arrive={mounted.current}
          onCarryOn={() => {
            setOffer(null);
            app.startTour(offer.id, offer.at);
          }}
          onClose={() => setOffer(null)}
        />
      </div>
    </div>
  );
}

// while playing, a hairline fills toward the next step, so it never comes as a surprise. nothing
// under reduced motion: a bar that jumps to full says nothing about when
export function NextStepLine({ className = '' }: { className?: string }) {
  const due = useNextStep();
  const moving = useMotionOK();
  if (!due || !moving) return null;
  return <StepFill key={due} due={due} className={className} />;
}

function StepFill({ due, className }: { due: number; className: string }) {
  // the time left is read once, when the step is planned: read again on a later render it would
  // restart the fill from wherever it had reached
  const [ms] = useState(() => Math.max(0, due - performance.now()));
  return <span className={`next-step ${className}`} style={{ animationDuration: `${ms}ms` }} aria-hidden="true" />;
}

// shown: the entry the timeline marks while the opening's run shows another than the reader's. the
// arrows go on from it, and stay live for the click that follows a press that stopped the run
export function PlayControls({ shown }: { shown: number | null }) {
  const app = useApp();
  const nb = useNeighbours(shown);
  return (
    // play-edge: the column's 1px edge stays (it holds the timeline where it was) but fades at both
    // ends, with a warm light behind play that grows while it plays (shell.css)
    <div className={`play-col play-edge flex shrink-0 flex-col items-center justify-center gap-1 border-r px-2.5 ${app.playing ? 'is-playing' : ''}`}>
      {/* above the steps: their touch reach runs up across the gap, and the play button's own
          edge should still play */}
      <button
        type="button"
        onClick={() => app.setPlaying((p) => !p)}
        data-play
        className="btn-accent play-btn relative z-[1] flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent"
        aria-label={app.playing ? 'Pause' : 'Play through history'}
        title="Play or pause (Space)"
      >
        <PlayGlyph playing={app.playing} />
      </button>
      {/* the steps' dim colour is set once, here. at either end they go dim with aria-disabled,
          not disabled: a button disabled under the reader's focus dropped it to the page */}
      <div className="flex text-ink-dim">
        <button
          type="button"
          onClick={() => (nb.prev || restStepFrom() != null) && nb.go(-1)}
          aria-disabled={!nb.prev || undefined}
          data-step
          className="btn-ghost hit-l relative flex h-7 w-7 items-center justify-center rounded-full"
          aria-label={nb.onPath ? 'Previous stop' : 'Previous event'}
          title={`${nb.onPath ? 'Previous stop' : 'Previous event'} (←)`}
        >
          <ArrowGlyph dir="left" />
        </button>
        <button
          type="button"
          onClick={() => (nb.next || restStepFrom() != null) && nb.go(1)}
          aria-disabled={!nb.next || undefined}
          data-step
          className="btn-ghost hit-r relative flex h-7 w-7 items-center justify-center rounded-full"
          aria-label={nb.onPath ? 'Next stop' : 'Next event'}
          title={`${nb.onPath ? 'Next stop' : 'Next event'} (→)`}
        >
          <ArrowGlyph dir="right" />
        </button>
      </div>
    </div>
  );
}

export const OUT_OF_SIGHT: React.CSSProperties = { visibility: 'hidden' };

/** what follows the opening's film (the timeline, the sheet's head), handed the entry it has reached, or null; only this re-renders as it plays */
export function FilmFollows({ events, children }: { events: readonly RomeEvent[]; children: (film: number | null) => React.ReactNode }) {
  const years = useMemo(() => events.map((e) => e.year), [events]);
  return <>{children(useFilmIndex(years))}</>;
}
