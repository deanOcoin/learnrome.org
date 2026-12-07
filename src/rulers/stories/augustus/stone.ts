import { fx } from '../../../stage/dsl';
import type { ArtRef, FxSpec, SetSpec } from '../../../stage/script';

/**
 * what the chapters share: the man at three ages, the set every carved scene stands in, and the
 * line of his own account cut into the stone over the picture while he speaks (the res-gestae
 * effect, src/stage/fx/special/res-gestae.ts). the Latin is the text of the Ankara copy, U written
 * V as the stone has it; the English is in the captions.
 */

/** Octavius at eighteen: the toga, no crown, a boy's face */
export const YOUNG: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', age: 'young', seat: 'none' }, seed: 7 };
/** the man of the settlements, in his forties */
export const PRINCEPS: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', age: 'grown', seat: 'none' }, seed: 7 };
/** the old man of the last years */
export const OLD: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', age: 'old', seat: 'none' }, seed: 7 };
/** Agrippa, who won his battles for him */
export const AGRIPPA: ArtRef = { kit: 'general', v: { helmet: false, beard: 'none' }, seed: 11 };
export const LIVIA: ArtRef = { kit: 'woman', v: { veil: true, seat: 'none' }, seed: 5 };

/** a carved scene's set: the stone look draws its own field, so only the light matters much */
export function tablet(more: Partial<SetSpec> = {}): SetSpec {
  return { sky: { preset: 'morning', clouds: 0 }, ground: { kind: 'stone' }, fog: { density: 0.1 }, light: { from: 'left' }, ...more };
}

/**
 * a line of the Res Gestae cut over the picture, from `from` seconds, over `time` seconds;
 * lines parted by '|'
 */
export function carve(text: string, o: { from?: number; time?: number; y?: number; size?: number; first?: number; width?: number } = {}): FxSpec {
  const { from, ...p } = o;
  return fx('res-gestae', [0, 0, 0], { text, y: 0.17, size: 0.046, time: 6, ...p }, from !== undefined ? { from } : {});
}
