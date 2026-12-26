import { army, burning, crowd, dolly, fig, fx, keys, pushIn, say, stage, title } from '../../../stage/dsl';
import type { CastSpec, FxSpec, Scene, Vec3 } from '../../../stage/script';
import { GUARD, NERO, people } from './look';

/**
 * 64: the fire as the app tells it. it starts by the Circus while he is at Antium; he comes back
 * and opens his gardens; the rumour that he sang of Troy is told as a rumour (Tacitus calls it
 * one); and the Christians are blamed. their deaths are told in words and never drawn: the garden
 * shows only its torches.
 */

/** an apartment block burning: the building, its flames and the smoke over it */
function burningBlock(at: Vec3, h: number, flame: number, face: 1 | -1 = 1): { cast: CastSpec; fx: FxSpec[] } {
  // the fire climbs the upper stories, reaching the roofs as the music falls away
  const spread = (y: number, z: number) => keys<Vec3>(
    [0, [at[0] - face * h * 0.12, h * y, at[2] + z]],
    [8.6, [at[0] + face * h * 0.1, h * (y + 0.16), at[2] + z], 'inOut'],
  );
  return {
    cast: fig('insula', at, { h, face }),
    fx: [
      fx('fire', spread(0.48, 0.5), { size: flame, width: h * 0.4, embers: 0.8 }),
      fx('smoke', spread(0.48 + flame * 0.8 / h, 0.25), { size: flame * 0.6, height: 110, rise: 2.4, wind: 2.2, amount: 0.7 }),
    ],
  };
}

const BLOCKS = [burningBlock([-17, 0, -36], 20, 6), burningBlock([-2, 0, -46], 22, 11, -1), burningBlock([14, 0, -32], 18, 7), burningBlock([31, 0, -50], 22, 9, -1)];

/** a torch on its pole in the night garden, and its light */
const torch = (x: number, z: number): { cast: CastSpec; light: FxSpec } => ({
  cast: fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: Math.round(Math.abs(x * 7 + z)) }, [x, 0, z], { h: 2.8 }),
  light: fx('glow', [x, 2.6, z], { size: 3, colour: 'fire', strength: 0.6, flicker: 0.45 }),
});
const TORCHES = [0, 1, 2, 3, 4, 5].flatMap((i) => [torch(-2.6 - i * 0.25, -6 - i * 7), torch(2.8 + i * 0.25, -9.5 - i * 7)]);

const REFUGE_FIRES: readonly Vec3[] = [
  [-4.5, 0, -9],
  [6, 0, -10.5],
];

export const FIRE: readonly Scene[] = [
  stage('fire', 15, {
    chapter: 'Rome burns',
    set: burning({
      sky: { clouds: 0.5 },
      fog: { density: 0.42 },
      weather: { kind: 'embers', amount: 0.75 },
      far: [
        { kind: 'city', z: -480, h: 60, v: { city: 'generic' }, seed: 4 },
        { kind: 'hills', z: -1400, h: 160, seed: 3 },
      ],
      light: { from: 'right', strength: 1.1 },
    }),
    camera: { ...dolly({ from: [-3, 1.5, 12], to: [3, 2.2, 9], look: [[-6, 6, -40], [2, 7, -40]], t1: 15, fov: 42 }), keep: [26, 13] },
    cast: [
      fig('circus', [-90, 0, -170], { h: 30 }),
      ...BLOCKS.map((b) => b.cast),
      army('crowd-person', [-22, 0, -12], 16, { kind: 'run', speed: 3, dir: [1, 0, 0.12], shape: 'scatter', gap: [1.8, 1.8], jitter: 0.6, seed: 9, variants: people(8, 40) }),
    ],
    fx: [...BLOCKS.flatMap((b) => b.fx), fx('glow', [0, 22, -60], { size: 70, strength: 0.5, colour: 'ember', flicker: 0.4 })],
    captions: [
      title(0.6, 3.4, 'Rome, 19 July 64'),
      say(1.2, 7, 'The shops by the Circus Maximus catch fire. For nine days flames spread through the crowded streets.'),
      say(8.6, 5.8, 'Rome has fourteen districts. Fire levels three of them and badly damages seven.'),
    ],
    // the nine days are the altars' own figure: Tacitus has six and then a second outbreak
    sources: ['Tacitus, Annals 15.38-41', 'Suetonius, Nero 38', 'Cassius Dio 62.16-18', 'an altar of the fire set up under Domitian (CIL VI 826)'],
  }),

  stage('relief', 15.2, {
    into: { kind: 'dip', dur: 1 },
    set: {
      sky: { preset: 'night', stars: 0.25, clouds: 0.4 },
      ground: { kind: 'grass' },
      fog: { density: 0.35 },
      far: [{ kind: 'city', z: -520, h: 60, v: { city: 'generic' }, seed: 6 }],
      light: { from: 'right', strength: 0.9 },
    },
    camera: { ...dolly({ from: [-6, 1.6, 9], to: [2, 1.7, 8], look: [[-4, 2.4, -14], [3, 2.6, -14]], t1: 15.2, fov: 40 }), keep: [8, 5] },
    cast: [
      // his gardens, the homeless camped under the pines
      fig('tree-pine', [-21, 0, -27], { h: 15 }),
      fig('tree-pine', [23, 0, -31], { h: 14, face: -1 }),
      fig('tree-cypress', [-29, 0, -36], { h: 15 }),
      fig('tent', [-10, 0, -17]),
      fig('tent', [-1, 0, -21], { face: -1 }),
      fig('tent', [8, 0, -17.5]),
      fig('tent', [17, 0, -23], { face: -1 }),
      crowd('crowd-person', [-6.5, 0, -10.5], 12, { pose: 'sit', spread: 1.3, seed: 4, variants: people(6, 60) }),
      crowd('crowd-person', [7.5, 0, -11.5], 10, { pose: 'sit', spread: 1.3, seed: 6, variants: people(6, 70) }),
      crowd('crowd-person', [1, 0, -14], 8, { pose: 'stand', spread: 1.6, seed: 9, variants: people(5, 80) }),
      ...REFUGE_FIRES.map((p) => fig('campfire', p, { pose: 'burn' })),
      // the grain he has brought in from Ostia, a cart and its jars near the path
      fig('cart', [5.6, 0, -3.4], { face: -1 }),
      fig({ kit: 'amphora', seed: 1 }, [3.6, 0, -2.6]),
      fig({ kit: 'amphora', seed: 2 }, [4.1, 0, -2.1]),
      fig({ kit: 'amphora', seed: 3 }, [3.1, 0, -1.9]),
      // the emperor walks in among them, two of the guard behind
      fig(NERO, keys<Vec3>([0, [-14, 0, -6.2]], [11, [0.2, 0, -6.2], 'out']), { pose: keys<string>([0, 'walk'], [11, 'stand'], [13, 'point']), motion: { kind: 'walk', speed: 1.2 } }),
      fig({ ...GUARD, seed: 3 }, keys<Vec3>([0, [-16.2, 0, -7]], [11.6, [-2, 0, -7], 'out']), { pose: keys<string>([0, 'walk'], [11.6, 'stand']), motion: { kind: 'walk', speed: 1.2 } }),
      fig({ ...GUARD, seed: 4 }, keys<Vec3>([0, [-17.6, 0, -5.6]], [12, [-3.4, 0, -5.6], 'out']), { pose: keys<string>([0, 'walk'], [12, 'stand']), motion: { kind: 'walk', speed: 1.2 } }),
    ],
    fx: [
      ...REFUGE_FIRES.map((p) => fx('glow', [p[0], 0.9, p[2]], { size: 5, colour: 'fire', strength: 0.65, flicker: 0.45 })),
      // the city still burning beyond the gardens
      fx('glow', [0, 30, -520], { size: 260, strength: 0.5, colour: 'ember', flicker: 0.3 }),
      fx('smoke', [-70, 40, -500], { size: 30, height: 260, rise: 3, wind: 4, amount: 0.55 }),
      fx('smoke', [90, 40, -520], { size: 30, height: 260, rise: 3, wind: 4, amount: 0.55 }),
    ],
    captions: [
      // Tacitus has him come back only when the fire nears his own house (Annals 15.39)
      say(0.8, 7, "The fire starts while Nero's in Antium. He returns, opens his gardens to the homeless and brings grain."),
      say(8.2, 6.7, 'Yet Tacitus says a rumor spreads that Nero sang of the fall of Troy while Rome burned.'),
    ],
    still: 12,
    sources: ['Tacitus, Annals 15.39', 'Suetonius, Nero 38', 'Cassius Dio 62.18'],
  }),

  stage('christians', 15.5, {
    into: { kind: 'dip', dur: 1 },
    set: {
      sky: { preset: 'night', stars: 0.6, clouds: 0.2 },
      ground: { kind: 'grass' },
      fog: { density: 0.38 },
      far: [{ kind: 'hills', z: -600, h: 60, seed: 9 }],
      light: { from: 'left', strength: 0.8 },
    },
    camera: { ...pushIn({ pos: [0.5, 1.7, 9], look: [0, 2.2, -30], t1: 15.5, by: 0.14, fov: 38 }), keep: [9, 6] },
    cast: [
      ...TORCHES.map((t) => t.cast),
      fig('tree-cypress', [-5.4, 0, -13], { h: 12 }),
      fig('tree-cypress', [5.8, 0, -21], { h: 13 }),
      fig('tree-cypress', [-6.4, 0, -31], { h: 12 }),
      fig('tree-cypress', [6.8, 0, -41], { h: 13 }),
      // the crowd that came to watch; and Tacitus's charioteer in his chariot among them
      crowd('crowd-person', [-4.6, 0, -3.4], 12, { spread: 1.05, seed: 31, variants: people(8, 90) }),
      crowd('crowd-person', [5.2, 0, -5], 6, { spread: 1.1, seed: 33, variants: people(5, 98) }),
      fig({ kit: 'nero-greens', seed: 54 }, [8, 0, -15], { pose: 'stand', face: -1 }),
    ],
    fx: TORCHES.map((t) => t.light),
    captions: [
      say(0.8, 7, 'Tacitus says Nero blames a sect the crowd hates, the Christians, to silence talk that he set the fire.'),
      say(8.2, 7, 'Nero has them killed for show in his gardens. Even Tacitus, who despises them, says the crowd felt pity.'),
    ],
    sources: ['Tacitus, Annals 15.44', 'Suetonius, Nero 16.2'],
  }),
];
