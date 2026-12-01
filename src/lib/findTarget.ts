// where in an entry a search result points: search sets it just before it opens the entry, and
// the reader takes it when that entry's text is on screen. held in memory only, never in the
// address, storage or the history entry, so Back, a reload or a shared link never replays it

import { useSyncExternalStore } from 'react';

export type FindPart = 'body' | 'why' | 'claim' | 'correction';

export interface FindTarget {
  eventId: string;
  part: FindPart;
  /** paragraph within the part, from 0 */
  paragraph: number;
}

// a target is for the opening it was set for: one the reader never got to (the entry failed to
// load, or the reader went elsewhere first) must not surface on some later visit
const FRESH_MS = 5000;

let target: { t: FindTarget; at: number } | null = null;
let version = 0;
const listeners = new Set<() => void>();

function fresh(): FindTarget | null {
  if (target && performance.now() - target.at > FRESH_MS) target = null;
  return target?.t ?? null;
}

/** set just before opening the entry */
export function setFindTarget(t: FindTarget): void {
  target = { t: { ...t }, at: performance.now() };
  version++;
  for (const l of listeners) l();
}

/** the target, if it is for this event and was set in the last 5 seconds; it stays set */
export function peekFindTarget(eventId: string): FindTarget | null {
  const t = fresh();
  return t && t.eventId === eventId ? t : null;
}

/** the same, and clears it. one for another event is left for that event, and dropped once it is 5 seconds old */
export function takeFindTarget(eventId: string): FindTarget | null {
  const t = peekFindTarget(eventId);
  if (t) target = null;
  return t;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

const getVersion = () => version;

/** a number that changes each time a target is set (useSyncExternalStore) */
export function useFindTargetVersion(): number {
  return useSyncExternalStore(subscribe, getVersion, getVersion);
}
