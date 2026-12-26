import { army, aside, card, fig, fx, k, keys, pushIn, say, stage, title, view } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec3 } from '../../../stage/script';
import { GREEK, PIKEMAN, PYRRHUS_RIDER, streets, WOMAN } from './look';

/**
 * how it ended: Argos, 272, from the roof in first person, the old woman's view of the street
 * where her son fights the king (Plutarch, Pyrrhus 34). the tile leaves her hands; below, the king
 * falls by a tomb. the killing is told in a line and never shown. then the funeral his enemy gave
 * him, and what Hannibal and the world made of him.
 */

// where the king is in the street below her roof, and where the tile strikes
const KING_AT: Vec3 = [1.4, 0, -12.2];
const HEAD: Vec3 = [1.55, 3.05, -12.3];
// the roof's eave, where she stands: her eye a little over it, looking down at the king
const EYE: Vec3 = [0, 6.6, 0.4];
const DOWN: Vec3 = [1.1, 1.1, -12];

/**
 * the street under the roof: houses across it, the fight in it, the others watching from roofs.
 * the horse rears at t0; with no t0 it is rearing from the start, as it was when the last scene cut
 */
function street(t0?: number): CastSpec[] {
  return [
    // low houses, as a painter draws them beside people, so the women on their roofs show over
    // the street from her eave
    fig({ kit: 'pyrrhus-house', seed: 4 }, [-2, 0, -17.4], { h: 3.6 }),
    fig({ kit: 'pyrrhus-house', seed: 5 }, [8.2, 0, -18.6], { h: 3.8, face: -1 }),
    fig({ kit: 'pyrrhus-house', seed: 6 }, [-11.4, 0, -18], { h: 3.5 }),
    // the women of Argos watching from their roofs, as Plutarch has them
    fig({ ...WOMAN, seed: 12 }, [7.05, 3.28, -18.5], { face: -1, pose: 'mourn' }),
    fig({ ...WOMAN, v: { veil: false }, seed: 14 }, [-3.4, 3.1, -17.3], { face: 1, pose: 'watch' }),
    fig({ ...WOMAN, seed: 15 }, [-2.1, 3.1, -17.3], { face: 1, pose: 'watch' }),
    // the king on his horse, and the young Argive who has wounded him
    fig(PYRRHUS_RIDER, KING_AT, { pose: t0 === undefined ? 'rear' : keys([0, 'stand'], [t0, 'rear']), face: -1 }),
    fig({ ...GREEK, seed: 11 }, [-0.9, 0, -11.8], { pose: 'fight' }),
    army(PIKEMAN, [-7.6, 0, -13.6], 6, { kind: 'stand', pose: 'fight', shape: 'line', gap: [1.15, 0], seed: 71 }),
    army({ ...GREEK, seed: 2 }, [7.4, 0, -13.2], 4, { kind: 'stand', pose: 'fight', shape: 'line', gap: [1.3, 0], face: -1, seed: 72 }),
  ];
}

export const ARGOS: readonly Scene[] = [
  stage('roof', 13.4, {
    chapter: 'The roof tile',
    into: { kind: 'turn', dur: 1.2 },
    still: 9,
    set: streets(),
    // first person: an old woman at the edge of her roof, looking down into the street
    camera: {
      keys: [k(0, view([-0.4, 6.7, 1.2], [0.2, 1.6, -12], 46)), k(13.4, view(EYE, DOWN, 44), 'inOut')],
      rig: { kind: 'stand', amount: 0.7, hold: [{ kit: 'pyrrhus-hold-tile', pose: 'hold' }] },
      keep: [6, 5],
    },
    cast: street(4.4),
    captions: [
      title(0.5, 3.2, 'Argos, 272 BCE'),
      say(1.1, 6.6, 'A young man of Argos wounds the king with a spear. His mother sees it from the roof.'),
      say(8.1, 5, 'She takes a roof tile in both hands and hurls it.'),
    ],
    sources: ['Plutarch, Pyrrhus 34', 'Pausanias 1.13.8'],
  }),

  stage('throw', 7.6, {
    into: { kind: 'cut' },
    still: 1.42,
    set: streets(),
    camera: {
      keys: [k(0, view(EYE, DOWN, 44)), k(7.6, view([0.1, 6.65, 0.2], [1.3, 0.6, -12], 42), 'out')],
      rig: { kind: 'stand', amount: 0.5, hold: [{ kit: 'pyrrhus-hold-tile', pose: 'thrown' }] },
      shake: keys<number>([0, 0.3], [0.6, 0], [1.45, 0], [1.6, 0.35], [2.5, 0, 'out']),
      keep: [6, 5],
    },
    cast: [
      // a cut on the same view: the horse goes on rearing where the roof scene left it
      ...street(),
      // the tile, turning as it falls, from her hands to his head; then in the street
      // drawn a little large, so the eye can follow it all the way down
      fig('pyrrhus-tile', keys<Vec3>([0, [0.1, 5.7, -1.8]], [1.5, HEAD, 'in'], [2, [2.1, 0.2, -11.7], 'out']), {
        turn: keys<number>([0, -10], [1.5, 300, 'in'], [2, 352, 'out']),
        h: 0.48,
      }),
    ],
    fx: [fx('dust-cloud', [1.8, 0, -11.9], { width: 3, size: 1.4, amount: 0.5, drift: 0.5 }, { from: 1.6, to: 6.4 })],
    captions: [say(1.6, 5.6, 'It hits just below his helmet. The reins slip from his hands.')],
    sources: ['Plutarch, Pyrrhus 34'],
  }),

  stage('fall', 12, {
    into: { kind: 'dip', dur: 1 },
    still: 6,
    set: streets(),
    camera: { ...pushIn({ pos: [-0.2, 0.9, 0.4], look: [0.4, 1.1, -6.2], t1: 12, by: 0.08, fov: 38 }), keep: [5.8, 3.4] },
    cast: [
      fig({ kit: 'pyrrhus-house', seed: 7 }, [-14, 0, -44], { h: 8 }),
      fig({ kit: 'pyrrhus-house', seed: 8 }, [16, 0, -48], { h: 8.4, face: -1 }),
      // the tomb of Licymnius, the king sunk to his knee beside it, his horse standing over him
      fig('pyrrhus-stele', [-0.6, 0, -6.6]),
      fig({ kit: 'pyrrhus-king', seed: 3 }, [0.6, 0, -6], { pose: 'stunned', face: -1 }),
      fig({ kit: 'horse', v: { colour: 'black', tack: true } }, [3.1, 0, -7.1], { pose: 'stand', face: -1 }),
      fig('pyrrhus-tile', [1.7, 0.08, -5.4], { h: 0.36, turn: 8 }),
      // a soldier of Antigonus coming up the street
      fig({ kit: 'hoplite', v: { device: 'star' }, seed: 9 }, keys<Vec3>([0, [-8.4, 0, -7.4]], [8, [-2.2, 0, -7.2], 'out']), { pose: keys([0, 'walk'], [8, 'stand']), motion: { kind: 'walk', speed: 0.75 } }),
    ],
    captions: [
      say(0.8, 5.4, 'Dazed, Pyrrhus tumbles from his horse beside a tomb.'),
      say(6.6, 5.2, "There Zopyrus, one of Antigonus's soldiers, finds him and kills him."),
    ],
    sources: ['Plutarch, Pyrrhus 34', 'Justin 25.5'],
  }),

  stage('funeral', 13.6, {
    into: { kind: 'dip', dur: 1.2 },
    still: 9,
    set: streets({ sky: { preset: 'dusk' }, ground: { kind: 'dry' } }),
    camera: { ...pushIn({ pos: [0.2, 0.85, 0.4], look: [0.2, 1.05, -5.4], t1: 13.6, by: 0.06, fov: 38 }), keep: [6.4, 2.8] },
    cast: [
      // laid out on his bier as a vase shows the dead, the women round it with their hands to
      // their heads
      fig('numa-bier', [0, 0, -5.2], { h: 1.3 }),
      fig({ ...WOMAN, seed: 21 }, [-1.75, 0, -5.5], { pose: 'mourn' }),
      fig({ ...WOMAN, v: { veil: false }, seed: 22 }, [-2.55, 0, -5.7], { pose: 'mourn' }),
      fig({ ...WOMAN, v: { old: true }, seed: 23 }, [-3.35, 0, -5.6], { pose: 'mourn' }),
      // Antigonus at the bier's foot, his cloak drawn over his face
      fig({ kit: 'pyrrhus-antigonus', seed: 5 }, [2.05, 0, -5.4], { pose: 'grieve', face: -1 }),
      army(PIKEMAN, [5, 0, -7.2], 4, { kind: 'stand', shape: 'line', gap: [1.1, 0], face: -1, seed: 81 }),
      fig({ kit: 'torch', pose: 'burn' }, [-4.6, 0, -6.6]),
      fig({ kit: 'torch', pose: 'burn', seed: 2 }, [3.4, 0, -6.4]),
    ],
    captions: [
      say(0.8, 6.2, "It's his enemy who weeps, face hidden in his cloak. Antigonus gives Pyrrhus a fitting funeral."),
      aside(7.4, 5.8, 'Antigonus likened him to a dice player who rolls well and never knows what to do next.'),
    ],
    sources: ['Plutarch, Pyrrhus 26 and 34', 'Justin 25.5'],
  }),

  card('phrase', 12.4, {
    into: { kind: 'turn', dur: 1.2 },
    set: streets({ sky: { preset: 'dusk' }, far: [{ kind: 'hills', z: -900, h: 160, seed: 5 }] }),
    card: {
      title: 'A Pyrrhic victory',
      emblem: { kit: 'coin', v: { beard: 'short', hair: 'curls', crown: 'helmet', nose: 'hooked', age: 'grown', face: 'lean', metal: 'silver' } },
    },
    captions: [
      say(0.6, 5.9, 'Livy says Hannibal put Alexander first among generals, Pyrrhus second and himself third.'),
      say(6.9, 5.4, 'We still call a win that costs too much a Pyrrhic victory.'),
    ],
    sources: ['Livy 35.14', 'Plutarch, Pyrrhus 8 and 21', 'Plutarch, Flamininus 21'],
  }),
];
