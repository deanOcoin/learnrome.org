import { dolly, fadeIn, fig, k, keys, pushIn, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { arrive, file, garlands, leapers, NUMA, NUMA_LAMP, NUMA_VEILED, panel, some } from './altar';

/**
 * what the legend says he gave the gods: the nymph's counsel at night, the shield from the sky
 * and the priests who dance with it, Vesta's fire and its keepers, and the two new months.
 */

export const GODS: readonly Scene[] = [
  // Egeria's grove at night: the moon and stars cut in the stone, the spring out of its cave
  stage('egeria', 14.8, {
    chapter: 'The nymph and the shield',
    set: panel({ sky: { preset: 'night' } }),
    // the look point sits at the figures' depth, where relief draws its ground line, so the two stand
    // on it; aimed as before, and pushing in the same 1.5 m
    camera: { ...pushIn({ pos: [-0.5, 1.6, 6.2], look: [-0.41, 2.21, -4.4], t1: 14.8, by: 0.138, fov: 40 }), keep: [5.6, 4.35] },
    cast: [
      fig('numa-night', [5, -3, -70], { h: 40, flat: true }),
      fig('tree-cypress', [-9.4, 0, -12], { h: 10 }),
      fig('tree-cypress', [-6.4, 0, -16.5], { h: 12.5, face: -1 }),
      fig('tree-cypress', [9.2, 0, -13], { h: 11, face: -1 }),
      fig('tree-cypress', [12.2, 0, -17.5], { h: 12.5 }),
      fig({ kit: 'numa-grotto', pose: 'flow' }, [1.6, 0, -8.6], { h: 5.4 }),
      fig('reeds', [-1.9, 0, -5.6], { h: 1.1, pose: 'sway' }),
      // the nymph at her spring, and the king coming to her with his lamp
      fig({ kit: 'woman', seed: 6 }, [0.7, 0, -4.5], { face: -1, pose: keys([0, 'stand'], [8.2, 'point']) }),
      arrive(NUMA_LAMP, [-8.6, 0, -4.3], [-2.2, 0, -4.3], 0.4, 8),
    ],
    captions: [
      say(0.8, 6.6, 'At night, he says, he meets the nymph Egeria at her spring, and she teaches him the rites.'),
      say(7.8, 6.6, 'Livy says he only pretends, judging fear of the gods the surest way to tame a rough people.'),
    ],
    sources: ['Livy 1.19.4-5 and 1.21.3', 'Plutarch, Numa 4 and 8', 'Ovid, Metamorphoses 15.479-551'],
    still: 9,
  }),

  // the shield falls out of the dawn sky into the king's hands
  stage('ancile', 14, {
    set: panel({ far: [{ kind: 'hills', z: -320, h: 34, seed: 9 }] }),
    camera: {
      keys: [k(0, { pos: [0.2, 1.4, 7], look: [1.4, 4.2, -2], fov: 38 }), k(7, { pos: [0.3, 1.45, 6.6], look: [1.2, 1.75, -2], fov: 38 }, 'inOut'), k(14, { pos: [0.5, 1.5, 6.2], look: [1.1, 1.65, -2], fov: 38 }, 'inOut')],
      keep: [7, 5.5],
    },
    cast: [
      // the sun coming up behind the hills, as Ovid has it, the moment the shield falls
      fig('sun-disc', keys([0, [117, 12, -620]], [6.2, [117, 73, -620], 'out'], [14, [116, 75, -620]]), { h: 96, flat: true }),
      fig(NUMA_VEILED, [1.35, 0, -2], { pose: 'raise' }),
      fig({ kit: 'numa-ancile' }, keys([0, [2.3, 17, -2]], [6, [1.9, 2.5, -2], 'out'], [14, [1.9, 2.42, -2]]), { h: 0.95, flat: true, turn: keys([0, -70], [6, 6, 'out'], [14, 0]), show: fadeIn(0.3, 0.8) }),
      // the people who came out with him to wait for the sign
      fig({ kit: 'crowd-person', seed: 3 }, [-2.2, 0, -2.6], { pose: 'kneel' }),
      fig({ kit: 'crowd-person', seed: 8 }, [-3.3, 0, -2.9], { pose: 'raise' }),
      fig({ kit: 'crowd-person', seed: 13 }, [-4.4, 0, -2.4], { pose: 'kneel' }),
      fig({ kit: 'crowd-person', seed: 21 }, [-5.6, 0, -3.0], { pose: 'point' }),
      fig({ kit: 'crowd-person', seed: 5 }, [-6.6, 0, -2.6], { pose: 'kneel' }),
      fig({ kit: 'crowd-person', seed: 17 }, [-7.7, 0, -3.1], { pose: 'raise' }),
      fig({ kit: 'crowd-person', seed: 28 }, [5.4, 0, -3.1], { pose: 'raise', face: -1 }),
      fig({ kit: 'crowd-person', seed: 31 }, [6.5, 0, -2.7], { pose: 'kneel', face: -1 }),
    ],
    captions: [
      say(0.8, 6, 'One morning, the story goes, a bronze shield falls out of the sky into his hands.'),
      say(7.2, 6.4, 'It has come to keep the city safe, he tells the Romans, as long as it is kept safe itself.'),
    ],
    sources: ['Plutarch, Numa 13', 'Ovid, Fasti 3.259-392', 'Dionysius of Halicarnassus 2.71'],
    still: 7.8,
  }),

  // the twelve go by in procession, carried by the Salii, and the king can't tell which is which
  stage('copies', 14.6, {
    set: panel(),
    camera: { ...dolly({ from: [-5.4, 1.6, 7.6], to: [2.4, 1.65, 7.2], look: [[-5, 1.7, -1.6], [3.2, 1.75, -1.6]], t1: 14.6, fov: 36 }), keep: [5.6, 4.4] },
    cast: [
      ...garlands(-21, 6, 3.2, -7.5),
      // the twelve dance as they go, as the Salii did every March; a leap ripples down the file
      // every 2.4 s, and the still (10) falls between two of them, with every foot on the ground
      ...leapers(some('numa-salius', 12, 21), { x0: 0.2, z: -1.4, gap: 1.42, speed: 0.55, t1: 14.6, height: 0.28, ripple: 0.1 }),
      fig(NUMA, [7.6, 0, -3.3], { face: -1, pose: keys([0, 'stand'], [5.2, 'point'], [10.5, 'stand']) }),
      fig({ kit: 'crowd-person', seed: 40 }, [9.0, 0, -3.6], { face: -1 }),
      fig({ kit: 'crowd-person', seed: 44 }, [-12, 0, -3.4], { pose: 'cheer' }),
    ],
    captions: [
      say(0.8, 6.8, "Against thieves, he has a smith make eleven copies, so alike that Numa himself can't tell them apart."),
      say(8.0, 6.2, 'Every March the Salii, priests of Mars, carry all twelve round the city, leaping and singing.'),
    ],
    sources: ['Plutarch, Numa 13', 'Livy 1.20.4', 'Dionysius of Halicarnassus 2.70-71', 'Ovid, Fasti 3.377-392'],
    still: 10,
  }),

  // Vesta's round temple, and her priestesses walking to it
  stage('vestals', 14.2, {
    chapter: 'Forty-three years of peace',
    set: panel({ far: [{ kind: 'hills', z: -380, h: 30, seed: 5 }] }),
    // the look point at the Vestals' depth, so relief's ground line runs under their feet, and low
    // enough that they walk clear of the captions with the temple's roof still under the frame
    camera: { ...dolly({ from: [-3.2, 1.5, 8.6], to: [1.0, 1.65, 8.1], look: [[-2.59, 2.25, -2.6], [1.3, 2.42, -2.6]], t1: 14.2, fov: 42 }), keep: [5.75, 5.7] },
    cast: [
      fig('numa-vesta', [1.2, 0, -15], { h: 11 }),
      // the city's hearth, kept burning on an altar before her door
      fig('altar', [1.2, 0, -9.6], { pose: 'burn', h: 1.3 }),
      fig('tree-cypress', [-8.6, 0, -11], { h: 9.5 }),
      fig('tree-cypress', [10.5, 0, -12], { h: 11, face: -1 }),
      ...file(some('vestal', 6, 11), { x0: -2.6, z: -2.2, gap: 1.25, speed: 0.45 }),
      fig(NUMA_VEILED, [4.6, 0, -2.8], { face: -1 }),
    ],
    captions: [
      say(0.8, 6.6, "He builds Vesta a round temple for the city's hearth, and picks virgins to keep its fire alight."),
      say(7.8, 6, 'Each serves thirty years, Plutarch says: ten to learn, ten to do the rites, ten to teach.'),
    ],
    sources: ['Livy 1.20.3', 'Plutarch, Numa 9-11', 'Dionysius of Halicarnassus 2.64-69'],
    still: 9,
  }),

  // the calendar: a mason cuts the two new months into the stone
  stage('calendar', 14.2, {
    set: panel(),
    // the whole slab while the two months go in, then a slow drift along it to September
    camera: {
      keys: [
        k(0, { pos: [-0.6, 1.65, 7.2], look: [-0.6, 1.78, -2.5], fov: 38 }),
        k(7.2, { pos: [-0.4, 1.66, 6.8], look: [-0.4, 1.8, -2.5], fov: 38 }, 'inOut'),
        k(14.2, { pos: [1.7, 1.7, 5.3], look: [2.0, 1.9, -2.5], fov: 38 }, 'inOut'),
      ],
      keep: [9.6, 4.4],
    },
    cast: [
      fig({ kit: 'numa-fasti', v: { added: false } }, [0.6, 0, -2.5], { h: 3.1, flat: true }),
      fig({ kit: 'numa-fasti', v: { added: true } }, [0.6, 0, -2.49], { h: 3.1, flat: true, show: [k(0, 0), k(4.6, 0), k(7.4, 1, 'inOut')] }),
      // the mason keeps cutting; the king watches the new months go in and is left behind as the
      // camera walks on to September (nearer the slab, his pointing hand lingered at the frame's edge)
      fig({ kit: 'worker', seed: 7 }, [-3.75, 0, -2.1], { pose: 'work' }),
      fig(NUMA, [-5.4, 0, -2.3], { pose: keys([0, 'stand'], [5.2, 'point']) }),
    ],
    captions: [
      say(0.8, 6.6, "Romulus's year, the story goes, has ten months. Numa adds two: January, for Janus, and February."),
      say(7.8, 6, "The old names stay put. That's why September, named for seven, is the ninth month in ours."),
    ],
    sources: ['Plutarch, Numa 18-19', 'Ovid, Fasti 1.27-44', 'Macrobius, Saturnalia 1.13', 'Censorinus, The Birthday 20', 'Livy 1.19.6'],
    still: 10,
  }),
];
