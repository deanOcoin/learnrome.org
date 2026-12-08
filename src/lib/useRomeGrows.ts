// Rome grows behind the opening's card: while a first visit's card waits, the globe and the big
// year step through a handful of moments that show Rome's reach, with the globe's own change of map
// at each. it comes round three times (someone who reads the card first looks up late), then rests
// on the widest map until the reader chooses. it is only a look: the reading, the address and what
// has been read never move (the shell hands the globe and the year this event in place of the open
// one). the first pointer, touch, key or wheel stops it for good and the globe shows the open event
// again, as does the page being hidden; it never runs for reduced motion, and never before the card
// is up and the first paint has settled

import { useEffect, useRef, useState } from 'react';
import { motionOK } from './motion';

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

/**
 * the event (an index) the globe and the year show in place of the open one, or null. `ready`: a
 * first visit's opening, its card up and the globe drawn. once it has been stopped, or the card has
 * gone while it ran or rested, it never comes back in this page. the run itself is fetched only then, so it costs the first paint nothing
 */
export function useRomeGrows(ready: boolean): number | null {
  const [at, setAt] = useState<number | null>(null);
  const over = useRef(false);
  useEffect(() => {
    if (!ready || over.current) return;
    if (!motionOK()) {
      over.current = true;
      return;
    }
    let stop: (() => void) | null = null;
    let gone = false;
    void import('./romeGrowsRun').then(
      (m) => {
        if (gone) return;
        stop = m.runRomeGrows(setAt, () => {
          over.current = true;
        });
      },
      () => undefined
    );
    return () => {
      gone = true;
      stop?.();
      setAt(null);
    };
  }, [ready]);
  return at;
}
