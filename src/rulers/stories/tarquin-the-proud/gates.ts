import { army, dolly, far, fig, globe, k, keys, say, stage } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { BRUTUS, COLLATINUS, man, outdoors, paintedWall, tomb, torchlight, woman } from './look';

/**
 * the end of the kings: the ride from Ardea and the shut gates on the globe, the first two consuls
 * and the people's oath in the Forum, and back in the tomb for the old man's death in exile.
 */

const ROME: readonly [number, number] = [12.48, 41.89];
const ARDEA: readonly [number, number] = [12.54, 41.61];
const CAERE: readonly [number, number] = [12.1, 42.0];
const GABII: readonly [number, number] = [12.72, 41.89];

// each consul walks behind his lictors, the bundles of rods and the axe carried before him
const consul = (x: number, seed: number, art = man('consul', seed)) => [
  fig(man('lictor', seed + 1), [x - 1.0, 0, -5.4 - (x > 3 ? 0.9 : 0)], { face: -1 }),
  fig(art, [x, 0, -5 - (x > 3 ? 0.9 : 0)], { face: -1 }),
];

export const GATES: readonly Scene[] = [
  globe('gates', 15.4, {
    chapter: 'The gates',
    into: { kind: 'dip' },
    year: -509,
    roman: 'expulsion-509bce',
    names: 'story',
    // the last shot comes in closer, so a phone's narrower view keeps Rome's name off Gabii's mark
    shots: [k(0, { at: [12.46, 41.78], d: 0.045 }), k(7.4, { at: [12.42, 41.8], d: 0.036 }, 'inOut'), k(15.4, { at: [12.41, 41.81], d: 0.031 }, 'inOut')],
    routes: [
      // Brutus takes another road to the camp so as not to meet the king coming the other way
      { id: 'brutus', path: [ROME, [12.4, 41.74], ARDEA], from: 1, to: 3.8, ink: 'rome' },
      { id: 'the-king', path: [ARDEA, [12.62, 41.76], ROME], from: 3.2, to: 6.2, ink: 'rival', dashed: true },
      { id: 'exile', path: [ROME, [12.3, 41.97], CAERE], from: 8.4, to: 11.4, ink: 'rival', dashed: true },
      { id: 'sextus', path: [ROME, GABII], from: 11.6, to: 13.4, ink: 'rival', dashed: true },
    ],
    marks: [
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'city', from: 0.3 },
      { id: 'ardea', at: ARDEA, text: 'Ardea', glyph: 'siege', from: 0.8 },
      { id: 'caere', at: CAERE, text: 'Caere', glyph: 'dot', from: 10.8 },
      { id: 'gabii', at: GABII, text: 'Gabii', glyph: 'death', from: 13 },
    ],
    lit: [{ target: { polity: 'etruscans' }, from: 8.6, ink: 'rival' }],
    captions: [
      say(0.6, 7, 'At Ardea the army sides with Brutus. Tarquin races back to Rome. The gates are shut against him.'),
      say(8, 6.9, "Tarquin takes two sons into exile at Caere. Sextus runs to Gabii, where he's killed."),
    ],
    sources: ['Livy 1.59.12-1.60.2', 'Dionysius of Halicarnassus 4.85'],
    // the still shows every road drawn and every place named
    still: 14,
  }),

  // the Forum: two consuls where there was a king, and the people swearing
  stage('consuls', 13.8, {
    into: { kind: 'dip' },
    set: outdoors({ preset: 'morning', sun: { az: 40, el: 20 } }, { far: [far('hills', -420, { seed: 7 }), far('hills', -1300, { seed: 3 })], light: { from: 'right', strength: 1.1 } }),
    camera: { ...dolly({ from: [-1.6, 1.4, 4.6], to: [-0.4, 1.5, 3.6], look: [[0.6, 2.4, -9], [1.2, 2.6, -9]], t1: 13.8, fov: 40 }), keep: [10, 5] },
    cast: [
      // the temple of Jupiter behind, finished: the first consuls' year is the year it is dedicated
      fig({ kit: 'tarquin-the-proud-temple', v: { built: 'done' } }, [5.5, 0, -34], { h: 13, flat: true }),
      fig('house-greek', [-15, 0, -28], { h: 6 }),
      fig({ kit: 'house-greek', seed: 4 }, [-6, 0, -32], { h: 6.5 }),
      fig('tree-cypress', [-10, 0, -24], { h: 9 }),
      // the two consuls, each with his lictors before him, facing the people
      ...consul(2.4, 101, { ...BRUTUS, v: { as: 'consul' } }),
      ...consul(4.4, 104, { ...COLLATINUS, v: { as: 'consul' } }),
      // the people raise their hands to swear
      army(man('noble', 120), [-3.6, 0, -8], 24, { kind: 'stand', pose: 'raise', rows: 4, gap: [1.05, 1.1], jitter: 0.5, face: 1, seed: 12, variants: [...[121, 122, 123, 124].map((s) => man('noble', s)), ...[125, 126, 127].map((s) => woman('lady', s))] }),
      army(woman('maid', 140), [-6, 0, -4.6], 4, { kind: 'stand', pose: 'raise', rows: 1, gap: [1.2, 1], jitter: 0.4, face: 1, seed: 14, variants: [woman('maid', 141), man('noble', 132), woman('lady', 143)] }),
    ],
    captions: [
      say(0.8, 7, "Rome elects two men to govern for a year in the king's place. Brutus and Collatinus are its first consuls."),
      say(8.2, 5, "The Romans swear they'll never let another man be king in Rome."),
    ],
    sources: ['Livy 1.60.3-4, 2.1.7-9, 2.8.6-8', 'Dionysius of Halicarnassus 4.84, 5.1', 'Polybius 3.22'],
    still: 9,
  }),

  // back in the tomb: the old man's end
  stage('coda', 8.4, {
    into: { kind: 'fade', dur: 1.4 },
    set: tomb(),
    camera: { ...dolly({ from: [2.4, 2.7, 2.8], to: [0.6, 2.75, 2.2], look: [[2.4, 2.9, -10], [0.6, 2.95, -10]], t1: 8.4, fov: 40 }), keep: [9, 5] },
    cast: [...paintedWall([0, 0, -10], 'feast', 6, 4)],
    fx: [torchlight(keys<Vec3>([0, [5, 2.8, -8.6]], [8.4, [-1, 2.6, -8.6], 'inOut']), 0.6)],
    captions: [say(0.8, 6.6, 'For years Tarquin tries to regain the throne. He dies at Cumae in 495, an old man.')],
    sources: ['Livy 2.9-15, 2.19-21', 'Dionysius of Halicarnassus 6.21'],
  }),
];
