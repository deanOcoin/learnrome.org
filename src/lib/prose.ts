// per-era prose chunks, cached forever once loaded, with neighbour prefetch so
// ordinary stepping never waits on the network.

import { useCallback, useEffect, useRef, useState } from 'react';
import { newBuildDeployed, reloadOnce } from './lazyOr';
import { importProse, PROSE_ERAS, type EraKey } from '../data/events/generated/prose-index.gen';
import type { Prose } from '../data/events/full';
import type { EraId, RomeEvent } from '../types';

const cache = new Map<string, Record<string, Prose>>();
const inflight = new Map<string, Promise<Record<string, Prose>>>();

export function loadEraProse(era: string): Promise<Record<string, Prose>> {
  const hit = cache.get(era);
  if (hit) return Promise.resolve(hit);
  const running = inflight.get(era);
  if (running) return running;

  const p = importProse(era as EraKey)
    .then((m) => {
      cache.set(era, m.default);
      inflight.delete(era);
      return m.default;
    })
    .catch((err) => {
      inflight.delete(era);
      throw err;
    });
  inflight.set(era, p);
  return p;
}

/** sync, only answers when the era chunk is already resident */
export function peekProse(event: Pick<RomeEvent, 'id' | 'era'>): Prose | null {
  return cache.get(event.era)?.[event.id] ?? null;
}

export function prefetchEra(era: string) {
  if (!cache.has(era) && !inflight.has(era)) void loadEraProse(era).catch(() => {});
}

/** whole corpus, for the misconception index */
export function loadAllProse(): Promise<Record<string, Prose>> {
  return Promise.all(PROSE_ERAS.map(loadEraProse)).then((all) => Object.assign({}, ...all));
}

export interface ProseState {
  prose: Prose | null;
  /** the era's text didn't arrive (offline, a flaky line); retry() asks again */
  failed: boolean;
  retry: () => void;
}

// an event whose era is resident is read straight from the cache during render, so a step
// paints the new title together with its own text (never over the last event's) and costs no
// second commit; setting the cached text from an effect did both, and stepping fast could
// trip react's update-depth limit. a chunk that fails says so with a retry, tries again by
// itself (backing off to every 30 s, and at once when the connection comes back), and reloads
// the page once if a new build replaced it
export function useProse(event: Pick<RomeEvent, 'id' | 'era'>): ProseState {
  const [loaded, setLoaded] = useState<{ id: string; prose: Prose | null; failed: boolean }>({ id: '', prose: null, failed: false });
  const [attempt, setAttempt] = useState(0);
  // retries made by itself for this event, so a flaky line that never goes offline still fills
  const auto = useRef({ id: '', n: 0 });
  const resident = peekProse(event);
  const mine = loaded.id === event.id;
  const prose = resident ?? (mine ? loaded.prose : null);
  const failed = !resident && mine && loaded.failed;

  useEffect(() => {
    if (peekProse(event)) return;
    let live = true;
    let timer = 0;
    loadEraProse(event.era).then(
      (byId) => {
        if (live) setLoaded({ id: event.id, prose: byId[event.id] ?? null, failed: false });
      },
      async () => {
        if ((await newBuildDeployed()) && reloadOnce()) return;
        if (!live) return;
        setLoaded({ id: event.id, prose: null, failed: true });
        // then again by itself while the note offers a retry, after 1, 2, 4 ... seconds and then
        // every 30: a flaky line that comes good never fires 'online'
        if (auto.current.id !== event.id) auto.current = { id: event.id, n: 0 };
        const wait = Math.min(1000 * 2 ** auto.current.n++, 30000);
        timer = window.setTimeout(() => setAttempt((a) => a + 1), wait);
      }
    );
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
    // the event's identity is its id and era; the whole object changes on every app render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id, event.era, attempt]);

  const retry = useCallback(() => {
    // back to the placeholder while it tries
    setLoaded((l) => (l.failed ? { ...l, failed: false } : l));
    setAttempt((a) => a + 1);
  }, []);

  useEffect(() => {
    if (!failed) return;
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [failed, retry]);

  return { prose, failed, retry };
}

// stepping is local, so the current era plus its neighbours covers almost every next move
export function usePrefetchNeighbours(events: RomeEvent[], index: number) {
  useEffect(() => {
    const seen = new Set<EraId>();
    for (let i = Math.max(0, index - 3); i <= Math.min(events.length - 1, index + 3); i++) {
      seen.add(events[i].era);
    }
    const run = () => seen.forEach((era) => prefetchEra(era));
    // idle so prefetch never competes with the current event's render
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void) => number })
      .requestIdleCallback;
    if (ric) {
      const id = ric(run);
      return () => (window as unknown as { cancelIdleCallback?: (h: number) => void }).cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(run, 200);
    return () => window.clearTimeout(t);
  }, [events, index]);
}
