// how far each path got in this browser, so the welcome can offer to carry on. `at` is the
// furthest stop reached on the current walk (0-based), `of` the path's length when it was
// walked (a later build may change it), `walked` that it was once followed to the end

import { localStore } from './localStore';

export interface TourMark {
  at: number;
  of: number;
  walked: boolean;
}

type Memory = Readonly<Record<string, TourMark>>;

// exported for its test. the record is built on an object with no prototype: what was stored can
// be anything, and on a plain object a key named __proto__ would have become the record's prototype
export function parseTourMemory(raw: unknown): Memory {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, TourMark> = Object.create(null);
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    const m = v as Partial<TourMark> | null;
    if (!m || typeof m.at !== 'number' || typeof m.of !== 'number') continue;
    out[id] = { at: Math.max(0, Math.floor(m.at)), of: Math.max(1, Math.floor(m.of)), walked: m.walked === true };
  }
  return out;
}

const store = localStore<Memory>('learnrome:paths', parseTourMemory, (m) => Object.keys(m).length === 0);

/** the reader is at stop `pos` of a path `of` stops long */
export function noteTourStop(id: string, pos: number, of: number): void {
  const mem = store.get();
  const was = mem[id];
  const at = Math.max(pos, was && was.of === of ? was.at : 0);
  const walked = (was?.walked ?? false) || pos === of - 1;
  if (was && was.at === at && was.of === of && was.walked === walked) return;
  store.set({ ...mem, [id]: { at, of, walked } });
}

/** a fresh walk from the first stop: the furthest point starts again, 'walked' is kept */
export function restartTour(id: string, of: number): void {
  const mem = store.get();
  const was = mem[id];
  if (!was || was.at === 0) return;
  store.set({ ...mem, [id]: { at: 0, of, walked: was.walked } });
}

/** the furthest stop the current walk of a path has reached (0-based), if it was ever started */
export function tourFurthest(id: string): number | undefined {
  return store.get()[id]?.at;
}

export function forgetTours(): void {
  if (Object.keys(store.get()).length) store.set({});
}

/** where a path stands for this reader, or undefined if never started */
export function useTourMemory(): Memory {
  return store.use();
}
