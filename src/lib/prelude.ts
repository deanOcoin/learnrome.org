// the opening's film: on a first visit, before the card offers its three ways in, the globe plays
// Rome's rise in under half a minute (preludeRun.ts and preludeScript.ts, a chunk fetched only
// then). this is what the page itself needs to know of it: whether it is on, the year it has
// reached, which the big year follows, and the line it is saying. nothing here loads the film

import { useSyncExternalStore } from 'react';

/**
 * idle: not begun, and it may never be. playing. landing: played to its end and holding its last
 * frame until Rome's widest map is on the globe to take its place. over: ended or stopped, for good
 */
export type PreludePhase = 'idle' | 'playing' | 'landing' | 'over';

let phase: PreludePhase = 'idle';
let line = '';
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

/** the line the film is saying now, '' between lines */
export function setPreludeLine(text: string): void {
  if (text === line) return;
  line = text;
  tell();
}

export function usePreludeLine(): string {
  return useSyncExternalStore(subscribe, () => line, () => '');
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
  yearHeard.add(f);
  return () => {
    yearHeard.delete(f);
  };
}

// the film's two ways out and its fit to the window, handed over by the run while it plays
type Hands = { skip: () => void; land: () => void; fit: () => void };
let hands: Hands | null = null;

export function setPreludeHands(h: Hands | null): void {
  hands = h;
}

/** stop it now: the globe goes back to the open entry */
export const skipPrelude = (): void => hands?.skip();

// whether a press stopped it, and whether that finger has lifted since: what comes up in the
// film's place must not be under it when it does. heard from the press itself, so a tap shorter
// than a render is not missed
let press: 'none' | 'down' | 'lifted' = 'none';
const lifts = new Set<() => void>();
export function notePreludePress(): void {
  if (press !== 'none') return;
  press = 'down';
  const up = () => {
    window.removeEventListener('pointerup', up, true);
    window.removeEventListener('pointercancel', up, true);
    press = 'lifted';
    lifts.forEach((f) => f());
  };
  window.addEventListener('pointerup', up, true);
  window.addEventListener('pointercancel', up, true);
}
/** none: no press stopped it. down: one did, and is still down. lifted: it has let go */
export const preludePress = (): 'none' | 'down' | 'lifted' => press;
/** called once the press that stopped it lifts */
export function onPreludeLift(f: () => void): () => void {
  lifts.add(f);
  return () => {
    lifts.delete(f);
  };
}

/** it has played to its end and the map that follows it is on the globe: let go of the last frame */
export const landPrelude = (): void => hands?.land();

/** the room it has changed (the window was resized, a phone turned): the planet centres itself again */
export const fitPrelude = (): void => hands?.fit();
