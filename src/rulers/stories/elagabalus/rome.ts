import { army, dolly, far, fig, fx, ground, k, pushIn, quote, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Scene, Vec3 } from '../../../stage/script';
import { boards, GUARD, MAESA, people, PRIEST, STONE } from './look';

/**
 * act two, as Herodian and Dio tell it: the painting sent ahead to the senate house, the temple on
 * the Palatine, the Vestal bride, and the midsummer procession, from the side and then through
 * the priest's own eyes as he runs backwards before his god.
 */

// the god's white horses in rich trappings, gold and discs in Herodian (5.6.7), cloths of purple here
const WHITE = { kit: 'horse', v: { colour: 'white', dressed: 'consul' } } as const;
const SENATE_CAM: Vec3 = [0.5, 1.55, 3.2];
/** a senator serving at the god's altar in a Syrian robe; n of them, each his own face */
const SERVER: ArtRef = { kit: 'elagabalus-priest', v: { as: 'senator' } };
const servers = (n: number, from: number): ArtRef[] => Array.from({ length: n }, (_, i) => ({ ...SERVER, seed: from + i + 1 }));
const TEMPLE_CAM: Vec3 = [0.4, 1.8, 9.6];

/** the god's procession: six horses abreast seen from their near side, the car, and him before it */
function procession(x0: number, z: number, speed: number, dur: number): CastSpec[] {
  const move = (dx: number, dz = 0): ReturnType<typeof k<Vec3>>[] => [k(0, [x0 + dx, 0, z + dz]), k(dur, [x0 + dx + speed * dur, 0, z + dz], 'linear')];
  return [
    // the five far horses first, each behind its neighbour and a little out of step, so all six show
    ...[
      [1.1, 4],
      [0.4, 3.2],
      [1.3, 2.4],
      [0.7, 1.6],
      [-0.1, 0.8],
    ].map(([dx, dz], i) => fig({ ...WHITE, seed: 2 }, move(dx, -dz), { pose: 'walk', motion: { kind: 'walk', speed: speed * (1 + i * 0.03) } })),
    fig({ kit: 'black-stone', pose: 'roll' }, move(-3.1, -1.2), { h: 3 }),
    fig({ ...WHITE, seed: 1 }, move(0.6, 0), { pose: 'walk', motion: { kind: 'walk', speed } }),
    // he runs ahead of them backwards, looking up at the god, a guard at his side to hold him up
    fig({ ...GUARD, seed: 11 }, move(3.9, -0.7), { pose: 'walk', motion: { kind: 'walk', speed } }),
    // his fists on the reins of the near horse, a metre in front of him: nobody drives, he leads
    fig({ ...PRIEST, v: { reins: true } }, move(3.0, 0.25), { pose: 'run', face: -1, motion: { kind: 'run', speed: speed * 0.6 } }),
  ];
}

const PARADE_DUR = 9.2;
const PARADE_SPEED = 1.5;
const RUN_DUR = 14.2;
const RUN_SPEED = 1.6;

/**
 * the crowd along the road, either side, for the run: rows that the camera passes. four people in
 * all, one pose, told apart by where they stand and how fast they cheer: the camera passes within
 * a few metres of each, so every different drawing is a set of large frames, and twenty of them
 * took the whole scene's textures (146.6 MB of a budget of 150, everything drawn smaller to fit)
 */
function roadside(z0: number, z1: number): CastSpec[] {
  const out: CastSpec[] = [];
  let n = 0;
  for (let z = z0; z < z1; z += 3.2) {
    for (const side of [-1, 1]) {
      n++;
      const who: ArtRef = n % 4 === 0 ? { kit: 'citizen', seed: 34 } : { kit: 'crowd-person', seed: 31 + (n % 3) };
      out.push(fig(who, [side * (3.4 + (n % 2) * 0.7), 0, z + (n % 3) * 0.5], { pose: 'cheer', face: side < 0 ? 1 : -1, motion: { kind: 'cheer', speed: 0.9 + (n % 3) * 0.2 } }));
    }
  }
  return out;
}

export const ROME_SCENES: readonly Scene[] = [
  // a senator's eyes: up past the altar and the statue of Victory to the painting over them
  stage('portrait', 14.8, {
    chapter: 'A god comes to Rome',
    set: { sky: { preset: 'interior' }, ground: ground('marble'), fog: { density: 0.2 }, light: { from: 'left', strength: 1.05 } },
    camera: {
      // up to the painting, but not so far that Victory sinks under the captions
      keys: [k(0, { pos: SENATE_CAM, look: [0, 2.2, -8], fov: 44 }), k(14.8, { pos: [0.3, 1.5, 2.6], look: [0, 4.5, -8], fov: 44 }, 'inOut')],
      rig: { kind: 'stand', amount: 0.6 },
      keep: [5, 7],
    },
    cast: [
      fig({ kit: 'gallery-column' }, [-3.4, 0, -9.2], { h: 10, flat: true }),
      fig({ kit: 'gallery-column' }, [3.4, 0, -9.2], { h: 10, flat: true }),
      fig({ kit: 'elagabalus-portrait' }, [0, 3.5, -8.8], { h: 5.2, flat: true }),
      fig({ kit: 'victory' }, [0.2, 0, -8.3], { h: 3.2, face: -1 }),
      fig({ kit: 'altar', pose: 'burn' }, [0, 0, -6.4], { h: 1.1 }),
      fig({ kit: 'senator', v: { age: 'old' }, seed: 31 }, [-1.5, 0, -5.6], { face: 1, pose: 'raise' }),
      fig({ kit: 'senator', seed: 32 }, [1.7, 0, -5.9], { face: -1 }),
      fig({ kit: 'senator', seed: 34 }, [2.7, 0, -6.6], { face: -1 }),
    ],
    fx: [
      fx('smoke', [0, 1.2, -6.4], { size: 0.5, height: 6, rise: 0.5, wind: 0.05, amount: 0.45, colour: 'ash' }),
      fx('glow', [0, 1.3, -6.4], { size: 2, colour: 'fire', strength: 0.5, flicker: 0.45 }),
      fx('light-shaft', [-2.4, 13, -8.6], { angle: 12, length: 10, width: 3.2, shafts: 2, strength: 0.5, colour: 'footlight' }),
    ],
    captions: [
      say(0.8, 6.5, "Wintering in Nicomedia, he sends a portrait on ahead to Rome. He's wearing his priestly robes."),
      say(7.7, 6.8, 'It hangs over Victory in the senate house, Herodian says. Incense meant for her rises to him too.'),
    ],
    sources: ['Herodian 5.5.3-7'],
    still: 10,
  }),

  stage('temple', 15.2, {
    into: { kind: 'dip' },
    set: {
      sky: { preset: 'afternoon', clouds: 0.25, sun: { az: -40, el: 30 } },
      ground: ground('stone'),
      far: [far('city', -400, { h: 50, v: { city: 'rome' }, seed: 3 }), far('hills', -1500, { seed: 6 })],
      fog: { density: 0.2 },
      light: { from: 'left', strength: 1.1 },
    },
    camera: { ...pushIn({ pos: TEMPLE_CAM, look: [0.2, 2.6, -6], t1: 15.2, by: 0.2, fov: 38 }), keep: [9, 5.5] },
    cast: [
      fig({ kit: 'temple-roman', v: { columns: 8, order: 'corinthian' } }, [0, 0, -26], { h: 18, flat: true }),
      fig(STONE, [0, 0, -9], { h: 3.6 }),
      fig({ kit: 'altar', pose: 'burn' }, [0, 0, -5.4], { h: 1.1 }),
      // Rome's great officials in Syrian robes, holding up the offerings (Herodian 5.5.10)
      army(SERVER, [-4.6, 0, -6.4], 5, { kind: 'stand', pose: 'raise', shape: 'line', gap: [1, 1], face: 1, seed: 51, jitter: 0.2, variants: servers(5, 0) }),
      army(SERVER, [4.6, 0, -6.6], 5, { kind: 'stand', pose: 'raise', shape: 'line', gap: [1, 1], face: -1, seed: 61, jitter: 0.2, variants: servers(5, 5) }),
      fig({ kit: 'woman', seed: 3 }, [-2.6, 0, -3.8], { face: 1, pose: 'cheer', motion: { kind: 'bob', speed: 1.6, amount: 0.02 } }),
      fig({ kit: 'woman', seed: 5 }, [2.8, 0, -3.9], { face: -1, pose: 'cheer', motion: { kind: 'bob', speed: 1.6, amount: 0.02 } }),
      fig(PRIEST, [k(0, [-1.2, 0, -3.2]), k(6.5, [1.2, 0, -3.2], 'inOut'), k(15.2, [-0.4, 0, -3.2], 'inOut')], { pose: 'cheer', motion: { kind: 'bob', speed: 1.5, amount: 0.04 } }),
    ],
    fx: [fx('glow', [0, 1.3, -5.4], { size: 2.4, colour: 'fire', strength: 0.6, flicker: 0.45 }), fx('smoke', [0, 1.2, -5.4], { size: 0.6, height: 8, rise: 0.6, wind: 0.2, amount: 0.4 })],
    captions: [
      say(0.8, 6.7, 'Up on the Palatine he builds his god a temple. He ranks him above Jupiter, Dio complains.'),
      say(7.9, 7, 'In Syrian robes the officials bring his offerings. The senators watch as if at the theater, Herodian says.'),
    ],
    sources: ['Herodian 5.5.8-10', 'Cassius Dio 80.11.1', 'Historia Augusta, Heliogabalus 3.4', 'the remains of the temple on the Palatine (the Vigna Barberini)'],
    // while he dances clear of the stone, not in front of it
    still: 8.6,
  }),

  stage('vestal', 13, {
    into: { kind: 'dip' },
    set: boards({ sky: { preset: 'interior' }, ground: ground('marble'), fog: { density: 0.2 }, weather: { kind: 'petals', amount: 0.3 } }),
    camera: { ...pushIn({ pos: [0.2, 1.65, 6.6], look: [0.2, 1.5, -3], t1: 13, by: 0.18, fov: 36 }), keep: [6, 3.6] },
    cast: [
      fig('palace', [0, 0, -60], { h: 30, flat: true }),
      fig(STONE, [-3.4, 0, -6], { h: 3 }),
      fig({ kit: 'vestal', seed: 4 }, [0.8, 0, -2.6], { face: -1 }),
      fig(PRIEST, [-0.4, 0, -2.6], { face: 1, pose: [k(0, 'stand'), k(6.4, 'raise')] }),
      fig(MAESA, [2.4, 0, -3.4], { face: -1 }),
      // two senators at the back, scandalised, inside the frame
      fig({ kit: 'senator', v: { age: 'old' }, seed: 71 }, [3.7, 0, -4.8], { face: -1, pose: 'point' }),
      fig({ kit: 'senator', seed: 72 }, [4.6, 0, -5.6], { face: -1, pose: 'raise' }),
    ],
    fx: [fx('glow', [-3.4, 1.8, -5.6], { size: 3, colour: 'footlight', strength: 0.35, flicker: 0.1 })],
    captions: [
      say(0.8, 5.2, 'He breaks the law by marrying Aquilia Severa, a Vestal Virgin.'),
      quote(6.4, 6.6, 'So that godlike children may be born of me, the high priest, and her, the high priestess.', 'Elagabalus, as Dio reports him (80.9.3)'),
    ],
    sources: ['Cassius Dio 80.9.3-4', 'Herodian 5.6.2', 'the coins of Julia Aquilia Severa'],
    still: 9.5,
  }),

  // midsummer: the procession seen from the side, the camera keeping pace
  stage('parade', PARADE_DUR, {
    into: { kind: 'dip' },
    set: {
      sky: { preset: 'afternoon', clouds: 0.2, sun: { az: 30, el: 28 } },
      ground: ground('sand', { tint: 'gold' }),
      far: [far('city', -260, { h: 40, v: { city: 'rome' }, seed: 5 }), far('hills', -1200, { seed: 2 })],
      fog: { density: 0.2 },
      weather: { kind: 'petals', amount: 0.45 },
      light: { from: 'right', strength: 1.15 },
    },
    // centred a little behind the horses, so a phone's frame holds the car and its stone as well as him
    camera: { ...dolly({ from: [-1.7, 1.9, 9.5], to: [PARADE_SPEED * PARADE_DUR - 1.7, 1.9, 9.5], look: [[-1.7, 1.6, -2], [PARADE_SPEED * PARADE_DUR - 1.7, 1.6, -2]], t1: PARADE_DUR, fov: 38, ease: 'linear' }), keep: [9.6, 4] },
    cast: [
      ...procession(-1.6, -2, PARADE_SPEED, PARADE_DUR),
      army({ kit: 'crowd-person' }, [6, 0, -8.5], 30, { kind: 'stand', pose: 'cheer', shape: 'line', gap: [1.3, 1], jitter: 0.45, seed: 17, variants: people(6, 40) }),
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [18, 0, -40], { h: 15, flat: true }),
      // off to the right, so the black stone reads against the sky rather than against its arches
      fig({ kit: 'basilica' }, [44, 0, -52], { h: 14, flat: true }),
    ],
    captions: [
      say(0.8, 7, "Each midsummer six white horses draw the god's chariot through Rome. There's no driver on board."),
    ],
    sources: ['Herodian 5.6.6-7'],
    still: 6,
  }),

  // first person: running backwards before the god, the horses' heads in front of you
  stage('backwards', RUN_DUR, {
    into: { kind: 'cut' },
    set: {
      sky: { preset: 'afternoon', clouds: 0.2, sun: { az: 160, el: 30 } },
      ground: ground('sand', { tint: 'gold' }),
      far: [far('city', -220, { h: 46, v: { city: 'rome' }, seed: 7 }), far('hills', -1100, { seed: 3 })],
      fog: { density: 0.22 },
      weather: { kind: 'petals', amount: 0.4 },
      light: { from: 'left', strength: 1.15 },
    },
    camera: {
      keys: [k(0, { pos: [0, 1.62, 0], look: [0, 2.5, -30], fov: 50 }), k(RUN_DUR, { pos: [0, 1.62, RUN_SPEED * RUN_DUR], look: [0, 2.5, RUN_SPEED * RUN_DUR - 30], fov: 50 }, 'linear')],
      rig: { kind: 'run', amount: 0.55, hold: [{ kit: 'elagabalus-hold-team', pose: 'run' }] },
    },
    cast: [
      fig({ kit: 'elagabalus-stone', v: { base: 'car' } }, [k(0, [0, 0, -7.5]), k(RUN_DUR, [0, 0, RUN_SPEED * RUN_DUR - 7.5], 'linear')], { h: 4.6 }),
      // his guards at his own elbows, turned to him with a hand out to catch him: close enough to
      // be beside you and not beside the horses, where they walked on the spot into the team. an
      // upright phone's view is too narrow to hold anyone at your side: it sees the team and the god
      ...([-1, 1] as const).map((side) =>
        fig({ ...GUARD, seed: 13 }, [k(0, [side * 1.7, 0, -3]), k(RUN_DUR, [side * 1.7, 0, RUN_SPEED * RUN_DUR - 3], 'linear')], {
          face: side < 0 ? 1 : -1,
          pose: 'point',
          motion: { kind: 'bob', speed: 2.6, amount: 0.03 },
        }),
      ),
      ...roadside(-30, RUN_SPEED * RUN_DUR + 4),
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [-16, 0, -44], { h: 16, flat: true }),
      fig({ kit: 'basilica' }, [18, 0, -50], { h: 14, flat: true }),
    ],
    captions: [
      title(0.6, 3.4, 'Rome, midsummer'),
      say(1.2, 6.4, 'Look ahead of the horses. The emperor runs backward, reins in hand, his eyes on the god.'),
      // in Herodian 5.6.8 the gold dust and the guards both keep him from stumbling
      say(8.0, 6.1, 'Guards steady him. Gold dust underfoot keeps him from slipping, Herodian says.'),
    ],
    sources: ['Herodian 5.6.6-8'],
    still: 7,
  }),
];
