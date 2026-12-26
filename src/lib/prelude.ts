// the opening's film: on a first visit, before the card offers its three ways in, the globe plays
// Rome's rise in under half a minute (preludeRun.ts and preludeScript.ts, a chunk fetched only
// then). this is what the page itself needs to know of it: whether it is on, the year it has
// reached, which the big year follows, and the line it is saying. nothing here loads the film

import { useEffect, useState, useSyncExternalStore } from 'react';

/**
 * idle: not begun, and it may never be. playing. landing: played to its end and holding its last
 * frame until Rome's widest map is on the globe to take its place. over: ended or stopped, for good
 */
export type PreludePhase = 'idle' | 'playing' | 'landing' | 'over';

let phase: PreludePhase = 'idle';
const blank = { line: '', seconds: 0, leaving: false, lineLeaving: false };
let caption = blank;
const heard = new Set<() => void>();
const subscribe = (f: () => void) => {
  heard.add(f);
  return () => {
    heard.delete(f);
  };
};
const tell = () => heard.forEach((f) => f());

export const preludePhase = (): PreludePhase => phase;

/** the film's own to say; once it is over it stays over */
export function setPreludePhase(p: PreludePhase): void {
  if (phase === p || phase === 'over') return;
  phase = p;
  tell();
}

export function usePreludePhase(): PreludePhase {
  return useSyncExternalStore(subscribe, preludePhase, () => 'idle');
}

// the line and the count share a frame, even when the caption arrives late
export function setPreludeLine(line: string, seconds: number, leaving = false, lineLeaving = false): void {
  if (line === caption.line && seconds === caption.seconds && leaving === caption.leaving && lineLeaving === caption.lineLeaving) return;
  caption = { line, seconds, leaving, lineLeaving };
  tell();
}

export const preludeLine = () => caption;

export function usePreludeLine() {
  return useSyncExternalStore(subscribe, preludeLine, () => blank);
}

// the year the film has reached. told many times a second, so it has listeners of its own and
// never goes through React: the big year writes it straight to the page
let year: number | null = null;
const yearHeard = new Set<(y: number | null) => void>();

export function setFilmYear(y: number | null): void {
  if (y === year) return;
  year = y;
  yearHeard.forEach((f) => f(y));
}

/** called with each year as the film reaches it, and with null when the film is over */
export function onFilmYear(f: (y: number | null) => void): () => void {
  // a phone turned to its other dock gets a new caption, even while the year stands still
  yearHeard.add(f);
  if (year != null) f(year);
  return () => {
    yearHeard.delete(f);
  };
}

/**
 * the entry the film has reached (the last one at or before its year), for the timeline and the
 * sheet to follow it: null while no film plays. a few times a second at most, so what follows it
 * is not drawn again at every year the count passes
 */
export function useFilmIndex(years: readonly number[]): number | null {
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    let timer = 0;
    let last = 0;
    let next: number | null = null;
    const find = (y: number) => {
      let lo = 0;
      let hi = years.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (years[mid] <= y) lo = mid;
        else hi = mid - 1;
      }
      return lo;
    };
    const off = onFilmYear((y) => {
      if (y == null) {
        window.clearTimeout(timer);
        timer = 0;
        setAt(null);
        return;
      }
      next = find(y);
      if (timer) return;
      timer = window.setTimeout(() => {
        timer = 0;
        last = performance.now();
        setAt(next);
      }, Math.max(0, FOLLOW_MS - (performance.now() - last)));
    });
    return () => {
      off();
      window.clearTimeout(timer);
    };
  }, [years]);
  return at;
}
const FOLLOW_MS = 200;

// the film's two ways out and its fit to the window, handed over by the run while it plays
type Hands = { skip: () => void; end: () => void; fit: () => void };
let hands: Hands | null = null;

export function setPreludeHands(h: Hands | null): void {
  hands = h;
}

/** the reader's own way out, by Skip or Escape: the globe goes back to the open entry, and nothing grows behind the card that follows */
export const skipPrelude = (): void => hands?.skip();

// its way out is offered at the first press, key or wheel while it plays, and stays: a hand on the
// page does not stop the film, it brings up Skip
let offered = false;
export function offerPreludeSkip(): void {
  if (offered) return;
  offered = true;
  tell();
}
export const preludeSkipOffered = (): boolean => offered;
export function usePreludeSkip(): boolean {
  return useSyncExternalStore(subscribe, preludeSkipOffered, () => false);
}

// the fingers (and pens) that came down while it played and are still down: what comes up in the
// film's place must not be under one when it does. heard from the press itself, so a tap shorter
// than a render is not missed, and kept by pointer, so another finger's lift is not taken for
// this one's. a pointer's events only: a touch a screen reader makes up has no lift to wait for
const down = new Set<number>();
const lifts = new Set<() => void>();
const up = (e: PointerEvent) => {
  if (!down.delete(e.pointerId) || down.size) return;
  window.removeEventListener('pointerup', up, true);
  window.removeEventListener('pointercancel', up, true);
  lifts.forEach((f) => f());
};
export function notePreludePress(pointer: number): void {
  if (!down.size) {
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
  }
  down.add(pointer);
}
export const preludePressed = (): boolean => down.size > 0;
/** called each time the last of them lifts */
export function onPreludeLift(f: () => void): () => void {
  lifts.add(f);
  return () => {
    lifts.delete(f);
  };
}

/** let go of the globe with no word from the reader: it has played to its end and the map that follows it is up, or the globe itself is gone */
export const endPrelude = (): void => hands?.end();

/** the room it has changed (the window was resized, a phone turned): the planet centres itself again */
export const fitPrelude = (): void => hands?.fit();
