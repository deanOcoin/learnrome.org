// two moments the globe and playback share, kept outside React state so reporting them doesn't
// re-render the app: when the camera lands after a move (the globe reports it when it plans the
// flight), and when playback will take its next step (0 when it isn't playing). the few things
// that show them subscribe. times are performance.now()

import { useSyncExternalStore } from 'react';

let landsAt = 0;
let nextStepAt = 0;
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

/** when playback steps next, 0 when it isn't playing */
export function useNextStep(): number {
  return useSyncExternalStore(
    subscribe,
    () => nextStepAt,
    () => nextStepAt
  );
}
