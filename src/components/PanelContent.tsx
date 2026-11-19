// shared by both shells: region history when a region is selected, otherwise the event

import { useLayoutEffect, useRef, type RefObject } from 'react';
import { useApp } from '../lib/useAppState';
import { DUR, EASE_GLIDE, play, useStepCadence } from '../lib/motion';
import { readingKey } from './BottomSheet';
import EventPanel from './EventPanel';
import RegionHistoryPanel from './RegionHistoryPanel';
import PolityPanel from './PolityPanel';

export default function PanelContent({
  hideDepthToggle = false,
  bare = false,
}: {
  hideDepthToggle?: boolean;
  /** caller supplies the scroll container */
  bare?: boolean;
}) {
  const app = useApp();
  const ref = useRef<HTMLDivElement>(null);
  usePageTurn(ref, 12);

  let panel;
  if (app.selectedPolity) {
    panel = <PolityPanel id={app.selectedPolity} year={app.event.year} onClose={() => app.setSelectedPolity(null)} />;
  } else if (app.selectedRegion) {
    panel = (
      <RegionHistoryPanel
        region={app.selectedRegion}
        events={app.events}
        timeline={app.timeline}
        currentIndex={app.index}
        onJump={(i) => app.setIndex(i, true)}
        onClose={() => app.setSelectedRegion(null)}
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
        depth={app.depth}
        onDepthChange={app.setDepth}
        hideDepthToggle={hideDepthToggle}
        bare={bare}
      />
    );
  }
  // the page turns by animation, not by a new key: nothing remounts, so focus in the reading
  // survives the turn
  return <div ref={ref}>{panel}</div>;
}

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
