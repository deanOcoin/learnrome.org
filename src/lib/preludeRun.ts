// plays the opening's film (preludeScript.ts) on the app's own globe, through the port a ruler's
// story uses: the globe's loop asks for a frame each time it draws, so there is no second clock.
// the first press, key or wheel stops it for good and the globe goes back to the open entry, as
// does the page being hidden; played to its end it holds its last frame until the shell has
// Rome's widest map on the globe to take its place (landPrelude). fetched only on a first visit

import { PRELUDE_S, PRELUDE_YEARS, SILK_WAY, makePrelude, trunkOf } from './preludeScript';
import { WORKS } from '../data/works';
import { notePreludePress, setFilmYear, setPreludeHands, setPreludeLine, setPreludePhase } from './prelude';
import { STOPS, stopsRun } from './useRomeGrows';
import type { GlobeStoryPort } from '../globe/storyTypes';
import type { RomeEvent } from '../types';

type Rect = { x: number; y: number; w: number; h: number };
type Room = { insets: { top: number; right: number; bottom: number; left: number }; avoid: Rect[] };

/** a shot's imagery is asked for this long before the camera sets off for it, seconds */
const AHEAD_S = 2.5;

export function runPrelude(o: { port: GlobeStoryPort; events: readonly RomeEvent[]; room: () => Room }): void {
  const { port } = o;
  const silk = WORKS.find((w) => w.id === 'silk-road');
  const film = makePrelude({ start: port.view(), events: o.events, silk: silk && silk.kind !== 'site' ? trunkOf(silk.stretches, SILK_WAY) : undefined });
  port.begin(film.cast);
  const fit = () => {
    const r = o.room();
    port.chrome(r.insets, r.avoid);
  };
  fit();
  port.prewarm(PRELUDE_YEARS);
  const t0 = performance.now();
  let asked = 0;
  let over = false;
  const opts = { capture: true, passive: true } as const;

  // if its frames stop being asked for (the driver threw, the context went with no word), it
  // still ends: a film that never ends keeps the way in hidden
  const watchdog = window.setTimeout(() => close(), (PRELUDE_S + 3) * 1000);
  const close = () => {
    if (over) return;
    over = true;
    window.clearTimeout(watchdog);
    for (const type of STOPS) window.removeEventListener(type, stop, opts);
    document.removeEventListener('visibilitychange', hidden);
    // the phase first: the globe is handed back to a page that already knows the film is over,
    // and nothing that follows can leave the page thinking it still plays
    setPreludePhase('over');
    setPreludeHands(null);
    setFilmYear(null);
    setPreludeLine('');
    port.end();
  };
  function stop(e: Event) {
    if (!stopsRun(e)) return;
    // the globe never hears the press that stops the film: the map under the finger was the
    // film's, and by the time the globe answered it would be the open entry's (romeGrowsRun.ts)
    if (e.type === 'pointerdown' && e.target instanceof Element && e.target.closest('.globe-host')) e.stopPropagation();
    if (e.type === 'pointerdown' || e.type === 'touchstart') notePreludePress();
    close();
  }
  function hidden() {
    if (document.hidden) close();
  }
  for (const type of STOPS) window.addEventListener(type, stop, opts);
  document.addEventListener('visibilitychange', hidden);
  // the shell refits it as its own layout changes (a resize event comes before the shell has the new room)
  setPreludeHands({ skip: close, land: close, fit });
  setPreludePhase('playing');

  port.drive(() => {
    const t = Math.min(PRELUDE_S, (performance.now() - t0) / 1000);
    // each shot's imagery a little before the camera sets off for it (it leaves from the shot before)
    while (asked < film.shots.length - 1 && film.shots[asked].t - AHEAD_S <= t) port.prefetch(film.shots[++asked].view);
    const now = film.at(t);
    setFilmYear(now.year);
    setPreludeLine(now.line);
    // at its end the last frame stays up, and the shell is told once
    if (t >= PRELUDE_S) setPreludePhase('landing');
    return now.frame;
  });
}
