// shared by both shells: region history when a region is selected, otherwise the event

import { createElement, memo, Suspense, useDeferredValue, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode, type RefObject } from 'react';
import { AppProvider, useApp } from '../lib/useAppState';
import { lazyOr } from '../lib/lazyOr';
import { DUR, EASE_GLIDE, play, useStepCadence } from '../lib/motion';
import { readingKey } from './BottomSheet';
import EventPanel, { type ReadingDepth } from './EventPanel';

/**
 * a panel whose code comes when it's first wanted, and is fetched ahead once the page is quiet
 * (below), so a region or a power still opens at once. once the code is in, the panel renders
 * straight away: a lazy component suspends for a frame even when its module arrived long ago, and
 * the page turn then played on the empty fallback. a chunk that fails gets lazyOr's retry and its
 * reload for a new build, then the stand-in
 */
function onDemand<P extends object>(load: () => Promise<{ default: ComponentType<P> }>, standIn: ComponentType<P>) {
  let ready: ComponentType<P> | null = null;
  const fetchIt = () =>
    load().then((m) => {
      ready = m.default;
      return m;
    });
  const Lazy = lazyOr(fetchIt, standIn);
  function Panel(props: P) {
    return createElement(ready ?? Lazy, props);
  }
  Panel.preload = () => fetchIt().catch(() => undefined);
  return Panel;
}

/** in place of a history whose code didn't arrive: a reload is here, and the way back is the
 * reader's own row above it, as for a history that did arrive */
function NotLoadedHere() {
  return (
    <div role="alert" className="surface mt-2 rounded-2xl p-4 text-[13.5px] leading-relaxed text-ink">
      <p>This part didn't load. Reloading the page usually brings it back.</p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => window.location.reload()} className="btn-accent rounded-full border px-3 py-1.5 text-[12.5px] text-accent">
          Reload
        </button>
      </div>
    </div>
  );
}

const RegionHistoryPanel = onDemand(() => import('./RegionHistoryPanel'), NotLoadedHere);
const PolityPanel = onDemand(() => import('./PolityPanel'), NotLoadedHere);

let warmed = false;
/** both histories' code, fetched once the first paint and the globe's start have had the network */
function useWarmHistories() {
  useEffect(() => {
    if (warmed) return;
    const w = window as Window & { requestIdleCallback?: Window['requestIdleCallback'] };
    let idle = 0;
    const go = () => {
      warmed = true;
      void RegionHistoryPanel.preload();
      void PolityPanel.preload();
    };
    const t = window.setTimeout(() => {
      // Safari only gained requestIdleCallback recently
      if (typeof w.requestIdleCallback === 'function') idle = w.requestIdleCallback(go, { timeout: 3000 });
      else go();
    }, 2500);
    return () => {
      window.clearTimeout(t);
      if (idle) w.cancelIdleCallback?.(idle);
    };
  }, []);
}

/**
 * which copy of the app the reading draws from while it is behind the hand: the one it last drew,
 * until the pass brings a newer. the pass's own can be older than that (an entry drawn at once, as
 * the drag began or as the hand let go), and a press soon after put the old entry back under the
 * pointer: the page changed twice in the press, and the click fell on nothing
 */
export function readingCopy<T>(app: T, late: T, behind: boolean, drawn: { app: T; late: T }): T {
  if (!behind) return app;
  return late === drawn.late ? drawn.app : late;
}

/**
 * the side reader, following a drag along the timeline: the year, the timeline and the globe move
 * first, and the reading comes after in a pass the next entry can interrupt. the whole reader goes
 * together (its scroll place, its strip, its foot), so the old text never stands at the new one's
 * top. only while a drag's entry has not reached it yet: a step, a link, playback and every press
 * are drawn at once. not for the phone's sheet, whose scrub along the rail must show each entry
 * it passes.
 * and only under the hand: let go, the entry it rested on is drawn at once. the pass gives way to
 * whatever else the page has to do, starts over each time and runs in slices with a wait between
 * them, and on a busy machine it was not through 5 s after the hand had gone
 */
export function FollowsDrag({ children }: { children: ReactNode }) {
  const app = useApp();
  const late = useDeferredValue(app);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    const down = () => setHeld(true);
    const up = () => setHeld(false);
    window.addEventListener('pointerdown', down, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
    return () => {
      window.removeEventListener('pointerdown', down, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', up, true);
    };
  }, []);
  const behind = held && app.arrival.by === 'scrub' && late.event.id !== app.event.id;
  const drawn = useRef({ app, late });
  const shown = readingCopy(app, late, behind, drawn.current);
  useLayoutEffect(() => {
    drawn.current = { app: shown, late };
  });
  return <AppProvider value={shown}>{children}</AppProvider>;
}

// a memo: the shell draws itself for its own reasons (the sheet's height, a hint, the key's room),
// and the reading has nothing to do with them. it hears of the app through its context
export default memo(function PanelContent({
  hideDepthToggle: sheet = false,
  bare = false,
}: {
  /** the shell passes this for the phone's sheet. the name is from when the sheet left Short and
   *  Full to the menu; now it only tells the reading it is in the sheet, and the reading shows the
   *  switch there too, sized for a thumb (EventPanel) */
  hideDepthToggle?: boolean;
  /** caller supplies the scroll container */
  bare?: boolean;
}) {
  const app = useApp();
  // THE ONE PLACE the reading's depth is read. `shown` is what the reading shows and `chosen`
  // what the reader picked (useAppState: shownDepth is Short while Play through history runs,
  // ownDepth is the choice, untouched by it). where they differ the switch shows the choice,
  // dimmed, and the text shows Short
  const depth: { shown: ReadingDepth; chosen: ReadingDepth } = { shown: app.shownDepth, chosen: app.ownDepth };
  const ref = useRef<HTMLDivElement>(null);
  usePageTurn(ref, 12);
  useWarmHistories();

  let panel;
  if (app.selectedPolity) {
    panel = <PolityPanel id={app.selectedPolity} year={app.event.year} />;
  } else if (app.selectedRegion) {
    panel = (
      <RegionHistoryPanel
        region={app.selectedRegion}
        events={app.events}
        timeline={app.timeline}
        currentIndex={app.index}
        // a row is a look at that moment in the region's story: the reader's place is kept
        onJump={(i) => app.setIndex(i, true, { anchor: true })}
        onClose={() => app.setSelectedRegion(null)}
        away={!!app.away}
        bare={bare}
      />
    );
  } else {
    panel = (
      <EventPanel
        event={app.event}
        diff={app.diff}
        events={app.events}
        onJumpToEvent={app.jumpToEventId}
        depth={depth.shown}
        chosenDepth={depth.chosen}
        onDepthChange={app.setDepth}
        sheet={sheet}
        bare={bare}
      />
    );
  }
  // the page turns by animation, not by a new key: nothing remounts, so focus in the reading
  // survives the turn. a history still on its way keeps the space quiet: no spinner, nothing to
  // read, the reading's focus left where it was for the history to take on
  return (
    <div ref={ref}>
      <Suspense fallback={<div className="min-h-48" />}>{panel}</Suspense>
    </div>
  );
});

/**
 * a new reading turns in the direction of time: later comes in from the right, earlier from the
 * left. a region's or a power's history opens from the right, one level deeper, and going back
 * to the event comes from the left. it cuts when the steps come fast, and never plays on the
 * first paint. `follows` 'event' turns only when the event does (the phone header's title,
 * which stays the event's while a history is open)
 */
export function usePageTurn(ref: RefObject<HTMLElement | null>, px: number, follows: 'reading' | 'event' = 'reading') {
  const app = useApp();
  const cadence = useStepCadence(app.index);
  const reading = follows === 'event' ? `event:${app.event.id}` : readingKey(app);
  const prev = useRef({ reading, index: app.index });
  // the cadence hook hears of a burst one step late, so the turn also keeps its own clock
  const lastTurn = useRef(0);
  useLayoutEffect(() => {
    const was = prev.current;
    prev.current = { reading, index: app.index };
    if (was.reading === reading) return;
    const now = performance.now();
    const quick = now - lastTurn.current < 350;
    lastTurn.current = now;
    if (quick || cadence === 'fast') return;
    const isEvent = (k: string) => k.startsWith('event:');
    let dir: 1 | -1;
    if (!isEvent(reading)) dir = 1;
    else if (!isEvent(was.reading) && was.index === app.index) dir = -1;
    else {
      const from = app.arrival.from >= 0 ? app.arrival.from : was.index;
      const a = app.events[from]?.year ?? app.event.year;
      const b = app.event.year;
      // the same year: the order of the story decides
      dir = b > a || (b === a && app.index >= from) ? 1 : -1;
    }
    play(ref.current, [{ opacity: 0.35, transform: `translateX(${dir * px}px)` }, { opacity: 1, transform: 'none' }], DUR.turn, EASE_GLIDE);
    // read as they stand when the reading changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reading, app.index]);
}
