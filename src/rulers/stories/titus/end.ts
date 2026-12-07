import { army, dolly, fig, fx, k, keys, say, stage, view } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Scene, SetSpec, Vec3 } from '../../../stage/script';

/**
 * 81: the fever on the road to the Sabine hills, told as Suetonius tells it, and the arch the
 * senate raised to him, its panel of the triumph of 71 come to life in the relief look: the
 * Temple's lampstand and table carried through Rome, as they still are on the Sacred Way.
 */

const ROAD = -11;
// the litter goes along the road from left to right at a walk
const litterAt = (t: number): Vec3 => [-13 + t * 0.9, 0, ROAD];

// the procession on the arch's panel walks right, under the gate at its right-hand end
const BAND = 0;
const PACE = 0.32;
const bearer = (x: number, seed: number): CastSpec =>
  fig({ kit: 'worker', v: { tool: 'none' }, seed }, [x, BAND, -6.2], { flat: true, motion: { kind: 'walk', speed: PACE, dir: [1, 0, 0] } });
const soldier = (x: number, seed: number, art: ArtRef = { kit: 'citizen', seed }): CastSpec =>
  fig(art, [x, BAND, -6.3], { flat: true, motion: { kind: 'walk', speed: PACE, dir: [1, 0, 0] } });
/** what is carried rides on the bearers' shoulders and keeps their pace */
const carried = (kind: 'menorah' | 'table', x: number, t1: number): CastSpec =>
  fig({ kit: 'titus-spoils', v: { kind } }, keys<Vec3>([0, [x, 1.3, -6.26]], [t1, [x + PACE * t1, 1.3, -6.26], 'linear']), { flat: true, h: 2.2 });

const SPOILS_T = 14.4;
// long enough for the verdict on him, then the fever
const DEATH_T = 11.4;

// an evening in the Sabine hills, the sun gone behind them
const DUSK: SetSpec = {
  sky: { preset: 'dusk', sun: { az: -62, el: 3 }, clouds: 0.35 },
  ground: { kind: 'dry' },
  fog: { density: 0.45 },
  weather: { kind: 'mist', amount: 0.25 },
  far: [
    { kind: 'hills', z: -650, h: 80, seed: 9 },
    { kind: 'hills', z: -1500, h: 170, seed: 11 },
    { kind: 'mountains', z: -3200, h: 900, seed: 5 },
  ],
  light: { from: 'left', strength: 1 },
};

export const END: readonly Scene[] = [
  stage('death', DEATH_T, {
    chapter: 'Forty-one',
    still: 6,
    set: DUSK,
    camera: { ...dolly({ from: [-9, 1.5, 6], to: [-2, 1.55, 5.4], look: [[-8, 2.2, ROAD], [-1.5, 2.3, ROAD]], t1: DEATH_T, fov: 38 }), keep: [11, 5.5] },
    cast: [
      // the farmhouse at Aquae Cutiliae where his father died, a lamp in its window
      fig('villa', [34, 0, -110], { h: 11, face: -1 }),
      fig('tree-cypress', [-16, 0, -30], { h: 13 }),
      fig('tree-cypress', [9, 0, -34], { h: 14 }),
      fig('tree-cypress', [26, 0, -40], { h: 12 }),
      fig('tree-olive', [-4, 0, -27], { h: 6 }),
      // his litter on the road, its curtains drawn back, a guard before and two behind
      fig({ kit: 'litter', v: { curtains: 'open', bearers: true } }, keys<Vec3>([0, litterAt(0)], [DEATH_T, litterAt(DEATH_T)]), { pose: 'walk', motion: { kind: 'walk', speed: 0.9 } }),
      army({ kit: 'legionary', v: { shield: 'imperial-purple' } }, [-15.2, 0, ROAD - 0.4], 2, { kind: 'walk', speed: 0.9, shape: 'line', gap: [1.6, 1], seed: 31 }),
      fig({ kit: 'cavalry', v: { colour: 'grey' }, seed: 3 }, keys<Vec3>([0, [-7.6, 0, ROAD - 0.6]], [DEATH_T, [-7.6 + 0.94 * DEATH_T, 0, ROAD - 0.6]]), { pose: 'walk', motion: { kind: 'walk', speed: 0.9 } }),
    ],
    fx: [fx('glow', [31, 3.6, -108], { size: 4, colour: 'fire', strength: 0.55, flicker: 0.3 })],
    captions: [
      // the turn the chapter called another Nero waits for, before the end
      say(0.6, 4.2, 'Suetonius calls him the darling of the human race.'),
      say(5, 5.2, 'In September 81, on the road to the Sabine hills, he falls ill with a fever.'),
    ],
    sources: ['Suetonius, Titus 1 and 10.1', 'Cassius Dio 66.26'],
  }),

  // first person in the litter: the curtain back, the evening sky over the cypresses going by
  stage('sky', 13.4, {
    into: { kind: 'fade', dur: 1 },
    still: 9,
    set: { ...DUSK, sky: { preset: 'dusk', sun: { az: -100, el: -2 }, stars: 0.35, clouds: 0.3 } },
    camera: {
      keys: [k(0, view([0, 1.45, -9], [30, 16, -16], 52)), k(13.4, view([6.2, 1.45, -9], [36, 18.4, -16], 52), 'linear')],
      rig: { kind: 'walk', amount: 0.3, hold: [{ kit: 'titus-hold-litter' }] },
    },
    cast: [
      fig('tree-cypress', [24, 0, -16], { h: 14 }),
      fig('tree-cypress', [33, 0, -9], { h: 12 }),
      fig('tree-cypress', [44, 0, -20], { h: 15 }),
      fig('tree-pine', [58, 0, -12], { h: 16 }),
      // the moon was full about 7 September 81, and rose opposite the sunset: a crescent at dusk is August's
      fig({ kit: 'moon', v: { phase: 'full' } }, [420, 230, -260], { h: 18 }),
    ],
    captions: [
      say(0.8, 7, 'He looks up at the sky and, Suetonius says, regrets just one thing he has done. He never says what.'),
      say(8, 5, 'He dies at forty-one, in the farmhouse where his father died.'),
    ],
    sources: ['Suetonius, Titus 10-11', 'Suetonius, Vespasian 24', 'Cassius Dio 66.26'],
  }),

  stage('spoils', SPOILS_T, {
    into: { kind: 'fade', dur: 1.4 },
    style: 'relief',
    still: 8,
    set: { sky: { preset: 'morning', clouds: 0 }, ground: { kind: 'stone' }, fog: { density: 0.1 }, light: { from: 'left' } },
    // walking beside the procession as it goes under the gate
    camera: { ...dolly({ from: [-1.4, 2.05, 1.4], to: [2.4, 2.05, 1.2], look: [[-1.2, 2.05, -6], [2.6, 2.05, -6]], t1: SPOILS_T, fov: 44 }), keep: [7.6, 4.4] },
    cast: [
      // the gate they march under, at the panel's right-hand end, with its chariot of horses on top
      fig({ kit: 'arch', v: { bays: 1 } }, [7.4, BAND, -6.6], { flat: true, h: 6.4 }),
      // placard-bearers and soldiers in laurel ahead, the lampstand's bearers, then the table's
      soldier(-7.6, 3, { kit: 'legionary', v: { era: 'empire', carry: 'vexillum' }, seed: 3 }),
      soldier(-6.4, 7),
      bearer(-4.6, 11),
      bearer(-3.3, 12),
      bearer(-2.0, 13),
      carried('menorah', -3.3, SPOILS_T),
      soldier(-0.4, 9),
      bearer(1.1, 14),
      bearer(2.4, 15),
      bearer(3.7, 16),
      carried('table', 2.4, SPOILS_T),
      soldier(5.4, 21, { kit: 'legionary', v: { era: 'empire', carry: 'signum' }, seed: 21 }),
      soldier(6.6, 23),
    ],
    fx: [fx('res-gestae', [0, 0, 0], { text: 'SENATVS|POPVLVSQVE ROMANVS|DIVO TITO DIVI VESPASIANI F|VESPASIANO AVGVSTO', y: 0.19, size: 0.03, first: 1.15, time: 6 }, { from: 0.4 })],
    captions: [
      say(0.8, 6.8, 'The senate makes him a god and sets up an arch to him on the Sacred Way. It stands there still.'),
      say(7.8, 6.4, 'Under its vault the triumph of 71 goes by, with the Temple’s lampstand, table and trumpets.'),
    ],
    sources: ['the Arch of Titus and its dedication (CIL VI 945)', 'Josephus, Jewish War 7.123-162', 'Suetonius, Titus 11'],
  }),
];
