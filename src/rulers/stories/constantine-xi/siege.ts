import { army, aside, card, fig, fx, k, keys, say, stage, title, view } from '../../../stage/dsl';
import type { CastSpec, Key, Scene, Vec3 } from '../../../stage/script';
import { camp, CRENEL_X, EYE, JANISSARY, outerWall, parapet, stockade } from './look';

/**
 * the siege, April 1453: the guns at the walls in first person, through a gap in the battlements;
 * the count of the defenders; the boom across the Golden Horn; and the ships hauled over the hill
 * behind Galata on 22 April.
 */

const DAY_CAMP = camp(-360, 560, 14, 21);

/** the hill behind Galata, as drawn (src/stage/kit/extra/constantine-xi.ts ridgeY): 350 m across, 70 high */
const HILL_W = 350;
const HILL_H = 70;
const HILL_Z = -330;
function ridge(u: number): number {
  const x = (u - 0.52) / 0.3;
  return (Math.exp(-x * x) * 0.86 + 0.06) * HILL_H;
}
/** a ship riding the timber road from u0 to u1 of the hill's width over the scene */
function hauled(u0: number, u1: number, dur: number, seed: number, face: 1 | -1): CastSpec {
  const steps = 8;
  const at: Key<Vec3>[] = [];
  const turn: Key<number>[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = u0 + ((u1 - u0) * i) / steps;
    const x = -HILL_W / 2 + u * HILL_W;
    // the slope under the hull tips it, bow down on the way down
    const du = 0.004;
    const slope = (ridge(u + du) - ridge(u - du)) / (2 * du * HILL_W);
    at.push(k((dur * i) / steps, [x, ridge(u) - 0.6, HILL_Z + 2] as Vec3, i === 0 ? undefined : 'linear'));
    turn.push(k((dur * i) / steps, (Math.atan(slope) * 180) / Math.PI, i === 0 ? undefined : 'linear'));
  }
  return fig({ kit: 'galley-ottoman', seed }, at, { h: 16, face, turn, pose: 'row', motion: { kind: 'row', speed: 0.4 } });
}

export const SIEGE: readonly Scene[] = [
  stage('guns', 17, {
    chapter: 'The siege',
    into: { kind: 'dip', dur: 1 },
    // leaning into the gap: the breach and its repairs clear of the caption on a phone, the guns beyond
    still: 13.5,
    set: {
      sky: { preset: 'afternoon', sun: { az: -24, el: 7 }, clouds: 0.55 },
      ground: { kind: 'dry' },
      fog: { density: 0.38 },
      weather: { kind: 'dust', amount: 0.25 },
      far: [
        { kind: 'camp', z: -950, h: 40, seed: 5 },
        { kind: 'hills', z: -2400, h: 140, seed: 6 },
      ],
      light: { from: 'left', strength: 1 },
    },
    // first person, standing in a gap of the battlements, looking straight out over the outer wall
    camera: {
      keys: [
        k(0, view([CRENEL_X, EYE, 0.75], [CRENEL_X - 6, -10, -200], 50)),
        k(9, view([CRENEL_X, EYE, 0.7], [CRENEL_X + 2, -11, -200], 50), 'inOut'),
        // with the night's caption, a lean into the gap and a look down at the breach and its repairs
        // (on a phone they would sit under the caption otherwise)
        k(15.5, view([CRENEL_X, EYE, 0.45], [CRENEL_X + 4, -40, -160], 50), 'inOut'),
      ],
      rig: { kind: 'stand', amount: 0.7 },
      shake: keys<number>([0, 0], [8.4, 0], [8.7, 0.7], [9.8, 0.1], [10.4, 0]),
      keep: [60, 26],
    },
    cast: [
      ...parapet(-0.4, 'left'),
      // the outer wall, broken in front, and the night's repairs packed into the breach
      ...outerWall(-20, 36),
      ...stockade(-20.6, 36),
      army('archer', [-8, 0, -18.4], 5, { kind: 'stand', shape: 'line', gap: [4.2, 0], pose: 'fight', seed: 12 }),
      // the guns in their battery, and the janissaries drawn up behind
      fig('bombard', [-26, 0, -95], { h: 5 }),
      fig('bombard', [30, 0, -120], { h: 3.4, face: -1 }),
      fig({ kit: 'bombard', seed: 2 }, [70, 0, -150], { h: 3, face: -1 }),
      army(JANISSARY, [6, 0, -170], 60, { kind: 'stand', rows: 4, gap: [2.4, 3], pose: 'stand', jitter: 0.4, seed: 31 }),
      fig('banner', [2, 0, -166], { pose: 'fly', h: 9, motion: { kind: 'sway', speed: 0.3, amount: 2 } }),
      fig({ kit: 'banner', seed: 2 }, [34, 0, -175], { pose: 'fly', h: 9, motion: { kind: 'sway', speed: 0.27, amount: 2 } }),
      ...DAY_CAMP.cast,
    ],
    fx: [
      // the great gun fires; its stone strikes the outer wall in front
      fx('flash', [-21.6, 1.5, -95], { size: 10, strength: 1.3, decay: 0.6, colour: 'flame' }, { from: 7.4 }),
      fx('smoke', [-20.5, 1.5, -95], { size: 4, rise: 1.4, wind: 2.6, amount: 0.8, height: 40 }, { from: 7.4 }),
      // its stone strikes the stockade in front
      fx('dust-cloud', [2, 3, -21], { width: 22, size: 3.5, amount: 0.8, colour: 'dune', drift: 1.2 }, { from: 8.6 }),
      fx('splash', [2, 4, -21], { size: 4, drops: 50, colour: 'stone' }, { from: 8.6 }),
      // the smaller guns along the line, and the smoke of a long day's firing
      fx('flash', [27, 1, -120], { size: 8, strength: 1, decay: 0.5, colour: 'flame' }, { from: 3.2 }),
      fx('flash', [67.4, 0.9, -150], { size: 7, strength: 1, decay: 0.5, colour: 'flame' }, { from: 13 }),
      fx('smoke', [50, 3, -140], { size: 6, rise: 1, wind: 2.5, amount: 0.5, height: 50 }),
      ...DAY_CAMP.fx,
    ],
    captions: [
      title(0.8, 3.6, 'The land walls, April 1453'),
      say(1.4, 6.8, 'The guns pound the city every day. The great gun fires slowly. Its stones knock down whole lengths of wall.'),
      say(9.4, 6.8, 'At night men pack the gaps with earth, timber and barrels. By day they fight from the ruins.'),
    ],
    sources: ['Nicolò Barbaro, Diary of the Siege of Constantinople (April 1453)', 'Leonard of Chios, Letter to Pope Nicholas V (1453)', 'Kritoboulos, History of Mehmed the Conqueror 1'],
  }),

  card('count', 15, {
    into: { kind: 'fade', dur: 1.2 },
    set: {
      sky: { preset: 'night', moon: { az: 20, el: 20, phase: 0.4 }, stars: 0.7, clouds: 0.4 },
      ground: { kind: 'dry' },
      fog: { density: 0.5 },
      far: [{ kind: 'walls', z: -400, h: 24, seed: 3 }],
    },
    card: {
      figure: {
        value: '4,773',
        label: "men of the city fit to fight, by Sphrantzes' count, and besides them about 200 foreigners",
        note: 'With the Genoese and Venetians perhaps 7,000 in all. Modern historians put the Ottoman army at 50,000 to 80,000.',
      },
    },
    captions: [
      say(0.8, 7, 'Constantine asks his friend Sphrantzes to count the men fit to fight and tell no one else.'),
      aside(8.2, 6.6, 'A Genoese captain, Giovanni Giustiniani, brings 700 men. Constantine puts him in charge of the land walls.'),
    ],
    sources: ['George Sphrantzes, Chronicle 35', 'Leonard of Chios, Letter to Pope Nicholas V (1453)', 'Nicolò Barbaro, Diary of the Siege of Constantinople (January 1453)'],
  }),

  stage('chain', 14, {
    into: { kind: 'dip', dur: 1 },
    still: 9,
    set: {
      // looking east down the Horn toward the Bosporus, so the low sun ahead is the morning's
      sky: { preset: 'dawn', sun: { az: -8, el: 3 }, clouds: 0.4 },
      ground: { kind: 'water' },
      fog: { density: 0.28 },
      far: [
        { kind: 'hills', z: -1600, h: 90, seed: 2 },
        { kind: 'mountains', z: -3200, h: 300, seed: 7 },
      ],
      light: { from: 'left', strength: 1 },
    },
    // low over the water just inside the boom, looking out toward the Bosporus
    camera: { keys: [k(0, view([-3, 1.3, 6], [2, 2.2, -200], 38)), k(14, view([3, 1.2, 3], [4, 2.4, -200], 38), 'inOut')], keep: [40, 12] },
    cast: [
      // the boom from the city's sea wall (right) to Galata (left), a log's length every 11.2 m
      ...Array.from({ length: 22 }, (_, i) => fig({ kit: 'constantine-xi-boom', seed: i % 3 }, [-118 + i * 11.2, 0, -9 - i * 0.01], { h: 1.4, flat: true, motion: { kind: 'float', speed: 0.15, amount: 0.1 } })),
      // Galata on its hill to the left, the city's towers to the right
      fig({ kit: 'constantine-xi-hill', v: { way: false }, seed: 9 }, [-200, 0, -420], { h: 60, flat: true }),
      // the Genoese tower on the crest above Galata
      fig('constantine-xi-galata-tower', [-194, 53, -419], { h: 34 }),
      fig({ kit: 'far-city', v: { city: 'constantinople' }, seed: 2 }, [330, 0, -900], { h: 70 }),
      // the Ottoman fleet beyond
      ...[-70, -25, 15, 55, 95].map((x, i) => fig({ kit: 'galley-ottoman', seed: 20 + i }, [x, 0, -260 - i * 22], { h: 12, face: i % 2 ? 1 : -1, pose: 'row', motion: { kind: 'row', speed: 0.35 } })),
    ],
    captions: [
      title(0.8, 3.4, 'The Golden Horn'),
      say(1.4, 6.2, 'A great chain runs from the sea wall to Galata. Floating logs hold it across the harbor.'),
      say(8, 5.6, 'In April the Ottoman fleet tries to break through. The chain holds.'),
    ],
    sources: ['Nicolò Barbaro, Diary of the Siege of Constantinople (April 1453)', 'Kritoboulos, History of Mehmed the Conqueror 1', 'George Sphrantzes, Chronicle 35'],
  }),

  stage('overland', 16, {
    into: { kind: 'dip', dur: 1 },
    // the ships strung over the crest, inside the second caption
    still: 12.5,
    set: {
      // looking north from the Horn at the hill: the morning sun rises off to the right, over the Bosporus
      sky: { preset: 'dawn', sun: { az: 40, el: 4 }, clouds: 0.3 },
      ground: { kind: 'water' },
      fog: { density: 0.3 },
      far: [{ kind: 'hills', z: -1800, h: 120, seed: 8 }],
      light: { from: 'right', strength: 1.05 },
    },
    // the keep box holds the two or three ships nearest the crest: wider, an upright phone drew
    // them as specks against a sky of empty dawn
    camera: { keys: [k(0, view([30, 2.4, 20], [-4, 34, -330], 34)), k(16, view([-6, 2.8, -40], [-30, 30, -330], 34), 'inOut')], keep: [120, 70] },
    cast: [
      fig('constantine-xi-hill', [0, 0, HILL_Z], { h: HILL_H, flat: true }),
      // the ridge runs on to the left, without the road, overlapping the hill's foot so the two read as one
      fig({ kit: 'constantine-xi-hill', v: { way: false }, seed: 3 }, [-HILL_W + 40, 0, HILL_Z - 1], { h: HILL_H, flat: true }),
      // a procession of ships coming over: down the near slope to the water, over the crest, climbing
      hauled(0.42, 0.16, 16, 3, -1),
      hauled(0.55, 0.36, 16, 4, -1),
      hauled(0.68, 0.5, 16, 5, -1),
      hauled(0.82, 0.64, 16, 6, -1),
      hauled(0.97, 0.78, 16, 7, -1),
      army({ kit: 'worker', v: { tool: 'none' } }, [-40, 0, HILL_Z + 40], 16, { kind: 'walk', speed: 0.6, dir: [-1, 0, 0], shape: 'scatter', gap: [3, 3], seed: 44, face: -1 }),
      fig({ kit: 'galley-ottoman', seed: 9 }, [-170, 0, HILL_Z + 70], { h: 13, face: -1, motion: { kind: 'float', speed: 0.1, amount: 0.2 } }),
      fig({ kit: 'galley-ottoman', seed: 10 }, [-215, 0, HILL_Z + 50], { h: 13, face: -1, motion: { kind: 'float', speed: 0.1, amount: 0.2 } }),
    ],
    captions: [
      title(0.8, 3.4, 'Galata, 22 April 1453'),
      say(1.4, 7, 'Mehmed takes his ships around the chain. A road of greased timbers runs over the hill behind Galata.'),
      say(8.8, 6.8, 'Some sixty-seven ships cross that hill, Kritoboulos says, sails set and men at the oars as if at sea.'),
    ],
    sources: ['Kritoboulos, History of Mehmed the Conqueror 1', 'Nicolò Barbaro, Diary of the Siege of Constantinople (22 April 1453)', 'Doukas, History (the ships taken over land)'],
  }),
];
