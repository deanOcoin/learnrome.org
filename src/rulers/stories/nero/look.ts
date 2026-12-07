import { fig, fx } from '../../../stage/dsl';
import type { ArtRef, CastSpec, FxSpec, SetSpec, Vec3 } from '../../../stage/script';

/**
 * the story's look: a Pompeian wall painting, and the walls of his own Golden House
 * (src/stage/kit/extra/nero.ts) hung behind the rooms where it happens, found again under the
 * Esquiline at the start and the end. Nero is the same drawing everywhere: the young emperor,
 * then the singer to the lyre.
 */

export const NERO_BOY: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', beard: 'none', age: 'young', seat: 'none' }, seed: 54 };
export const NERO: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', beard: 'stubble', age: 'young', seat: 'none' }, seed: 54 };
export const NERO_CROWNED: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'laurel', beard: 'stubble', age: 'young', seat: 'none' }, seed: 54 };
export const SINGER: ArtRef = { kit: 'musician', seed: 54 };
export const SENECA: ArtRef = { kit: 'senator', v: { age: 'old' }, seed: 12 };
export const BURRUS: ArtRef = { kit: 'general', v: { helmet: false, beard: 'none' }, seed: 21 };
export const AGRIPPINA: ArtRef = { kit: 'woman', v: { empress: true }, seed: 15 };
export const GUARD: ArtRef = { kit: 'legionary', v: { shield: 'imperial-purple' } };

/** n faces in a crowd, each its own drawing, so no two neighbours are twins */
export function people(n: number, from = 0): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ kit: 'crowd-person', seed: from + i + 1 }));
}

/**
 * a painted wall of the Golden House, hung as a room's back wall (21 m wide, 7 m high), with its
 * painted vault going away above it, so a phone's tall view finds a ceiling over the wall
 */
export function wall(at: Vec3, scheme: 'white' | 'red' | 'gold', more: { buried?: boolean; window?: boolean; seed?: number } = {}): CastSpec[] {
  const v = { scheme, ...(more.buried ? { buried: true } : {}) };
  return [
    fig({ kit: 'nero-wall', v: { ...v, ...(more.window ? { window: true } : {}) }, seed: more.seed ?? 3 }, at, { h: 7, flat: true }),
    fig({ kit: 'nero-wall', v: { ...v, part: 'vault' }, seed: more.seed ?? 3 }, [at[0], at[1] + 6.98, at[2] - 0.05], { h: 7, flat: true }),
  ];
}

/** a room of the palace: a marble floor, light from the left */
export function hall(more: Partial<SetSpec> = {}): SetSpec {
  return { sky: { preset: 'interior' }, ground: { kind: 'marble' }, fog: { density: 0.22 }, light: { from: 'left', strength: 1.05 }, ...more };
}

/** under the Esquiline: fill earth for a floor, dust hanging in the air */
export function cave(): SetSpec {
  return { sky: { preset: 'interior' }, ground: { kind: 'dry', tint: 'umber' }, fog: { density: 0.5 }, weather: { kind: 'dust', amount: 0.3 }, light: { from: 'left', strength: 0.9 } };
}

/** a bronze lamp on its stand, and its light */
export function lamp(at: Vec3, seed = 1, strength = 0.6): { cast: CastSpec; light: FxSpec } {
  return {
    cast: fig({ kit: 'lampstand', pose: 'burn', seed }, at),
    light: fx('glow', [at[0], 2.15, at[2]], { size: 3.4, colour: 'fire', strength, flicker: 0.35 }),
  };
}
