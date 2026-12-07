import { fig, k } from '../../../stage/dsl';
import type { ArtRef, CameraSpec, CastSpec, Key, SetSpec, Transition, Vec2, Vec3 } from '../../../stage/script';

/**
 * the story's look: everything struck as his radiates were, bronze washed thin with silver, the
 * wash bright on the faces of the relief and the bronze showing brown in its hollows. a scene is a
 * coin's field, round, so what matters stands in a box about as tall as it is wide (the camera's
 * keep), and the die shows it on a phone held upright too. a scene arrives as a coin turns over
 * in the hand, or as the die strikes a new face, with the flash off the metal.
 *
 * the device is the crown of rays: his head wears it on every coin, his god wears it on the
 * reverse, and the legend calls him restitutor orbis, restorer of the world.
 */

/** the emperor in armour and the sun's crown, his bristle beard as the rulers list strikes it */
export const AURELIAN: ArtRef = { kit: 'emperor', v: { dress: 'cuirass', crown: 'radiate', beard: 'stubble', age: 'grown', seat: 'none' }, seed: 27 };
/** Zenobia: an empress's stola and veil, the diadem of her coins */
export const ZENOBIA: ArtRef = { kit: 'woman', v: { empress: true, crown: 'diadem', veil: true, seat: 'none' }, seed: 33 };
/** the army of the 270s: mail, the oval shield, a draco or two among them */
export const SOLDIER: ArtRef = { kit: 'legionary', v: { era: 'late' } };
export const DRACO: ArtRef = { kit: 'legionary', v: { era: 'late', carry: 'draco' } };
/** Palmyra's armoured horsemen, and his lighter cavalry */
export const ARMOURED: ArtRef = { kit: 'cataphract' };
export const HORSE: ArtRef = { kit: 'cavalry', v: { colour: 'bay' } };

/**
 * the radiate's metal: bronze with a thin wash of silver, bright where the light catches it and
 * brown where the wash runs thin, in the shadows and the hollows
 */
export const SILVERED = { uMetal: 'silver', uMetalLight: 'marble-light', uMetalDark: 'bronze-dark', uPatina: 'bronze' } as const;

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

/** the die striking: the flash off the silvered metal that hides the cut, and the jolt as it lands */
export const STRUCK: Transition = { kind: 'flash', dur: 0.5, colour: 'marble-light' };
export const JOLT: Key<number>[] = [k(0, 0.55), k(0.45, 0, 'out')];

/**
 * a head struck on a coin: on a phone held upright the lens slides the picture down while the
 * coin stays put, so the head is set a little high and the legend kept a little inside the beads
 */
export function struck(dur: number, jolt = true): CameraSpec {
  return {
    keys: [k(0, { pos: [0, -0.3, 10], look: [0, -0.3, 0], fov: 30 }), k(dur, { pos: [0, -0.3, 9.5], look: [0, -0.3, 0], fov: 30 }, 'inOut')],
    ...(jolt ? { shake: JOLT } : {}),
    keep: [5.4, 5.4],
  };
}

/** a legend round the field (arc), split either side of a figure, or in the exergue (line) */
export function legend(text: string, at: Vec3, size: number, shape: 'arc' | 'split' | 'line' = 'arc', more: Partial<CastSpec> = {}): CastSpec {
  return fig({ kit: 'aurelian-legend', v: { text, shape } }, at, { h: size, flat: true, ...more });
}

/** places, lon and lat */
export const ROME: Vec2 = [12.48, 41.9];
export const TRIER: Vec2 = [6.64, 49.75];
export const PALMYRA: Vec2 = [38.27, 34.55];
export const SIRMIUM: Vec2 = [19.61, 44.97];
export const BYZANTIUM: Vec2 = [28.98, 41.01];
export const CHALONS: Vec2 = [4.36, 48.96];

/**
 * the provinces that went with the emperors at Trier, and with Palmyra. spain is left out: it went
 * back to Claudius in 269, so it never lights with Gaul and Britain (the app's map still keeps
 * hispania-tarraconensis gallic until 274, a fix for the corpus)
 */
export const GALLIC = ['gallia-narbonensis', 'gallia-aquitania', 'gallia-lugdunensis', 'gallia-belgica', 'germania-inferior', 'germania-superior', 'britannia-south'];
export const EASTERN = ['syria', 'judaea', 'arabia-petraea', 'aegyptus', 'cilicia', 'cappadocia'];
