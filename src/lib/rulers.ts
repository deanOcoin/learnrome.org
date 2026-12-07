// the way into the rulers from the rest of the app, without the rulers in first paint: the index
// (rulerIndex.ts, which brings the roster) arrives by import() at idle, or at once when something
// asks for it (search, a link to a ruler); the sheet and the player are fetched ahead on intent.
// nothing here imports the roster, the stage or a story

import { useEffect, useSyncExternalStore } from 'react';
import type { RulerIndex } from './rulerIndex';

let index: RulerIndex | null = null;
let loading: Promise<RulerIndex> | null = null;
const listeners = new Set<() => void>();

/** the index, fetched once; a failure lets the next ask try again */
export function loadRulerIndex(): Promise<RulerIndex> {
  if (index) return Promise.resolve(index);
  if (!loading) {
    loading = import('./rulerIndex')
      .then((m) => {
        index = m.buildRulerIndex();
        listeners.forEach((f) => f());
        return index;
      })
      .catch((e: unknown) => {
        loading = null;
        throw e;
      });
  }
  return loading;
}

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
};
const snapshot = () => index;

let idleAsked = false;
// at idle, after the page has painted and the globe has started: nothing waits on it, and the
// rows it adds come in below what is being read
function loadAtIdle() {
  if (idleAsked || index) return;
  idleAsked = true;
  const go = () => void loadRulerIndex().catch(() => undefined);
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  window.setTimeout(() => (w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 4000 }) : go()), 2500);
}

/**
 * the index once it is in, null until then. `now` asks for it at once (search, which lists the
 * rulers as it opens); otherwise it is fetched at idle
 */
export function useRulerIndex(now = false): RulerIndex | null {
  const ix = useSyncExternalStore(subscribe, snapshot, snapshot);
  useEffect(() => {
    if (ix) return;
    if (now) void loadRulerIndex().catch(() => undefined);
    else loadAtIdle();
  }, [ix, now]);
  return ix;
}

/** a story's length as the reading says it: '4 min', '3.5 min' */
export function storyMinutes(minutes: number): string {
  return `${Number.isInteger(minutes) ? minutes : minutes.toFixed(1)} min`;
}

// the sheet's and the player's code, fetched ahead when a reader looks like opening them (a pointer
// over the way in, a finger on it, the sheet opening), so the press lands on code already here.
// the same import() as App.tsx's, so the browser fetches each once
export const loadRulersSheet = () => import('../rulers/view/RulersSheet');
export const loadStoryPlayer = () => import('../rulers/player/StoryPlayer');

export function preloadRulers() {
  void loadRulersSheet().catch(() => undefined);
  void loadRulerIndex().catch(() => undefined);
}

export function preloadPlayer() {
  void loadStoryPlayer().catch(() => undefined);
}
