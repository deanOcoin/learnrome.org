import { dolly, fadeIn, fadeOut, fig, fx, k, keys, pushIn, say, stage } from '../../../stage/dsl';
import type { CastSpec, Scene } from '../../../stage/script';
import { audience, ground, hill, rod, SCREEN } from './shadow';

/**
 * the legend's opening, as a shadow play by lamplight: the listeners in front of the screen, the
 * twins on the flood, the she-wolf and the woodpecker, and the herdsman who takes them home.
 */

/** the river in flood: rows of waves rolling, one in front of the basket and one behind; three
 * drawings to a row, repeated, so the rolling sheets stay few */
function flood(z: number, x0: number, n: number, seed: number, face: 1 | -1 = 1): CastSpec[] {
  // a wave drawing is six times as wide as it is tall and tiles at its own width: spaced wider,
  // the gaps between them showed as square cut ends in the water
  const w = 6 * 1.1;
  return Array.from({ length: n }, (_, i) => fig({ kit: 'wave', seed: seed + (i % 3) }, [x0 + i * w, -0.55, z], { pose: 'roll', h: 1.1, face, flat: true }));
}

// the fig tree by the river, the ficus Ruminalis the Romans still pointed out at the Lupercal
const FIG_TREE = fig('tree-olive', [-2.8, 0, -1.6], { h: 4.6, pose: 'sway', flat: true });

export const OPENING: readonly Scene[] = [
  // the hook: the listeners' heads against the lit cloth, and on it the she-wolf and the twins
  stage('firelight', 14.4, {
    chapter: 'The twins',
    set: SCREEN,
    camera: { ...pushIn({ pos: [0, 1.35, 9.6], look: [0, 1.4, -2], t1: 14.4, by: 0.06, fov: 34 }), keep: [7, 3.6] },
    cast: [
      hill(150, { seed: 3 }),
      hill(-170, { seed: 5, face: -1, far: 380 }),
      FIG_TREE,
      // the twins stir under her (the drawing's walk is their wriggling; she stands still)
      fig({ kit: 'wolf', v: { twins: true }, pose: 'walk' }, [0.3, 0, -0.8], { h: 1.9, flat: true }),
      rod([1.05, 1.18, -0.82], 18, 1.8),
      fig('reeds', [3.4, 0, -0.6], { h: 1.7, pose: 'sway', flat: true }),
      fig('reeds', [-5.2, 0, -0.4], { h: 1.4, pose: 'sway', face: -1, flat: true }),
      ...ground('bank', -2.6, 0, 2, true),
      ...audience([0.4, -1.66, 4.6], 2),
    ],
    captions: [
      say(0.9, 6.1, 'In the story Romans told, their city began with a she-wolf and the twin sons of Mars.'),
      say(7.4, 6.9, "Livy writes seven centuries later. He won't vouch for these stories or dismiss them either."),
    ],
    sources: ['Livy, preface 6-7 and 1.4', 'Plutarch, Romulus 3-4'],
    still: 4.5,
  }),

  // the flood: the basket rides the high water past the reeds
  stage('adrift', 9.4, {
    set: { ...SCREEN, weather: { kind: 'rain', amount: 0.35 } },
    camera: { ...dolly({ from: [-5.1, 1.35, 9], to: [2.6, 1.4, 8.8], look: [[-5.1, 0.9, -2], [2.6, 0.96, -2]], t1: 9.4, fov: 34, ease: 'linear' }), keep: [6, 3.4] },
    cast: [
      hill(-90, { seed: 7 }),
      hill(200, { seed: 8, face: -1, far: 360 }),
      fig('tree-olive', [8.4, 0, -2.4], { h: 4.4, pose: 'sway', flat: true }),
      ...flood(-1.3, -24, 8, 11, -1),
      fig({ kit: 'romulus-basket', pose: 'cry' }, [k(0, [-6.4, 0.05, -0.4]), k(9.4, [3.4, 0.12, -0.4], 'linear')], { h: 1, motion: { kind: 'float', speed: 0.45, amount: 0.07 }, turn: [k(0, -3), k(3.2, 3, 'inOut'), k(6.4, -2, 'inOut'), k(9.4, 2, 'inOut')], flat: true }),
      ...flood(0.35, -28, 9, 21),
      // the water under the front waves, so the screen's foot is dark
      ...ground('water', 0.9, 0, 5, false, -0.3),
      ...ground('bank', -3.4, 0, 6),
    ],
    captions: [
      say(0.9, 7, "Amulius has seized the throne of Alba Longa. He sends his niece's newborn twins adrift on the flooded Tiber."),
    ],
    sources: ['Livy 1.3.10-1.4.5', 'Plutarch, Romulus 3.2-3.5', 'Dionysius of Halicarnassus 1.79'],
  }),

  // the she-wolf comes down to drink; the puppet is changed for the one with the twins at her teats
  stage('she-wolf', 14, {
    into: { kind: 'dip', dur: 1 },
    set: SCREEN,
    camera: { ...pushIn({ pos: [-0.6, 1.35, 9], look: [-0.6, 1.35, -2], t1: 14, by: 0.14, fov: 34 }), keep: [7, 3.6] },
    cast: [
      hill(110, { seed: 3 }),
      FIG_TREE,
      // the basket is drawn with the babies in it, so it goes as the twins appear under her
      fig({ kit: 'romulus-basket' }, [-4.25, 0.02, -1], { h: 0.7, turn: -4, show: [k(0, 1), ...fadeOut(4.7, 0.5)], flat: true }),
      fig('wolf', keys([0, [6.2, 0, -0.8]], [4.4, [0.4, 0, -0.8], 'out']), { h: 1.9, face: -1, pose: keys([0, 'walk'], [4.4, 'stand']), motion: { kind: 'walk', speed: 1.35 }, show: [k(0, 1), ...fadeOut(5.2, 0.5)], flat: true }),
      fig({ kit: 'wolf', v: { twins: true } }, [0.4, 0, -0.8], { h: 1.9, face: -1, show: fadeIn(4.7, 0.5), flat: true }),
      // the woodpecker flies in with a morsel and settles beside them
      // cut large, as a shadow player's birds are: at 0.6 m it was a speck on its stick
      fig({ kit: 'romulus-woodpecker', pose: 'fly' }, keys([7.2, [-9, 4.6, -0.6]], [11, [-0.9, 1.7, -0.6], 'out'], [14, [-0.6, 1.85, -0.6], 'inOut']), {
        h: 0.9,
        show: [k(0, 0), k(7.2, 0), k(7.3, 1)],
        flat: true,
      }),
      // the bird is a puppet on a stick, and the stick shows
      rod(keys([7.2, [-9.05, 4.56, -0.62]], [11, [-0.95, 1.66, -0.62], 'out'], [14, [-0.65, 1.81, -0.62], 'inOut']), -16, 5, { show: [k(0, 0), k(7.2, 0), k(7.3, 1)] }),
      fig('reeds', [4.8, 0, -0.5], { h: 1.6, pose: 'sway', flat: true }),
      ...ground('bank', -2.6, 0, 8),
    ],
    fx: [fx('ripples', [-6, 0, -3], { size: 3, every: 2 })],
    captions: [
      say(0.8, 6.9, 'A she-wolf comes down from the hills for a drink. She hears the babies cry and nurses them.'),
      say(8.1, 5.7, 'Plutarch adds that a woodpecker, the bird of Mars, brings them food.'),
    ],
    sources: ['Livy 1.4.6', 'Plutarch, Romulus 4.2', 'Ovid, Fasti 3.53-54'],
    still: 12,
  }),

  // the herdsman takes them home, and the boys grow up into the men who will found a city
  stage('herdsman', 15, {
    into: { kind: 'dip', dur: 1 },
    set: SCREEN,
    camera: { ...dolly({ from: [-1.6, 1.4, 9.6], to: [0.8, 1.45, 9.2], look: [[-1.4, 1.45, -2], [0.9, 1.5, -2]], t1: 15, fov: 35 }), keep: [7.5, 3.8] },
    cast: [
      hill(-110, { seed: 11 }),
      hill(180, { seed: 12, face: -1, far: 360 }),
      fig({ kit: 'romulus-hut', pose: 'burn' }, [3.6, 0, -2], { h: 4.4, flat: true }),
      fig({ kit: 'woman', v: { veil: true }, seed: 6 }, [0.9, 0, -1.2], { face: -1, show: [k(0, 1), ...fadeOut(7.6, 0.5)] }),
      fig({ kit: 'sheep', seed: 1 }, [-3.4, 0, -1.4], { pose: 'walk', motion: { kind: 'walk', speed: 0.25 } }),
      fig({ kit: 'sheep', seed: 2 }, [-5.2, 0, -0.9], { face: -1 }),
      // Faustulus carries the babies home in their basket; then they are grown, herdsmen of their own
      fig({ kit: 'philosopher', seed: 5 }, keys([0, [-6.2, 0, -0.6]], [6.6, [-0.2, 0, -0.6], 'out']), { pose: keys([0, 'walk'], [6.6, 'stand']), motion: { kind: 'walk', speed: 0.9 }, show: [k(0, 1), ...fadeOut(7.6, 0.5)] }),
      fig({ kit: 'romulus-basket', pose: 'cry' }, keys([0, [-5.62, 0.82, -0.45]], [6.6, [0.38, 0.82, -0.45], 'out']), { h: 0.62, motion: { kind: 'float', speed: 0.9, amount: 0.03 }, show: [k(0, 1), ...fadeOut(7.6, 0.5)], flat: true }),
      fig({ kit: 'citizen', seed: 4 }, [-0.6, 0, -0.3], { pose: 'stand', show: fadeIn(7.4, 0.6) }),
      fig({ kit: 'citizen', seed: 9 }, [-2.1, 0, -0.2], { pose: 'point', show: fadeIn(7.6, 0.6) }),
      ...ground('grass', -2.6, 0, 13),
    ],
    captions: [
      say(0.8, 6.8, "Faustulus, the king's herdsman, finds the boys. He carries them home to his wife Larentia."),
      say(8, 6.7, "Grown up, they learn who they are, kill Amulius and restore their grandfather to Alba's throne."),
    ],
    sources: ['Livy 1.4.6-1.6.2', 'Plutarch, Romulus 6-8'],
    still: 11,
  }),
];
