// what this browser has read, so the timeline, the lists and the paths can show it quietly. kept
// in localStorage only (no accounts, nothing leaves the browser), as a list of event ids. an
// event counts as read once it has been the open event long enough to read its opening
// (useAppState decides when); forgetRead() clears it all.

import { localStore, stringList } from './localStore';
import { forgetRecent } from './recent';
import { removeStored } from './storage';
import { forgetTours } from './tourMemory';
import { forgetWatched } from './watchLog';

// a fresh Set on every change, so a component can compare snapshots and memo on them
const store = localStore<ReadonlySet<string>>(
  'learnrome:read',
  (raw) => new Set(stringList(raw)),
  (s) => s.size === 0,
  (s) => [...s]
);

export function isRead(id: string): boolean {
  return store.get().has(id);
}

export function markRead(id: string): void {
  const read = store.get();
  if (read.has(id)) return;
  const next = new Set(read);
  next.add(id);
  store.set(next);
}

export function forgetRead(): void {
  if (store.get().size) store.set(new Set());
}

/**
 * what both forget controls do: the read marks, the recent events, how far each path got, and
 * the event a bare visit would open on, which named the last one read. all of it is gone from
 * storage when this returns
 */
export function forgetReading(): void {
  forgetRead();
  forgetWatched();
  forgetRecent();
  forgetTours();
  removeStored('learnrome:last-event');
}

/** the read ids, as a snapshot that changes identity whenever something is read or forgotten */
export function useReadLog(): ReadonlySet<string> {
  return store.use();
}
