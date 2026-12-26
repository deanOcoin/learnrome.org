import { crowd, fig, globe, k, keys, pushIn, say, stage, title, view } from '../../../stage/dsl';
import type { Scene, SetSpec, Vec2 } from '../../../stage/script';
import { people } from './look';

// the victor in a performer's long robe and cloak, to stand out from the judges' white
const VICTOR = { kit: 'emperor', v: { dress: 'robe', crown: 'none', beard: 'stubble', age: 'young', seat: 'none' }, seed: 54 } as const;

/**
 * 66 to 67: the tour of the games on the globe, the ten-horse chariot at Olympia in first person
 * until it throws him, and the crown he is given anyway.
 */

const ROME: Vec2 = [12.48, 41.9];
const BENEVENTUM: Vec2 = [14.77, 41.13];
const BRUNDISIUM: Vec2 = [17.94, 40.64];
const CORCYRA: Vec2 = [19.92, 39.62];
const OLYMPIA: Vec2 = [21.63, 37.64];
const DELPHI: Vec2 = [22.5, 38.48];
const NEMEA: Vec2 = [22.71, 37.81];
const ISTHMIA: Vec2 = [22.99, 37.92];

const OLYMPIA_SET: SetSpec = {
  sky: { preset: 'afternoon', sun: { az: 25, el: 18 }, clouds: 0.2 },
  ground: { kind: 'dry' },
  fog: { density: 0.28 },
  weather: { kind: 'dust', amount: 0.45 },
  far: [
    { kind: 'hills', z: -500, h: 80, seed: 12 },
    { kind: 'mountains', z: -2600, h: 700, seed: 5 },
  ],
  light: { from: 'right', strength: 1.1 },
};

// the fall: down the straight at a gallop, then thrown sideways out of the car, the sky wheeling
const FALL = 8.4;

export const GREECE: readonly Scene[] = [
  globe('greece', 15.4, {
    chapter: 'Every prize in Greece',
    year: [k(0, 66), k(8, 67)],
    roman: 'nero-greece-66ce',
    shots: [k(0, { at: [15.5, 41.2], d: 0.34 }), k(6, { at: [20, 39.4], d: 0.28 }, 'inOut'), k(15.4, { at: [22.3, 37.95], d: 0.18 }, 'inOut')],
    routes: [
      { id: 'voyage', path: [ROME, BENEVENTUM, BRUNDISIUM, CORCYRA, [20.9, 38.4], OLYMPIA], from: 0.8, to: 6.6, ink: 'rome' },
      { id: 'games', path: [OLYMPIA, DELPHI, NEMEA, ISTHMIA], from: 7.2, to: 12.4, ink: 'rome' },
    ],
    marks: [
      { id: 'olympia', at: OLYMPIA, text: 'Olympia', glyph: 'crown', from: 6.4 },
      { id: 'delphi', at: DELPHI, text: 'Delphi', glyph: 'crown', from: 8.8 },
      { id: 'nemea', at: NEMEA, text: 'Nemea', glyph: 'crown', from: 10.6 },
      { id: 'isthmia', at: ISTHMIA, text: 'Isthmia', glyph: 'crown', from: 12 },
    ],
    lit: [{ target: { region: 'achaea' }, from: 1.5, ink: 'rome', pulse: true }],
    names: 'story',
    captions: [
      say(0.6, 7, 'In 66 Nero sails for Greece to compete at all the great games. He brings men trained to applaud.'),
      say(8, 7, 'To let him compete in all four great festivals, the Greeks hold them in a single year.'),
    ],
    sources: ['Suetonius, Nero 19-25', 'Cassius Dio 63.8-21'],
  }),

  stage('olympia', 12, {
    into: { kind: 'dip', dur: 0.8 },
    set: OLYMPIA_SET,
    // first person in the car: the team's necks and the reins ahead, the crowd going by
    camera: {
      keys: [
        k(0, view([0, 2.3, 40], [0, 2.1, 0], 50)),
        k(FALL, view([0.2, 2.3, -6], [0.4, 2.1, -46], 50), 'linear'),
        k(FALL + 0.8, view([1.5, 1.5, -9.4], [9, 3.6, -44], 54, -34), 'in'),
        k(FALL + 1.6, view([2.3, 0.75, -10.4], [14, 9, -38], 56, -42), 'out'),
        k(12, view([2.3, 0.75, -10.6], [14, 9.6, -38], 56, -42), 'linear'),
      ],
      rig: { kind: 'gallop', amount: 1, hold: [{ kit: 'hold-reins', pose: 'gallop' }] },
      shake: keys<number>([0, 0.15], [FALL, 0.2], [FALL + 0.6, 0.9], [FALL + 2, 0.15], [12, 0]),
    },
    cast: [
      // the chariots ahead of him, the hippodrome's banks of spectators either side
      fig({ kit: 'chariot', v: { kind: 'racing' }, seed: 11 }, keys([0, [-2.5, 0, 22]], [12, [-3, 0, -58]]), { pose: 'gallop', motion: { kind: 'gallop', speed: 6.6 } }),
      fig({ kit: 'chariot', v: { kind: 'racing' }, seed: 12 }, keys([0, [3, 0, 12]], [12, [3.5, 0, -64]]), { pose: 'gallop', face: -1, motion: { kind: 'gallop', speed: 6.3 } }),
      crowd('crowd-person', [-11, 0, 8], 30, { cheer: true, spread: 1.5, seed: 21, variants: people(8, 100) }),
      crowd('crowd-person', [-11, 0, -22], 30, { cheer: true, spread: 1.5, seed: 22, variants: people(8, 110) }),
      crowd('crowd-person', [11, 0, 0], 30, { cheer: true, spread: 1.5, seed: 23, variants: people(8, 120) }),
      crowd('crowd-person', [11, 0, -30], 30, { cheer: true, spread: 1.5, seed: 24, variants: people(8, 130) }),
      fig('tree-olive', [-17, 0, -6], { h: 7 }),
      fig('tree-olive', [16, 0, -40], { h: 7, face: -1 }),
      fig('tree-pine', [-20, 0, -52], { h: 14 }),
    ],
    captions: [
      title(0.6, 3.2, 'Olympia, 67'),
      say(1, 7, 'At Olympia he drives ten horses. He falls out of the chariot. They help him back in. He never finishes.'),
    ],
    still: 5,
    sources: ['Suetonius, Nero 24', 'Cassius Dio 63.14'],
  }),

  // the beat after the fall: the judges crowning the man who didn't finish
  stage('crowned', 15, {
    into: { kind: 'dip', dur: 0.8, colour: 'yellow-ochre' },
    set: OLYMPIA_SET,
    camera: { ...pushIn({ pos: [0.6, 1.55, 5.4], look: [0.6, 1.8, -4], t1: 15, by: 0.12, fov: 34 }), keep: [5.6, 3.6] },
    cast: [
      fig({ kit: 'temple-greek' }, [-16, 0, -64], { h: 20 }),
      crowd('crowd-person', [0.5, 0, -15], 24, { cheer: true, spread: 1.7, seed: 41, variants: people(8, 140) }),
      fig({ kit: 'nero-greens', seed: 54 }, [6.2, 0, -9.5], { pose: 'stand', face: -1 }),
      // only the laurel changes on the beat. fading both drawings would lose the man and his shadow
      fig(VICTOR, [-0.4, 0, -3.6], { show: [k(0, 1), k(4.4, 0, 'hold')] }),
      fig({ ...VICTOR, v: { ...VICTOR.v, crown: 'laurel' } }, [-0.4, 0, -3.6], { show: [k(0, 0), k(4.4, 1, 'hold')] }),
      fig({ kit: 'priest', seed: 4 }, [1.4, 0, -3.9], { face: -1, pose: keys<string>([0, 'stand'], [3.2, 'raise'], [5.2, 'stand']) }),
      fig({ kit: 'priest', seed: 6 }, [2.6, 0, -4.6], { face: -1 }),
    ],
    captions: [
      say(0.8, 6.7, 'The judges crown him all the same. Dio counts 1,808 crowns by the end of the tour.'),
      say(7.9, 7, 'At the Isthmus he declares Greece free of taxes and governors. With a golden tool he begins a canal.'),
    ],
    still: 7,
    sources: ['Suetonius, Nero 19, 24 and 25', 'Cassius Dio 63.11-21', 'the inscription from Akraiphia (IG VII 2713)'],
  }),
];
