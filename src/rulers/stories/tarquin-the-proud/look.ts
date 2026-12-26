import { fig, fx, k } from '../../../stage/dsl';
import type { ArtRef, CastSpec, FxSpec, SetSpec, SkySpec, Track, Vec3 } from '../../../stage/script';

/**
 * the story's look: a tomb painting at Tarquinii. the people are painted as those tombs paint
 * them (men red-brown, women pale, src/stage/kit/extra/tarquin-the-proud.ts), the halls are hung
 * with the tombs' own painted walls, and outdoors the sky is the wall's pale plaster.
 */

type V = Readonly<Record<string, string | number | boolean>>;

export const man = (as: string, seed: number, v: V = {}): ArtRef => ({ kit: 'tarquin-the-proud-man', v: { as, ...v }, seed });
export const woman = (as: string, seed: number, v: V = {}): ArtRef => ({ kit: 'tarquin-the-proud-woman', v: { as, ...v }, seed });

// swapping two drawings with the usual entrance fades would briefly erase both
export function drawing(from = 0, to?: number) {
  const show = from > 0 ? [k(0, 0), k(from, 1, 'hold')] : [k(0, 1)];
  if (to !== undefined) show.push(k(to, 0, 'hold'));
  return show;
}

// the cast, each always the same drawing
export const TARQUIN = man('king', 7);
export const SERVIUS = man('old', 3);
export const TULLIA = woman('queen', 5);
export const SEXTUS = man('prince', 11);
export const SIBYL = woman('old', 2);
export const LUCRETIA = woman('lady', 21);
export const BRUTUS = man('noble', 31);
export const COLLATINUS = man('noble', 34);
export const LUCRETIUS = man('noble', 36);
export const VALERIUS = man('noble', 38);

/**
 * the painted wall of a tomb, hung as a hall's back wall (dancers or a feast), or a house's plain
 * painted room; with its roof above it, chequered in a tomb and beamed in a house, so a phone's
 * tall view finds a painted ceiling over the wall rather than the dark
 */
export function paintedWall(at: Vec3, wall: 'dancers' | 'feast' | 'room' = 'dancers', h = 5.4, seed = 1): CastSpec[] {
  // a room's plaster stops 14% below the top of its drawing; a tomb wall fills it
  const top = wall === 'room' ? h * 0.86 : h;
  return [
    fig({ kit: 'tarquin-the-proud-tomb', v: { wall }, seed }, at, { h, flat: true }),
    fig({ kit: 'tarquin-the-proud-tomb', v: { wall: wall === 'room' ? 'beams' : 'ceiling' }, seed }, [at[0], at[1] + top - 0.02, at[2] - 0.05], { h: h * 1.1, flat: true }),
  ];
}

/** a hall in the palace or a house: a floor of beaten red earth, light from the left */
export function hall(more: Partial<SetSpec> = {}): SetSpec {
  return {
    sky: { preset: 'interior' },
    ground: { kind: 'dry', tint: 'red-ochre' },
    fog: { density: 0.3 },
    light: { from: 'left', strength: 1.05 },
    ...more,
  };
}

/** the tomb chamber: the painted wall in the dark, no floor to speak of */
export function tomb(): SetSpec {
  // dust hanging in the still air, caught by the torch
  return { sky: { preset: 'interior' }, ground: { kind: 'dry', tint: 'stone-stain' }, fog: { density: 0.5 }, weather: { kind: 'dust', amount: 0.15 }, light: { from: 'left', strength: 1 } };
}

/** out of doors, the sky the colour of the wall's plaster, the ground warm earth */
export function outdoors(sky: Partial<SkySpec> = {}, more: Partial<SetSpec> = {}): SetSpec {
  return {
    sky: { preset: 'afternoon', tint: 'lime-white', clouds: 0.15, ...sky },
    ground: { kind: 'dry', tint: 'yellow-ochre' },
    fog: { density: 0.22 },
    light: { from: 'left', strength: 1.1 },
    ...more,
  };
}

/** a bronze lamp on its stand and the warm light round it */
export function lamp(at: Vec3, seed = 1, strength = 0.6): { cast: CastSpec; light: FxSpec } {
  return {
    cast: fig({ kit: 'lampstand', pose: 'burn', seed }, at),
    light: fx('glow', [at[0], 2.1, at[2]], { size: 3.4, colour: 'fire', strength, flicker: 0.35 }),
  };
}

/** the torch carried along the tomb's wall: its light slides over the painting */
export function torchlight(path: Track<Vec3>, strength = 0.7): FxSpec {
  return fx('glow', path, { size: 7, colour: 'fire', strength, flicker: 0.4 });
}

