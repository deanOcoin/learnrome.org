// the world layer's words: what a power was and where that comes from, the notes on its phases,
// on places and on the horizon's zones. about half the bytes of the whole world layer, and
// nothing the globe draws, so they are a file of their own and are fetched the first time
// something wants to show one (a power's panel, a tooltip on the globe). once in, they are
// written into the world's own data, and everything that reads it finds them there

import { useEffect, useSyncExternalStore } from 'react';
import type { World, WorldNotes } from '../globe/world';

type State = 'idle' | 'loading' | 'ready' | 'failed';

let state: State = 'idle';
const subscribers = new Set<() => void>();
const set = (s: State) => {
  state = s;
  subscribers.forEach((f) => f());
};
function subscribe(f: () => void) {
  subscribers.add(f);
  return () => {
    subscribers.delete(f);
  };
}

/** ask for the notes (once; a failure is asked for again the next time something wants them) */
export function wantWorldNotes(world: World | null): void {
  if (!world) return;
  if (world.hasNotes) {
    if (state !== 'ready') set('ready');
    return;
  }
  if (state === 'loading') return;
  set('loading');
  import('../data/world/generated/world-notes.gen.json').then(
    (m) => {
      world.addNotes(m.default as unknown as WorldNotes);
      set('ready');
    },
    () => set('failed')
  );
}

/** where the notes stand; re-renders when they arrive. does not ask for them */
export function useWorldNotesState(): State {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state
  );
}

/** asks for the notes and says where they stand */
export function useWorldNotes(world: World | null): State {
  useEffect(() => wantWorldNotes(world), [world]);
  const s = useWorldNotesState();
  // a World made after the notes were written into its data already has them
  return world?.hasNotes ? 'ready' : s;
}
