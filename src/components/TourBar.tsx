// tours are not a separate mode, just this bar over the normal interface.
// position comes in derived from the current event, never counted here.
// loaded when a path first runs (the shell asks for it at idle), so it is no part of first
// paint: what a first paint can show of the paths (the offer to carry one on) is in AppShell

import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import type { SnapId } from './BottomSheet';
import type { Tour } from '../types';
import { useApp } from '../lib/useAppState';
import { useStepCadence } from '../lib/motion';
import { preloadStory, storyMinutes, useRulerIndex } from '../lib/rulers';
import type { StoryOffer } from '../lib/rulerIndex';
import { coinSrc, storyAt, storyWords, watchWords } from '../lib/pathStories';
import { useStoryPlaces, useWatchLog } from '../lib/watchLog';
import { barTakesFocus, handOnToBar, keepOnPlay } from './PathOffer';
import { ArrowGlyph, CloseGlyph } from './ui';
import { setPathWays } from './SheetHead';

interface Props {
  tour: Tour;
  /** -1 when the reader has wandered off the path */
  step: number;
  stepCount: number;
  onStep: (dir: 1 | -1) => void;
  /** off the path: the way back to the stop the reader left, when there is one to go back to */
  onRejoin?: () => void;
  /** byKey: Leave was pressed from the keyboard (the way back that takes the bar's place gets the focus) */
  onExit: (byKey: boolean) => void;
  /** its height, which grows by a line at a stop with a note or a story */
  onHeight?: (h: number) => void;
  /** a phone's bar: the path's name whole on a row of its own, the count and the buttons under it */
  phone?: boolean;
  /** offer the stop's story here. not on a phone with its reading open: the reading's own story
   * card is in view there, and one screen offers a story once */
  offerStory?: boolean;
  /** a wider screen's reading is folded away. beside an open reading the bar never offers the
   * story: the reading's first row offers the same one a few hundred px off */
  readingFolded?: boolean;
  /** the count opens the list of the path's stops */
  onStops?: () => void;
  stopsOpen?: boolean;
}

const placeShown = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const placeSaid = (s: number) => {
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return [m ? `${m} minute${m === 1 ? '' : 's'}` : '', rest || !m ? `${rest} second${rest === 1 ? '' : 's'}` : ''].filter(Boolean).join(' ');
};

/**
 * an offer's words by what this browser knows of the story, as the reading's own card says them:
 * not started 'Watch Romulus’s story, 3.5 min', left part way 'Carry on Romulus’s story, from
 * 0:47', seen to its end 'Watch Romulus’s story again' (a kept place wins over 'again')
 */
export function OfferWords({ offer }: { offer: StoryOffer }) {
  const watched = useWatchLog().has(offer.id);
  const place = useStoryPlaces().get(offer.id) ?? null;
  if (place !== null) {
    return (
      <>
        Carry on {storyWords(offer)}
        <span className="tnum font-normal text-ink-dim" aria-hidden="true">
          , from {placeShown(place)}
        </span>
        <span className="sr-only">, from {placeSaid(place)}</span>
      </>
    );
  }
  if (watched) return <>{watchWords(offer)} again</>;
  return (
    <>
      {watchWords(offer)}
      <span className="tnum font-normal text-ink-dim" aria-hidden="true">
        , {storyMinutes(offer.minutes)}
      </span>
      <span className="sr-only">, {offer.minutes} minutes</span>
    </>
  );
}

export default function TourBar({ tour, step, stepCount, onStep, onRejoin, onExit, onHeight, phone = false, offerStory = true, readingFolded = false, onStops, stopsOpen = false }: Props) {
  const app = useApp();
  const nextRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  // on a phone, on the path, the bar is a row of the sheet's header (SheetHead): 'Stop 1 of 30 ·
  // Next: …' over the reading, where a box over the globe took a sixth of the screen. this hands
  // the header the shell's way to leave and draws nothing here. off the path the bar stays, with
  // its way back
  const inHeader = phone && step >= 0;
  useEffect(() => {
    if (!inHeader) return;
    setPathWays({ onExit, onStops, stopsOpen });
    return () => setPathWays(null);
  }, [inHeader, onExit, onStops, stopsOpen]);
  useLayoutEffect(() => {
    if (!barTakesFocus()) return;
    if (nextRef.current) nextRef.current.focus({ preventScroll: true });
    else document.querySelector<HTMLElement>('[data-path-next]')?.focus({ preventScroll: true });
  }, []);
  useLayoutEffect(() => {
    const el = barRef.current;
    if (!onHeight) return;
    // drawn in the header, the bar takes no room over the globe
    if (!el) return void onHeight(0);
    const measure = () => onHeight(Math.round(el.offsetHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      ro.disconnect();
      onHeight(0);
    };
  }, [onHeight, inHeader]);
  // at a stop: the path's line about it, and the story its event offers. the path waits while the
  // story plays, and closing it comes back here (a story over the app leaves the reading alone)
  const ix = useRulerIndex();
  const here = step < 0 ? undefined : app.events[app.index];
  const note = here ? tour.notes?.[here.id] : undefined;
  const offer = offerStory && (phone || readingFolded) ? storyAt(ix, here) : null;
  // a held key runs through the stops; the bar keeps up rather than chasing them
  const cadence = useStepCadence(app.index);
  const offPath = step < 0;
  // the last stop offers somewhere to go next instead of a dead Next
  const atEnd = !offPath && step >= stepCount - 1;
  const pct = offPath ? 0 : (step + 1) / stepCount;

  // off the path a wider bar keeps the path's name whole: no empty track and no 'you've wandered
  // off' beside it, which cut the name short. Back to the path says the rest
  const track = (
    <div className={`path-track h-1 flex-1 overflow-hidden rounded-full ${phone ? (offPath ? 'invisible min-w-0' : 'min-w-0') : offPath ? 'hidden' : 'min-w-10 hidden @sm:block'}`} aria-hidden="true">
      <div className="tour-fill h-full w-full" style={{ transform: `scaleX(${pct})`, transitionDuration: cadence === 'fast' ? '0ms' : undefined }} />
    </div>
  );
  // the stop you're at in full ink, the length of the path quieter
  const countWords = offPath ? (
    'you’ve wandered off'
  ) : (
    <>
      <span className="font-semibold text-ink">{step + 1}</span> of {stepCount}
    </>
  );
  const countShown = phone ? '' : offPath ? 'hidden' : 'hidden @3xs:inline-flex';
  // the count is the way to the list of the path's stops: where a reader looks to see what is coming
  const count =
    onStops && !offPath ? (
      <button
        type="button"
        data-path-count=""
        onClick={onStops}
        aria-haspopup="dialog"
        aria-expanded={stopsOpen}
        aria-label={`Stop ${step + 1} of ${stepCount}. Show the path’s stops`}
        title="The path’s stops"
        className={`path-count tnum inline-flex shrink-0 items-center gap-1 rounded-full text-[11.5px] ${phone ? 'h-10 pl-2 pr-2 @max-3xs:pr-0.5' : 'tap -mx-1.5 h-7 px-1.5'} ${countShown}`}
      >
        <span>{countWords}</span>
        <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true" className="shrink-0 opacity-70">
          <path d="M1.6 2.9 4 5.3l2.4-2.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    ) : (
      <span className={`tnum shrink-0 items-center text-[11.5px] ${phone ? 'inline-flex pl-2 pr-2' : ''} ${countShown}`}>{countWords}</span>
    );
  // on a phone each of the three is a 40px box for a finger, with the drawn button inside it the
  // size it always was: the bar looks no bigger, and no reach lies over its neighbour's
  // dim at the first stop with aria-disabled, not disabled: pressed at stop 2 it went dim under
  // the reader's focus, and that dropped focus to the page
  const prev = (
    <button
      type="button"
      onClick={() => step !== 0 && onStep(-1)}
      aria-disabled={step === 0 || undefined}
      className={phone ? 'path-reach group flex h-10 w-10 shrink-0 items-center justify-center rounded-full' : 'btn-ghost path-step tap flex h-7 w-7 shrink-0 items-center justify-center rounded-full'}
      aria-label="Previous stop"
      title="Previous stop"
    >
      {phone ? (
        <span className="path-step flex h-7 w-7 items-center justify-center rounded-full">
          <ArrowGlyph dir="left" />
        </span>
      ) : (
        <ArrowGlyph dir="left" />
      )}
    </button>
  );
  // the bar's one action, where it has one: the cream primary (ivory, the space's black for its words)
  const nextLook = 'rc-primary flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full py-1 pl-3 pr-2.5 text-[12px] font-semibold';
  const nextWords = atEnd ? (
    <>
      {/* the long label pushed the close button out of a 320px phone's bar */}
      <span className="@xs:hidden">Other paths</span>
      <span className="hidden @xs:inline">Choose another path</span>
    </>
  ) : offPath ? (
    // a phone's row holds the words beside it too, so the long label needs a wider bar there
    <>
      <span className={phone ? '@xs:hidden' : '@3xs:hidden'}>Back</span>
      <span className={phone ? 'hidden @xs:inline' : 'hidden @3xs:inline'}>Back to the path</span>
    </>
  ) : (
    'Next'
  );
  const next = (
    <button
      ref={nextRef}
      type="button"
      onClick={() => {
        if (offPath && onRejoin) return onRejoin();
        if (!atEnd) return onStep(1);
        // the welcome gives focus back, when it closes, to where it found it: somewhere that
        // outlasts the bar
        keepOnPlay();
        app.setTour(null);
        app.setShowLanding(true);
      }}
      className={phone ? 'path-reach flex h-10 shrink-0 items-center rounded-full px-1 @max-3xs:px-0' : `tap ${nextLook}`}
    >
      {phone ? (
        <span className={nextLook}>
          {nextWords}
          <ArrowGlyph dir="right" size={10} />
        </span>
      ) : (
        <>
          {nextWords}
          <ArrowGlyph dir="right" size={10} />
        </>
      )}
    </button>
  );
  const leave = (
    <button
      type="button"
      onClick={(e) => {
        const byKey = e.currentTarget.matches(':focus-visible');
        keepOnPlay();
        onExit(byKey);
      }}
      className={`btn-ghost flex shrink-0 items-center justify-center rounded-full ${phone ? 'h-10 w-10' : 'tap h-8 w-8'}`}
      aria-label="Leave the path"
      title="Leave the path"
    >
      <CloseGlyph size={11} />
    </button>
  );
  const line = (note || offer) && (
    // under the name: what to notice at this stop, then its story. not on a phone on its side, where
    // the three rows covered the timeline: there the reading says the line (EventPanel)
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 pb-0.5 pr-2 ${phone ? 'pt-0.5' : 'pt-1 short:hidden'}`}>
      {note && <p className="min-w-0 flex-[1_1_16rem] text-pretty text-[12.5px] leading-snug text-ink">{note}</p>}
      {offer && (
        <button
          type="button"
          onClick={() => app.playStory(offer.id)}
          onPointerEnter={() => preloadStory(offer.id)}
          onPointerDown={() => preloadStory(offer.id)}
          onFocus={() => preloadStory(offer.id)}
          className={`group tap flex min-w-0 items-center gap-2 rounded-full py-0.5 text-left text-[12.5px] text-ink ${phone ? 'min-h-10' : 'ml-auto shrink-0'}`}
        >
          <img src={coinSrc(offer.id)} alt="" width={22} height={22} className="h-[22px] w-[22px] shrink-0 rounded-full" />
          <span className="underline-offset-[3px] group-hover:underline">
            <OfferWords offer={offer} />
          </span>
        </button>
      )}
    </div>
  );

  if (inHeader) return null;

  if (phone) {
    return (
      // two short rows, so the path's name is never the part cut off: the name, then where you
      // are in it and the ways on; the stop's line under them
      <div ref={barRef} className="reader-plane path-bar tour-arrive z-20 w-full max-w-2xl pb-1 pl-4 pr-1 pt-1.5 text-ink-dim">
        <p className="pr-3 pt-0.5 text-[12px] font-semibold leading-snug text-ink">{tour.title}</p>
        <div className="-ml-2 flex h-10 items-center">
          {count}
          {track}
          {/* (where the globe's buttons leave a small phone's bar under 256px, the row closes up
              so Leave stays inside it) */}
          <span className="w-1.5 shrink-0 @max-3xs:hidden" aria-hidden="true" />
          {/* off the path the one way on is back to it: Previous would only do the same, and
              the row has no room for both beside the words */}
          {!offPath && prev}
          {next}
          {leave}
        </div>
        {line}
      </div>
    );
  }

  return (
    // the count and the icon buttons share the bar's dim colour, set once here. it arrives rather
    // than blinks in (tour-arrive, shell.css)
    // a flat plane with one hairline, as the dialogs are. on the path its Next is the reading's own
    // (the foot's Next stop): one Next to a screen, so the bar says where you are and lets you leave.
    // off the path it keeps its way back, and at the end its way to another path
    <div ref={barRef} className="reader-plane path-bar tour-arrive z-20 w-full max-w-2xl py-1.5 pl-4 pr-2 text-ink-dim">
      <div className="flex min-h-8 items-center gap-2 @md:gap-3">
        <span className="min-w-0 shrink truncate text-[12px] font-semibold text-ink">{tour.title}</span>
        {/* in a narrow bar the progress line goes first (off the path it reads zero anyway), and a
            spacer keeps the buttons at the right-hand end */}
        {track}
        <span className={offPath ? 'flex-1' : 'flex-1 @sm:hidden'} aria-hidden="true" />
        {count}
        {(offPath || atEnd) && next}
        {leave}
      </div>
      {line}
    </div>
  );
}

// a path just left, offered back for a few seconds where its bar was: Leave sits beside Next, and
// the only other way back is the menu's Paths. it goes by itself (the shell also takes it away on
// any move), and waits while a pointer rests on it or focus is inside it
export interface PathLeftProps {
  /** Leave was pressed from the keyboard: Carry on takes the focus */
  focus: boolean;
  onCarryOn: () => void;
  onGone: () => void;
}

export function PathLeft({ focus, onCarryOn, onGone }: PathLeftProps) {
  const ref = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const over = useRef(false);
  const within = useRef(false);
  const timer = useRef(0);
  const wait = (ms: number) => {
    window.clearTimeout(timer.current);
    if (!over.current && !within.current) timer.current = window.setTimeout(onGone, ms);
  };
  useEffect(() => {
    wait(8000);
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useLayoutEffect(() => {
    // Leave pressed from the keyboard: its undo is where the focus goes
    if (focus) btn.current?.focus({ preventScroll: true });
    const el = ref.current;
    return () => {
      if (el?.contains(document.activeElement)) keepOnPlay();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div
      ref={ref}
      role="group"
      aria-label="You left the path"
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return;
        over.current = true;
        wait(0);
      }}
      onPointerLeave={() => {
        over.current = false;
        wait(3000);
      }}
      onFocus={() => {
        within.current = true;
        wait(0);
      }}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
        within.current = false;
        wait(3000);
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.stopPropagation();
        onGone();
      }}
      className="reader-plane tour-arrive z-20 flex min-h-[46px] items-center gap-3 py-1.5 pl-4 pr-2 text-ink-dim"
    >
      <span className="text-[12.5px] text-ink">You left the path.</span>
      <button
        ref={btn}
        type="button"
        onClick={(e) => {
          // from the keyboard, the bar that comes back takes the focus on its Next
          if (e.currentTarget.matches(':focus-visible')) handOnToBar();
          onCarryOn();
        }}
        className="rc-primary tap flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full py-1 pl-3 pr-2.5 text-[12px] font-semibold"
      >
        Carry on
        <ArrowGlyph dir="right" size={10} />
      </button>
    </div>
  );
}

export interface PathStageProps {
  tour: Tour;
  /** the stop the reader is on (its event id), or null off the path */
  stopId: string | null;
  side: boolean;
  /** a short screen (what Safari leaves of an iPhone) */
  short: boolean;
  /** a region's or a power's history is open */
  selected: boolean;
  globeUp: boolean;
  /** where the phone's sheet stands this instant, and the shell's own move of it */
  at: () => SnapId;
  snapTo: (id: SnapId) => void;
  /** the sheet is at a peek a stop put it at, and the reader has not moved it since */
  autoPeek: RefObject<boolean>;
  /** the reader has pulled the sheet up during this path */
  pulledUp: RefObject<boolean>;
  /** show the whole world */
  onWide: () => void;
}

/**
 * what a path's stop does to a phone's sheet and to the globe. nothing is drawn: these are the
 * shell's effects, kept here so they load with the bar rather than with the page. mounted afresh
 * for each path (keyed on its id), which is what clears the two marks.
 *
 * where the stop's line is about the globe (Tour.globe) the reading opens at a peek, so the thing
 * the line talks about has the screen; on a short screen every stop does but one whose line is
 * about the reading (Tour.reading), until the reader pulls the reading up, which is their answer
 * for the rest of the path. a peek made here comes back up at the next stop that is about the
 * reading; one the reader made, or a sheet the reader has moved, is left alone
 */
export function PathStage({ tour, stopId, side, short, selected, globeUp, at, snapTo, autoPeek, pulledUp, onWide }: PathStageProps) {
  const shortRef = useRef(short);
  shortRef.current = short;
  useEffect(() => {
    pulledUp.current = false;
    autoPeek.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (side || !stopId) return;
    const now = at();
    if (tour.globe?.includes(stopId) || (shortRef.current && !pulledUp.current && !tour.reading?.includes(stopId))) {
      if (now !== 'peek') {
        snapTo('peek');
        autoPeek.current = true;
      }
    } else if (autoPeek.current && now === 'peek') {
      autoPeek.current = false;
      snapTo('half');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopId, side]);
  // at such a stop a land pressed on the globe is the reader asking to read about it ('Press any
  // power on the globe to read its history'): the reading folded here comes up to show it
  useEffect(() => {
    if (selected && !side && autoPeek.current && at() === 'peek') {
      autoPeek.current = false;
      snapTo('half');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);
  // a stop that shows the whole world (Tour.wide): the edge of what the Mediterranean knew has to
  // be on screen when its line is read. asked after the globe's own flight to the event (its
  // effects run before these), and again once a globe that was still loading is up
  useEffect(() => {
    if (stopId && tour.wide?.includes(stopId) && globeUp) onWide();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopId, globeUp]);
  return null;
}
