// the run behind useRomeGrows, in a chunk of its own: fetched once a first visit's card is up

import { eventIndexById } from '../data/events';
import { GROWTH, GROWTH_REST, GROWTH_STEP_MS, STOPS, restStop, stopsRun } from './useRomeGrows';

/** the wait after the card is up: past the first paint, and past the five quiet seconds a lab's
 * measure of a page being ready waits for, so the run's changes of map never count against it
 * (at 1.8 s, total blocking time went from 99 to 158 ms). the card is still being read by then */
const SETTLE_MS = 5200;

/** it comes round again, for someone who read the card first and looked up late: this many times in all */
const RUNS = 3;
/** the last moment (476) holds this much longer than the others before the next run, or the rest, begins */
const END_HOLD_MS = 2600;

/**
 * steps `show` through the moments, RUNS times over, then rests it on the widest map (GROWTH_REST)
 * for as long as the card waits. the first press, key or wheel, or the page hidden part way, stops
 * it for good: `show` goes back to null and `done` is called. returns a stop that only puts it away
 * (the card went: a choice, or something opened over it): the caller decides whether that was its
 * moment. atRest: the run itself is skipped (the opening's film played it in full) and the rest
 * begins at once.
 *
 * a press on the globe that stops it does only that. the map under the finger is the run's (Roman
 * Africa in 114 CE), and by the time the globe answered the press it would be the open event's
 * (the Libyans' land in 1000 BCE): so the globe never hears that press, and it selects nothing,
 * opens no card and starts no drag. a press anywhere else (the card's buttons, the top bar, the
 * timeline) stops the run and does its own job as well
 */
export function runRomeGrows(show: (i: number | null) => void, done: () => void, atRest = false): () => void {
  let showing: number | null = null;
  const put = (i: number | null) => {
    showing = i;
    show(i);
  };
  const steps = GROWTH.map(eventIndexById).filter((i) => i >= 0);
  const rest = eventIndexById(GROWTH_REST);
  let timer = 0;
  let k = -1;
  let run = 0;
  const opts = { capture: true, passive: true } as const;
  const detach = () => {
    window.clearTimeout(timer);
    for (const t of STOPS) window.removeEventListener(t, end, opts);
    document.removeEventListener('visibilitychange', onVisible);
  };
  function end(e?: Event) {
    if (e && !stopsRun(e)) return;
    // a press on the card, or Escape (the card's own Explore), is a choice, which puts the run
    // away itself: Explore on my own begins on the map the run is showing, so it must still be
    // showing it when the click lands
    // so is a hand on the phone sheet's head or its grip: pulled up, the sheet opens the entry its
    // head names, which is the run's, and the run must still be showing it when the sheet lands
    if (e && e.target instanceof Element && e.target.closest('.opening, .sheet-head, .sheet-grip')) return;
    if (e?.type === 'keydown' && (e as KeyboardEvent).key === 'Escape') return;
    if (e?.type === 'pointerdown' && k >= 0 && e.target instanceof Element && e.target.closest('.globe-host')) e.stopPropagation();
    detach();
    // a step goes on from what the run showed: an arrow or a Page key (Shift with an arrow is an
    // era jump, with a Page key still a step), or the timeline's own arrows, pressed or keyed with
    // Enter or Space (End on a focused arrow is End)
    const key = e?.type === 'keydown' ? (e as KeyboardEvent) : null;
    const onStep = e?.target instanceof Element && !!e.target.closest('[data-step]');
    const stepKey = !!key && /^(ArrowLeft|ArrowRight|PageUp|PageDown)$/.test(key.key) && !(key.shiftKey && key.key.startsWith('Arrow'));
    const pressed = onStep && (e?.type === 'pointerdown' || key?.key === 'Enter' || key?.key === ' ');
    const stepped = stepKey || pressed;
    if (stepped && showing != null) {
      restStop.shown = showing;
      restStop.at = performance.now();
    }
    put(null);
    done();
  }
  const next = () => {
    k += 1;
    if (k >= steps.length) {
      run += 1;
      // its course is run: it rests on Rome at its widest, still listening, until the reader chooses
      if (run >= RUNS) return put(rest >= 0 ? rest : null);
      k = 0;
    }
    put(steps[k]);
    timer = window.setTimeout(next, GROWTH_STEP_MS + (k === steps.length - 1 ? END_HOLD_MS : 0));
  };
  const start = () => {
    window.clearTimeout(timer);
    // the opening's film has just shown all of this: it goes straight to its rest, still listening
    if (atRest) {
      k = steps.length - 1;
      run = RUNS;
      return put(rest >= 0 ? rest : null);
    }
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
