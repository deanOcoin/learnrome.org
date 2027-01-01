// plays the opening's film (preludeScript.ts) on the app's own globe, through the port a ruler's
// story uses: the globe's loop asks for a frame each time it draws, so there is no second clock.
// while it plays it holds the page: a press, a key or the wheel changes nothing and brings up Skip
// (PreludeLine.tsx). Skip and Escape are the reader's ways out; the page being hidden, a globe
// that is gone and its own watchdog end it too. each is for good, with the globe back on the open
// entry. played to its end it holds its last frame until the shell has Rome's widest map on the
// globe to take its place (endPrelude), and a hand in that moment lets the frame go at once.
// fetched only on a first visit

import { PRELUDE_S, PRELUDE_YEARS, SILK_WAY, makePrelude, trunkOf } from './preludeScript';
import { Soundtrack } from './soundtrack';
import { releaseSound } from './listening';
import { WORKS } from '../data/works';
import { notePreludePress, offerPreludeSkip, preludePhase, setFilmYear, setPreludeHands, setPreludeLine, setPreludePhase } from './prelude';
import { STOPS, dropRomeGrows, stopsRun } from './useRomeGrows';
import type { GlobeStoryPort } from '../globe/storyTypes';
import type { RomeEvent } from '../types';

type Rect = { x: number; y: number; w: number; h: number };
type Insets = { top: number; right: number; bottom: number; left: number };
type Room = { insets: Insets; card: Insets; cardAvoid: Rect[]; avoid: Rect[]; compact: boolean };

/** a shot's imagery is asked for this long before the camera sets off for it, seconds */
const AHEAD_S = 2.5;

export function runPrelude(o: { port: GlobeStoryPort; events: readonly RomeEvent[]; room: () => Room }): void {
  const { port } = o;
  const silk = WORKS.find((w) => w.id === 'silk-road');
  const start = port.view();
  const first = o.room();
  let room = first;
  const route = silk && silk.kind !== 'site' ? trunkOf(silk.stretches, SILK_WAY) : undefined;
  const compose = (r: Room) => makePrelude({ start, end: port.empire(r.card), compact: r.compact, events: o.events, silk: route });
  let film = compose(room);
  port.begin(film.cast);
  let share = -1;
  let lastAvoid: Rect[] | undefined;
  const fit = () => {
    room = o.room();
    film = compose(room);
    share = -1;
  };
  const place = (card: Insets, k: number, landed = false) => {
    const avoid = landed ? room.cardAvoid : room.avoid;
    if (share === k && avoid === lastAvoid) return;
    lastAvoid = avoid;
    share = k;
    const { insets } = room;
    port.chrome({
      top: insets.top + (card.top - insets.top) * k,
      left: insets.left + (card.left - insets.left) * k,
      right: insets.right + (card.right - insets.right) * k,
      bottom: insets.bottom + (card.bottom - insets.bottom) * k,
    }, avoid);
  };
  place(first.card, 1);
  setPreludeLine('', Math.ceil(PRELUDE_S));
  port.prewarm(PRELUDE_YEARS);
  const sound = new Soundtrack();
  sound.load({
    length: PRELUDE_S,
    passages: [{ file: 'prologue', start: 0, end: PRELUDE_S, levels: [[0, 0.85]], offset: 0, loop: false, closing: false }],
    accents: [
      { name: 'bell', at: 4.4 },
      { name: 'drum', at: 7.2 },
      { name: 'drum', at: 10.3 },
      { name: 'hush', at: 12.95 },
      { name: 'rise', at: 16.15 },
      { name: 'bell', at: 19.9 },
    ],
  });
  const t0 = performance.now();
  let asked = 0;
  let over = false;

  // if its frames stop being asked for (the driver threw, the context went with no word), it
  // still ends: a film that never ends keeps the way in hidden
  const watchdog = window.setTimeout(() => close(), (PRELUDE_S + 3) * 1000);
  const close = () => {
    if (over) return;
    over = true;
    sound.stop();
    releaseSound();
    window.clearTimeout(watchdog);
    for (const type of STOPS) window.removeEventListener(type, heard, { capture: true });
    document.removeEventListener('visibilitychange', hidden);
    // the phase first: the globe is handed back to a page that already knows the film is over,
    // and nothing that follows can leave the page thinking it still plays
    setPreludePhase('over');
    setPreludeHands(null);
    setFilmYear(null);
    setPreludeLine('', 0);
    port.end();
  };
  // the reader's own way out: nothing grows behind the card that follows, as after any hand on the page
  const skip = () => {
    dropRomeGrows();
    close();
  };
  function heard(e: Event) {
    // the globe never hears a press while the film has it: the map under the finger is the
    // film's, and by the time the globe answered it would be the open entry's (romeGrowsRun.ts)
    if (e.type === 'pointerdown' && e.target instanceof Element && e.target.closest('.globe-host')) e.stopPropagation();
    // a finger or a pen still down matters to what follows the film (prelude.ts): its click goes to
    // whatever is under it when it lifts. a mouse's never goes to what came up under it, so a mouse
    // is left out, and a right click's lift, which its menu can swallow, is never waited for
    if (e.type === 'pointerdown' && (e as PointerEvent).pointerType !== 'mouse') notePreludePress((e as PointerEvent).pointerId);
    // played out and holding its last frame for the map that follows: a hand lets it go at once
    if (preludePhase() === 'landing') return void (stopsRun(e) && close());
    if (e.type === 'keydown') {
      // no key reaches the app's shortcuts while it plays. Tab still moves the focus and Enter
      // still presses Skip: those are the browser's own doing, which this does not stop
      e.stopPropagation();
      if ((e as KeyboardEvent).key === 'Escape') return skip();
    }
    // a trackpad's pinch comes as a wheel, and with the globe not answering it the browser would zoom the page
    else if (e.type === 'wheel') e.preventDefault();
    // revealing Skip under a finger can make Safari swallow the speaker's click.
    // let that click offer Skip once it reaches the button (PreludeLine).
    if ((e.type === 'pointerdown' || e.type === 'touchstart') && e.target instanceof Element && e.target.closest('.music-button')) return;
    offerPreludeSkip();
  }
  function hidden() {
    if (document.hidden) close();
  }
  // the wheel's listener is not passive: its own doing is stopped while the film plays (heard, above)
  for (const type of STOPS) window.addEventListener(type, heard, { capture: true, passive: type !== 'wheel' });
  document.addEventListener('visibilitychange', hidden);
  // the shell refits it as its own layout changes (a resize event comes before the shell has the new room)
  setPreludeHands({ skip, end: close, fit });
  setPreludePhase('playing');

  port.drive(() => {
    const t = Math.min(PRELUDE_S, (performance.now() - t0) / 1000);
    // each shot's imagery a little before the camera sets off for it (it leaves from the shot before)
    while (asked < film.shots.length - 1 && film.shots[asked].t - AHEAD_S <= t) port.prefetch(film.shots[++asked].view);
    const now = film.at(t);
    sound.frame(t);
    // keep the starting view through the card's change of words, but not a turn of the phone
    const sameDock = room.insets.bottom === first.insets.bottom && room.card.right === first.card.right;
    place(t < PRELUDE_S / 2 && sameDock ? first.card : room.card, now.card, t >= PRELUDE_S);
    setFilmYear(now.year);
    setPreludeLine(now.line, now.seconds, now.leaving, now.lineLeaving);
    // at its end the last frame stays up, and the shell is told once
    if (t >= PRELUDE_S) {
      setPreludePhase('landing');
      // the shell's avoid boxes arrive with the card. wait for them before placing map names
      return { ...now.frame, names: 'story' };
    }
    return now.frame;
  });
}
