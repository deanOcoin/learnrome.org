import { fig, k } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Key, SetSpec, Transition, Vec3 } from '../../../stage/script';

/**
 * the story's look: everything struck in bronze, as the sestertii were that carried his face and
 * his victories into every purse in the empire, worn bright on the high points, green with patina
 * in the hollows. a scene is a coin's field, round, so what matters stands in a box about as tall
 * as it is wide (the camera's keep), the die showing it on a phone held upright too. a scene
 * arrives as a coin turns over in the hand; the three emperors of 69 arrive as the mint strikes
 * each new head, with the flash of the die. the one scene that leaves the bronze is Nero's
 * recital, at dusk in first person, seen through a senator's closing eyes.
 */

/** the muleteer: a senator still, in his toga, walking his mules */
export const SENATOR: ArtRef = { kit: 'senator', v: { age: 'grown', seat: 'none' }, seed: 9 };
/** the general in Judaea, bareheaded, his face clean-shaven as on his coins */
export const GENERAL: ArtRef = { kit: 'general', v: { helmet: false, beard: 'none' }, seed: 9 };
/** the emperor: old, laurelled, in the toga */
export const EMPEROR: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'laurel', beard: 'none', age: 'old', seat: 'none' }, seed: 9 };
/** the emperor in armour, as the coins of the victory show him */
export const IMPERATOR: ArtRef = { kit: 'emperor', v: { dress: 'cuirass', crown: 'laurel', beard: 'none', age: 'old', seat: 'none' }, seed: 9 };
/** his elder son, young and clean-shaven, a legate in his plumed helmet beside his bareheaded father */
export const TITUS: ArtRef = { kit: 'general', v: { helmet: true, beard: 'none' }, seed: 31 };
export const TITUS_TOGA: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', beard: 'none', age: 'young', seat: 'none' }, seed: 31 };
/** Nero as his own story draws him singing to the lyre */
export const SINGER: ArtRef = { kit: 'musician', seed: 54 };
export const GUARD: ArtRef = { kit: 'legionary', v: { shield: 'imperial-purple' } };
export const LEGIONARY: ArtRef = { kit: 'legionary', v: { era: 'empire' } };

/** the sestertius's bronze, and the green patina an old coin gathers in its hollows */
export const BRONZE = { uMetal: 'bronze', uMetalLight: 'gold-light', uMetalDark: 'bronze-dark', uPatina: 'patina' } as const;

/** a coin's field: the look draws no sky and no ground, only the struck metal */
export const FIELD: SetSpec = { sky: { preset: 'interior' }, ground: { kind: 'none' }, fog: { density: 0 }, light: { from: 'left' } };

/**
 * a field with a ground line under the figures, for the scenes that are places. the relief reads
 * nearness, so a ground plane would rise toward the camera and swallow the feet of anyone near
 * it: `bare` leaves the plane out and stands the figures on the plain field, as on a coin
 */
export function land(more: Partial<SetSpec> = {}, bare = false): SetSpec {
  return { sky: { preset: 'afternoon', sun: { az: -40, el: 18 } }, ground: { kind: bare ? 'none' : 'dry' }, fog: { density: 0.2 }, light: { from: 'left' }, ...more };
}

/** the die striking: the flash off the metal that hides the cut, and the jolt as it lands */
export const STRUCK: Transition = { kind: 'flash', dur: 0.5, colour: 'gold-light' };
export const JOLT: Key<number>[] = [k(0, 0.55), k(0.45, 0, 'out')];

/**
 * a coin's legend in the die's capitals, round the top of the field (arc) or in the exergue (line):
 * `size` is the field's diameter for an arc, the line's height for a line
 */
export function legend(text: string, at: Vec3, size: number, shape: 'arc' | 'split' | 'line' = 'arc', more: Partial<CastSpec> = {}): CastSpec {
  return fig({ kit: 'vespasian-legend', v: { text, shape } }, at, { h: size, flat: true, ...more });
}
