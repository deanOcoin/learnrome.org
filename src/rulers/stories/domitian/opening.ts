import { army, crowd, fig, fx, k, keys, quote, say, stage, title, view } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec3 } from '../../../stage/script';
import { DOMITIAN, DOMITIAN_HOME, GUARD, hall, people, polished } from './look';

/**
 * the hook: the emperor walking his colonnade, his reflection keeping pace in the polished stone
 * and the guards behind him showing in it too. then the younger son: the triumph of 71, where
 * his father and his brother ride and he follows on a white horse, and the flies.
 */

// the wall stands at z = -6; he walks along it 2.2 m out, the guards a few paces behind
const WALL_Z = -6;
const WALK: readonly (readonly [number, Vec3])[] = [
  [0, [4, 0, -4.1]],
  [14, [-2, 0, -4.1]],
];
// at an even pace: an eased key would slide the feet as the walk slowed
const walker = (dx: number, dz = 0) => WALK.map(([t, v], i) => k<Vec3>(t, [v[0] + dx, 0, v[2] + dz], i ? 'linear' : undefined));

const PORTICO_CAST: CastSpec[] = [
  fig(DOMITIAN, walker(0), { face: -1, pose: 'walk', motion: { kind: 'walk', speed: 0.45 } }),
  fig({ ...GUARD, seed: 5 }, walker(3.4, 0.5), { face: -1, pose: 'march', motion: { kind: 'march', speed: 0.45 } }),
  fig({ ...GUARD, seed: 6 }, walker(5.2, 0.9), { face: -1, pose: 'march', motion: { kind: 'march', speed: 0.45 } }),
];

// the flies and the stylus: each fly loops about the table, then lands where the stylus comes
// down and sits still a beat before the blow. HIT is where the point meets the table
const HIT: Vec3 = [0.25, 0.69, -3.38];
const BLOWS = [4.8, 7.8, 11] as const;

/** a fly in the air until it lands at the stylus's mark, then still there until the blow */
function fly(seed: number, path: readonly (readonly [number, Vec3])[], blow: number): CastSpec[] {
  const land = blow - 0.9;
  const air = [...path.filter(([t]) => t < land - 0.6).map(([t, v], i) => k<Vec3>(t, v, i ? 'inOut' : undefined)), k<Vec3>(land, [HIT[0], HIT[1] + 0.05, HIT[2]], 'out')];
  return [
    fig({ kit: 'domitian-fly', seed }, air, { pose: 'fly', h: 0.26, motion: { kind: 'float', speed: 2.2 + seed * 0.4, amount: 0.03 }, show: [k(0, 1), k(land - 0.02, 1), k(land, 0)] }),
    fig({ kit: 'domitian-fly', seed }, [HIT[0], HIT[1] + 0.05, HIT[2]], { pose: 'still', h: 0.3, show: [k(0, 0), k(land - 0.02, 0), k(land, 1), k(blow, 1), k(blow + 0.04, 0)] }),
  ];
}

const FLIES: CastSpec[] = [
  ...fly(0, [[0, [1.3, 1.5, -3.3]], [1.6, [0.7, 1.2, -3.2]], [3.0, [1.2, 1.35, -3.3]]], BLOWS[0]),
  ...fly(1, [[0, [0.3, 1.8, -3.2]], [2.4, [1.1, 1.9, -3.3]], [4.6, [0.6, 1.55, -3.2]], [6.2, [1.3, 1.4, -3.3]]], BLOWS[1]),
  ...fly(2, [[0, [1.7, 1.15, -3.3]], [3, [1.3, 1.0, -3.3]], [6, [1.8, 1.3, -3.3]], [8.4, [1.0, 1.6, -3.2]], [9.6, [1.5, 1.25, -3.3]]], BLOWS[2]),
];

export const OPENING: readonly Scene[] = [
  stage('portico', 14, {
    chapter: 'The polished stone',
    set: { sky: { preset: 'afternoon', sun: { az: -50, el: 20 }, clouds: 0.25 }, ground: { kind: 'marble' }, fog: { density: 0.16 }, light: { from: 'left', strength: 1.05 } },
    camera: {
      // from along the colonnade, so the stone shows each man beside himself
      keys: [k(0, view([-5.0, 1.7, 2.6], [3.5, 1.95, WALL_Z], 38)), k(14, view([-5.8, 1.65, 2.0], [0.3, 1.95, WALL_Z], 38), 'inOut')],
      keep: [5.2, 4.2],
    },
    cast: [
      // the stone bright enough to show them all, the guards too
      ...polished(WALL_Z, PORTICO_CAST, { n: 2, sheen: 0.8 }),
      ...PORTICO_CAST,
      // the colonnade's open side, at our back and to the left
      fig('gallery-column', [-9.6, 0, -1.2], { h: 8 }),
    ],
    captions: [
      title(0.6, 3.4, 'Rome, about 95'),
      say(1.2, 6.6, 'Late in his reign Domitian lines the walls along his walk with brightly polished stone, phengite.'),
      say(7.9, 5.8, 'Suetonius says he can watch everything behind him in that stone.'),
    ],
    still: 9.5,
    sources: ['Suetonius, Domitian 14.4', 'Pliny the Elder, Natural History 36.163'],
  }),

  stage('triumph', 15, {
    chapter: 'The younger son',
    into: { kind: 'ink', dur: 1.2 },
    set: {
      sky: { preset: 'afternoon', sun: { az: -30, el: 16 }, clouds: 0.3 },
      ground: { kind: 'stone' },
      fog: { density: 0.28 },
      // hills, not the kit's skyline of Rome: that has the Colosseum, not yet built in 71
      far: [{ kind: 'hills', z: -620, h: 60, seed: 4 }],
      light: { from: 'left' },
    },
    // from a step above the crowd: the chariots first, then back along the line to the horseman
    camera: {
      keys: [k(0, view([-1.4, 3.1, 9.5], [-1, 1.7, -8.5], 38)), k(7, view([-5.8, 3.05, 9.2], [-5.4, 1.7, -8.5], 37.5), 'inOut'), k(15, view([1.5, 3, 8.6], [1.9, 1.7, -8.5], 37), 'inOut')],
      keep: [7.5, 4.6],
    },
    cast: [
      // the Forum along the Sacred Way: an arch, a basilica, Vesta's round temple, the Capitol's temple
      fig({ kit: 'arch', v: { bays: 1 } }, [26, 0, -40], { h: 22 }),
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [-30, 0, -70], { h: 24 }),
      fig('basilica', [-3, 0, -56], { h: 15 }),
      fig('temple-round', [12, 0, -36], { h: 10 }),
      fig('insula', [-52, 0, -90], { h: 22 }),
      crowd('crowd-person', [0, 0, -16], 40, { cheer: true, spread: 1.4, seed: 12, variants: people(10, 0) }),
      // father and elder son in their chariots, the younger behind them on a white horse
      fig({ kit: 'chariot', v: { kind: 'triumph' }, seed: 1 }, keys<Vec3>([0, [3, 0, -8.5]], [15, [19.5, 0, -8.5], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 1.1 } }),
      fig({ kit: 'chariot', v: { kind: 'triumph' }, seed: 2 }, keys<Vec3>([0, [-6, 0, -8.5]], [15, [10.5, 0, -8.5], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 1.1 } }),
      fig({ kit: 'horse', v: { colour: 'white', tack: true } }, keys<Vec3>([0, [-14, 0, -8]], [15, [2.5, 0, -8], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 1.1 } }),
      fig({ kit: 'domitian-emperor', v: { crown: 'none' }, seed: 3 }, keys<Vec3>([0, [-14.1, 1.05, -7.9]], [15, [2.4, 1.05, -7.9], 'linear']), { pose: 'sit', motion: { kind: 'bob', speed: 1.1, amount: 0.03 } }),
      // the people along the Sacred Way, the near ones seen from behind, heads and shoulders
      army('crowd-back', [-1, -0.4, 3.2], 9, { kind: 'stand', shape: 'line', gap: [1.5, 1], jitter: 0.4, seed: 23 }),
    ],
    captions: [
      title(0.6, 3.4, 'Rome, 71'),
      say(1, 7, 'At the Jerusalem triumph Domitian, nineteen, rides a white horse. His father and brother ride in chariots.'),
      say(8.4, 6.4, 'Titus rules with their father. Only when fever kills Titus in 81 does his younger brother take over.'),
    ],
    still: 9,
    sources: ['Suetonius, Domitian 2', 'Josephus, Jewish War 7.152', 'Suetonius, Titus 6 and 11'],
  }),

  stage('flies', 14, {
    into: { kind: 'dip', dur: 1 },
    set: hall({ light: { from: 'right', strength: 1 } }),
    // back across the room: the emperor alone at his table, the door behind him
    camera: {
      // follow the stylus in for two blows, then give the visitor at the door his cue
      keys: [
        k(0, view([1.2, 1.5, 2.5], [-0.3, 1.05, -4.1], 36)),
        k(6.9, view([1.25, 1.33, 0.55], [0.28, 1.02, -3.45], 33), 'inOut'),
        k(7.8, view([1.25, 1.33, 0.55], [0.28, 1.02, -3.45], 33)),
        k(10.8, view([0.95, 1.45, 1.7], [-0.25, 1.0, -4.1], 34.5), 'inOut'),
      ],
      keep: [4.6, 2.9],
    },
    cast: [
      fig({ kit: 'domitian-wall', v: { mirror: false } }, [2, 0, -6.8], { h: 6, flat: true }),
      fig({ kit: 'door', v: { material: 'wood' } }, [-2.5, 0, -6.5], { h: 3, flat: true, pose: keys<string>([0, 'shut'], [9.2, 'ajar']) }),
      // a courtier puts his head round the door
      fig({ kit: 'senator', seed: 7 }, keys<Vec3>([9.2, [-2.5, 0, -6.45]], [10.1, [-2.15, 0, -6.2], 'out']), { face: 1, from: 9.2, show: [k(9.2, 0), k(9.55, 1)] }),
      fig({ ...DOMITIAN_HOME, v: { ...DOMITIAN_HOME.v, seat: 'stool' } }, [-0.1, 0, -3.4], {
        pose: keys<string>([0, 'poised'], [BLOWS[0], 'struck'], [BLOWS[0] + 1.1, 'poised'], [BLOWS[1], 'struck'], [BLOWS[1] + 1.1, 'poised'], [BLOWS[2], 'struck']),
      }),
      fig('domitian-table', [0.75, 0, -3.45], { h: 0.95 }),
      ...FLIES,
    ],
    fx: [fx('light-shaft', [3.5, 6.5, -6], { angle: 26, length: 9, width: 2.4, strength: 0.4, shafts: 2 })],
    captions: [
      say(0.8, 6.8, 'Early on he spends hours spearing flies with a stylus, says Suetonius. Is anyone in with him?'),
      quote(9.8, 4, 'Not even a fly.', 'Vibius Crispus, asked if anyone was in with the emperor (Suetonius, Domitian 3)'),
    ],
    // the last fly gone, the courtier at the door
    still: 11.6,
    sources: ['Suetonius, Domitian 3.1'],
  }),
];
