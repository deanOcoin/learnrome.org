// what this browser knows of the rulers' stories it has played: which were seen to their end (a
// story card already played becomes a quiet row), where an unfinished one was left (so it can
// carry on there), and the pace the viewer chose. kept in localStorage only, like what has been
// read (readLog.ts). forgetWatched() clears what was watched and where; the pace is a setting

import { localStore, stringList } from './localStore';

const store = localStore<ReadonlySet<string>>(
  'learnrome:watched',
  (raw) => new Set(stringList(raw)),
  (s) => s.size === 0,
  (s) => [...s]
);

/** the story was seen to its end; a place kept for it is no longer needed */
export function markWatched(id: string): void {
  clearStoryPlace(id);
  const seen = store.get();
  if (seen.has(id)) return;
  const next = new Set(seen);
  next.add(id);
  store.set(next);
}

/** the finished ids, as a snapshot that changes identity whenever a story is finished or forgotten */
export function useWatchLog(): ReadonlySet<string> {
  return store.use();
}

/* ----- where a story was left */

/** a story is only carried on from at least this far in, and at least this far from its end (seconds) */
export const PLACE_MARGIN = 10;
// the newest few: nobody is part way through thirty stories at once
const PLACES_KEPT = 12;

type Places = ReadonlyMap<string, number>;

/** whatever was stored, as places: a record of story id to whole seconds, nothing else trusted */
export function parseStoryPlaces(raw: unknown): Places {
  const out = new Map<string, number>();
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [id, t] of Object.entries(raw as Record<string, unknown>)) {
      if (/^[a-z0-9-]{1,64}$/.test(id) && typeof t === 'number' && Number.isFinite(t) && t > 0 && t < 36000) out.set(id, Math.floor(t));
      if (out.size >= PLACES_KEPT) break;
    }
  }
  return out;
}

const places = localStore<Places>(
  'learnrome:story-places',
  parseStoryPlaces,
  (m) => m.size === 0,
  (m) => Object.fromEntries(m)
);

/**
 * the place a story is left at: `seconds` into a story `length` seconds long. kept only from
 * PLACE_MARGIN in to PLACE_MARGIN before the end (a glance is not a place, and the end is the
 * end); outside that, any place kept for the story is dropped
 */
export function leaveStoryAt(id: string, seconds: number, length: number): void {
  const t = Math.floor(seconds);
  if (!(t >= PLACE_MARGIN && t <= length - PLACE_MARGIN)) return clearStoryPlace(id);
  const was = places.get();
  if (was.get(id) === t) return;
  // the newest last, the oldest dropped past the few kept
  const next = new Map([...was].filter(([k]) => k !== id));
  next.set(id, t);
  while (next.size > PLACES_KEPT) next.delete(next.keys().next().value as string);
  places.set(next);
}

/** the seconds a story was left at, or null */
export function storyPlace(id: string): number | null {
  return places.get().get(id) ?? null;
}

export function clearStoryPlace(id: string): void {
  const was = places.get();
  if (!was.has(id)) return;
  const next = new Map(was);
  next.delete(id);
  places.set(next);
}

/** every kept place, as a snapshot that changes identity when one is kept or dropped */
export function useStoryPlaces(): Places {
  return places.use();
}

/** what was watched and where each story was left; the pace stays */
export function forgetWatched(): void {
  if (store.get().size) store.set(new Set());
  if (places.get().size) places.set(new Map());
}

/* ----- the pace */

/** the paces a story can play at, slowest first; 1 is as written */
export const PACES = [0.75, 1, 1.3] as const;
export type Pace = (typeof PACES)[number];

const pace = localStore<Pace>(
  'learnrome:story-pace',
  (raw) => (PACES as readonly unknown[]).includes(raw) ? (raw as Pace) : 1,
  (p) => p === 1
);

export function storyPace(): Pace {
  return pace.get();
}

export function setStoryPace(p: Pace): void {
  pace.set(p);
}

export function useStoryPace(): Pace {
  return pace.use();
}
