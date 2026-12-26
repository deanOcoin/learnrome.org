import { army, dolly, fig, fx, k, keys, quote, say, stage, view } from '../../../stage/dsl';
import type { ArtRef, Scene, Vec3 } from '../../../stage/script';
import { arena, cavea, HUNTER, SECUTOR, WITH_HEAD } from './look';

/**
 * the fourteen days of games in 192, as Dio watched them from the senators' seats: the walkway
 * across the arena and the beasts below it, the emperor as a left-handed secutor against men with
 * wands, and the ostrich. the last is Dio's own scene, so it is seen from his seat, his hand
 * bringing up the laurel from his garland as he tells it.
 */

const LAETUS: ArtRef = { kit: 'general', v: { helmet: false, beard: 'short' }, seed: 21 };
const ECLECTUS: ArtRef = { kit: 'citizen', seed: 33 };
const OPPONENT: ArtRef = { kit: 'commodus-emperor', v: { dress: 'athlete', holds: 'wand' }, seed: 9 };

// the deck of the walkway (its drawing scaled so the deck stands 3.2 m up), and where he shoots from
const DECK = 3.2;
const WALK_Z = -7;

// Dio's seat on the podium; in front of it the passage he came up to, the parapet, the arena beyond
const SEAT: Vec3 = [0, 5.45, 10.4];
const PODIUM = 4.25;
const PASSAGE = 6.6;
// he comes along the passage, stops in front of the senators and lifts the head to them
const STOP = 6.6;

export const GAMES: readonly Scene[] = [
  stage('walkway', 15.6, {
    chapter: 'Fourteen days of games',
    into: { kind: 'dip', dur: 1 },
    set: arena(),
    // from high in the stands, so he stands against the sand: close on him first, then back to the bears below
    camera: {
      keys: [
        k(0, view([-2.4, 7.2, 6.2], [-1.8, 4, WALK_Z], 26)),
        k(6.8, view([-2.8, 7.8, 7.6], [-1.6, 2.6, WALK_Z - 0.4], 32), 'inOut'),
        k(15.6, view([-3.4, 8.8, 10.2], [-1.2, 1.1, WALK_Z - 0.6], 38), 'inOut'),
      ],
      keep: [4.4, 3.6],
    },
    cast: [
      cavea(-40, 0, 5),
      fig('commodus-walkway', [0, 0, WALK_Z], { flat: true, h: 4.87 }),
      fig(HUNTER, [-1.8, DECK, WALK_Z + 0.05], { pose: 'fight', motion: { kind: 'bob', speed: 0.5, amount: 0.01 } }),
      // bears and ostriches let into the arena below him
      // two on the near side of the walkway, under his bow; one beyond it, seen between the posts
      fig('commodus-bear', keys<Vec3>([0, [10, 0, -5.9]], [15.6, [-10, 0, -5.9], 'linear']), { pose: 'run', face: -1, motion: { kind: 'run', speed: 1.3 } }),
      fig('commodus-bear', keys<Vec3>([0, [17, 0, -6.4]], [15.6, [-5, 0, -6.4], 'linear']), { pose: 'run', face: -1, motion: { kind: 'run', speed: 1.4 } }),
      fig('commodus-bear', keys<Vec3>([0, [16, 0, -11]], [15.6, [-4, 0, -11], 'linear']), { pose: 'run', face: -1, motion: { kind: 'run', speed: 1.3 } }),
      fig('ostrich', keys<Vec3>([0, [-16, 0, -9.5]], [7, [12, 0, -9.5], 'linear']), { pose: 'run', motion: { kind: 'run', speed: 4 }, to: 7.1 }),
      fig('ostrich', keys<Vec3>([4, [-22, 0, -18]], [15.6, [8, 0, -18], 'linear']), { pose: 'run', motion: { kind: 'run', speed: 2.6 }, from: 4 }),
    ],
    fx: [
      fx('arrows', [0, 0, 0], { from: [-1.2, DECK + 1.5, WALK_Z + 0.2], to: [1.6, 0.5, -6.1], n: 1, spread: 1.6, flight: 0.6, height: 1.2, every: 1.4, volleys: 10 }),
      fx('dust-cloud', [0, 0, -6.2], { width: 24, size: 1.2, amount: 0.3, drift: -1.2, colour: 'sand' }),
    ],
    captions: [
      say(0.8, 6.6, 'In 192 he gives fourteen days of games. From a walkway across the arena he kills the beasts below.'),
      say(8, 6.6, 'On the first day alone he shoots a hundred bears from the railing, all by himself, says Dio.'),
    ],
    still: 11,
    sources: ['Cassius Dio 73.17-18 and 73.20.1', 'Herodian 1.15.1-6'],
  }),

  stage('secutor', 15, {
    into: { kind: 'dip', dur: 1 },
    set: arena(),
    camera: { ...dolly({ from: [-1.4, 1.3, 1.4], to: [0.4, 1.35, 1], look: [[-0.5, 1.6, -6], [0.3, 1.7, -6]], t1: 15, fov: 38 }), keep: [5.4, 3.4] },
    cast: [
      cavea(-30, 0, 7),
      // his skin and club on their gilded chair, up in the box
      fig('commodus-chair', [0, 5.8, -29.75], { h: 2.2 }),
      // the emperor as a secutor, facing left, so the sword is in his left hand and the shield on his right
      // and as the caption says he wins, the man with the wand goes down on one knee and the sword goes up
      fig(SECUTOR, [1.1, 0, -6], { pose: keys<string>([0, 'fight'], [10.6, 'raise']), face: -1 }),
      fig(OPPONENT, keys<Vec3>([0, [-1.2, 0, -6.2]], [10.6, [-1.7, 0, -6.2]], [15, [-1.7, 0, -6.2]]), { pose: keys<string>([0, 'stand'], [10.6, 'kneel']) }),
      // the prefect and the chamberlain at his side, as Dio says they always stood
      fig(LAETUS, [3.4, 0, -7.2], { face: -1 }),
      fig(ECLECTUS, [4.4, 0, -7.9], { face: -1 }),
      // the real gladiators, waiting for their turn
      army('gladiator', [-6.6, 0, -11], 5, { kind: 'stand', shape: 'line', gap: [1.4, 0.6], pose: 'stand', face: 1, seed: 91, variants: [{ kit: 'gladiator', v: { type: 'murmillo' } }, { kit: 'gladiator', v: { type: 'retiarius' } }, { kit: 'gladiator', v: { type: 'secutor' } }] }),
    ],
    fx: [fx('dust-cloud', [0, 0, -6.4], { width: 5, size: 0.7, amount: 0.25, drift: 0.4, colour: 'sand' })],
    captions: [
      say(0.8, 6.6, "After lunch he fights as a gladiator, a secutor. He's proud to fight left-handed, says Dio."),
      say(7.8, 7, "His opponent carries a wand. Commodus wins. Each day the gladiators' fund pays him a million sesterces."),
    ],
    still: 12,
    sources: ['Cassius Dio 73.19.1-4', 'Herodian 1.15.7-8'],
  }),

  stage('ostrich', 22, {
    into: { kind: 'dip', dur: 1 },
    set: arena(),
    // first person in Dio's seat, looking down over the parapet into the arena
    camera: {
      keys: [k(0, { pos: SEAT, look: [-2.6, 5.4, PASSAGE], fov: 48 }), k(STOP, { pos: SEAT, look: [0.3, 5.5, PASSAGE], fov: 48 }, 'inOut'), k(22, { pos: [0.1, 5.5, 9.2], look: [0.5, 5.8, PASSAGE], fov: 46 }, 'inOut')],
      rig: { kind: 'stand', amount: 0.5 },
      // wide enough that a phone held upright still has Dio's hand at its edge (a wide screen
      // shows more than this anyway)
      keep: [3.2, 2.6],
    },
    cast: [
      // the far side in the awning's shade, so he and the head stand out against it
      cavea(-40, 0, 9, true, true),
      // the parapet at the podium's edge, behind him, and the arena's far side beyond it
      fig('commodus-parapet', [0, PODIUM, PASSAGE - 0.8], { flat: true }),
      // he comes along the passage with the head and the sword, and stops in front of the senators
      fig(WITH_HEAD, keys<Vec3>([0, [-7.5, PODIUM, PASSAGE]], [STOP, [0.3, PODIUM, PASSAGE], 'out']), { pose: 'walk', motion: { kind: 'walk', speed: 1.2 }, to: STOP + 0.125 }),
      fig(WITH_HEAD, [0.3, PODIUM, PASSAGE], { pose: 'raise', from: STOP - 0.125, motion: { kind: 'sway', speed: 0.9, amount: 4 } }),
      // the senator in the row in front of Dio, shaking with what he mustn't let out; he frames the
      // view's left once the emperor has stopped
      fig({ kit: 'senator', v: { age: 'old' }, seed: 8 }, [-0.6, PODIUM, 7.6], { pose: 'sit', face: 1, motion: { kind: 'tremble', speed: 3.2, amount: 0.012 } }),
      // Dio's own hand, bringing up the laurel from his garland: far enough in that the fingers on
      // the stem stay inside the frame's border, the sprig reaching in beside the emperor
      fig({ kit: 'commodus-laurel-hand', pose: 'chew' }, keys<Vec3>([0, [0.47, -1.5, -1]], [14.4, [0.47, -1.5, -1]], [16.4, [0.45, -0.8, -1], 'out']), { on: 'camera' }),
    ],
    captions: [
      say(0.6, 6.6, 'He cuts the head off an ostrich. Carrying the head and his sword, he walks straight toward the senators.'),
      quote(7.6, 6.6, 'He said not a word, but grinned and wagged his head at us, to show he would treat us the same way.', 'Cassius Dio, who was there (73.21.1)'),
      quote(14.6, 6.8, 'I chewed laurel leaves from my garland, and got those near me to do it too, to hide our laughing.', 'Dio (73.21.2)'),
    ],
    still: 12,
    sources: ['Cassius Dio 73.21.1-2'],
  }),
];
