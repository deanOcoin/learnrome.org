/**
 * deterministic noise: the same inputs always give the same numbers, so shake, jitter and crowds
 * look the same on every replay, every seek and every screenshot. no Math.random anywhere.
 */

/** a well-mixed 32-bit hash of an integer and a seed, as 0..1 */
export function hash1(n: number, seed = 0): number {
  let h = (Math.imul(n | 0, 0x27d4eb2d) ^ Math.imul(seed | 0, 0x165667b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967296;
}

/** two integers and a seed to 0..1 */
export function hash2(a: number, b: number, seed = 0): number {
  return hash1((a | 0) * 7919 + (b | 0) * 104729, seed);
}

/** a string to a 32-bit seed */
export function hashString(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

/** smooth value noise in one dimension, -1..1, continuous in x */
export function noise1(x: number, seed = 0): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  const a = hash1(i, seed) * 2 - 1;
  const b = hash1(i + 1, seed) * 2 - 1;
  return a + (b - a) * u;
}

/** a few octaves of noise1, about -1..1: the hand of a camera operator, a shaking ground */
export function fbm1(x: number, seed = 0, octaves = 3): number {
  let s = 0;
  let a = 0.5;
  let norm = 0;
  let f = 1;
  for (let o = 0; o < octaves; o++) {
    s += a * noise1(x * f, seed + o * 31);
    norm += a;
    a *= 0.5;
    f *= 2.03;
  }
  return s / norm;
}

/** a small seeded generator for laying things out (crowds, particles): mulberry32 */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
