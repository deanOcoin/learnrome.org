// a small value kept in localStorage that components can subscribe to: what this browser has
// read, the events opened lately, how far each path got. nothing here leaves the browser.
// every read and write goes through storage.ts, so private mode just means nothing persists

import { useSyncExternalStore } from 'react';
import { readStored, removeStored, writeStored } from './storage';

export interface LocalStore<T> {
  get(): T;
  set(next: T): void;
  subscribe(f: () => void): () => void;
  use(): T;
}

/**
 * parse turns whatever was stored (possibly garbage from an older build) into a value, isEmpty
 * decides when to remove the key instead of writing it, and toJSON gives what to store (a Set
 * has to become a list). writes wait a moment, so a run of quick changes writes once
 */
export function localStore<T>(
  key: string,
  parse: (raw: unknown) => T,
  isEmpty: (v: T) => boolean,
  toJSON: (v: T) => unknown = (v) => v
): LocalStore<T> {
  const load = (): T => {
    try {
      const raw = readStored(key);
      return parse(raw ? (JSON.parse(raw) as unknown) : null);
    } catch {
      return parse(null);
    }
  };
  let value: T = typeof window !== 'undefined' ? load() : parse(null);
  const subscribers = new Set<() => void>();
  let timer = 0;
  const store: LocalStore<T> = {
    get: () => value,
    set(next) {
      if (next === value) return;
      value = next;
      subscribers.forEach((f) => f());
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (isEmpty(value)) removeStored(key);
        else writeStored(key, JSON.stringify(toJSON(value)));
      }, 600);
    },
    subscribe(f) {
      subscribers.add(f);
      return () => {
        subscribers.delete(f);
      };
    },
    // eslint-disable-next-line react-hooks/rules-of-hooks
    use: () => useSyncExternalStore(store.subscribe, store.get, store.get),
  };
  return store;
}

/** a list of strings, whatever was stored */
export function stringList(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
}
