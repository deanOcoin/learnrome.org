// a few things the globe, the reading and playback share, kept outside React state so reporting
// them doesn't re-render the app: when the camera lands after a move (the globe reports it when
// it plans the flight), when playback will take its next step (0 when it isn't playing), whether
// the globe has been turned away from the open event (in shell state, the first touch of a drag
// re-rendered the reader and the timeline under the finger), and which row of 'What led here' or
// 'What came of it' the reader is on. the few things that show them subscribe. times are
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
// between its place and here
let rowAt: string | null = null;
const rowsOpen: string[] = [];
let thread: { id: string; held: boolean } | null = null;
function setThread() {
  const id = rowAt ?? rowsOpen[rowsOpen.length - 1] ?? null;
  const held = id !== null && rowsOpen.includes(id);
  if ((thread?.id ?? null) === id && (thread?.held ?? false) === held) return;
  thread = id ? { id, held } : null;
  emit();
}

/** the row under the pointer or the keyboard; null as it leaves */
export function reportThreadAt(id: string | null): void {
  rowAt = id;
  setThread();
}

/** a row opening in place, or closing */
export function reportThreadOpen(id: string, open: boolean): void {
  const i = rowsOpen.indexOf(id);
  if (i >= 0) rowsOpen.splice(i, 1);
  if (open) rowsOpen.push(id);
  setThread();
}

/** the event whose thread to draw, and whether its row is open (held) rather than only passed over */
export function useThread(): { id: string; held: boolean } | null {
  return useSyncExternalStore(
    subscribe,
    () => thread,
    () => null
  );
}
