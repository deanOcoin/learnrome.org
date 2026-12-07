import { fx } from '../../../stage/dsl';
import type { ArtRef, FxSpec, SetSpec } from '../../../stage/script';

/**
 * what the chapters share: the people, the set every carved scene stands in, and the inscription
 * cut over the picture with a name hacked out of it (the caracalla-erasure effect,
 * src/stage/fx/special/caracalla-erasure.ts). the Latin is written with V for U, as the stone has it.
 */

/** Caracalla in armour, as he went to war and played Alexander: his close beard, the laurel */
export const CARACALLA: ArtRef = { kit: 'emperor', v: { dress: 'cuirass', crown: 'laurel', beard: 'stubble', age: 'grown', seat: 'none' }, seed: 211 };
/** in the long hooded Gallic cloak that gave him his nickname, the hood down */
export const CLOAKED: ArtRef = { kit: 'caracalla-cloaked', v: { who: 'emperor', hood: 'down' }, seed: 3 };
/** Geta, a year younger, in his toga */
export const GETA: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', beard: 'short', age: 'young', seat: 'none' }, seed: 212 };
/** their mother, Julia Domna, on her chair */
export const JULIA: ArtRef = { kit: 'woman', v: { empress: true, veil: false, seat: 'throne' }, seed: 5 };

/** a carved scene's set: the stone look draws its own field, so only the light matters much */
export function tablet(more: Partial<SetSpec> = {}): SetSpec {
  return { sky: { preset: 'morning', clouds: 0 }, ground: { kind: 'stone' }, fog: { density: 0.1 }, light: { from: 'left' }, ...more };
}

/**
 * an inscription over the picture with one line hacked out: `line` from `start` over `time`
 * seconds, and new words cut into the hollow if `recut` is given
 */
export function erased(
  text: string,
  o: { line?: number; start?: number; time?: number; recut?: string; restart?: number; retime?: number; cut?: number; y?: number; size?: number; width?: number; from?: number } = {},
): FxSpec {
  const { from, ...p } = o;
  return fx('caracalla-erasure', [0, 0, 0], { text, y: 0.2, size: 0.05, ...p }, from !== undefined ? { from } : {});
}
