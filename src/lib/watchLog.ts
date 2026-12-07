// the rulers' stories this browser has watched, so a story card already played becomes a quiet
// row. kept in localStorage only, like what has been read (readLog.ts), as a list of ruler ids. a
// story counts as watched once its player has opened on it; forgetWatched() clears it all

import { localStore, stringList } from './localStore';

const store = localStore<ReadonlySet<string>>(
  'learnrome:watched',
  (raw) => new Set(stringList(raw)),
  (s) => s.size === 0,
  (s) => [...s]
);

export function isWatched(id: string): boolean {
  return store.get().has(id);
}

export function markWatched(id: string): void {
  const seen = store.get();
  if (seen.has(id)) return;
  const next = new Set(seen);
  next.add(id);
  store.set(next);
}

export function forgetWatched(): void {
  if (store.get().size) store.set(new Set());
}

/** the watched ids, as a snapshot that changes identity whenever a story is watched or forgotten */
export function useWatchLog(): ReadonlySet<string> {
  return store.use();
}
