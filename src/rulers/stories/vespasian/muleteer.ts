import { army, dolly, fig, fx, k, keys, say, stage, title, view } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Scene, Vec3 } from '../../../stage/script';
import { GUARD, JOLT, land, SENATOR, SINGER } from './look';

/**
 * the hook: a senator in his toga walking his mules, the nickname Rome gave him for it. then
 * Nero's tour of Greece in 66, in first person from the benches: the emperor sings, and the
 * senator's eyes close.
 */

// the walk: the senator leads, his mules plod after him on their ropes, all at a mule's pace
const WALK = 14;
const PACE = 0.18;
const along = (x0: number, z: number) => [k<Vec3>(0, [x0, 0, z]), k<Vec3>(WALK, [x0 + PACE * WALK, 0, z], 'linear')];

/** the audience in front of us on the benches, seen from behind, their heads below the stage */
function bench(z: number, x0: number, n: number, seed: number): CastSpec {
  return army({ kit: 'crowd-back', seed }, [x0, -0.95, z], n, {
    kind: 'stand',
    shape: 'line',
    gap: [0.82, 0],
    jitter: 0.25,
    seed,
    variants: Array.from({ length: 5 }, (_, i): ArtRef => ({ kit: 'crowd-back', seed: seed + i * 3 })),
  });
}

// the lids: heavy, a flutter open, heavier, shut, and wide awake when the shout comes
const WAKE = 13.2;
// the singer's platform, and its top: the kit's tribunal stands 1.4 m high in a box of 2.6
const DAIS = 1.5;
const STAGE = (1.4 * DAIS) / 2.6;
const LIDS = [0, 0, 2.6, 0.18, 4.4, 0.7, 5.0, 0.74, 5.5, 0.08, 6.6, 0.12, 8.6, 0.62, 10.4, 0.97, WAKE - 0.15, 1, WAKE + 0.12, 0, 18, 0];

export const MULETEER: readonly Scene[] = [
  stage('mules', 14, {
    chapter: 'The muleteer',
    set: land({
      far: [
        { kind: 'hills', z: -120, h: 16, seed: 3 },
        { kind: 'mountains', z: -1500, h: 380, seed: 8 },
      ],
    }),
    // a coin's type: the senator in his toga, two laden mules behind him, the Sabine hills behind.
    // the camera walks with them; the ground line sits low, as a coin's exergue does
    camera: {
      ...dolly({ from: [-2.2, 1.6, 0.8], to: [0.3, 1.6, 0.6], look: [[-2.2, 1.5, -6.6], [0.3, 1.5, -6.6]], t1: WALK, fov: 40, ease: 'linear' }),
      // the die strikes as the story begins
      shake: JOLT,
      keep: [6.4, 6.4],
    },
    cast: [
      fig('villa', [-16, 0, -70], { h: 7 }),
      fig('tree-cypress', [-8.2, 0, -26], { h: 8 }),
      fig('tree-cypress', [7.6, 0, -28], { h: 9 }),
      // the mules, laden, on their lead
      fig({ kit: 'mule', v: { load: 'pack' }, seed: 2 }, along(-3.4, -7.6), { pose: 'walk', motion: { kind: 'walk', speed: PACE } }),
      fig({ kit: 'mule', v: { load: 'panniers' }, seed: 5 }, along(-1.95, -6.8), { pose: 'walk', motion: { kind: 'walk', speed: PACE } }),
      fig(SENATOR, along(-0.5, -6.3), { pose: 'walk', motion: { kind: 'walk', speed: PACE } }),
    ],
    captions: [
      title(0.4, 3.4, 'Italy, the 60s CE'),
      say(1.0, 5.6, 'See the man leading the mules? Vespasian, a former consul. Rome calls him the muleteer.'),
      say(7.0, 6.6, 'As governor of Africa he gets pelted with turnips. Home no richer, he trades mules, says Suetonius.'),
    ],
    still: 8,
    sources: ['Suetonius, Vespasian 1-4'],
  }),

  stage('recital', 18, {
    // a cutaway from the bronze: the theatre at dusk, the singer lit on the stage
    style: 'cinema',
    into: { kind: 'dip', dur: 1.2 },
    set: {
      sky: { preset: 'dusk', sun: { az: -8, el: 3 }, clouds: 0.3 },
      ground: { kind: 'stone' },
      fog: { density: 0.3 },
      far: [
        { kind: 'hills', z: -600, h: 90, seed: 6 },
        { kind: 'mountains', z: -2600, h: 600, seed: 2 },
      ],
      light: { from: 'left' },
    },
    // first person on the benches: the head drooping, nodding, jerking up at the shout
    camera: {
      keys: [
        k(0, view([0, 1.15, 4.5], [0, 2.45, -10], 31)),
        k(4.6, view([0, 1.1, 4.5], [0.2, 1.5, -10], 31, 1.5), 'inOut'),
        k(5.6, view([0, 1.15, 4.5], [0, 2.4, -10], 31), 'out'),
        k(8.4, view([0, 1.12, 4.5], [0.3, 1.9, -10], 31, 1), 'inOut'),
        k(WAKE - 0.1, view([0.05, 1.02, 4.4], [1.4, -0.9, -10], 32, 7), 'inOut'),
        k(WAKE + 0.35, view([0, 1.18, 4.5], [0, 2.5, -10], 31, -1), 'out'),
        k(18, view([0, 1.16, 4.5], [-0.15, 2.45, -10], 31), 'inOut'),
      ],
      rig: { kind: 'stand', amount: 0.6 },
      shake: keys<number>([0, 0], [WAKE - 0.05, 0], [WAKE + 0.1, 0.6], [WAKE + 0.9, 0]),
      keep: [7.5, 3.6],
    },
    cast: [
      // a sanctuary's temple behind, the hills beyond; the emperor on his platform, singing to the
      // lyre between torches
      fig({ kit: 'temple-greek' }, [-3, 0, -52], { h: 15 }),
      fig('tree-cypress', [9, 0, -40], { h: 12 }),
      fig('tree-cypress', [-15, 0, -44], { h: 13 }),
      fig({ kit: 'tribunal', v: { kind: 'stone' } }, [0, 0, -10], { h: DAIS }),
      fig(SINGER, [0, STAGE, -10.2], { motion: { kind: 'bob', speed: 0.5, amount: 0.02 } }),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 3 }, [-2.6, 0, -9.6]),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 5 }, [2.6, 0, -9.6]),
      // the guard watching the benches: nobody leaves while he sings
      fig({ ...GUARD, seed: 4 }, [-5.4, 0, -6.4], { face: 1 }),
      fig({ ...GUARD, seed: 7 }, [5.6, 0, -6.8], { face: -1 }),
      // the benches in front, row on row
      bench(-5.2, -5.6, 14, 30),
      bench(-3.2, -5.2, 13, 50),
      bench(-1.2, -5.8, 14, 70),
      bench(0.9, -5.4, 13, 90),
      // the man who catches him at it, turning on the sleeper
      fig({ kit: 'citizen', seed: 17 }, [1.7, 0, -2.6], { face: -1, pose: 'point', from: WAKE - 0.5, show: [k(WAKE - 0.5, 0), k(WAKE - 0.2, 1)] }),
    ],
    fx: [
      fx('glow', [-2.6, 2.2, -9.6], { size: 3.5, colour: 'fire', strength: 0.75, flicker: 0.4 }),
      fx('glow', [2.6, 2.2, -9.6], { size: 3.5, colour: 'fire', strength: 0.75, flicker: 0.4 }),
      fx('drowse', [0, 0, 0], { keys: LIDS }),
    ],
    captions: [
      title(0.6, 3.4, 'Greece, 66'),
      say(1.0, 6.2, 'In 66 Vespasian follows Nero around Greece. At every festival the emperor sings.'),
      say(7.5, 5.6, 'Suetonius says Vespasian keeps walking out while Nero sings. If he stays, he falls asleep.'),
      say(WAKE + 0.35, 4.4, 'Banned from court, he hides in a country town, expecting the worst.'),
    ],
    still: 9.6,
    sources: ['Suetonius, Vespasian 4.4 and 14', 'Tacitus, Annals 16.5', 'Cassius Dio 66.11'],
  }),
];
