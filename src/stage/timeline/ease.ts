import type { Ease } from '../script';

/**
 * every ease a key can name, as a function of 0..1 to 0..1 (outBack, inBack and spring overshoot
 * on purpose). pure, so the tests and the player share them with the engine.
 */
const C1 = 1.70158;
const C3 = C1 + 1;

export const EASES: Readonly<Record<Ease, (x: number) => number>> = {
  linear: (x) => x,
  in: (x) => x * x * x,
  out: (x) => 1 - (1 - x) * (1 - x) * (1 - x),
  inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - ((-2 * x + 2) * (-2 * x + 2) * (-2 * x + 2)) / 2),
  // holds the value before until the key's own time, then jumps
  hold: (x) => (x >= 1 ? 1 : 0),
  outBack: (x) => 1 + C3 * (x - 1) * (x - 1) * (x - 1) + C1 * (x - 1) * (x - 1),
  inBack: (x) => C3 * x * x * x - C1 * x * x,
  // a damped overshoot that settles on the value: a banner snapping open, a head turning
  spring: (x) => (x >= 1 ? 1 : 1 - Math.exp(-7 * x) * Math.cos(4.5 * Math.PI * x)),
};

export const EASE_NAMES = Object.keys(EASES) as Ease[];

/** the ease a key travels in by when it names none: smooth in and out, as a camera operator moves */
export const DEFAULT_EASE: Ease = 'inOut';

export function ease(kind: Ease | undefined, x: number): number {
  const u = x <= 0 ? 0 : x >= 1 ? 1 : x;
  return (EASES[kind ?? DEFAULT_EASE] ?? EASES.inOut)(u);
}

export function clamp01(x: number): number {
  return x <= 0 ? 0 : x >= 1 ? 1 : x;
}

export function smoothstep(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
