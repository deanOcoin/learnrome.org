import { fig, fx, k, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { AURELIAN, land } from './look';

/**
 * 274: the temple of the Unconquered Sun, built with the spoils of Palmyra, and the god on the
 * coins in the same crown of rays as the emperor.
 */

export const SUN: readonly Scene[] = [
  stage('sol', 15, {
    chapter: 'The Unconquered Sun',
    into: { kind: 'turn', dur: 0.9 },
    set: land({ far: [{ kind: 'city', z: -300, h: 30, v: { city: 'rome' }, seed: 8 }] }, true),
    camera: { keys: [k(0, { pos: [0, 2.2, 5], look: [0, 3.0, -22], fov: 40 }), k(15, { pos: [0, 2.3, 3.6], look: [0, 3.2, -22], fov: 40 }, 'inOut')], keep: [13.5, 11.5] },
    cast: [
      // the god's disc rising behind his temple, its rays turning
      fig({ kit: 'sun-disc', pose: 'turn' }, [k(0, [0, 5.6, -40]), k(15, [0, 6.8, -40], 'out')], { h: 18, flat: true }),
      fig({ kit: 'temple-round', v: { roof: 'dome', podium: 'high' } }, [0, 0, -27], { h: 8.4 }),
      // the cypresses inside the beads: further out the rim cut them into bare posts
      fig('tree-cypress', [-5.2, 0, -24], { h: 7.5 }),
      fig('tree-cypress', [5.4, 0, -25], { h: 8 }),
      // the emperor at the altar, his hand raised to the god; the chests of Palmyra's spoils for it
      fig(AURELIAN, [-1.3, 0, -13], { face: 1, pose: 'raise', h: 2.6 }),
      fig({ kit: 'altar', pose: 'burn' }, [0.5, 0, -13.2], { h: 1.4 }),
      fig({ kit: 'priest', seed: 4 }, [2.2, 0, -13.4], { face: -1, h: 2.45 }),
      fig({ kit: 'chest', v: { open: true } }, [-3.3, 0, -12.8], { h: 0.9 }),
      fig({ kit: 'chest', v: { open: true }, seed: 3 }, [3.8, 0, -13], { h: 0.85, face: -1 }),
    ],
    fx: [fx('glow', [0.5, 1.6, -13.2], { size: 2.6, colour: 'fire', strength: 0.5, flicker: 0.35 })],
    captions: [
      say(0.8, 7, "The plunder of Palmyra fills his new temple in Rome. He's built it for Sol Invictus, the Unconquered Sun."),
      say(8.0, 6.8, "One god watches over every people in the empire. His crown of rays matches Aurelian's on the coins."),
    ],
    still: 9.6,
    sources: ['Zosimus 1.61', 'Historia Augusta, Aurelian 25.4-6, 35.3 and 39.6', 'Aurelius Victor, On the Caesars 35.7', 'Steven Hijmans, Sol: The Sun in the Art and Religions of Rome (2009)'],
  }),
];
