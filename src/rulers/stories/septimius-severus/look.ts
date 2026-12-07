import { fig, fx } from '../../../stage/dsl';
import type { ArtRef, CastSpec, FxSpec, SetSpec, Vec3 } from '../../../stage/script';

/**
 * the story's look: a painting on plaster, framed in the purple and gold of the family it is
 * about, with the Severan tondo as its device. the round panel opens the story as it survives,
 * Geta's face gone; it stands new on a painter's easel in Egypt halfway through; and it closes the
 * story, whole and then scraped, which is where Caracalla's story picks it up.
 */

export const SEVERUS: ArtRef = { kit: 'emperor', v: { dress: 'cuirass', crown: 'none', beard: 'full', age: 'grown', seat: 'none' }, seed: 193 };
export const SEVERUS_TOGA: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'laurel', beard: 'full', age: 'grown', seat: 'none' }, seed: 193 };
export const SEVERUS_GENERAL: ArtRef = { kit: 'general', v: { helmet: false, beard: 'full' }, seed: 193 };
export const DOMNA: ArtRef = { kit: 'woman', v: { empress: true, seat: 'none' }, seed: 31 };
export const CARACALLA: ArtRef = { kit: 'emperor', v: { dress: 'cuirass', crown: 'none', beard: 'stubble', age: 'young', seat: 'none' }, seed: 188 };
export const GETA: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', beard: 'short', age: 'young', seat: 'none' }, seed: 189 };
export const JULIANUS: ArtRef = { kit: 'senator', v: { age: 'old', seat: 'none' }, seed: 66 };
// the guard on parade wore white and gold and carried no weapons; drawn as men in tunics
export const GUARDSMAN: ArtRef = { kit: 'citizen', seed: 4 };
export const PRAETORIAN: ArtRef = { kit: 'legionary', v: { shield: 'imperial-purple' } };
// Rome warm, the other side cool: Severus's legions in red, Albinus's in blue
export const LEGION: ArtRef = { kit: 'legionary', v: { shield: 'legion-red' } };
export const ALBINUS_LEGION: ArtRef = { kit: 'legionary', v: { shield: 'woad' } };

/** the round panel; h is its diameter in metres */
export function tondo(at: Vec3, h: number, state: { face: 'scraped' | 'whole'; age: 'old' | 'new' }, more: Partial<CastSpec> = {}): CastSpec {
  return fig({ kit: 'septimius-severus-tondo', v: { face: state.face, age: state.age }, seed: 200 }, at, { h, flat: true, ...more });
}

/** the painted back wall of a room, 24 m wide and 8 high, its foot at z */
export function backWall(z: number, scheme: 'black' | 'red'): CastSpec {
  return fig({ kit: 'septimius-severus-wall', v: { scheme } }, [0, 0, z], { h: 8, flat: true });
}

/** a dark room, lit from the left by one lamp */
export function room(more: Partial<SetSpec> = {}): SetSpec {
  return { sky: { preset: 'interior' }, ground: { kind: 'floor' }, fog: { density: 0.55 }, light: { from: 'left', strength: 0.95 }, ...more };
}

/** a bronze lamp on its stand, and its light */
export function lamp(at: Vec3, seed = 1, strength = 0.6): { cast: CastSpec; light: FxSpec } {
  return {
    cast: fig({ kit: 'lampstand', pose: 'burn', seed }, at),
    light: fx('glow', [at[0], 2.15, at[2]], { size: 3.6, colour: 'fire', strength, flicker: 0.3 }),
  };
}
