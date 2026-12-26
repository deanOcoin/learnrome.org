import { army, fig, fx, k, quote, say, stage, title, view } from '../../../stage/dsl';
import type { CastSpec, Scene, SetSpec } from '../../../stage/script';
import { oneEye, PIKEMAN } from './look';

/**
 * Methone, 354, in first person: up through the siege works toward the wall, the archers on the
 * battlements; the arrow is the cut, a flash of light; and from then on
 * the view through one eye, the right side gone dark. a coin's relief has no dark to give, so
 * here the story leaves the gold for film at dusk, as it does again for the theatre at Aigai.
 */

const WALL_Z = -34;
// the wall-walk the archers stand on: the wall's drawing is 10 m high, its battlements at about 4
const WALK_Y = 3.9;

const DUSK: SetSpec = {
  sky: { preset: 'dusk', sun: { az: 10, el: 5 }, clouds: 0.3 },
  ground: { kind: 'dry' },
  fog: { density: 0.32 },
  weather: { kind: 'dust', amount: 0.25 },
  far: [
    { kind: 'hills', z: -700, h: 60, seed: 4 },
    { kind: 'mountains', z: -2600, h: 700, seed: 9 },
  ],
  light: { from: 'right' },
};

/** the town's wall, its towers and its archers, and his siege works before it */
const SIEGE: CastSpec[] = [
  fig({ kit: 'wall', v: { kind: 'greek' } }, [-14, 0, WALL_Z], { h: 10, flat: true }),
  fig({ kit: 'wall', v: { kind: 'greek' } }, [17, 0, WALL_Z], { h: 10, flat: true }),
  fig({ kit: 'tower' }, [-4.6, 0, WALL_Z + 0.6], { h: 14, flat: true }),
  fig({ kit: 'tower' }, [7.6, 0, WALL_Z + 0.6], { h: 14, flat: true }),
  army({ kit: 'archer', seed: 3 }, [1.5, WALK_Y, WALL_Z + 0.3], 6, { kind: 'stand', pose: 'fight', shape: 'line', gap: [1.5, 1], face: -1, seed: 61 }),
  // and more on the towers' tops
  army({ kit: 'archer', seed: 5 }, [-4.6, 13.3, WALL_Z + 0.4], 2, { kind: 'stand', pose: 'fight', shape: 'line', gap: [1.4, 1], face: -1, seed: 64 }),
  army({ kit: 'archer', seed: 6 }, [7.6, 13.3, WALL_Z + 0.4], 2, { kind: 'stand', pose: 'fight', shape: 'line', gap: [1.4, 1], face: -1, seed: 65 }),
  // the tower rolled up toward the wall on the left, back far enough to be seen whole (nearer, it
  // was a black pillar with no top); the ram's shed at the wall's foot, a stone-thrower
  fig({ kit: 'siege-tower', v: { bridge: 'up' } }, [-9.8, 0, -29.5], { h: 12.5 }),
  fig('ram', [5.4, 0, WALL_Z + 3.4], { h: 3.6, face: -1, pose: 'swing' }),
  fig('catapult', [9.6, 0, -14], { face: -1 }),
  // his pikemen waiting, well back to either side of the way up
  army(PIKEMAN, [-8, 0, -12], 10, { kind: 'stand', rows: 2, gap: [1.1, 1.4], seed: 62 }),
  army(PIKEMAN, [12.5, 0, -19], 6, { kind: 'stand', rows: 2, gap: [1.1, 1.4], face: -1, seed: 63 }),
];

// the volley leaves the wall here; the cut to the next scene is the arrow striking
const LOOSE = 7.6;

export const EYE: readonly Scene[] = [
  stage('methone', 9.4, {
    chapter: 'One eye',
    style: 'cinema',
    into: { kind: 'flash', dur: 0.6, colour: 'gold-light' },
    set: DUSK,
    // first person, walking up between the works toward the wall, looking up at it
    camera: {
      keys: [k(0, view([0.9, 1.7, 8], [0.7, 4.2, WALL_Z], 46)), k(9.4, view([0.4, 1.7, -3.2], [0.6, 5.6, WALL_Z], 44), 'inOut')],
      rig: { kind: 'walk', amount: 0.7 },
      keep: [10, 8],
    },
    cast: SIEGE,
    fx: [
      // the volley from the battlements, coming at him
      fx('arrows', [0, 0, 0], { from: [1.5, WALK_Y + 1.6, WALL_Z + 0.5], to: [0.5, 1.5, -9.5], n: 16, spread: 4, flight: 1.4, height: 4, every: 3, volleys: 1 }, { from: LOOSE }),
      fx('smoke', [-10.4, 8, -31], { size: 3, rise: 1.2, wind: 1.4, amount: 0.35, height: 40 }),
      fx('fire', [-9.9, 0.4, -29], { size: 1.2, width: 2, embers: 0.4 }),
    ],
    captions: [
      title(0.6, 3.4, 'Methone, 354 BCE'),
      say(1.0, 6.6, 'Athens uses the port of Methone against him. Philip lays siege and goes up to inspect the works.'),
    ],
    still: 6,
    sources: ['Diodorus 16.34.4-5', 'Justin 7.6.13-16', 'Didymus, On Demosthenes, col. 12.43-13.2'],
  }),

  stage('arrow', 10.8, {
    style: 'cinema',
    // the arrow strikes as the cut: a burst of light, and he is down
    into: { kind: 'flash', dur: 0.5, colour: 'lime-white' },
    set: DUSK,
    camera: {
      keys: [
        // knocked down to one knee, the head turned away
        k(0, view([0.3, 1.0, -2.6], [-6, 2.6, WALL_Z], 48, 8)),
        k(1.4, view([0.3, 1.05, -2.6], [-4, 2.2, WALL_Z], 47, 3), 'out'),
        // then up again, slowly, and the wall looked at with what is left
        k(6.4, view([0.35, 1.55, -2.8], [0.6, 5.4, WALL_Z], 44, 0.5), 'inOut'),
        k(10.8, view([0.4, 1.65, -3], [1.2, 6.2, WALL_Z], 42), 'inOut'),
      ],
      rig: { kind: 'stand', amount: 1.6 },
      shake: [k(0, 1), k(0.9, 0.3, 'out'), k(3, 0.06, 'out'), k(10.8, 0)],
      keep: [10, 8],
    },
    cast: SIEGE,
    fx: [
      fx('smoke', [-10.4, 8, -31], { size: 3, rise: 1.2, wind: 1.4, amount: 0.35, height: 40 }),
      fx('fire', [-9.9, 0.4, -29], { size: 1.2, width: 2, embers: 0.4 }),
      // and from here the view through one eye
      oneEye(0.05, 1.4),
    ],
    captions: [
      say(0.6, 4.2, 'From the wall an arrow hits him in the right eye.'),
      quote(4.8, 6.0, 'I saw Philip himself, his eye knocked out, his collarbone broken, his hand and leg maimed.', 'Demosthenes, his enemy (On the Crown 67)'),
    ],
    still: 8,
    sources: ['Diodorus 16.34.5', 'Justin 7.6.14-15', 'Didymus, On Demosthenes, col. 12.43-13.2', 'Demosthenes, On the Crown 67'],
  }),
];
