import { crane, crowd, fig, fx, k, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';

/**
 * the hook: the young Caesar and the pirates, then the statue of Alexander at Gades. the chapter
 * titles throughout are written as his Commentaries are, in plain third person: "Caesar" does
 * things, and the author never says "I".
 */

export const OPENING: readonly Scene[] = [
  stage('pirates', 16, {
    chapter: 'Caesar is taken by pirates',
    set: {
      sky: { preset: 'dusk', sun: { az: -20, el: 3 }, clouds: 0.35 },
      // a beach, and beyond it the sea to the horizon
      ground: { kind: 'sand', river: { at: -270, width: 330, along: 'z' } },
      fog: { density: 0.32 },
      far: [
        { kind: 'hills', z: -560, h: 34, seed: 7 },
        { kind: 'mountains', z: -2600, h: 260, seed: 3 },
      ],
      light: { from: 'left' },
    },
    camera: { keys: [k(0, { pos: [3, 1.05, 5.5], look: [-1.5, 2.2, -14], fov: 36 }), k(16, { pos: [1, 1.2, 3.4], look: [-2.5, 2.3, -14], fov: 35 }, 'inOut')] },
    cast: [
      // the pirates' galleys riding off the beach
      fig('liburnian', [34, 0, -150], { face: -1, h: 14, motion: { kind: 'float', speed: 0.12, amount: 0.25 } }),
      fig({ kit: 'trireme', v: { sail: true } }, [-70, 0, -230], { motion: { kind: 'float', speed: 0.1, amount: 0.25 } }),
      fig('rock', [-5.2, 0, -12.6], { h: 1.3 }),
      // the young Roman on his rock, declaiming his verses to men who would rather not hear them
      fig({ kit: 'senator', seed: 3 }, [-5.1, 0.75, -12.8], { pose: 'raise', face: 1 }),
      crowd('citizen', [2.2, 0, -13], 9, { pose: 'sit', spread: 1.6, seed: 31, variants: ['citizen', 'crowd-person'] }),
      fig({ kit: 'crowd-person', seed: 12 }, [5.5, 0, -11.6], { pose: 'cheer', face: -1, motion: { kind: 'cheer', speed: 0.7 } }),
      fig('campfire', [1.6, 0, -11.2], { pose: 'burn' }),
      fig('amphora', [6.6, 0, -12.6]),
      fig('amphora', [7.3, 0, -13.1], { face: -1 }),
    ],
    fx: [fx('glow', [1.6, 0.8, -11.2], { size: 6, strength: 0.7, flicker: 0.4 })],
    captions: [
      title(2.6, 3.6, 'The Aegean, 75 BCE'),
      say(1.2, 7, "Pirates demand twenty talents for a young Roman they've captured. He tells them he's worth fifty."),
      say(8.6, 7, 'He reads them his poems and promises to crucify them, Plutarch says. Once free, he comes back and does it.'),
    ],
    sources: ['Plutarch, Caesar 1.8-2.7', 'Suetonius, Caesar 4 and 74', 'Velleius Paterculus 2.42'],
  }),

  stage('gades', 15, {
    set: {
      sky: { preset: 'interior' },
      ground: { kind: 'floor' },
      fog: { density: 0.55 },
      light: { from: 'right' },
    },
    camera: crane({ at: [-6, 8], y: [1.3, 2.6], look: [[0.4, 3.2, -13], [0.8, 5.6, -13]], t1: 15, fov: [40, 37] }),
    cast: [
      // Alexander in bronze in the temple of Hercules, and the man looking up at him
      fig({ kit: 'statue-hero', v: { holds: 'spear' } }, [0.6, 0, -13], { h: 8.5, face: -1 }),
      fig({ kit: 'senator', seed: 5 }, [-3.2, 0, -8.6], { face: 1 }),
      fig('altar', [4.6, 0, -10.6], { pose: 'burn', h: 1.6 }),
    ],
    fx: [
      fx('light-shaft', [-3.5, 17, -12], { angle: 22, length: 26, width: 5, strength: 0.8, shafts: 3 }),
      fx('glow', [4.6, 1.8, -10.6], { size: 5, strength: 0.6, flicker: 0.35 }),
    ],
    captions: [
      title(0.6, 3.4, 'Gades, Spain, 69 BCE'),
      say(1.2, 7, 'A junior magistrate in Spain at thirty-one, Caesar sighs at a statue of Alexander, Suetonius says.'),
      say(8.6, 6.2, 'At his age Alexander had conquered the world. What has Caesar done that anyone will remember?'),
    ],
    sources: ['Suetonius, Caesar 7', 'Plutarch, Caesar 11', 'Cassius Dio 37.52'],
  }),
];

