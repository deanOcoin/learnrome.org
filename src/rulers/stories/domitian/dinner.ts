import { fig, fx, k, keys, say, stage, title, view } from '../../../stage/dsl';
import type { CastSpec, FxSpec, Scene, Vec3 } from '../../../stage/script';
import { blackRoom, DOMITIAN, polished, senators } from './look';

/**
 * the black dinner as Cassius Dio tells it (67.9), in first person: you are one of the guests,
 * brought in at night without your slaves, on a bare black couch, and beside you stands a slab
 * like a gravestone with your name on it. then the morning, and the knock at the door.
 */

/** a guest's slab with its tomb lamp, and the lamp's light; the flame sits 12 cm right of the slab's middle */
function slab(at: Vec3, seed: number, h = 1, glow = 3.2): { cast: CastSpec; light: FxSpec } {
  return {
    cast: fig({ kit: 'domitian-slab', seed }, at, { h, pose: 'burn' }),
    // a lamp's light is added over whatever is drawn under it: kept small, so the boys who
    // pass before it stay black
    light: fx('glow', [at[0] + 0.12 * h, at[1] + 0.3 * h, at[2] + 0.05], { size: glow * h, colour: 'fire', strength: 1, flicker: 0.35 }),
  };
}

/** a guest on his black couch facing across the room (toward 1: to the right), his slab before him */
function guest(x: number, z: number, toward: 1 | -1, seed: number): { cast: CastSpec[]; light: FxSpec } {
  const s = slab([x + toward * 1.25, 0, z + 0.2], seed, 1, 2.6);
  return {
    cast: [fig({ kit: 'domitian-couch', seed }, [x, 0, z], { h: 0.9, face: toward }), fig(senators(1, seed)[0], [x + toward * 0.15, 0.42, z + 0.05], { pose: 'sit', face: toward }), s.cast],
    light: s.light,
  };
}

// the guests in two rows down the black room, facing each other across the floor, each with his
// slab and its lamp before him: an aisle of tomb lamps going away into the dark to the emperor
const GUESTS = [-1.4, -4, -6.6, -9.2].flatMap((z, i) => [guest(-2.2, z, 1, 31 + i * 2), guest(2.2, z - 0.35, -1, 32 + i * 2)]);
// your own slab, close on your left, in view from the start: the camera turns down to it at the end
const YOURS = slab([-1.25, 0, 1.5], 7, 1.05, 1.3);

/**
 * a boy painted black crossing the floor in the dance, then kneeling at a guest's feet, before
 * the lamp on his slab, so the light shows him. he crosses at an even pace, his stride matched to
 * the walk (a boy's stride is shorter than a man's: the speed given is the pace a man would need)
 */
function boy(seed: number, from: Vec3, to: Vec3, rest: Vec3, face: 1 | -1, t0: number): CastSpec {
  const pace = Math.hypot(to[0] - from[0], to[2] - from[2]) / 10;
  return fig({ kit: 'domitian-shade', seed }, keys<Vec3>([0, from], [10, to, 'linear'], [11.6, rest, 'out']), {
    face,
    pose: keys<string>([0, 'walk'], [11.6, 'kneel']),
    motion: { kind: 'walk', speed: pace * 1.35 },
    show: [k(0, 0), k(t0, 0), k(t0 + 0.8, 1)],
  });
}

export const DINNER: readonly Scene[] = [
  stage('black-dinner', 22, {
    chapter: 'The black dinner',
    into: { kind: 'dip', dur: 1.2 },
    set: blackRoom(),
    // first person, seated on your couch at the near end: down the room between the rows of
    // lamps to the emperor, then down to the slab beside you
    camera: {
      keys: [
        k(0, view([0.25, 1.15, 3.6], [0.1, 1.0, -11], 44)),
        k(9, view([0.25, 1.15, 3.5], [0.4, 0.95, -11], 44), 'inOut'),
        k(14.6, view([0.2, 1.15, 3.5], [0.2, 0.95, -11], 44), 'inOut'),
        k(18.4, view([0.15, 1.12, 3.4], [-1.25, 0.6, 1.5], 42), 'inOut'),
        k(22, view([0.15, 1.1, 3.35], [-1.25, 0.58, 1.5], 40), 'inOut'),
      ],
      rig: { kind: 'stand', amount: 0.5 },
      keep: [2.4, 2],
    },
    cast: [
      ...polished(-12.4, [], { n: 2, h: 6, black: true }),
      // the emperor at the far end, talking
      fig({ kit: 'domitian-couch', seed: 9 }, [0.1, 0, -11], { h: 0.95, face: -1 }),
      fig(DOMITIAN, [0.2, 0.45, -10.95], { pose: 'sit', face: -1 }),
      ...GUESTS.flatMap((g) => g.cast),
      // the boys cross the floor between the rows, black against the lamps, then kneel
      boy(41, [-4.6, 0, -5.4], [0.3, 0, -5.9], [0.72, 0, -6.25], 1, 0.4),
      boy(42, [-5.4, 0, -2.6], [0.2, 0, -3.4], [0.72, 0, -3.65], 1, 1.2),
      boy(43, [4.6, 0, 0.4], [-0.25, 0, -0.5], [-0.66, 0, -0.72], -1, 0.8),
      boy(44, [5.2, 0, -7.4], [-0.3, 0, -8.2], [-0.72, 0, -8.5], -1, 1.6),
      YOURS.cast,
    ],
    fx: [...GUESTS.map((g) => g.light), YOURS.light, fx('glow', [0.2, 1.4, -11.2], { size: 4, colour: 'fire', strength: 0.8, flicker: 0.2 })],
    captions: [
      title(0.6, 3.4, 'Rome, about 89'),
      say(1.2, 6.6, 'One night, Dio says, he invites the leading senators and knights to dinner, alone, without their slaves.'),
      say(8.4, 6.6, 'The room is black, floor to ceiling. Boys painted black dance round the guests, then sit at their feet.'),
      say(15.2, 6.6, "By each couch stands a slab like a gravestone, with the guest's name. The emperor talks only of death."),
    ],
    still: 12,
    sources: ['Cassius Dio 67.9.1-3'],
  }),

  stage('gifts', 13.5, {
    into: { kind: 'dip', dur: 1.2 },
    set: {
      sky: { preset: 'dawn', sun: { az: 50, el: 3 }, clouds: 0.35 },
      ground: { kind: 'stone' },
      fog: { density: 0.4 },
      far: [{ kind: 'city', z: -520, h: 60, v: { city: 'rome', era: 'flavian' }, seed: 9 }],
      light: { from: 'right' },
    },
    camera: { keys: [k(0, view([-0.6, 1.55, 5.4], [0.3, 1.55, -5.6], 36)), k(13.5, view([0.1, 1.5, 4.4], [1.0, 1.45, -5.6], 35), 'inOut')], keep: [4.4, 3] },
    cast: [
      fig('house-greek', [5, 0, -9], { h: 7.5 }),
      fig({ kit: 'door', v: { material: 'wood' }, pose: 'open' }, [3.1, 0, -6.9], { h: 3.4, flat: true }),
      // the guest at his door, grey with a night of waiting
      fig({ kit: 'senator', v: { age: 'old' }, seed: 31 }, [2.4, 0, -6.2], { face: -1 }),
      // the messenger with the slab held before him, and the boy behind him, washed and dressed
      fig({ kit: 'worker', v: { tool: 'none' }, seed: 12 }, keys<Vec3>([0, [-7, 0, -5.4]], [6.4, [0.7, 0, -5.4], 'out']), { pose: keys<string>([0, 'walk'], [6.4, 'stand']), motion: { kind: 'walk', speed: 1.2 } }),
      fig({ kit: 'domitian-slab', v: { lamp: false, metal: true }, seed: 31 }, keys<Vec3>([0, [-6.68, 0.62, -5.27]], [6.4, [1.02, 0.62, -5.27], 'out']), { h: 0.74 }),
      fig({ kit: 'child', seed: 6 }, keys<Vec3>([0, [-9.4, 0, -5.8]], [7.2, [-1.3, 0, -5.8], 'out']), { pose: keys<string>([0, 'walk'], [7.2, 'stand']), motion: { kind: 'walk', speed: 1.1 } }),
      fig('tree-cypress', [-10, 0, -16], { h: 12 }),
    ],
    captions: [
      say(0.8, 6.4, 'Sent home with slaves they do not know, each guest waits to be killed. Then a messenger comes.'),
      // Dio has the gifts brought in one after another, the boy last
      say(7.5, 5.8, 'They are gifts: the slab, made of silver, the costly dishes, and the boy, washed and dressed.'),
    ],
    still: 8.5,
    sources: ['Cassius Dio 67.9.4-5'],
  }),
];
