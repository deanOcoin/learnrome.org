// a few things the globe, the reading and playback share, kept outside React state so reporting
// them doesn't re-render the app: when the camera lands after a move (the globe reports it when
// it plans the flight), when playback will take its next step (0 when it isn't playing), whether
// the globe has been turned away from the open event (in shell state, the first touch of a drag
// re-rendered the reader and the timeline under the finger), which row of 'What led here' or
// 'What came of it' the reader is on, and the places the open entry's text names, with the one a
// link under the pointer points at. the few things that show them subscribe. times are
// performance.now()

import { useSyncExternalStore } from 'react';

let landsAt = 0;
let nextStepAt = 0;
let wandered = false;
const subscribers = new Set<() => void>();
const emit = () => subscribers.forEach((f) => f());
function subscribe(f: () => void) {
  subscribers.add(f);
  return () => {
    subscribers.delete(f);
  };
}

export function reportLanding(at: number): void {
  landsAt = at;
  emit();
}

/** when the camera lands (or landed) for the open event; may be stale where nothing flies */
export function landingTime(): number {
  return landsAt;
}

export function reportNextStep(at: number): void {
  if (at === nextStepAt) return;
  nextStepAt = at;
  emit();
}

/** re-renders when the camera's landing time changes */
export function useLanding(): number {
  return useSyncExternalStore(subscribe, landingTime, landingTime);
}

/** the globe was turned away from the open event (by hand, or to a place asked for), or is back on it */
export function reportWandered(on: boolean): void {
  if (on === wandered) return;
  wandered = on;
  emit();
}

/** whether the globe shows somewhere other than the open event: its way back lights up */
export function useWandered(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => wandered,
    () => false
  );
}

/** when playback steps next, 0 when it isn't playing */
export function useNextStep(): number {
  return useSyncExternalStore(
    subscribe,
    () => nextStepAt,
    () => nextStepAt
  );
}

// the event a row of 'What led here' or 'What came of it' names: the one under the pointer or
// the keyboard, else the one opened last (each list can have one open). the globe draws the way
// between its place and here. `opened` is true only as its row opens: when the thread comes back
// to a row left open (the pointer off another, a second row closed) nothing was asked to be shown
let rowAt: string | null = null;
const rowsOpen: string[] = [];
let thread: { id: string; opened: boolean } | null = null;
function pickThread(opened = false) {
  const id = rowAt ?? rowsOpen[rowsOpen.length - 1] ?? null;
  if ((thread?.id ?? null) === id && !opened) return;
  thread = id ? { id, opened } : null;
  emit();
}

/** the row under the pointer or the keyboard; null as it leaves */
export function reportThreadAt(id: string | null): void {
  rowAt = id;
  pickThread();
}

/** a row opening in place, or closing */
export function reportThreadOpen(id: string, open: boolean): void {
  const i = rowsOpen.indexOf(id);
  if (i >= 0) rowsOpen.splice(i, 1);
  if (open) rowsOpen.push(id);
  // opened under a pointer that is on another row, it is not the thread on show
  pickThread(open && (rowAt ?? id) === id);
}

/** the event whose thread to draw, and whether its row has just been opened (rather than passed over, or come back to) */
export const threadNow = (): { id: string; opened: boolean } | null => thread;

export function useThread() {
  return useSyncExternalStore(subscribe, threadNow, () => null);
}

// the places the entry on screen links in its text (at most six): the globe keeps their names
// standing and lets the rest step back. places are the world layer's ids, regions the corpus's
export interface Named {
  event: string;
  places: readonly string[];
  regions: readonly string[];
}
let named: Named | null = null;

/** what the reading's links name, as they change; null when no entry is being read */
export function reportNamed(n: Named | null): void {
  const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
  if (n === named || (n && named && n.event === named.event && same(n.places, named.places) && same(n.regions, named.regions))) return;
  named = n;
  emit();
}

/** what the reading names, for the entry asked about: null for any other, and for null (the globe is not on an entry at rest), so nothing re-renders as entries go by */
export function useNamed(event: string | null): Named | null {
  return useSyncExternalStore(subscribe, () => (event && named?.event === event ? named : null), () => null);
}

/** where a link in the reading points: a place, or a region by its id */
export interface Pointed {
  at: [number, number];
  region?: string;
}
let pointed: Pointed | null = null;

/** the link under the pointer or the keyboard; null as it leaves */
export function reportPointed(p: Pointed | null): void {
  if (p === pointed || (p && pointed && p.at[0] === pointed.at[0] && p.at[1] === pointed.at[1] && p.region === pointed.region)) return;
  pointed = p;
  emit();
}

export function usePointed(): Pointed | null {
  return useSyncExternalStore(subscribe, () => pointed, () => null);
}
