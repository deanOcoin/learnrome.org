import { army, aside, dolly, fig, fx, k, keys, pushIn, say, stage } from '../../../stage/dsl';
import type { CastSpec, Scene } from '../../../stage/script';
import { audience, ground, hill, KING, rod, ROMAN, SCREEN } from './shadow';

/**
 * how it ended, and what is under it. the king vanishes the way a shadow-play puppet leaves the
 * screen: drawn back toward the lamp, growing, going soft and pale, gone. then the coda: what the
 * Palatine really holds, and the listeners in front of the screen again.
 */

const MOUND = fig({ kit: 'romulus-hill', seed: 19 }, [0, 0, -1.6], { h: 1.6, flat: true });

/**
 * the army drawn up on the Campus Martius, a block either side of the king: four deep, shoulder
 * to shoulder and close to the mound, so an upright phone holds both whole (two deep and further
 * out, its frame cut each block through the shields)
 */
const ranks = (pose: 'stand' | 'kneel'): CastSpec[] => [
  army(ROMAN, [-4.8, 0, -1.2], 12, { kind: 'stand', pose, rows: 4, gap: [0.8, 0.9], seed: 11, jitter: 0.15, variants: [ROMAN, { kit: 'hoplite', seed: 5 }, { kit: 'hoplite', seed: 6 }] }),
  army(ROMAN, [4.8, 0, -1.2], 12, { kind: 'stand', pose, rows: 4, gap: [0.8, 0.9], seed: 12, jitter: 0.15, face: -1, variants: [ROMAN, { kit: 'hoplite', seed: 7 }, { kit: 'hoplite', seed: 10 }] }),
];

export const STORM: readonly Scene[] = [
  // the review on the Campus Martius, the storm, and the puppet drawn back into the light
  stage('storm', 15.4, {
    chapter: 'The storm',
    set: { ...SCREEN, weather: { kind: 'rain', amount: [k(0, 0), k(5.5, 0), k(8.6, 0.85, 'in')] } },
    camera: { ...pushIn({ pos: [0, 1.6, 12], look: [0, 1.9, -2], t1: 15.4, by: 0.06, fov: 36 }), keep: [13.6, 6], shake: [k(0, 0), k(8.4, 0), k(8.7, 0.35), k(9.6, 0, 'out')] },
    cast: [
      hill(-140, { seed: 23 }),
      hill(160, { seed: 24, face: -1, far: 380 }),
      MOUND,
      // held back toward the lamp, the king grows, goes soft and pale, and is gone
      fig(KING, keys([0, [0, 1.02, -1.5]], [8.6, [0, 1.02, -1.5]], [12.6, [0, -26, -120], 'in']), {
        grow: keys([0, 1], [8.6, 1], [12.6, 30, 'in']),
        show: [k(0, 1), k(10.4, 1), k(12.6, 0, 'in')],
        pose: keys([0, 'stand'], [4, 'raise'], [6.4, 'stand']),
      }),
      // and his rod, drawn back with him: the pin at his back keeps its place on him as he grows
      rod(keys([0, [-0.12, 2.1, -1.52]], [8.6, [-0.12, 2.1, -1.52]], [12.6, [-3.6, 6.4, -120.02], 'in']), -14, 3.4, {
        grow: keys([0, 1], [8.6, 1], [12.6, 30, 'in']),
        show: [k(0, 1), k(10.4, 1), k(12.6, 0, 'in')],
      }),
      ...ranks('stand'),
      ...ground('grass', -2.6, 0, 41),
    ],
    fx: [
      fx('lightning', [9, 0, -60], { height: 60, every: 2.6, strength: 0.9 }, { from: 6.2 }),
      fx('flash', [0, 0, 0], { screen: true, strength: 1.1, decay: 0.9 }, { from: 8.6 }),
      // the cloud so thick no one can see: it boils up round the mound as he goes
      fx('smoke', [0, 0.6, -0.9], { size: 2.6, rise: 1.1, wind: 0.25, amount: 0.95, height: 12, colour: 'puppet' }, { from: 7.8, to: 14 }),
    ],
    captions: [
      say(0.8, 7, 'Romulus has been king for thirty-seven years. As he inspects the army on the Campus Martius, a storm breaks.'),
      say(8.2, 7, "Thunder crashes. A cloud hides Romulus from every soldier on the field. When it clears, he's gone."),
    ],
    sources: ['Livy 1.16.1 and 1.21.6', 'Plutarch, Romulus 27.6-7', 'Ovid, Fasti 2.491-496'],
    still: 10.6,
  }),

  // the empty mound, the army on its knees, and the god he is said to have become, made of light
  stage('quirinus', 15.4, {
    into: { kind: 'dip', dur: 1.2 },
    set: SCREEN,
    camera: { ...pushIn({ pos: [0, 1.7, 12], look: [0, 2.6, -2], t1: 15.4, by: 0.08, fov: 36 }), keep: [13.6, 7] },
    cast: [
      hill(-140, { seed: 23 }),
      hill(160, { seed: 24, face: -1, far: 380 }),
      MOUND,
      ...ranks('kneel'),
      // the senators between the mound and the ranks, clear of both
      fig({ kit: 'senator', v: { age: 'old' }, seed: 3 }, [-1.8, 0, -0.6], { pose: 'raise' }),
      fig({ kit: 'senator', seed: 5 }, [-2.7, 0, -0.9], { pose: 'stand' }),
      fig({ kit: 'senator', seed: 6 }, [2.3, 0, -0.7], { face: -1, pose: 'stand' }),
      ...ground('grass', -2.6, 0, 41),
    ],
    fx: [fx('sign', [0, 9.5, -40], { art: 'general', size: 16, strength: 0.55, colour: 'screen-hot', glow: 0.8 }, { from: 2 })],
    captions: [
      say(0.8, 7, 'The gods took him, say the senators. Proculus Julius swears Romulus appeared to him as the god Quirinus.'),
      aside(8.2, 6.9, 'Livy suspects a few were already whispering that the senators themselves had torn the king apart.'),
    ],
    sources: ['Livy 1.16.2-8', 'Plutarch, Romulus 27.5-28.3', 'Ovid, Fasti 2.499-512'],
    still: 9,
  }),

  // the coda: the huts the Palatine really holds, and the camera draws back to the listeners
  stage('huts', 15.4, {
    chapter: 'What the Palatine shows',
    into: { kind: 'dip', dur: 1.4 },
    set: SCREEN,
    camera: { ...dolly({ from: [0.4, 2.1, 10.4], to: [0.2, 1.4, 12.6], look: [[0.4, 2.3, -2], [0.2, 1.45, -2]], t1: 15.4, fov: 34, ease: 'inOut' }), keep: [10, 4.4] },
    cast: [
      hill(-130, { seed: 27 }),
      hill(150, { seed: 28, face: -1, far: 400 }),
      fig({ kit: 'romulus-hut', pose: 'burn', seed: 7 }, [-9.5, 0, -16], { h: 4.4 }),
      fig({ kit: 'romulus-hut', pose: 'burn', seed: 8 }, [8.6, 0, -11], { h: 4.2 }),
      fig({ kit: 'romulus-hut', pose: 'burn', seed: 5 }, [-3.4, 0, -2.2], { h: 4.4 }),
      fig({ kit: 'romulus-hut', pose: 'burn', seed: 6 }, [3.8, 0, -2.8], { h: 4 }),
      fig({ kit: 'woman', seed: 8 }, [-0.6, 0, -1.2], { face: -1 }),
      fig({ kit: 'child', seed: 5 }, [0.3, 0, -1.1], { h: 1.2, face: -1 }),
      fig({ kit: 'sheep', seed: 4 }, [6.6, 0, -1.4], { face: -1 }),
      fig({ kit: 'sheep', seed: 5 }, [7.8, 0, -1.8], { face: -1 }),
      ...ground('rock', -2.6, 0, 43, true),
      ...audience([0.2, -1.25, 9.6], 3),
    ],
    fx: [
      fx('smoke', [-3.4, 4.3, -2.3], { size: 0.6, rise: 0.7, wind: 0.35, amount: 0.3, height: 12 }),
      fx('smoke', [3.8, 3.9, -2.9], { size: 0.6, rise: 0.7, wind: 0.35, amount: 0.3, height: 12 }),
    ],
    captions: [
      say(0.8, 6.9, 'On the Palatine we find the holes left by the posts of huts. The oldest date to about 1000 BCE.'),
      say(8.1, 7, "Romans called one of the thatched huts there Romulus's own. For centuries they repaired it just as it was."),
    ],
    sources: ['T. J. Cornell, The Beginnings of Rome (1995), ch. 3', 'Dionysius of Halicarnassus 1.79.11', 'Vitruvius 2.1.5'],
    still: 14.2,
  }),

  // the last Romulus's gold coin held up to the lamp: the beardless boy in his pearl diadem, as the
  // roster draws him, so the caption's boy is the face on the coin
  stage('name', 8.6, {
    into: { kind: 'fade', dur: 1.2 },
    set: SCREEN,
    camera: { ...pushIn({ pos: [0, 1.5, 8], look: [0, 1.5, -2], t1: 8.6, by: 0.06, fov: 34 }), keep: [3.4, 3.4] },
    cast: [
      fig({ kit: 'coin', v: { beard: 'none', hair: 'short', crown: 'pearls', age: 'young', face: 'round', metal: 'gold' } }, [0, 1.62, -2], { h: 2, flat: true, motion: { kind: 'float', speed: 0.12, amount: 0.05 } }),
      // a puppet too, held up on its stick
      rod([0.02, 0.66, -2.01], 4, 3, { motion: { kind: 'float', speed: 0.12, amount: 0.05 } }),
    ],
    fx: [fx('glow', [0, 1.62, -2.4], { size: 6, colour: 'screen-hot', strength: 0.6, flicker: 0.15 })],
    captions: [say(0.8, 7, "There's another Romulus to come. In 476 a boy with that name is the last emperor in the west.")],
    sources: ['Jordanes, Romana 344', 'Anonymus Valesianus 8.37-38', 'Procopius, Wars 5.1.2-8'],
  }),
];

