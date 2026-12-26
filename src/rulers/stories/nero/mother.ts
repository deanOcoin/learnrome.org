import { dolly, fig, fx, globe, k, keys, say, stage, title } from '../../../stage/dsl';
import type { Scene, Vec2, Vec3 } from '../../../stage/script';
import { AGRIPPINA } from './look';

/**
 * 59: the boat built to fall apart, on the calm starry night Tacitus gives it. the killing at the
 * villa afterwards is told in a line and never shown. then the one war of his reign the story
 * shows, far from him: Boudica's revolt in Britain, whose dead are the roster's figure for him.
 */

const CAMULODUNUM: Vec2 = [0.9, 51.89];
const LONDINIUM: Vec2 = [-0.09, 51.51];

// the boat rows across the bay from left to right; the canopy comes down as the caption says so
const FALL = 10.2;
const DUR = 21.2;
const SHIP: readonly (readonly [number, Vec3])[] = [
  [0, [-15, 0, -22]],
  [DUR, [5, 0, -22]],
];
/** a place riding on the boat, dx along it and dy above the water */
const aboard = (dx: number, dy: number) => keys<Vec3>(...SHIP.map(([t, v]) => [t, [v[0] + dx, dy, v[2] + 0.4]] as [number, Vec3]));
// a fishing boat rowing out to her, on this side of the wreck, where its hull can't hide it: a
// place riding with it, dx along it, y above the water, dz nearer
const fisher = (dx: number, y: number, dz: number) =>
  keys<Vec3>([0, [26 + dx, y, -10 + dz]], [12, [26 + dx, y, -10 + dz]], [DUR, [7 + dx, y, -12 + dz], 'inOut']);
const at = (t: number): Vec3 => {
  const [[t0, a], [t1, b]] = SHIP;
  const u = (t - t0) / (t1 - t0);
  return [a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u];
};

export const MOTHER: readonly Scene[] = [
  stage('boat', DUR, {
    chapter: 'His mother',
    set: {
      // Tacitus: a night bright with stars, the sea calm, as if the gods meant to expose the crime
      sky: { preset: 'night', stars: 0.95, clouds: 0.05, moon: { az: 14, el: 8, phase: 0.55 } },
      ground: { kind: 'water' },
      fog: { density: 0.3 },
      far: [
        { kind: 'hills', z: -700, h: 70, seed: 6 },
        { kind: 'mountains', z: -3000, h: 900, seed: 2 },
      ],
      light: { from: 'right', strength: 0.85 },
    },
    // the camera keeps the boat in the middle as it rows across, then runs on ahead of it to the
    // fishing boats coming out for her, so a phone sees the swim the last caption tells
    camera: { ...dolly({ from: [-12, 1.15, 8], to: [5, 1.25, 6.5], look: [[-13, 3, -22], [9, 3, -22]], t1: DUR, fov: 36, ease: 'linear' }), keep: [16, 8] },
    cast: [
      fig({ kit: 'nero-boat', seed: 2 }, keys<Vec3>(...SHIP.map(([t, v]) => [t, v] as [number, Vec3])), {
        pose: keys<string>([0, 'whole'], [FALL, 'fallen']),
        // the blow rocks her, and she wallows but does not go down
        turn: keys<number>([0, 0], [FALL, 0], [FALL + 0.6, -5, 'out'], [FALL + 2, 3.4], [FALL + 3.6, -2], [FALL + 5.6, 1], [DUR, 0]),
        motion: { kind: 'float', speed: 0.12, amount: 0.2 },
      }),
      // Agrippina on her couch under the canopy, her companion Acerronia at her feet, until it falls
      fig(AGRIPPINA, aboard(-2.6, 2.05), { pose: 'sit', h: 2.1, to: FALL }),
      fig({ kit: 'woman', v: { veil: true }, seed: 22 }, aboard(0.6, 1.95), { pose: 'sit', h: 2, face: -1, to: FALL }),
      // seen from a column of a villa's portico on the shore at Bauli
      fig('gallery-column', [-0.8, -3.6, -1.4], { on: 'camera', h: 6 }),
      // fishing boats put out from the shore to pick up a swimmer
      fig('boat', fisher(0, 0, 0), { pose: 'row', h: 1.8, face: -1, motion: { kind: 'row', speed: 0.5 } }),
      fig('rower', fisher(-0.2, 0.3, -0.1), { pose: 'row', h: 1.9, face: -1, motion: { kind: 'row', speed: 0.5 } }),
    ],
    fx: [
      fx('ripples', keys<Vec3>(...SHIP.map(([t, v]) => [t, [v[0], 0, v[2] + 1]] as [number, Vec3])), { size: 9, every: 1.8 }),
      fx('splash', [at(FALL)[0] - 2, 0, -20.5], { size: 4, drops: 60 }, { from: FALL + 0.1 }),
      // the fishing boat's lantern, so it reads on the dark water
      fx('glow', fisher(1.2, 1.5, 0.2), { size: 2.4, colour: 'fire', strength: 0.6, flicker: 0.35 }),
      // she swims away from the wreck toward the boats
      fx('ripples', keys<Vec3>([0, [at(FALL + 2)[0] + 3, 0, -19]], [FALL + 2, [at(FALL + 2)[0] + 3, 0, -19]], [DUR, [6, 0, -13], 'inOut']), { size: 2.2, every: 0.8 }, { from: FALL + 2 }),
      // the lamps of the villas along the shore of the bay
      ...[-170, -95, -30, 25, 90, 150, 230].map((x, i) => fx('glow', [x, 4 + (i % 3) * 3, -640], { size: 9 + (i % 2) * 4, strength: 0.5, flicker: 0.25 })),
    ],
    captions: [
      title(0.6, 3.4, 'The Bay of Naples, March 59'),
      say(1, 7, "Weary of his mother's power, Nero sends her home from Baiae in a boat rigged to break apart."),
      say(8.4, 7, 'Stars shine over a calm sea, Tacitus tells us. The weighted canopy crashes down. The boat stays afloat.'),
      say(15.8, 5.2, 'She swims out to fishing boats. Nero orders marines to kill her.'),
    ],
    still: 13,
    sources: ['Tacitus, Annals 14.3-8', 'Suetonius, Nero 34', 'Cassius Dio 61.13'],
  }),

  // the war he never went near: Britain rises, from Rome's side of the map to the burning towns
  globe('britain', 8.8, {
    year: [k(0, 60), k(5, 61)],
    roman: 'boudica-60ce',
    // over Britain by the time the towns are named, which is also where reduced motion cuts to
    shots: [k(0, { at: [7.5, 47.5], d: 0.5 }), k(3.2, { at: [0.6, 51.2], d: 0.32 }, 'inOut'), k(8.8, { at: [-0.6, 52.1], d: 0.24 }, 'inOut')],
    marks: [
      { id: 'camulodunum', at: CAMULODUNUM, text: 'Camulodunum', glyph: 'city', from: 2 },
      { id: 'londinium', at: LONDINIUM, text: 'Londinium', glyph: 'city', from: 3.4 },
    ],
    lit: [{ target: { region: 'britannia-south' }, from: 0.8, ink: 'rival', pulse: true }],
    names: 'story',
    captions: [
      say(0.6, 7, 'Boudica leads Britain in revolt in 60. Tacitus says nearly 80,000 Britons die in the last battle.'),
    ],
    sources: ['Tacitus, Annals 14.29-37', 'Cassius Dio 62.1-12'],
  }),
];
