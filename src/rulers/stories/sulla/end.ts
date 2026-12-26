import { army, crowd, dolly, fig, fx, keys, pushIn, quote, say, stage, title } from '../../../stage/dsl';
import type { CastSpec, Scene } from '../../../stage/script';
import { board, felix, lictor, people, SULLA_SEATED, SULLA_TOGA } from './kit';

/**
 * the dictatorship, the day he gave it up, the villa at Puteoli where he wrote his memoirs to the
 * last, and the tomb with the epitaph he wrote himself, a bare board from the lists beside it.
 */

// twelve lictors either side of the tribunal, in two files that open toward us like a gate
const LICTORS: CastSpec[] = [
  ...Array.from({ length: 12 }, (_, i) => lictor([-1.9 - i * 0.62, 0, -6.2 + i * 0.52], 60 + i, 1)).flat(),
  ...Array.from({ length: 12 }, (_, i) => lictor([3.1 + i * 0.62, 0, -6.2 + i * 0.52], 80 + i, -1)).flat(),
];

// the same men walking away, dismissed
const LEAVING: CastSpec[] = Array.from({ length: 8 }, (_, i) => {
  const x0 = -6.4 - i * 1.15;
  const z = -9.2 - (i % 2) * 0.7;
  return [
    fig({ kit: 'citizen', seed: 60 + i }, keys([0, [x0, 0, z]], [15.2, [x0 - 6.1, 0, z]]), { pose: 'walk', face: -1, motion: { kind: 'walk', speed: 0.4 } }),
    fig('fasces', keys([0, [x0 - 0.16, 0.72, z + 0.02]], [15.2, [x0 - 6.26, 0.72, z + 0.02]]), { h: 0.95, face: -1 }),
  ];
}).flat();

export const END: readonly Scene[] = [
  stage('dictator', 14.6, {
    into: { kind: 'dip' },
    still: 10.5,
    set: {
      sky: { preset: 'afternoon', sun: { az: -30, el: 18 }, clouds: 0.3 },
      ground: { kind: 'stone' },
      fog: { density: 0.26 },
      far: [{ kind: 'city', z: -650, h: 70, v: { city: 'generic' }, seed: 5 }],
      light: { from: 'left' },
    },
    camera: { ...pushIn({ pos: [0.6, 1.0, 4.6], look: [0.6, 2.6, -8], t1: 14.6, by: 0.16, fov: 40 }), keep: [10, 5.5] },
    cast: [
      fig('curia', [0.6, 0, -30], { h: 17, flat: true }),
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [-20, 0, -40], { h: 19 }),
      ...felix([11.5, 0, -20], 1),
      // the dictator on his tribunal, the senate he doubled ranked behind him
      fig('sulla-dais', [0.6, 0, -7.2], { h: 1.2 }),
      fig(SULLA_SEATED, [0.7, 1.2, -7.2], { pose: 'sit', face: 1 }),
      ...LICTORS,
      army({ kit: 'senator', seed: 20 }, [0.6, 0, -13], 22, { kind: 'stand', rows: 2, gap: [1.0, 1.4], pose: 'stand', variants: [1, 2, 3, 4, 5, 6].map((s) => ({ kit: 'senator', seed: 20 + s })), seed: 41 }),
    ],
    captions: [
      say(0.8, 6.6, "Twenty-four lictors walk ahead of Sulla. By law he's Rome's first dictator in 120 years, with no time limit."),
      say(7.6, 6.8, "He doubles the senate and curbs the tribunes' power. Governors can't lead armies out of their provinces."),
    ],
    // the rule on governors is the lex Cornelia de maiestate, as Cicero cites it
    sources: ['Appian, Civil Wars 1.98-103', 'Plutarch, Sulla 33', 'Livy, Periochae 89', 'Cicero, Against Piso 50'],
  }),

  stage('abdication', 15.2, {
    chapter: 'Laying it down',
    into: { kind: 'ink' },
    set: {
      sky: { preset: 'overcast', clouds: 0.6 },
      ground: { kind: 'stone' },
      fog: { density: 0.34 },
      far: [{ kind: 'city', z: -650, h: 70, v: { city: 'generic' }, seed: 5 }],
      light: { from: 'left', strength: 0.9 },
    },
    camera: { ...dolly({ from: [-5.4, 1.35, 6.4], to: [0.8, 1.4, 5.8], look: [[-5.2, 2.2, -8], [1.2, 2.3, -8]], t1: 15.2, fov: 40 }), keep: [10, 4.5] },
    cast: [
      fig('curia', [-2, 0, -36], { h: 18, flat: true }),
      fig('basilica', [26, 0, -46], { h: 20, face: -1 }),
      // the tribunal empty, the chair left on it
      fig('sulla-dais', [-8.5, 0, -12], { h: 1.2 }),
      fig('curule-chair', [-8.5, 1.2, -12], { h: 0.9 }),
      // the lictors sent away
      ...LEAVING,
      // a private man walking home, and a boy after him
      fig(SULLA_TOGA, keys([0, [-6.4, 0, -2.6]], [15.2, [2.3, 0, -2.6]]), { pose: 'walk', motion: { kind: 'walk', speed: 0.57 } }),
      fig({ kit: 'child', seed: 4 }, keys([0, [-8.4, 0, -2.0]], [15.2, [0.3, 0, -2.0]]), { pose: keys([0, 'walk'], [8, 'point'], [10, 'walk'], [12.6, 'point']), motion: { kind: 'walk', speed: 0.57 } }),
      crowd('crowd-person', [-2, 0, -13.5], 16, { spread: 1.3, seed: 12, variants: people(8, 70) }),
      // seeds that draw no woman in the accent palla: the print's one red stays Sulla's
      crowd('crowd-person', [8.5, 0, -11], 10, { spread: 1.2, seed: 14, variants: people(6, 100) }),
    ],
    captions: [
      say(0.8, 6.8, "In 79, says Appian, he resigns and sends his lictors away. He'll answer to anyone. Nobody challenges him."),
      say(7.8, 6.8, 'A boy follows him home, jeering. That boy, Sulla says, has made sure the next man keeps his power.'),
    ],
    sources: ['Appian, Civil Wars 1.103-104', 'Plutarch, Sulla 34'],
    still: 9,
  }),

  stage('puteoli', 14.8, {
    into: { kind: 'ink' },
    still: 10,
    set: {
      // the sun going down over the bay: the terrace and the man on it black against it
      sky: { preset: 'dusk', sun: { az: 12, el: 3 }, clouds: 0.3 },
      ground: { kind: 'stone', river: { at: -40, width: 60, along: 'z' } },
      fog: { density: 0.3 },
      far: [
        { kind: 'hills', z: -900, h: 90, seed: 3 },
        { kind: 'mountains', z: -3000, h: 700, seed: 2 },
      ],
      light: { from: 'right' },
    },
    camera: { ...pushIn({ pos: [-0.9, 1.2, 4.6], look: [0.9, 1.7, -20], t1: 14.8, by: 0.12, fov: 38 }), keep: [6, 3.4] },
    cast: [
      // his villa along the shore, an umbrella pine over the terrace
      fig('villa', [-17, 0, -30], { h: 9, face: 1 }),
      // far enough back that its crown, not just two bare trunks, comes into the picture
      fig('tree-pine', [-6.5, 0, -12], { h: 8.5 }),
      fig('tree-cypress', [9, 0, -14], { h: 9 }),
      // the old man on his terrace, writing the last book of his memoirs
      fig({ kit: 'senator', v: { seat: 'stool', age: 'old' }, seed: 17 }, [0, 0, -2.4], { pose: 'sit', face: 1 }),
      // the tablets open on his knees, under his hands
      fig({ kit: 'wax-tablet' }, [0.1, 0.66, -2.3], { h: 0.26 }),
      // a fishing boat rowing out on the bay
      fig('boat', [8.5, 0, -30], { h: 2.4, pose: 'row', motion: { kind: 'float', speed: 0.14, amount: 0.1 } }),
    ],
    fx: [fx('ripples', [8.5, 0, -30], { size: 4, every: 2.4 })],
    captions: [
      title(0.6, 3.4, 'Puteoli, 78 BCE'),
      // Appian puts the estate at Cumae, Plutarch and Valerius Maximus his last days at Puteoli: both on the bay
      say(0.8, 6.4, 'Sulla retires to a villa by the bay near Puteoli. He hunts and fishes and writes his memoirs.'),
      // Plutarch 37: he stops writing the twenty-second book two days before he dies
      say(7.6, 7.0, "He writes that seers foretold he'd die at the height of his luck. Two days before he dies he's still writing."),
    ],
    sources: ['Plutarch, Sulla 36-37', 'Appian, Civil Wars 1.104-105', 'Valerius Maximus 9.3.8'],
  }),

  stage('epitaph', 15.2, {
    into: { kind: 'fade', dur: 1.4 },
    still: 10.5,
    set: {
      sky: { preset: 'dusk', sun: { az: 38, el: 2 }, clouds: 0.45 },
      ground: { kind: 'grass' },
      fog: { density: 0.38 },
      far: [
        { kind: 'city', z: -700, h: 70, v: { city: 'generic' }, seed: 7 },
        { kind: 'hills', z: -2200, h: 200, seed: 5 },
      ],
      light: { from: 'right' },
    },
    camera: { ...pushIn({ pos: [-1.2, 1.7, 9.5], look: [0, 3, -6], t1: 15.2, by: 0.3, fov: 38 }), keep: [6, 5.5] },
    cast: [
      fig('sulla-tomb', [0, 0, -6], { h: 5.2 }),
      fig('tree-cypress', [-6, 0, -12], { h: 12 }),
      fig('tree-cypress', [6.8, 0, -14], { h: 13 }),
      fig('tree-pine', [-20, 0, -40], { h: 15 }),
      // the lists answered: one more board, bare, its names gone, leaning by the road
      board([-4.2, 0, -4.2], 2, { turn: 6, show: 0.92 }, 0),
    ],
    fx: [fx('light-shaft', [-8, 20, -10], { angle: 24, length: 26, width: 5, strength: 0.4, shafts: 3 })],
    captions: [
      quote(0.8, 6.8, 'No friend ever did him a kindness, and no enemy a wrong, that he did not repay in full.', 'his epitaph, which, they say, he wrote himself (Plutarch, Sulla 38)'),
      say(7.8, 6.8, "Sulla spared Caesar once. Later Caesar says Sulla didn't know his ABCs if he could give up the dictatorship."),
    ],
    sources: ['Plutarch, Sulla 38', 'Suetonius, Caesar 77'],
  }),
];
