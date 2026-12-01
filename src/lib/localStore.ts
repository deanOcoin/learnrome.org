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
 * has to become a list). writes wait a moment, so a run of quick changes writes once; emptying
 * the store removes the key at once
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
  const write = () => {
    timer = 0;
    writeStored(key, JSON.stringify(toJSON(value)));
  };
  // a write still waiting goes now: the tab may be closing, and a phone may never run its timer
  const flush = () => {
    if (!timer) return;
    window.clearTimeout(timer);
    write();
  };
  // what is stored now, when another tab has changed it. without this a tab kept its own copy
  // and its next write put back what the reader had just forgotten in another tab
  const reload = () => {
    window.clearTimeout(timer);
    timer = 0;
    value = load();
    subscribers.forEach((f) => f());
  };
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('pagehide', flush);
    // a phone puts a tab away without a pagehide; hidden is the last moment that is sure to come
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') flush();
      });
    }
    window.addEventListener('storage', (e) => {
      // key is null when another tab cleared everything; a session storage change is not ours
      if (e.key !== null && e.key !== key) return;
      try {
        if (e.storageArea && e.storageArea !== window.localStorage) return;
      } catch {
        return;
      }
      reload();
    });
    // a tab put away in the back-forward cache hears nothing while it is away
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) reload();
    });
  }
  const store: LocalStore<T> = {
    get: () => value,
    set(next) {
      if (next === value) return;
      value = next;
      window.clearTimeout(timer);
      timer = 0;
      // emptying is a forget, and the page says it is done straight after: it can't wait for a
      // timer that a reload or a closed tab never runs
      if (isEmpty(value)) removeStored(key);
      else timer = window.setTimeout(write, 600);
      subscribers.forEach((f) => f());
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
