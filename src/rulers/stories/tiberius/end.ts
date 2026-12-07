import { card, fig, fx, k, keys, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene } from '../../../stage/script';
import { capri, drift, ground, moon, SCREEN, torch, waves } from './screen';

/**
 * how it ended: the treason trials, the death at Misenum as Tacitus tells it (the lamp in the
 * window goes out; nothing else is shown), and what Rome shouted, with the treasury he left.
 */

const GUARD: ArtRef = { kit: 'legionary', v: { shield: 'sienna' } };
const GAIUS: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', age: 'young', beard: 'none', seat: 'none' }, seed: 9 };
const MACRO: ArtRef = { kit: 'general', v: { helmet: true, beard: 'none' }, seed: 37 };

/** someone walking left across the screen from x0 to x1 over the scene */
const across = (art: ArtRef, x0: number, x1: number, z: number, t1: number) =>
  fig(art, keys([0, [x0, 0, z]], [t1, [x1, 0, z], 'linear']), { pose: 'walk', face: -1, motion: { kind: 'walk', speed: Math.abs(x1 - x0) / t1 } });

const VILLA_TORCHES = [torch([-3.4, 0, -1.6], 3), torch([4.4, 0, -1.9], 4)];

export const END: readonly Scene[] = [
  stage('trials', 13.8, {
    chapter: 'Treason',
    into: { kind: 'dip', dur: 0.9 },
    set: SCREEN,
    // a little to the right and a little wider on a phone, so the accuser and his heap of coin
    // stay in an upright view while the guards lead their man off to the left
    camera: drift([1.9, 1.4, -2], [0.7, 1.4, -2], 13.8, { keep: [8.6, 3.6] }),
    cast: [
      fig('curia', [10, -13, -90], { h: 40 }),
      // the accused led off between two of the guard, from under the accuser's finger
      across({ ...GUARD, seed: 61 }, 1.3, -4.7, -1.05, 13.8),
      across({ kit: 'senator', v: { age: 'old' }, seed: 64 }, 2.2, -3.8, -1.1, 13.8),
      across({ ...GUARD, seed: 62 }, 3.0, -3, -1.15, 13.8),
      // the man who brought the charge, and his share at his back
      fig({ kit: 'citizen', seed: 12 }, [3.6, 0, -1], { pose: 'point', face: -1 }),
      fig('coin-pile', [4.35, 0, -0.95], { h: 0.6 }),
      ...ground('floor', -2.6, 10),
    ],
    captions: [
      say(0.8, 6.6, 'The treason law now reaches words and verses, and accusers keep a quarter of the condemned man’s estate.'),
      say(7.7, 6, 'Suetonius says not a day passes without an execution. Historians count the victims in dozens.'),
    ],
    sources: ['Tacitus, Annals 1.72-74, 4.20, 4.30, 4.34-35 and 6.19', 'Suetonius, Tiberius 58 and 61', 'Cassius Dio 58.14-16'],
    still: 6,
  }),

  stage('misenum', 15.4, {
    chapter: 'Misenum',
    into: { kind: 'dip', dur: 1 },
    set: SCREEN,
    camera: drift([0.6, 1.5, -2], [0.2, 1.55, -2], 15.4),
    cast: [
      // across the bay, Capri, its lighthouse thrown down by an earthquake days before
      capri([-62, -36, -260], 74, { face: -1, tower: 'fallen', lit: false, burn: false }),
      fig({ kit: 'villa', seed: 5 }, [2.4, 0, -2.2], { h: 2.9, flat: true }),
      fig(GAIUS, [-1.3, 0, -1.2], { face: 1 }),
      // Macro goes in to the old man, and the lamp goes out after him
      fig(MACRO, keys([0, [-2.3, 0, -1.3]], [8.8, [-2.3, 0, -1.3]], [11, [0.7, 0, -1.3], 'linear']), {
        face: 1,
        pose: keys([0, 'stand'], [8.8, 'walk']),
        motion: { kind: 'walk', speed: 1.35 },
        show: [k(0, 1), k(10.4, 1), k(11.1, 0)],
        to: 11.2,
      }),
      ...VILLA_TORCHES.map((t) => t[0]),
      moon([-7, 8.4, -30], 2.4),
      ...waves(-0.9, -0.32, 0.6, -16, 9, 9),
      ...ground('rock', -2.6, 11),
    ],
    fx: [
      // the lamp in his window, until it goes out
      fx('glow', [1.7, 0.95, -2.1], { size: 0.9, colour: 'fire', strength: 1.1, flicker: 0.25 }, { to: 11.6 }),
      ...VILLA_TORCHES.map((t) => t[1]),
    ],
    captions: [
      title(0.6, 3.4, 'Misenum, March 37'),
      say(1.2, 6.8, 'He is seventy-seven. At Misenum his breath stops, and the court begins to hail Gaius, Caligula, as emperor.'),
      say(8.3, 6.8, 'Then he wakes and asks for food, Tacitus says, and the prefect Macro has him smothered under his bedclothes.'),
    ],
    sources: ['Tacitus, Annals 6.50', 'Suetonius, Tiberius 72-74', 'Cassius Dio 58.28'],
    still: 12,
  }),

  card('treasury', 13.4, {
    into: { kind: 'fade', dur: 1.2 },
    set: SCREEN,
    card: {
      // his silver denarius, laureate, as the rulers list draws him
      emblem: { kit: 'coin', v: { beard: 'none', hair: 'short', crown: 'laurel', nose: 'straight', age: 'old', face: 'lean', metal: 'silver' } },
      figure: {
        value: '2,700 million',
        label: 'sesterces left in the treasury, Suetonius says',
        note: 'Caligula spent it within the year.',
      },
    },
    captions: [
      say(0.8, 5.6, 'In Rome, Suetonius says, people run through the streets shouting: Tiberius to the Tiber!'),
      say(6.6, 6.7, 'He leaves quiet frontiers and a full treasury. Most of what we know of him comes from men who hated him.'),
    ],
    sources: ['Suetonius, Tiberius 75', 'Suetonius, Caligula 37.3', 'Cassius Dio 59.2.6', 'Tacitus, Annals 6.51'],
  }),
];
