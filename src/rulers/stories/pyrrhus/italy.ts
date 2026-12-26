import { army, fig, fx, globe, k, keys, say, stage, title, view } from '../../../stage/dsl';
import type { Scene, Vec2, Vec3 } from '../../../stage/script';
import { ELEPHANT, field, PIKEMAN, ROMAN } from './look';

/**
 * Italy, 280: the crossing to Tarentum on the globe, then Heraclea in first person, as a Roman
 * horseman riding at the line meets the first elephants Italy has seen (Plutarch, Pyrrhus 17), and
 * the name Romans gave the beasts (Pliny, Natural History 8.16).
 */

export const AMBRACIA: Vec2 = [20.98, 39.16];
export const TARENTUM: Vec2 = [17.24, 40.47];
export const HERACLEA: Vec2 = [16.67, 40.21];
export const ASCULUM: Vec2 = [15.56, 41.21];

// the elephants come out of the dust across the horseman's path, the nearest trumpeting
const TRUMPET = 7.6;

export const ITALY: readonly Scene[] = [
  globe('tarentum', 13.6, {
    year: -280,
    roman: 'pyrrhus-280bce',
    shots: [k(0, { at: [19.6, 39.5], d: 0.3 }), k(6, { at: [17.9, 40.1], d: 0.22 }, 'inOut'), k(13.6, { at: [17.1, 40.4], d: 0.2 }, 'inOut')],
    routes: [{ id: 'crossing', path: [AMBRACIA, [20.3, 39.35], [19.5, 39.8], [18.5, 40.2], TARENTUM], from: 1, to: 6.4, ink: 'rival' }],
    marks: [
      { id: 'epirus', at: AMBRACIA, text: 'Ambracia', glyph: 'crown', from: 0.4 },
      { id: 'tarentum', at: TARENTUM, text: 'Tarentum', glyph: 'city', from: 6 },
      { id: 'heraclea', at: HERACLEA, text: 'Heraclea', glyph: 'battle', from: 10.4 },
    ],
    lit: [
      { target: { polity: 'epirus' }, from: 0.4, to: 7, ink: 'rival' },
      { target: { region: 'magna-graecia' }, from: 6.2, ink: 'rival', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 5.3, 'Plutarch says the question troubles Pyrrhus. He goes all the same.'),
      say(6.3, 7, 'Tarentum sends for help against Rome. In 280 Pyrrhus sails over with some 25,000 men and twenty elephants.'),
    ],
    sources: ['Plutarch, Pyrrhus 13-15', 'Cassius Dio 9.39-40 (Zonaras 8.2)'],
  }),

  stage('heraclea', 14.4, {
    chapter: 'Heraclea',
    into: { kind: 'dip', dur: 0.8 },
    still: 6.86,
    set: field({ weather: { kind: 'dust', amount: 0.55 } }),
    // first person in a Roman saddle: at the gallop toward the king's line, until a beast comes out
    // of the dust ahead and the horse shies and wheels away
    camera: {
      keys: [
        k(0, view([0, 2.5, 30], [0, 2.2, 0], 50)),
        k(TRUMPET, view([0, 2.5, 7], [-3.6, 3, -20], 50), 'linear'),
        k(TRUMPET + 1.2, view([0.8, 2.6, 6], [16, 3.4, -10], 52, 6), 'out'),
        k(14.4, view([3, 2.5, 6.4], [28, 2.4, 4], 50, 0), 'inOut'),
      ],
      rig: { kind: 'gallop', amount: 1, hold: [{ kit: 'hold-reins', pose: 'gallop' }] },
      shake: keys<number>([0, 0.15], [TRUMPET - 0.6, 0.2], [TRUMPET - 0.2, 0.85], [TRUMPET + 2, 0.25], [14.4, 0.1]),
    },
    cast: [
      // the phalanx behind, its pikes down
      army(PIKEMAN, [0, 0, -36], 30, { kind: 'stand', pose: 'fight', rows: 2, gap: [1.2, 1.4], seed: 31 }),
      // the elephants crossing in front of it, towers full of men. linear, so the ground goes by at
      // the pace of their stride
      fig(ELEPHANT, keys<Vec3>([0, [-30, 0, -20]], [14.4, [12, 0, -20], 'linear']), { pose: 'gallop', motion: { kind: 'gallop', speed: 2.9 } }),
      fig({ ...ELEPHANT, seed: 2 }, keys<Vec3>([0, [-42, 0, -27]], [14.4, [0, 0, -27], 'linear']), { pose: 'gallop', motion: { kind: 'gallop', speed: 2.9 } }),
      // the nearest comes out of the dust across his path and rears its trunk at him
      fig({ ...ELEPHANT, seed: 3 }, keys<Vec3>([0, [-19, 0, -2.4]], [TRUMPET - 0.4, [-4.6, 0, -1.6], 'out']), { pose: keys([0, 'gallop'], [TRUMPET - 0.5, 'trumpet']), motion: { kind: 'gallop', speed: 1.8 } }),
      // the Roman horse around him, galloping on, then breaking away
      {
        ...army({ kit: 'cavalry', v: { colour: 'bay' } }, [8, 0, 18], 3, { kind: 'gallop', shape: 'line', gap: [3.2, 0], speed: 3.2, seed: 32 }),
        at: keys<Vec3>([0, [8, 0, 18]], [TRUMPET, [8, 0, -4.8], 'linear'], [TRUMPET + 0.6, [8.6, 0, -6.4], 'linear'], [TRUMPET + 1.2, [10.3, 0, -6.8], 'linear'], [14.4, [27.8, 0, 1.2], 'linear']),
      },
    ],
    fx: [fx('dust-cloud', [-8, 0, -10], { width: 36, size: 4, amount: 0.6, drift: 2.4 })],
    captions: [
      title(0.5, 3.2, 'Heraclea, 280 BCE'),
      say(1.1, 6.2, 'The Roman cavalry charges. Through the dust come animals no Roman has ever seen.'),
      say(7.8, 6.4, 'The horses bolt. The legions scatter. Pyrrhus has won, at the cost of many of his best men.'),
    ],
    sources: ['Plutarch, Pyrrhus 16-17', 'Dionysius of Halicarnassus 19.12', 'Florus 1.13.7-8'],
  }),

  stage('cows', 9.6, {
    into: { kind: 'turn', dur: 1.2 },
    still: 7,
    set: field(),
    camera: { keys: [k(0, view([0.4, 0.95, 2.8], [0.4, 1.1, -4.2], 42)), k(9.6, view([0.5, 0.95, 2.1], [0.5, 1.1, -4.2], 42), 'inOut')], keep: [7.8, 3.4] },
    cast: [
      // the beast, an ox of Lucania beside it, and a Roman pointing from one to the other
      fig({ kit: 'elephant', v: { kind: 'indian' } }, [-1.94, 0, -4.4], { h: 3.4, pose: keys([0, 'stand'], [6.4, 'trumpet']) }),
      fig({ kit: 'bull', seed: 4 }, [3.1, 0, -4], { face: -1, h: 1.7 }),
      // turn the cut-out on the beat without fading the whole man away
      fig({ ...ROMAN, seed: 7 }, [0.9, 0, -3.4], { pose: 'point', face: -1, show: keys([0, 1], [3.8, 0, 'hold']) }),
      fig({ ...ROMAN, seed: 7 }, [0.9, 0, -3.4], { pose: 'point', face: 1, show: keys([0, 0], [3.8, 1, 'hold'], [6.2, 0, 'hold']) }),
      fig({ ...ROMAN, seed: 7 }, [0.9, 0, -3.4], { pose: 'stand', face: -1, show: keys([0, 0], [6.2, 1, 'hold']) }),
    ],
    captions: [say(0.8, 7, 'The Romans know no name for an elephant. They call it a Lucanian cow, after the place they first saw one.')],
    sources: ['Pliny the Elder, Natural History 8.16', 'Varro, On the Latin Language 7.39-40', 'Lucretius 5.1302'],
  }),
];
