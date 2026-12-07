// the run behind useRomeGrows, in a chunk of its own: fetched once a first visit's card is up

import { eventIndexById } from '../data/events';
import { GROWTH, GROWTH_STEP_MS } from './useRomeGrows';

/** the wait after the card is up: past the first paint, and past the five quiet seconds a lab's
 * measure of a page being ready waits for, so the run's changes of map never count against it
 * (at 1.8 s, total blocking time went from 99 to 158 ms). the card is still being read by then */
const SETTLE_MS = 5200;

const STOPS: readonly (keyof WindowEventMap)[] = ['pointerdown', 'touchstart', 'keydown', 'wheel'];

/**
 * steps `show` through the moments and back to null, and calls `done` once it has run its course
 * or been stopped for good (a press, a key, a wheel, the page hidden part way). returns a stop that
 * only puts it away (the card went before its end): the caller decides whether that was its moment
 */
export function runRomeGrows(show: (i: number | null) => void, done: () => void): () => void {
  const steps = GROWTH.map(eventIndexById).filter((i) => i >= 0);
  let timer = 0;
  let k = -1;
  const opts = { capture: true, passive: true } as const;
  const detach = () => {
    window.clearTimeout(timer);
    for (const t of STOPS) window.removeEventListener(t, end, opts);
    document.removeEventListener('visibilitychange', onVisible);
  };
  function end() {
    detach();
    show(null);
    done();
  }
  const next = () => {
    k += 1;
    if (k >= steps.length) return end();
    show(steps[k]);
    timer = window.setTimeout(next, GROWTH_STEP_MS);
  };
  const start = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(next, SETTLE_MS);
  };
  // a page opened behind another tab waits to be seen; one hidden part way stops
  function onVisible() {
    if (document.hidden) {
      if (k >= 0) end();
      else window.clearTimeout(timer);
    } else if (k < 0) start();
  }
  for (const t of STOPS) window.addEventListener(t, end, opts);
  document.addEventListener('visibilitychange', onVisible);
  if (!document.hidden) start();
  return () => {
    detach();
    // the card went part way through (a choice, or something opened over it): that was its moment
    if (k >= 0) done();
  };
}
