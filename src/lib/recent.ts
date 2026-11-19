// the events opened lately, newest first, so search can offer the way back. an event goes on the
// list once it has been open for a couple of seconds (useAppState), so a scrub or a run of quick
// steps leaves nothing behind. localStorage only, like the read log

import { localStore, stringList } from './localStore';

const MAX = 10;

const store = localStore<readonly string[]>('learnrome:recent', (raw) => stringList(raw).slice(0, MAX), (l) => l.length === 0);

export function pushRecent(id: string): void {
  const list = store.get();
  if (list[0] === id) return;
  store.set([id, ...list.filter((x) => x !== id)].slice(0, MAX));
}

export function forgetRecent(): void {
  if (store.get().length) store.set([]);
}

/** event ids, newest first; the open event is usually the first */
export function useRecent(): readonly string[] {
  return store.use();
}
