import { army, fadeIn, fadeOut, fig, fx, k, keys, quote, say, stage, view } from '../../../stage/dsl';
import type { CastSpec, Key, Scene, SetSpec, Vec3 } from '../../../stage/script';
import { DOMITIAN, DOMITIAN_HOME, polished, senators } from './look';

/**
 * the last years and the end. first person in the colonnade: you walk toward the polished wall,
 * and in it come yourself, the emperor, and the men behind you. then the hour he feared, the
 * steward with the bandaged arm (seen as the wall saw it, and no more), and what the senate did
 * to his name.
 */

const BRIGHT: SetSpec = {
  sky: { preset: 'afternoon', sun: { az: -35, el: 24 }, clouds: 0.2 },
  ground: { kind: 'marble' },
  fog: { density: 0.16 },
  light: { from: 'left', strength: 1.05 },
};

// the colonnade's end wall, and your walk toward it
const END_Z = -10;
const WALK_T = 20;
const camZ = (t: number) => 0.5 - (t / WALK_T) * 8.8;
/** a place that keeps pace with you, `back` metres behind and `dx` to the side; `close` brings it nearer at times */
const behind = (back: number, dx: number, close: readonly (readonly [number, number])[] = []): Key<Vec3>[] =>
  [0, 4, 8, 12, 16, WALK_T].map((t, i) => {
    const extra = close.find(([ct]) => Math.abs(ct - t) < 0.01)?.[1] ?? 0;
    return k<Vec3>(t, [dx, 0, camZ(t) + back - extra], i ? 'linear' : undefined);
  });

// what the wall shows as you walk: yourself, the emperor in his toga and laurel, coming to meet
// you, and over your shoulders a man close at your back who gains on you and falls back, and
// another further off
const MIRROR_CAST: CastSpec[] = [
  fig({ kit: 'courtier-front', v: { tablion: false }, seed: 22 }, behind(3.4, 1.5), { motion: { kind: 'bob', speed: 0.92, amount: 0.02 } }),
  fig({ kit: 'courtier-front', v: { tablion: false }, seed: 14 }, behind(1.5, -0.75, [[12, 0.7], [16, 0.2]]), { motion: { kind: 'bob', speed: 0.92, amount: 0.02 } }),
  fig({ kit: 'emperor-front', v: { dress: 'toga', crown: 'laurel', nimbus: false, holding: 'none', beard: 'none' }, seed: 3 }, behind(0, 0.45), { motion: { kind: 'bob', speed: 0.92, amount: 0.02 } }),
];

const COLONNADE: CastSpec[] = [-1.2, -5.2].flatMap((z) => [fig('gallery-column', [-3.1, 0, z], { h: 7.2 }), fig('gallery-column', [3.1, 0, z], { h: 7.2 })]);

// the bedroom: its polished wall at z = -6, the emperor on his couch, the steward before him
const ROOM_Z = -6;
const STAB = 13.6;
const ROOM_CAST: CastSpec[] = [
  fig('couch', [-0.9, 0, -3.7], { h: 1.1 }),
  fig(DOMITIAN_HOME, [-1.05, 0.38, -3.6], { pose: 'sit' }),
  // close enough to hand him the paper; on the blow, one step in
  fig('domitian-stephanus', keys<Vec3>([0, [0.1, 0, -3.3]], [STAB - 0.6, [0.06, 0, -3.3]], [STAB, [-0.32, 0, -3.3], 'in']), { face: -1, pose: keys<string>([0, 'stand'], [STAB - 0.6, 'walk'], [STAB, 'stand']) }),
];

export const END: readonly Scene[] = [
  stage('walls', WALK_T, {
    chapter: 'The fifth hour',
    into: { kind: 'ink', dur: 1.2 },
    set: BRIGHT,
    // first person, walking the colonnade toward its polished end wall: in the stone, the men
    // behind you
    camera: {
      keys: [k(0, view([0, 1.72, camZ(0)], [0, 1.9, END_Z], 44)), k(WALK_T, view([0, 1.72, camZ(WALK_T)], [0, 1.85, END_Z], 42), 'linear')],
      rig: { kind: 'walk', amount: 0.7 },
      // what must show is the middle of the stone, where the reflections are: a phone keeps them large
      keep: [1.9, 2.3],
    },
    cast: [...polished(END_Z, MIRROR_CAST, { n: 1, x: -2.625, back: 22, sheen: 0.85 }), ...COLONNADE],
    captions: [
      say(0.8, 6.6, 'After a governor rebels in 89, informers and treason trials multiply, and senators are put to death.'),
      say(7.7, 6.3, 'In 95, Suetonius says, he has his cousin, the consul Flavius Clemens, killed on a slight suspicion.'),
      quote(14.2, 5.8, 'Emperors have a wretched lot: no one believes in a plot against them until they are dead.', 'Domitian, as Suetonius quotes him (Domitian 21)'),
    ],
    still: 17.5,
    sources: ['Suetonius, Domitian 10-11, 14.4, 15.1 and 21', 'Cassius Dio 67.14.1-2', 'Tacitus, Agricola 2-3 and 45', 'Pliny the Younger, Panegyricus 48-49'],
  }),

  stage('hour', 13, {
    into: { kind: 'dip', dur: 1 },
    set: { ...BRIGHT, sky: { preset: 'morning', sun: { az: 60, el: 22 }, clouds: 0.15 }, light: { from: 'right', strength: 1.1 } },
    camera: { keys: [k(0, view([0.7, 1.5, 5.2], [0.3, 1.05, -4], 34)), k(13, view([0.5, 1.25, 2.4], [0.3, 0.95, -4], 33), 'inOut')], keep: [4.8, 2.8] },
    cast: [
      fig({ kit: 'domitian-wall', v: { mirror: false } }, [-10.5, 0, -12], { h: 7, flat: true }),
      fig({ kit: 'domitian-wall', v: { mirror: false }, seed: 2 }, [10.5, 0, -12], { h: 7, flat: true }),
      fig('tree-cypress', [-6, 0, -10], { h: 7 }),
      fig('tree-cypress', [6.5, 0, -10.5], { h: 7.5 }),
      fig(DOMITIAN, [-1.55, 0, -5.5], { face: 1 }),
      fig({ kit: 'worker', v: { tool: 'none' }, seed: 15 }, [1.95, 0, -5.3], { face: -1, pose: keys<string>([0, 'stand'], [7.4, 'point']) }),
      fig('domitian-sundial', [0.3, 0.72, -4], { h: 1.45, flat: true }),
    ],
    captions: [
      say(0.8, 6.4, 'Astrologers foretold the day and the hour of his death, Suetonius says. The hour he fears is the fifth.'),
      say(7.6, 5.2, 'On 18 September 96 he asks the time. The answer, arranged in advance, is the sixth.'),
    ],
    still: 9,
    sources: ['Suetonius, Domitian 14.1, 15.3 and 16.2', 'Cassius Dio 67.16.2'],
  }),

  stage('stephanus', 20, {
    set: BRIGHT,
    // from one side, so the stone shows them beside themselves; in toward the reflection as the
    // steward moves, and the scene goes dark on the blow
    camera: {
      keys: [k(0, view([3.3, 1.6, 3.9], [-0.55, 1.3, -4.6], 38)), k(STAB - 1.5, view([2.9, 1.6, 2.9], [-0.5, 1.35, -4.6], 36), 'inOut'), k(20, view([2.6, 1.6, 2.3], [-0.45, 1.4, -4.6], 34), 'inOut')],
      keep: [4.4, 3.2],
    },
    cast: [
      ...polished(ROOM_Z, ROOM_CAST, { n: 1, x: -2.1 }),
      ...ROOM_CAST,
      fig({ kit: 'lampstand', pose: 'burn', seed: 4 }, [2.6, 0, -4.4]),
    ],
    // the lamp gutters out on the blow
    fx: [fx('glow', [2.6, 2.15, -4.4], { size: 3.4, colour: 'fire', strength: 0.6, flicker: 0.35 }, { to: STAB + 0.4 })],
    captions: [
      say(0.8, 6.2, 'Relieved, he is on his way to his bath when his chamberlain says a man has come with urgent news.'),
      say(7.4, 6.4, 'In his bedroom a steward, Stephanus, hands him a paper about a plot. For days his arm has been bandaged.'),
      say(14.2, 5.8, 'In the wool is a dagger. Stephanus stabs him as he reads, and others rush in to finish it.'),
    ],
    still: 10,
    sources: ['Suetonius, Domitian 16.2-17.2', 'Cassius Dio 67.15-17', 'Philostratus, Life of Apollonius 8.25'],
  }),

  stage('erased', 14.2, {
    chapter: 'His name',
    into: { kind: 'dip', dur: 1.6, colour: 'black-glaze' },
    set: BRIGHT,
    camera: { keys: [k(0, view([-2.2, 1.6, 6.5], [-0.4, 3, -6], 40)), k(14.2, view([-1, 1.7, 5.6], [0.2, 3.1, -6], 39), 'inOut')], keep: [8.4, 5.2] },
    cast: [
      fig({ kit: 'domitian-wall', v: { mirror: false } }, [-2.625, 0, -6.4], { h: 7, flat: true }),
      fig({ kit: 'domitian-wall', v: { mirror: false }, seed: 2 }, [18.375, 0, -6.4], { h: 7, flat: true }),
      // his shields with his portrait, one to a panel; the second comes down
      ...[-7.875, 2.625, 7.875].map((x, i) => fig({ kit: 'domitian-clipeus', seed: i }, [x - 2.625, 3.4, -6.3], { h: 1.7, flat: true })),
      fig({ kit: 'domitian-clipeus', seed: 5 }, keys<Vec3>([0, [-2.625, 3.4, -6.3]], [5.6, [-2.625, 3.4, -6.3]], [7.2, [-2.2, 0.85, -5.9], 'in']), {
        h: 1.7,
        flat: true,
        turn: keys<number>([0, 0], [5.6, 0], [7.2, 70, 'in'], [7.8, 62, 'out']),
      }),
      fig('domitian-ladder', [-1.6, 0, -6.1], { h: 4.6, turn: -9 }),
      // on the ladder, a few rungs up, in front of its rails
      fig({ kit: 'senator', seed: 41 }, [-1.38, 1.7, -5.95], { pose: keys<string>([0, 'raise'], [6, 'stand']), face: -1 }),
      army('senator', [1, 0, -2.6], 9, { kind: 'stand', pose: 'cheer', shape: 'line', gap: [1.2, 1], seed: 8, variants: senators(9, 40), jitter: 0.3 }),
      army('senator', [-4.5, 0, -4], 4, { kind: 'stand', pose: 'raise', shape: 'line', gap: [1.3, 1], seed: 9, variants: senators(4, 52), jitter: 0.3 }),
    ],
    fx: [fx('dust-cloud', [-2.2, 0, -5.8], { width: 3, size: 0.8, amount: 0.6, drift: 0.2, colour: 'marble' }, { from: 7.2 })],
    captions: [
      say(0.6, 6.6, 'The senate meets in joy. Senators bring in ladders and tear his shields and portraits from the walls.'),
      say(7.6, 6.4, 'The soldiers mourn him. The senate has his statues pulled down and his name cut from every inscription.'),
    ],
    still: 9,
    sources: ['Suetonius, Domitian 23', 'Pliny the Younger, Panegyricus 52.4-5', 'Cassius Dio 68.1.1'],
  }),

  stage('titulus', 13.6, {
    into: { kind: 'dip', dur: 1 },
    set: BRIGHT,
    camera: { keys: [k(0, view([-0.4, 1.9, 6], [0, 1.9, -4], 34)), k(13.6, view([-0.6, 1.95, 3.6], [-0.25, 1.95, -4], 32), 'inOut')], keep: [4, 2.4] },
    cast: [
      fig({ kit: 'domitian-wall', v: { mirror: false } }, [-2.625, -2.2, -4.3], { h: 7, flat: true }),
      fig({ kit: 'domitian-titulus' }, [0, 1.2, -4.2], { h: 1.5, flat: true, show: [k(0, 1), ...fadeOut(5.4, 0.8)] }),
      fig({ kit: 'domitian-titulus', v: { erased: true } }, [0, 1.2, -4.2], { h: 1.5, flat: true, show: fadeIn(4.6, 0.8) }),
      fig({ kit: 'worker', seed: 18 }, [-2.6, 0, -3.6], { pose: keys<string>([0, 'work'], [6.2, 'stand']), face: 1 }),
    ],
    fx: [fx('dust-cloud', [-0.9, 1.9, -4.1], { width: 1.6, size: 0.5, amount: 0.5, drift: -0.2, colour: 'marble' }, { from: 1, to: 6 })],
    captions: [
      say(0.8, 6.4, 'Masons do the work across the empire. Many stones still show the gap where his name was.'),
      // histories: Martial, Statius and Frontinus wrote of him while he lived
      say(7.3, 6.2, 'Every history of his reign we have was written after that vote, by men of the class he frightened.'),
    ],
    still: 9,
    sources: ['Suetonius, Domitian 23.1', 'Pliny the Younger, Panegyricus 52', 'Harriet Flower, The Art of Forgetting (2006)'],
  }),
];
