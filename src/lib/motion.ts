// one way to move things from script, matching the motion tokens in index.css. everything here
// is transform and opacity, short, and nothing at all under prefers-reduced-motion. the Web
// Animations API is built in, so this needs no library.

import { useEffect, useRef, useState } from 'react';

export const EASE_GLIDE = 'cubic-bezier(0.2, 0.7, 0.3, 1)';
export const EASE_LEAVE = 'cubic-bezier(0.4, 0, 1, 1)';
export const DUR = { tap: 120, quick: 160, turn: 220, move: 260, tell: 700 } as const;

const query = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
let reduced = !!query?.matches;
const listeners = new Set<(reduced: boolean) => void>();
query?.addEventListener?.('change', (e) => {
  reduced = e.matches;
  listeners.forEach((f) => f(reduced));
});

/** motion is allowed: the reader hasn't asked their system to reduce it */
export function motionOK(): boolean {
  return !reduced;
}

/** the same, as React state that follows the system setting */
export function useMotionOK(): boolean {
  const [ok, setOk] = useState(!reduced);
  useEffect(() => {
    const f = (r: boolean) => setOk(!r);
    listeners.add(f);
    return () => {
      listeners.delete(f);
    };
  }, []);
  return ok;
}

const running = new WeakMap<Element, Animation>();

/**
 * play keyframes on an element, replacing whatever this module was playing on it. returns null
 * (and does nothing) under reduced motion or where the API is missing, so callers never wait
 * on an animation that isn't there
 */
export function play(el: Element | null | undefined, keyframes: Keyframe[], ms: number, easing: string = EASE_GLIDE, delay = 0): Animation | null {
  if (!el || !motionOK() || typeof (el as HTMLElement).animate !== 'function') return null;
  running.get(el)?.cancel();
  const a = (el as HTMLElement).animate(keyframes, { duration: ms, easing, delay, fill: 'backwards' });
  running.set(el, a);
  a.onfinish = () => {
    if (running.get(el) === a) running.delete(el);
  };
  return a;
}

/** cancel what this module is playing on an element: it shows as it would at rest */
export function stop(el: Element | null | undefined): void {
  if (el) running.get(el)?.cancel();
}

/**
 * how fast the reader is moving through time: 'fast' while steps come quicker than one every
 * 350 ms (a scrub, a held key, fast playback), when every transition should cut rather than
 * play; 'calm' otherwise. pass the thing that changes on each step (the event index)
 */
export function useStepCadence(step: unknown): 'calm' | 'fast' {
  const last = useRef(0);
  const [cadence, setCadence] = useState<'calm' | 'fast'>('calm');
  const timer = useRef(0);
  useEffect(() => {
    const now = performance.now();
    const fast = last.current > 0 && now - last.current < 350;
    last.current = now;
    setCadence(fast ? 'fast' : 'calm');
    window.clearTimeout(timer.current);
    // settle back to calm once the steps stop
    if (fast) timer.current = window.setTimeout(() => setCadence('calm'), 400);
    return () => window.clearTimeout(timer.current);
  }, [step]);
  return cadence;
}
