// the way into the rulers from the rest of the app, without the rulers in first paint. two indexes,
// both fetched by import(): the reading's (src/rulers/offers.gen.ts, a few kilobytes: which story an
// event or a power leads to), at idle; and the whole roster's (rulerIndex.ts, about 120 KB), only when
// something needs every ruler (search, a link to a ruler). the sheet and the player are fetched ahead
// on intent. nothing here imports the roster, the stage or a story

import { useEffect, useSyncExternalStore } from 'react';
import type { RulerIndex, StoryIndex } from './rulerIndex';

/** an index fetched once, its readers told when it comes; a failure lets the next ask try again */
function lazyIndex<T>(load: () => Promise<T>) {
  let value: T | null = null;
  let loading: Promise<T> | null = null;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    load(): Promise<T> {
      if (value) return Promise.resolve(value);
      loading ??= load().then(
        (v) => {
          value = v;
          listeners.forEach((f) => f());
          return v;
        },
        (e: unknown) => {
          loading = null;
          throw e;
        }
      );
      return loading;
    },
    subscribe(f: () => void) {
      listeners.add(f);
      return () => {
        listeners.delete(f);
      };
    },
  };
}

const full = lazyIndex(() => import('./rulerIndex').then((m) => m.buildRulerIndex()));
const small = lazyIndex(() => Promise.all([import('../rulers/offers'), import('../rulers/offers.gen')]).then(([m, d]) => m.storyIndexOf(d.OFFERS)));

/** every ruler: the roster's index, fetched once */
export function loadRulerIndex(): Promise<RulerIndex> {
  return full.load();
}

let idleAsked = false;
// at idle, after the page has painted and the globe has started: nothing waits on it, and the
// rows it adds come in below what is being read
function loadAtIdle() {
  if (idleAsked || small.get() || full.get()) return;
  idleAsked = true;
  const go = () => void small.load().catch(() => undefined);
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  window.setTimeout(() => (w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 4000 }) : go()), 2500);
}

/**
 * the reading's index now rather than at idle: the open entry offers a story (STORY_EVENTS says so
 * at first paint) and its card's room is waiting. still a chunk of its own, never first paint
 */
export function loadStoryIndex(): void {
  if (small.get() || full.get()) return;
  // a visit's first seconds belong to the globe's own files: asked for at once, the index and the
  // era's coins raced them and the largest paint came 0.4 s later in the lab. then it waits for
  // idle as it always did (the card's room is held from first paint all the same); after that, at once
  if (performance.now() < 4000) return loadAtIdle();
  void small.load().catch(() => undefined);
}

const subscribeBoth = (f: () => void) => {
  const a = small.subscribe(f);
  const b = full.subscribe(f);
  return () => {
    a();
    b();
  };
};
// the roster's index answers the reading's questions too, once it is here
const readingSnapshot = (): StoryIndex | null => full.get() ?? small.get();
const fullSnapshot = (): RulerIndex | null => full.get();

/**
 * the reading's index (which story an event or a power leads to), fetched at idle, null until then.
 * `true` asks for every ruler at once instead (search lists them as it opens)
 */
export function useRulerIndex(now: true): RulerIndex | null;
export function useRulerIndex(now?: false): StoryIndex | null;
export function useRulerIndex(now = false): StoryIndex | null {
  const ix = useSyncExternalStore(subscribeBoth, now ? fullSnapshot : readingSnapshot, now ? fullSnapshot : readingSnapshot);
  useEffect(() => {
    if (ix) return;
    if (now) void full.load().catch(() => undefined);
    else loadAtIdle();
  }, [ix, now]);
  return ix;
}

/** a story's length as the reading says it: '4 min', '3.5 min' */
export function storyMinutes(minutes: number): string {
  return `${Number.isInteger(minutes) ? minutes : minutes.toFixed(1)} min`;
}

// one promise for every caller, a failure letting the next ask try again. each chunk brings its
// stylesheet, and vite's loader waits for a stylesheet only the first time it is asked for: a
// second ask while the sheet was still on its way (a press soon after the pointer came over the way
// in) got the code at once and drew the player before its styles
function once<T>(load: () => Promise<T>): () => Promise<T> {
  let p: Promise<T> | null = null;
  return () =>
    (p ??= load().catch((e: unknown) => {
      p = null;
      throw e;
    }));
}

// the sheet's and the player's code, fetched ahead when a reader looks like opening them (a pointer
// over the way in, a finger on it, the sheet opening), so the press lands on code already here.
// App.tsx mounts them through these same two, so the browser fetches each once
export const loadRulersSheet = once(() => import('../rulers/view/RulersSheet'));
export const loadStoryPlayer = once(() => import('../rulers/player/StoryPlayer'));

export function preloadRulers() {
  void loadRulersSheet().catch(() => undefined);
  void full.load().catch(() => undefined);
}

export function preloadPlayer() {
  void loadStoryPlayer().catch(() => undefined);
}

/**
 * the same, where the story about to be opened is known (its card in the reading, a path's offer,
 * a ruler's row): the story and the drawings made for it are fetched beside the player, so the
 * press waits for none of the three. on intent only, never at idle and never in first paint
 */
export function preloadStory(id: string) {
  preloadPlayer();
  void import('../rulers/stories').then((m) => m.loadStory(id)).catch(() => undefined);
}
