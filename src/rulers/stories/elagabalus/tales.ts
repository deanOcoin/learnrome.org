import { aside, card, fig, fx, ground, k, pushIn, say, stage } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec3 } from '../../../stage/script';
import { boards, PRIEST, roseLight, storyteller } from './look';

/**
 * act three: the man in the wings gets his name, and his book its stories. everything in this act
 * rests on the Historia Augusta alone, so the stage goes rose, the lamps on his desk turn up, and
 * the narrator says out loud what scholars think of it.
 */

const DESK_CAM: Vec3 = [-3.2, 1.4, 4.6];
const DESK = storyteller([-4.2, 0, -0.6], { lit: 0.85 });
const HALL_CAM: Vec3 = [0.1, 1.8, 6.8];
const HALL_DESK = storyteller([-2.05, 0, 1.4], { lit: 0.85 });

/** a dining couch and its guest, who sits up, then flails as the flowers rise round him */
function diner(at: Vec3, seed: number, face: 1 | -1, t: number): CastSpec[] {
  return [
    fig({ kit: 'couch', seed }, at, { h: 1.1, face }),
    fig({ kit: 'crowd-person', seed: seed + 20 }, [at[0] + face * 0.3, 0, at[2] + 0.1], { pose: [k(0, 'stand'), k(t, 'raise')], face, motion: { kind: 'tremble', amount: 0.01 } }),
  ];
}

/** a heap of violets and other flowers rising over a couch as the ceiling empties */
function heap(at: Vec3, t0: number, t1: number, seed: number): CastSpec {
  return fig({ kit: 'elagabalus-flowers', seed }, [at[0], 0, at[2] + 0.25], { h: 1, grow: [k(0, 0.04), k(t0, 0.04), k(t1, 1.08, 'out')] });
}

/**
 * a clump of flowers falling from the ceiling onto the couches, from t0 for 2.2 seconds. it starts
 * 11 m up, above even an upright phone's taller view, so it drops in rather than appearing mid-air
 */
function falling(x: number, z: number, t0: number, i: number): CastSpec {
  // light petals drift at a steady pace and settle into the heap instead of vanishing above it
  const drift = i % 2 ? -1 : 1;
  return fig({ kit: 'elagabalus-flowers', v: { loose: true }, seed: 9 }, [k(t0, [x + drift, 11, z]), k(t0 + 2.2, [x, 0.6, z], 'linear')], {
    h: 0.38 + (i % 3) * 0.07,
    from: t0,
    to: t0 + 2.2,
    show: [k(t0 + 2, 1), k(t0 + 2.2, 0)],
    turn: [k(t0, -90 * drift), k(t0 + 2.2, 45 * drift, 'linear')],
  });
}

const FALLS: readonly (readonly [number, number, number])[] = Array.from({ length: 22 }, (_, i) => {
  const c = [
    [-1.6, -2.4],
    [1.8, -2.6],
    [0.1, -4.8],
  ][i % 3];
  return [c[0] + ((i * 37) % 11) / 5 - 1.1, c[1] + 0.2, 2.2 + i * 0.42] as const;
});

const COUCHES: readonly Vec3[] = [
  [-1.6, 0, -2.4],
  [1.8, 0, -2.6],
  [0.1, 0, -4.8],
];

export const TALES: readonly Scene[] = [
  // the man in the wings, at last: his desk, his lamp, his scrolls
  stage('storyteller', 14.8, {
    chapter: 'The storyteller',
    set: boards({ light: { from: 'right', strength: 1.05 } }),
    camera: { ...pushIn({ pos: DESK_CAM, look: [-4.2, 1, -0.8], t1: 14.8, by: 0.25, fov: 34 }), keep: [3.6, 2.4] },
    cast: [
      ...DESK.cast,
      // what he is writing: the emperor, dancing in the rose light upstage
      fig(PRIEST, [-1.6, 0, -5.6], { face: -1, pose: 'cheer', motion: { kind: 'bob', speed: 1.4, amount: 0.035 } }),
    ],
    fx: [...DESK.fx, ...roseLight([-1.6, 0, -5.6], 3.6), fx('glow', [-1.6, 2.4, -6], { size: 7, colour: 'rose', strength: 0.8, flicker: 0.05 })],
    captions: [
      say(0.8, 6.9, 'Some 170 years later the man in the wings writes the *Historia Augusta*, lives of the emperors.'),
      say(8.1, 6.5, 'The book bears six names. Scholars think one man wrote it and made up some of his stories.'),
    ],
    sources: ['Historia Augusta, Heliogabalus 1.1-3', 'Hermann Dessau, Hermes 24 (1889)', 'Ronald Syme, Emperors and Biography (1971)'],
    still: 6,
  }),

  // his most famous tale, staged as he tells it: a ceiling that turns, and flowers by the sackful
  stage('roses', 15, {
    into: { kind: 'dip' },
    set: {
      sky: { preset: 'interior', tint: 'rose' },
      ground: ground('marble'),
      fog: { density: 0.25, colour: 'rose' },
      weather: { kind: 'petals', amount: [k(0, 0), k(2, 0), k(4, 1, 'out')] },
      light: { from: 'left', strength: 1.05 },
    },
    camera: { ...pushIn({ pos: HALL_CAM, look: [0.2, 1.2, -3.4], t1: 15, by: 0.14, fov: 38 }), keep: [7.4, 4] },
    cast: [
      fig('palace', [0, 0, -44], { h: 24, flat: true }),
      ...COUCHES.flatMap((c, i) => diner(c, i + 1, i === 1 ? -1 : 1, 4 + i * 0.7)),
      ...COUCHES.map((c, i) => heap(c, 2.6 + i * 0.5, 11.5 + i * 0.5, i + 4)),
      ...FALLS.map(([x, z, t], i) => falling(x, z, t, i)),
      // the host, apart, laughing
      fig(PRIEST, [3, 0, -1.2], { face: -1, pose: 'cheer', motion: { kind: 'bob', speed: 2, amount: 0.03 } }),
      ...HALL_DESK.cast,
    ],
    fx: [...HALL_DESK.fx, ...roseLight([0.1, 0, -3.4], 8), fx('glow', [0.2, 3.2, -4], { size: 16, colour: 'rose', strength: 0.9, flicker: 0.05 })],
    captions: [
      say(0.8, 7, "In one tale violets and other flowers pour from the ceiling and smother the emperor's dinner guests."),
      aside(8.2, 6.5, 'Only the *Historia Augusta* tells this story. Lawrence Alma-Tadema adds roses in his painting of 1888.'),
    ],
    sources: ['Historia Augusta, Heliogabalus 21.5', 'Lawrence Alma-Tadema, The Roses of Heliogabalus (1888)'],
    still: 11,
  }),

  card('menu', 11.6, {
    into: { kind: 'dip' },
    set: boards({ light: { from: 'left', strength: 0.9 }, sky: { preset: 'interior', tint: 'rose' }, weather: { kind: 'petals', amount: 0.35 } }),
    card: {
      // a handful of the book's flowers over its bill of fare
      emblem: { kit: 'elagabalus-flowers', v: { loose: true }, seed: 9 },
      title: 'At his dinners, says the *Historia Augusta*',
      lines: ['Camels’ heels', 'The tongues of peacocks and nightingales', 'Air cushions, let down mid-dinner', 'Ten flies, won in a lottery'],
    },
    captions: [
      say(0.6, 5.6, "The book lists the emperor's dishes and the tricks he played on his guests."),
      aside(6.4, 5.2, 'The author opens by wishing no one knew the boy had ever ruled Rome.'),
    ],
    sources: ['Historia Augusta, Heliogabalus 1.1, 20-22, 25'],
  }),
];

