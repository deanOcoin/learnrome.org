// Rome grows behind the opening's card: while a first visit's card waits, the globe and the big
// year step through a handful of moments that show Rome's reach, with the globe's own change of map
// at each. it comes round three times (someone who reads the card first looks up late), then rests
// on the widest map until the reader chooses. it is only a look: the reading, the address and what
// has been read never move (the shell hands the globe and the year this event in place of the open
// one). the first pointer, touch, key or wheel stops it for good and the globe shows the open event
// again, as does the page being hidden; it never runs for reduced motion, and never before the card
// is up and the first paint has settled. a hand on the page before that cancels it too: the page
// listens from the moment this module loads, so a globe already turned is never flown away from
// its reader. Tab and Shift alone stop nothing: moving the focus to the card's buttons is not a
// choice yet, and the keyboard's visitor sees what everyone else sees

import { useEffect, useState, useSyncExternalStore } from 'react';
import { motionOK } from './motion';
import { preludePhase } from './prelude';

/** the moments, in time order: the Republic, the wars with Carthage, Caesar, Augustus, Trajan's peak, the split, the end in the west */
export const GROWTH = [
  'consuls-509bce',
  'first-punic-264bce',
  'carthage-corinth-146bce',
  'assassination-44bce',
  'augustus-dies-14ce',
  'trajan-parthia-114ce',
  'theodosius-division-395ce',
  'odoacer-476ce',
] as const;

/** where it rests once it has come round its last time: Rome at its widest, under Trajan */
export const GROWTH_REST: (typeof GROWTH)[number] = 'trajan-parthia-114ce';

/** how long each moment holds, long enough for the globe's change of map and the year's count */
export const GROWTH_STEP_MS = 3600;

/** what a hand does that stops the run, or cancels it before it starts */
export const STOPS = ['pointerdown', 'touchstart', 'keydown', 'wheel'] as const;

/** what the run was showing when a step stopped it (an arrow or a Page key, or the timeline's own
 * arrows: [data-step]), and when (performance.now()). the timeline follows the run, so that step
 * goes on from what it showed (useAppState's step), not from the reader's own entry under the card.
 * any other stop puts the globe back on the reader's entry and leaves nothing here */
export const restStop = { shown: -1, at: -Infinity };
/** the index a step should go on from, if a step stopped the run a moment ago (a button's press
 * comes before its click) */
export function restStepFrom(): number | null {
  return performance.now() - restStop.at < 700 ? restStop.shown : null;
}

/** whether one of those is a stop: every one but Tab, and Shift by itself (Shift+Tab begins with it) */
export function stopsRun(e: Event): boolean {
  if (e.type !== 'keydown') return true;
  const key = (e as KeyboardEvent).key;
  return key !== 'Tab' && key !== 'Shift';
}

// where the run stands, for the card (which says Rome grows only while that is still true) and the
// year (which does not count back through a thousand years when the run comes round): a store of
// its own, so neither has to be told by the shell. 'over' is for good
type Phase = 'waiting' | 'going' | 'over';
let phase: Phase = 'waiting';
const heard = new Set<() => void>();
function setPhase(p: Phase) {
  if (phase === p || phase === 'over') return;
  phase = p;
  for (const f of heard) f();
}
const subscribe = (f: () => void) => {
  heard.add(f);
  return () => {
    heard.delete(f);
  };
};
/** the run is over for this page: stopped, cancelled before it began, or never to be (reduced motion) */
export function useRomeGrowsOver(): boolean {
  return useSyncExternalStore(subscribe, () => phase === 'over', () => false);
}
/** a moment of the run is on the globe now (its rest on 114 CE included) */
export const romeGrowsGoing = () => phase === 'going';

/** nothing has been pressed yet and the run has not begun: the opening's film may play first */
export const romeGrowsWaiting = () => phase === 'waiting';

/** the reader left the opening's film by Skip or Escape: nothing grows behind the card that follows either */
export const dropRomeGrows = (): void => setPhase('over');

// before the run starts, from the first moment the page can hear: a press, a drag, a key or the
// wheel in the planet's first seconds is the reader's hand on the page, and the run never begins
if (typeof window !== 'undefined') {
  const opts = { capture: true, passive: true } as const;
  const early = (e: Event) => {
    // the opening's film holds the page while it plays: a press then brings up its Skip, and the
    // rest on Rome's widest map still follows the film
    if (preludePhase() === 'playing') return;
    if (phase === 'waiting' && !stopsRun(e)) return;
    for (const t of STOPS) window.removeEventListener(t, early, opts);
    if (phase === 'waiting') setPhase('over');
  };
  for (const t of STOPS) window.addEventListener(t, early, opts);
}

/**
 * the event (an index) the globe and the year show in place of the open one, or null. `ready`: a
 * first visit's opening, its card up and the globe drawn. once it has been stopped, or the card has
 * gone while it ran or rested, it never comes back in this page. the run itself is fetched only then, so it costs the first paint nothing.
 * `atRest`, read as it becomes ready: the opening's film has played the run already, and it goes straight to its rest
 */
export function useRomeGrows(ready: boolean, atRest = false): number | null {
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    if (!ready || phase === 'over') return;
    if (!motionOK()) {
      setPhase('over');
      return;
    }
    let stop: (() => void) | null = null;
    let gone = false;
    void import('./romeGrowsRun').then(
      (m) => {
        if (gone || phase === 'over') return;
        stop = m.runRomeGrows(
          (i) => {
            if (i != null) setPhase('going');
            setAt(i);
          },
          () => setPhase('over'),
          atRest
        );
      },
      () => undefined
    );
    return () => {
      gone = true;
      stop?.();
      setAt(null);
    };
  }, [ready]);
  // put away in the same render as the card: a render later, the globe asked to go to the reader's
  // entry was still showing Trajan's, framed that war from the Tiber to the Gulf, and stayed there
  return ready ? at : null;
}
