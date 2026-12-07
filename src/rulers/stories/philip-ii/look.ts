import { fx, k } from '../../../stage/dsl';
import type { ArtRef, FxSpec, Key, SetSpec } from '../../../stage/script';

/**
 * the story's look: everything struck in gold, as on the staters that carried his name. a scene
 * is a coin's field, and the field is round, so what matters stands in the middle, in a box about
 * as tall as it is wide (the keep box), where the die shows it on a phone held upright too. the
 * far layers come out as low relief and the near ones as high. a scene arrives as a coin is
 * struck: a flash off the metal and a jolt.
 *
 * the other device is his eye. the coin is how Greece saw him; from the arrow at Methone the story
 * twice sees as he did, in first person through one eye, the right side dark. a coin's relief has
 * no dark to give, so those two scenes leave the gold for film at dusk.
 */

/** the king: bearded, bareheaded, in cuirass and cloak */
export const PHILIP: ArtRef = { kit: 'general', v: { helmet: false, beard: 'full' }, seed: 2 };
/** the hostage at Thebes, about fifteen: a youth in a short tunic, no beard yet */
export const BOY: ArtRef = { kit: 'child', seed: 7 };
/** Epaminondas, calling the step for his Thebans */
export const EPAMINONDAS: ArtRef = { kit: 'hoplite', v: { device: 'none', shield: 'bronze' }, seed: 3 };
/** his son at Chaeronea, at the head of the horsemen */
export const ALEXANDER: ArtRef = { kit: 'companion', v: { alexander: true }, seed: 5 };
export const COMPANION: ArtRef = { kit: 'companion', seed: 3 };
export const PIKEMAN: ArtRef = { kit: 'phalangite' };
/** the Thebans, their round shields plain */
export const THEBAN: ArtRef = { kit: 'hoplite', v: { device: 'none' }, seed: 4 };
export const ATHENIAN: ArtRef = { kit: 'hoplite', v: { device: 'gorgon' }, seed: 6 };
/** the bodyguard who killed him */
export const PAUSANIAS: ArtRef = { kit: 'general', v: { helmet: false, beard: 'none' }, seed: 9 };

/** his gold stater's face: Apollo in his laurel (the chariot on its back is the kit's own) */
export const APOLLO: ArtRef = { kit: 'coin', v: { beard: 'none', hair: 'curls', crown: 'laurel', nose: 'straight', age: 'young', face: 'round', metal: 'gold' } };

/*
 * on a phone held upright the lens slides the picture down (camera.ts, lensShift), but the coin
 * stays in the middle of the screen, so a coin scene's subject would sit low on a phone. each
 * coin scene looks a little below its subject's middle instead: about 6% of its keep box's width,
 * half the slide, so the subject sits a little high on a wide screen (leaving the coin's exergue
 * clear under it) and a little low on a phone
 */

/** a coin's field: the look draws no sky and no ground, only the struck metal */
export const FIELD: SetSpec = { sky: { preset: 'interior' }, ground: { kind: 'none' }, fog: { density: 0 }, light: { from: 'left' } };

/**
 * a field with a ground under the figures, for the scenes that are places. the relief reads
 * nearness, so a ground plane rises toward the camera and swallows the feet of anyone standing
 * close to it; where the nearest figure stands that close, leave the ground out (`bare`) and let
 * the figures stand on the plain field, as on a coin. but a far layer with no ground under it
 * ends in a hard straight shelf across the coin, so a bare field takes no far layers either
 */
export function land(more: Partial<SetSpec> = {}, bare = false): SetSpec {
  return { sky: { preset: 'afternoon', sun: { az: -40, el: 18 } }, ground: { kind: bare ? 'none' : 'dry' }, fog: { density: 0.2 }, light: { from: 'left' }, ...more };
}

/** the die striking at `at`: the camera jolted (a shake track) */
export function strike(at: number): { shake: Key<number>[] } {
  return { shake: [k(0, 0), k(Math.max(0, at - 0.05), 0), k(at + 0.06, 0.7), k(at + 0.6, 0, 'out')] };
}

/** a scene arriving as a coin is struck: the flash that hides the cut, and the jolt as it lands */
export const STRUCK = { kind: 'flash', dur: 0.6, colour: 'gold-light' } as const;
export const JOLT: Key<number>[] = [k(0, 0.55), k(0.5, 0, 'out')];

/** his one eye from Methone on: the right side dark, closing over `close` seconds from `from` */
export function oneEye(from = 0, close = 0.1): FxSpec {
  return fx('one-eye', [0, 0, 0], { side: 'right', cover: 0.36, soft: 0.11, close }, from > 0 ? { from } : {});
}
