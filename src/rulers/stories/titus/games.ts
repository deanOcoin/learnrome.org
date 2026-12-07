import { army, burning, crowd, dolly, fig, fx, keys, pushIn, quote, say, stage, title } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec3 } from '../../../stage/script';
import { people, TITUS_SEATED } from './look';

/**
 * 80: the second and third disasters, the fire and the plague; the amphitheatre opened with a
 * hundred days of games; and the emperor at dinner who has done no one a favour all day.
 */

/** the tenements between the watchers and the fire, black against it, the fire showing through their windows */
const ROOFS = [
  fig({ kit: 'titus-insula', seed: 3 }, [-44, 0, -84], { h: 15 }),
  fig({ kit: 'titus-insula', v: { roof: 'terrace' }, seed: 4 }, [-17, 0, -96], { h: 13, face: -1 }),
  fig({ kit: 'titus-insula', seed: 5 }, [22, 0, -90], { h: 14 }),
  fig({ kit: 'titus-insula', v: { roof: 'terrace' }, seed: 6 }, [50, 0, -100], { h: 16, face: -1 }),
];

/**
 * the seating as it rises from the arena, six tiers deep: a wall and parapet each, the crowd on its
 * feet behind it, the higher tiers further back. each wall catches the evening light low down, so
 * the people on the tier in front stand dark against it; on a phone the tiers fill the tall picture
 */
const TIERS: CastSpec[] = [0, 1, 2, 3, 4, 5].flatMap((i) => {
  const z = -22 - i * 6;
  const floor = i * 5;
  return [
    fig({ kit: 'titus-tier', seed: i + 1 }, [0, floor, z], { flat: true, h: 5.4 }),
    {
      ...army({ kit: 'crowd-front' }, [0, floor + 4.2, z - 1.2], 50, {
        kind: 'stand',
        pose: i % 3 === 1 ? 'stand' : 'raise',
        shape: 'line',
        gap: [1.35, 1],
        jitter: 0.4,
        seed: 30 + i,
        variants: Array.from({ length: 9 }, (_, k) => ({ kit: 'crowd-front', seed: 400 + i * 20 + k })),
      }),
      // on their feet and roaring: each copy bobs on its own beat
      motion: { kind: 'cheer' as const, speed: 1.3 },
    },
  ];
});

/** a lamp on its stand in the dining room, and its light */
const lamp = (x: number, z: number, seed: number) => ({
  cast: fig({ kit: 'lampstand', pose: 'burn', seed }, [x, 0, z]),
  light: fx('glow', [x, 2.15, z], { size: 3.6, colour: 'fire', strength: 0.65, flicker: 0.35 }),
});
const LAMPS = [lamp(-1.1, -6.6, 1), lamp(1.7, -6.8, 2)];

export const GAMES: readonly Scene[] = [
  stage('fire', 14, {
    chapter: 'The year 80',
    still: 8,
    set: burning({
      sky: { clouds: 0.45 },
      fog: { density: 0.38 },
      weather: { kind: 'embers', amount: 0.7 },
      far: [
        { kind: 'city', z: -520, h: 60, v: { city: 'rome', era: 'flavian' }, seed: 7 },
        { kind: 'hills', z: -1400, h: 150, seed: 3 },
      ],
      light: { from: 'right', strength: 1.1 },
    }),
    camera: { ...dolly({ from: [-5, 1.7, 9], to: [0, 1.9, 8], look: [[-6, 15, -170], [-3, 16, -170]], t1: 14, fov: 40 }), keep: [80, 40] },
    cast: [
      // the Capitol's temple of Jupiter, burning again, high beyond the roofs
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [-4, 0, -180], { h: 34 }),
      ...ROOFS,
      // people on a terrace across the valley, watching, one pointing
      crowd('crowd-person', [-3, 0, -6.5], 7, { spread: 1.3, seed: 11, variants: people(7, 100) }),
      fig(people(1, 120)[0], [3.4, 0, -6], { pose: 'point', face: -1 }),
      army('crowd-person', [-26, 0, -30], 6, { kind: 'run', speed: 2.4, dir: [1, 0, 0.05], shape: 'scatter', gap: [1.8, 1.8], jitter: 0.6, seed: 12, variants: people(6, 110) }),
    ],
    fx: [
      // behind the temple, so its front stands black against the fire, and fires across the city
      fx('fire', [-4, 22, -186], { size: 30, width: 40, embers: 1, glow: 1.2 }),
      fx('smoke', [-4, 40, -190], { size: 12, height: 260, rise: 4, wind: 3, amount: 0.75 }),
      fx('glow', [-4, 30, -176], { size: 120, colour: 'ember', strength: 0.55, flicker: 0.3 }),
      fx('fire', [-150, 12, -500], { size: 26, width: 70, embers: 0.6, glow: 0.9 }),
      fx('smoke', [-150, 30, -505], { size: 16, height: 300, rise: 4, wind: 3, amount: 0.6 }),
      fx('fire', [130, 10, -470], { size: 20, width: 50, embers: 0.6, glow: 0.8 }),
      fx('glow', [0, 20, -480], { size: 300, colour: 'ember', strength: 0.4, flicker: 0.3 }),
    ],
    captions: [
      say(0.8, 6.8, 'In 80, while Titus is in Campania seeing to the disaster, fire burns in Rome for three days and nights.'),
      say(7.6, 6.4, 'It takes Jupiter’s temple on the Capitol. Then comes a plague, Suetonius says, as bad as any known.'),
    ],
    sources: ['Suetonius, Titus 8.3-4', 'Cassius Dio 66.24'],
  }),

  stage('arena', 8.6, {
    into: { kind: 'dip', dur: 1 },
    still: 5,
    set: {
      sky: { preset: 'dusk', sun: { az: 6, el: 2 }, clouds: 0.3 },
      ground: { kind: 'stone' },
      fog: { density: 0.3 },
      far: [{ kind: 'hills', z: -1500, h: 130, seed: 4 }],
      light: { from: 'right', strength: 1 },
    },
    camera: { ...dolly({ from: [-14, 1.6, 22], to: [-2, 1.9, 19], look: [[-6, 21, -160], [0, 21.6, -160]], t1: 8.6, fov: 40 }), keep: [96, 60] },
    cast: [
      fig('colosseum', [0, 0, -170]),
      // the crowds coming in, the banners of the games over the doors
      army('crowd-person', [-46, 0, -64], 20, { kind: 'walk', speed: 1, dir: [1, 0, -0.25], shape: 'scatter', gap: [2.2, 2.2], jitter: 0.7, seed: 21, variants: people(10, 200) }),
      army('crowd-person', [42, 0, -58], 18, { kind: 'walk', speed: 1, dir: [-1, 0, -0.3], face: -1, shape: 'scatter', gap: [2.2, 2.2], jitter: 0.7, seed: 22, variants: people(10, 220) }),
      crowd('crowd-person', [2, 0, -30], 14, { spread: 1.8, seed: 23, variants: people(8, 240) }),
      fig('banner', [-30, 0, -118], { pose: 'fly', h: 9 }),
      fig('banner', [30, 0, -118], { pose: 'fly', h: 9, face: -1 }),
      fig('tree-cypress', [-60, 0, -95], { h: 16 }),
      fig('tree-pine', [66, 0, -90], { h: 17, face: -1 }),
    ],
    captions: [
      title(0.6, 3.4, 'Rome, 80'),
      say(1, 6.8, 'On the bed of Nero’s lake stands a new amphitheatre, built, its inscription says, from the spoils of war.'),
    ],
    sources: ['Martial, On the Spectacles 2', 'the amphitheatre’s dedication (CIL VI 40454a)', 'Suetonius, Vespasian 9'],
  }),

  // inside: the tiers rising from the sand, the crowd on its feet, the emperor in his box
  stage('games', 11.6, {
    into: { kind: 'cut' },
    still: 7,
    set: {
      sky: { preset: 'dusk', sun: { az: -24, el: 6 }, clouds: 0.3 },
      ground: { kind: 'sand' },
      fog: { density: 0.36 },
      weather: { kind: 'dust', amount: 0.25 },
      // a softer edge than usual: hundreds of small figures each with a hard lit edge read as lace;
      // they stand out against the light on the walls behind them instead
      light: { from: 'left', strength: 0.45 },
    },
    camera: { ...pushIn({ pos: [0, 1.2, 9], look: [0, 8, -30], t1: 11.6, by: 0.07, fov: 46 }), keep: [22, 26] },
    cast: [
      ...TIERS,
      // the emperor's box in the middle of the podium, its standards either side
      fig({ kit: 'tribunal', v: { kind: 'stone' } }, [0, 5.4, -21], { h: 2.6 }),
      fig({ ...TITUS_SEATED, v: { ...TITUS_SEATED.v, crown: 'laurel', seat: 'throne' } }, [0.2, 7.7, -21.1], { pose: 'sit', face: -1 }),
      fig('vexillum', [-3.4, 5.4, -21.2], { h: 3.6, motion: { kind: 'sway', speed: 0.3, amount: 3 } }),
      fig('vexillum', [3.8, 5.4, -21.2], { h: 3.6, motion: { kind: 'sway', speed: 0.3, amount: 3 } }),
      // lions loosed on the sand
      fig('lion', keys<Vec3>([0, [-24, 0, -9]], [11.6, [12, 0, -9]]), { pose: 'run', h: 1.7, motion: { kind: 'run', speed: 3.1 } }),
      fig('lion', keys<Vec3>([0, [-33, 0, -13]], [11.6, [3, 0, -13]]), { pose: 'run', h: 1.7, motion: { kind: 'run', speed: 3.1 } }),
      fig({ kit: 'cage' }, [-13, 0, -16], { h: 2 }),
    ],
    // a lamp in the box behind the emperor, so he reads against it and not as one of the crowd
    fx: [fx('glow', [0.2, 8.6, -21.7], { size: 3.4, colour: 'fire', strength: 0.7, flicker: 0.2 })],
    captions: [say(0.8, 6.6, 'He opens it with a hundred days of games, Cassius Dio says, and nine thousand animals are killed in them.')],
    sources: ['Cassius Dio 66.25', 'Suetonius, Titus 7.3', 'Martial, On the Spectacles'],
  }),

  stage('lostday', 8.4, {
    into: { kind: 'dip', dur: 1 },
    still: 6,
    set: { sky: { preset: 'interior' }, ground: { kind: 'marble' }, fog: { density: 0.45 }, light: { from: 'left', strength: 1 } },
    camera: { ...pushIn({ pos: [0.2, 1.35, 3.4], look: [0, 1.25, -6], t1: 8.4, by: 0.08, fov: 40 }), keep: [6.4, 3.4] },
    cast: [
      // columns at the back of the room, a couch against the wall, and the table laid between them
      fig('gallery-column', [-3.4, 0, -10], { h: 7.5 }),
      fig('gallery-column', [3.8, 0, -10.4], { h: 7.5 }),
      fig('couch', [-5.4, 0, -8.6]),
      fig('amphora', [4.6, 0, -8.2]),
      fig('titus-dinner', [-1, 0, -4.6]),
      // his friends on stools either side; the emperor in his chair between them
      fig({ kit: 'senator', v: { seat: 'stool' }, seed: 41 }, [-2.2, 0, -4.4], { pose: 'sit' }),
      fig({ kit: 'senator', v: { seat: 'stool', age: 'old' }, seed: 43 }, [-3.5, 0, -5.4], { pose: 'sit' }),
      fig({ kit: 'senator', v: { seat: 'stool' }, seed: 47 }, [2.5, 0, -4.6], { pose: 'sit', face: -1 }),
      fig(TITUS_SEATED, [0.2, 0, -5.2], { pose: 'sit', face: -1 }),
      ...LAMPS.map((l) => l.cast),
    ],
    fx: LAMPS.map((l) => l.light),
    captions: [
      // a still beat at the table first: the line is his, and needs the quiet before it
      quote(2.6, 5.2, 'Friends, I have lost a day.', 'Titus at dinner, recalling he had done no one a favour all day (Suetonius, Titus 8)'),
    ],
    sources: ['Suetonius, Titus 8.1'],
  }),
];
