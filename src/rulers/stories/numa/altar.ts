import { fig, k } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Key, SetSpec, Vec3 } from '../../../stage/script';

/**
 * the story's stagecraft. it is told as a procession carved round an altar: every scene a panel,
 * the figures in profile walking slowly to the right as the eye walks along a wall of the Ara
 * Pacis, the camera keeping pace with them. the altar's own garlands hang over some panels.
 */

/** the slow pace of the whole story: a procession, never a march (metres a second) */
export const PACE = 0.5;

/** the king: long hair, a full beard and a diadem, as Roman coins show him */
export const NUMA: ArtRef = { kit: 'numa-king' };
export const NUMA_VEILED: ArtRef = { kit: 'numa-king', v: { veil: true } };
export const NUMA_LAMP: ArtRef = { kit: 'numa-king', v: { carry: 'lamp' } };

/** a carved panel's set: the field is the stone, a ridge or two carved shallow behind */
export function panel(more: Partial<SetSpec> = {}): SetSpec {
  return {
    sky: { preset: 'morning' },
    ground: { kind: 'stone' },
    fog: { density: 0.1 },
    light: { from: 'left' },
    ...more,
  };
}

/**
 * people walking in file to the right at the story's pace, in the order given: each its own art
 * and seed, `gap` metres apart, the first at x0. a little give in their depth, as carvers stagger
 * a file so it reads as people and not a fence
 */
export function file(arts: readonly ArtRef[], o: { x0: number; z: number; gap?: number; speed?: number; from?: number; to?: number }): CastSpec[] {
  const gap = o.gap ?? 1.3;
  const speed = o.speed ?? PACE;
  return arts.map((art, i) =>
    fig(art, [o.x0 - i * gap, 0, o.z - (i % 2) * 0.22 - (i % 3) * 0.08], {
      pose: 'walk',
      // each a shade faster or slower than the next, so their steps fall out of time with each other
      motion: { kind: 'walk', speed: speed * (1 + 0.04 * ((((i * 7) % 5) - 2) / 2)), dir: [1, 0, 0] },
      ...(o.from !== undefined ? { from: o.from } : {}),
      ...(o.to !== undefined ? { to: o.to } : {}),
    }),
  );
}

/**
 * the Salii as a file that dances: they walk at an even pace and every few seconds leap (salire,
 * to leap, gave them their name), each a beat after the one in front, so the leap ripples down the
 * line. x runs evenly through every key; only the height rises and falls, in a parabola
 */
export function leapers(arts: readonly ArtRef[], o: { x0: number; z: number; gap: number; speed: number; t1: number; every?: number; height?: number; ripple?: number }): CastSpec[] {
  const every = o.every ?? 2.4;
  const hop = 0.6;
  const height = o.height ?? 0.22;
  const ripple = o.ripple ?? 0.12;
  return arts.map((art, i) => {
    const x0 = o.x0 - i * o.gap;
    const z = o.z - (i % 2) * 0.22 - (i % 3) * 0.08;
    const pos = (t: number, y: number): Vec3 => [x0 + o.speed * t, y, z];
    const at: Key<Vec3>[] = [k(0, pos(0, 0))];
    for (let s = 0.8 + i * ripple; s + hop < o.t1; s += every) {
      for (let j = 0; j <= 5; j++) {
        const u = j / 5;
        const t = s + u * hop;
        at.push(k(t, pos(t, 4 * height * u * (1 - u)), 'linear'));
      }
    }
    at.push(k(o.t1, pos(o.t1, 0), 'linear'));
    return fig(art, at, { pose: 'walk', motion: { kind: 'walk', speed: o.speed } });
  });
}

/** n of one kind, each drawn from its own seed so no two are twins */
export function some(kit: string, n: number, from = 1, v?: ArtRef['v']): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ kit, seed: from + i, ...(v ? { v } : {}) }));
}

/**
 * the altar's wall of garlands, hung high across the back of a panel: tiles of the festoon set
 * edge to edge from x0, its foot at height y and depth z
 */
export function garlands(x0: number, n: number, y: number, z: number, h = 2.4): CastSpec[] {
  const w = h * 3.2;
  // each a hair nearer than the one to its left, so a lit edge never shows at a seam
  return Array.from({ length: n }, (_, i) => fig('numa-festoon', [x0 + i * w, y, z + i * 0.01], { h, flat: true }));
}

/** someone walking from a to b between t0 and t1, then standing */
export function arrive(art: ArtRef, a: Vec3, b: Vec3, t0: number, t1: number, more: Partial<CastSpec> = {}): CastSpec {
  const speed = Math.hypot(b[0] - a[0], b[2] - a[2]) / Math.max(0.1, t1 - t0);
  const at: Key<Vec3>[] = [k(0, a), k(t0, a), k(t1, b, 'linear')];
  const pose: Key<string>[] = t0 > 0 ? [k(0, 'stand'), k(t0, 'walk'), k(t1, 'stand')] : [k(0, 'walk'), k(t1, 'stand')];
  return fig(art, at, { pose, motion: { kind: 'walk', speed }, face: b[0] >= a[0] ? 1 : -1, ...more });
}
