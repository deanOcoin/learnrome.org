import { army, far, fig, fx, k } from '../../../stage/dsl';
import type { ArtRef, CameraSpec, CastSpec, FxSpec, SetSpec, Vec3 } from '../../../stage/script';

/**
 * the story's look: pen and ink on a pale page, the ink gone blue-black and the ruling grey, a
 * winter notebook kept on the Danube. its device is his own tent at night: the camp table, the
 * wax tablets he writes his notes on in Greek, the lamp, and through the door the camp in the
 * snow. the story comes back to the table three times, and ends there.
 */

/** the heir, a serious young man with the beginnings of his beard */
export const HEIR: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', beard: 'short', age: 'young', seat: 'none' }, seed: 61 };
/** the emperor in Rome */
export const MARCUS: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'laurel', beard: 'full', age: 'grown', seat: 'none' }, seed: 61 };
/** the emperor in the field, older, grey */
export const MARCUS_FIELD: ArtRef = { kit: 'emperor', v: { dress: 'cuirass', crown: 'none', beard: 'full', age: 'old', seat: 'none' }, seed: 61 };
export const LUCIUS: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'laurel', beard: 'full', age: 'grown', seat: 'none' }, seed: 38 };
export const LUCIUS_BOY: ArtRef = { kit: 'child', seed: 7 };
export const HADRIAN: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'laurel', beard: 'full', age: 'old', seat: 'throne' }, seed: 14 };
export const ANTONINUS: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', beard: 'full', age: 'grown', seat: 'none' }, seed: 29 };
export const COMMODUS: ArtRef = { kit: 'emperor', v: { dress: 'cuirass', crown: 'none', beard: 'stubble', age: 'young', seat: 'none' }, seed: 44 };

/** the legions of the Danube */
export const LEGION: ArtRef = { kit: 'legionary', v: { shield: 'legion-red' } };
export const legion = (n: number, from = 0): ArtRef[] => Array.from({ length: n }, (_, i) => ({ ...LEGION, seed: from + i + 1 }));

/** n different people, each its own drawing */
export const people = (n: number, from = 0, kit = 'crowd-person'): ArtRef[] => Array.from({ length: n }, (_, i) => ({ kit, seed: from + i + 1 }));

/** the wall of his tent stands this far in front of his eyes */
export const WALL_Z = -4.6;

/** a winter night on the Danube: snow on the ground, the river beyond the camp, the far bank's forest */
export function campNight(more: Partial<SetSpec> = {}): SetSpec {
  return {
    sky: { preset: 'moonlit', moon: { az: -3, el: 9, phase: 0.62 }, stars: 0.6, clouds: 0.3 },
    ground: { kind: 'snow', river: { at: -66, width: 30, along: 'z' } },
    fog: { density: 0.3 },
    far: [far('forest', -130, { h: 22, seed: 3 }), far('hills', -800, { h: 140, seed: 5 })],
    light: { from: 'left', strength: 1.25 },
    ...more,
  };
}

/**
 * the camp as it shows through the tent's door: rows of tents in the snow, the watch fires, a
 * sentry, the standards before the general's tent. `lit` false puts the fires out (the end): the
 * campfire's still pose still burns, so an unlit camp has no fires at all
 */
export function camp(lit = true): { cast: CastSpec[]; fx: FxSpec[] } {
  // the near fire stands well back and to the left: nearer, it sat on the table's far edge beside
  // the lamp and the two flames ran together
  const fires: Vec3[] = [
    [-2.6, 0, -19],
    [6.4, 0, -29],
    [-14, 0, -38],
  ];
  return {
    cast: [
      fig('marcus-aurelius-tent', [0, 0, WALL_Z], { flat: true }),
      fig('tent', [-16, 0, -26], { crowd: { n: 6, shape: 'block', rows: 2, gap: [7.5, 10], seed: 4 } }),
      fig('tent', [17, 0, -30], { face: -1, crowd: { n: 6, shape: 'block', rows: 2, gap: [7.5, 10], seed: 9 } }),
      fig('tent', [1, 0, -46], { crowd: { n: 5, shape: 'line', gap: [8, 0], seed: 12 } }),
      fig('eagle-standard', [2.2, 0, -12.5]),
      fig('vexillum', [3.6, 0, -13.4], { motion: { kind: 'sway', speed: 0.25, amount: 2 } }),
      fig({ ...LEGION, seed: 3 }, [0.6, 0, -12.4], { pose: 'stand', face: -1 }),
      fig({ kit: 'tent', seed: 2 }, [7.2, 0, -15]),
      fig({ ...LEGION, seed: 8 }, [5.6, 0, -27.5], { pose: 'stand', face: -1 }),
      // through the tent flap, the watch passes behind the men at the nearest fire
      ...(lit ? [fig({ ...LEGION, seed: 13 }, [-9.8, 0, -22], { pose: 'march', motion: { kind: 'march', speed: 1, dir: [1, 0, 0] } })] : []),
      ...(lit ? fires.map((p, i) => fig({ kit: 'campfire', seed: i + 1 }, p, { pose: 'burn' })) : []),
      army(LEGION, [-4.5, 0, -19.6], 3, { kind: 'stand', pose: 'sit', shape: 'line', gap: [1.1, 1], seed: 31, variants: legion(3, 30) }),
    ],
    fx: lit ? [
      ...fires.map((p) => fx('glow', [p[0], 0.9, p[2]], { size: 5, colour: 'fire', strength: 0.7, flicker: 0.45 })),
      fx('smoke', [fires[0][0], 0.65, fires[0][2]], { size: 0.45, height: 4, rise: 0.52, wind: 0.22, amount: 0.3 }),
    ] : [],
  };
}

/**
 * first person at his table, looking out of the tent's door at the camp: the eye of a man on a
 * camp stool, a little to the left of the door's middle, drifting slowly as he writes
 */
export function atTable(t1: number, hold: string, drift: readonly [number, number] = [0.5, -0.3]): CameraSpec {
  return {
    keys: [
      k(0, { pos: [0.15, 1.32, 0.9], look: [drift[0], 1.62, -40], fov: 50 }),
      k(t1, { pos: [0.1, 1.3, 0.7], look: [drift[1], 1.58, -40], fov: 49 }, 'inOut'),
    ],
    rig: { kind: 'stand', amount: 0.25, hold: [{ kit: 'marcus-aurelius-tablets', pose: hold }] },
    keep: [24, 9],
  };
}
