import { fig } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Key, SetSpec, Track, Vec2, Vec3 } from '../../../stage/script';

/**
 * the story's look: a woodcut cut cold, slate for the tone block and gold for its one colour, and
 * the device Suetonius gives him (Domitian 14): the walls of his colonnades faced with a polished
 * stone, so that he could see behind him as he walked. the wall's panels are left open
 * (src/stage/kit/extra/domitian.ts) and what stands in front of them is set again behind, mirrored
 * through the wall's plane, so it shows in the stone as a reflection.
 */

/** Domitian himself, the same drawing everywhere: clean-shaven, hooked nose, the laurel */
export const DOMITIAN: ArtRef = { kit: 'domitian-emperor', seed: 3 };
export const DOMITIAN_BARE: ArtRef = { kit: 'domitian-emperor', v: { crown: 'none' }, seed: 3 };
export const DOMITIAN_HOME: ArtRef = { kit: 'domitian-emperor', v: { dress: 'tunic', crown: 'none' }, seed: 3 };
export const GUARD: ArtRef = { kit: 'legionary', v: { shield: 'imperial-purple' } };

/** n senators, each his own drawing, so no two neighbours are twins */
export function senators(n: number, from = 0): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ kit: 'senator', ...(i % 3 === 2 ? { v: { age: 'old' } } : {}), seed: from + i + 1 }));
}

export function people(n: number, from = 0): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ kit: 'crowd-person', seed: from + i + 1 }));
}

/* ------------------------------------------------------------------ the polished wall */

const WALL_H = 7;
const WALL_W = WALL_H * 3;

function mapTrack(t: Track<Vec3>, f: (v: Vec3) => Vec3): Track<Vec3> {
  return Array.isArray(t) && typeof t[0] !== 'number' ? (t as readonly Key<Vec3>[]).map((k) => ({ ...k, v: f(k.v) })) : f(t as Vec3);
}

// how strongly the stone shows what stands before it
const SHEEN = 0.62;

/** a cast as the polished wall at depth `wallZ` shows it: mirrored through the wall's plane, fainter */
export function mirrored(c: CastSpec, wallZ: number, sheen = SHEEN): CastSpec {
  const show = c.show === undefined ? sheen : typeof c.show === 'number' ? c.show * sheen : c.show.map((key) => ({ ...key, v: key.v * sheen }));
  return { ...c, at: mapTrack(c.at, (v) => [v[0], v[1], 2 * wallZ - v[2]]), show };
}

/**
 * the colonnade's polished wall at depth z, `n` stretches wide round x, and in it whatever of
 * `cast` it reflects: the backing (the reflected room) first, then the reflections far to near,
 * then the half-clear wall over them. the cast itself is listed by the scene, after this
 */
export function polished(z: number, cast: readonly CastSpec[], o: { x?: number; n?: number; h?: number; black?: boolean; seed?: number; back?: number; sheen?: number } = {}): CastSpec[] {
  const n = o.n ?? 2;
  const x = o.x ?? 0;
  const h = o.h ?? WALL_H;
  const w = (WALL_W * h) / WALL_H;
  const xs = Array.from({ length: n }, (_, i) => x + (i - (n - 1) / 2) * w);
  const v: Record<string, string> = o.black ? { scheme: 'black' } : {};
  // the reflected room stands behind every reflection: `back` metres behind the wall
  const behind = o.back ?? 14;
  // wider than the wall, so a view along it at a slant still finds the backing through every panel
  const bw = w * (1 + behind / 20);
  const back = [-1, ...xs.map((_, i) => i), n].map((i) => fig({ kit: 'domitian-wall', v: { ...v, part: 'back' }, seed: (o.seed ?? 1) + i + 1 }, [x + (i - (n - 1) / 2) * bw, -1, z - behind], { h: h * (1 + behind / 20) * 2.5, flat: true }));
  const shown = cast.map((c) => mirrored(c, z, o.sheen)).sort((a, b) => depth(a) - depth(b));
  const wall = xs.map((wx, i) => fig({ kit: 'domitian-wall', v, seed: (o.seed ?? 1) + i }, [wx, 0, z], { h, flat: true }));
  return [...back, ...shown, ...wall];
}

function depth(c: CastSpec): number {
  const at = c.at;
  const v = Array.isArray(at) && typeof at[0] !== 'number' ? (at as readonly Key<Vec3>[])[0].v : (at as Vec3);
  return v[2];
}

/* ------------------------------------------------------------------ sets */

/** a hall of the palace: a marble floor, light from the left */
export function hall(more: Partial<SetSpec> = {}): SetSpec {
  // daylight, not the interior preset: a print needs its paper, and a dim room hatches to grey
  return { sky: { preset: 'afternoon', sun: { az: -40, el: 24 }, clouds: 0.2 }, ground: { kind: 'marble' }, fog: { density: 0.18 }, light: { from: 'left', strength: 1 }, ...more };
}

/** the black dining room: black underfoot and all round, the dark closing in */
export function blackRoom(): SetSpec {
  return { sky: { preset: 'night', stars: 0, clouds: 0 }, ground: { kind: 'floor', tint: 'black-glaze' }, fog: { density: 0.55, colour: 'black-glaze' }, light: { from: 'left', strength: 0.55 } };
}

/* ------------------------------------------------------------------ places, longitude and latitude */

export const ROME: Vec2 = [12.48, 41.9];
export const MOGONTIACUM: Vec2 = [8.27, 50.0];
export const SARMIZEGETUSA: Vec2 = [23.31, 45.62];
export const TAPAE: Vec2 = [22.71, 45.43];
export const VIMINACIUM: Vec2 = [21.21, 44.74];
export const OESCUS: Vec2 = [24.48, 43.7];
export const DROBETA: Vec2 = [22.66, 44.62];
