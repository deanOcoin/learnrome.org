import { dolly, fig, fx, globe, k, keys, quote, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene, Vec3 } from '../../../stage/script';
import { ALEXANDRIA, ANTONY, band, king, MAID, queen, wall } from './look';

/**
 * August 30, told with restraint: Antony carried to her tomb and hauled up its ropes; the doors
 * opened, in first person, as Octavian's men found her; the asp told as Plutarch tells it, as one
 * story among others. then Caesarion, Egypt made the emperor's own, and the wall at Dendera where
 * she and her son still stand as pharaohs.
 */

const LEGION: ArtRef = { kit: 'legionary', v: { era: 'republic' } };

// the tomb, its window and the ropes hanging from it: the litter is carried to their foot
const TOMB_X = 3.2;
const TOMB_H = 9.4;
const ROPES_X = TOMB_X - TOMB_H * 1.05 * (0.5 - 33 / 105);
const BASE = 0.8;

// the room inside the doors, where the couch stands
const ROOM_Z = -7;

// the kings painted on the room's wall, walking in from both sides toward the couch
const FOREBEARS = [-5.9, -4.6, -3.3, -2, 2.6, 3.9, 5.2].map((x, i) =>
  fig(king(51 + i, { crown: ['double', 'nemes', 'blue'][i % 3], carry: i % 2 ? 'ankh' : 'staff' }), [x, 1.42, ROOM_Z - 1.15], {
    h: 1.4,
    flat: true,
    face: x > 0 ? -1 : 1,
  }),
);

export const END: readonly Scene[] = [
  stage('tomb', 15.6, {
    chapter: 'The tomb',
    into: { kind: 'fade', dur: 1.2 },
    set: wall(),
    camera: { ...dolly({ from: [-2.6, 4.6, 13.5], to: [0.6, 4.8, 12.6], look: [[-1.6, 4.6, -2], [1.2, 4.9, -2]], t1: 15.6, fov: 40 }), keep: [10.5, 10] },
    cast: [
      ...band('blocks', BASE, -1.2, -24, 24, 0.4),
      ...band('ground', BASE - 0.4, -1.2, -24, 24, 0.4),
      fig({ kit: 'cleopatra-tomb', v: { ropes: true, lit: true } }, [TOMB_X, BASE, -3], { h: TOMB_H, flat: true }),
      fig('tree-palm', [-6.4, BASE, -3.6], { h: 6.6, flat: true }),
      fig('tree-palm', [8.8, BASE, -3.8], { h: 6, face: -1, flat: true }),
      // Antony, dying, carried in a closed litter to the foot of the ropes
      fig({ kit: 'litter', v: { curtains: 'closed', bearers: true } }, keys<Vec3>([0, [-11, BASE, -1.6]], [9.4, [ROPES_X - 0.4, BASE, -1.6], 'out']), {
        pose: keys([0, 'walk'], [9.4, 'still']),
        motion: { kind: 'walk', speed: 1.2 },
        flat: true,
      }),
      // and hauled up on the ropes to the window, laid flat as the walls draw the dead and dying
      fig(ANTONY, keys<Vec3>([0, [ROPES_X, BASE + 1.9, -1.5]], [10, [ROPES_X, BASE + 1.9, -1.5]], [13.8, [ROPES_X, BASE + 4.4, -1.5], 'inOut']), {
        pose: 'lie',
        h: 2.2,
        flat: true,
        from: 9.6,
        show: keys([0, 0], [9.7, 0], [10.2, 1]),
      }),
      ...[0, 1.3].map((offset, i) =>
        fig({ ...LEGION, seed: 71 + i }, keys<Vec3>([0, [-13.8 + offset, BASE, -1.4]], [9.4, [ROPES_X - 4.4 + offset, BASE, -1.4]]), {
          flat: true,
          pose: keys([0, 'walk'], [9.4, 'stand']),
          motion: { kind: 'walk', speed: 1.1 },
        }),
      ),
    ],
    captions: [
      title(0.6, 3.4, 'Alexandria, August 30 BCE'),
      say(1.2, 6.7, "On 1 August the last of Antony's ships and cavalry change sides. Octavian takes Alexandria."),
      say(8.3, 7, 'Believing her dead, Antony falls on his sword. Hauled up into her tomb, he dies in her arms.'),
    ],
    still: 12.4,
    sources: ['Plutarch, Antony 74-77', 'Cassius Dio 51.10'],
  }),

  // first person, as Octavian's men: the doors opened, and the room beyond them
  stage('doors', 21, {
    into: { kind: 'dip', dur: 1.2, colour: 'lamp-black' },
    set: wall({ sky: { preset: 'interior' }, ground: { kind: 'floor' }, fog: { density: 0.25 } }),
    camera: {
      keys: [
        k(0, { pos: [0, 1.65, 9], look: [0, 1.7, -10], fov: 48 }),
        k(3, { pos: [0, 1.65, 6.2], look: [0, 1.7, -10], fov: 48 }, 'out'),
        // centred on the three of them, Charmion at the head and Iras at the feet
        k(9.6, { pos: [0.45, 1.65, -1.6], look: [0.25, 1.1, ROOM_Z], fov: 46 }, 'inOut'),
        k(21, { pos: [0.25, 1.62, -2.6], look: [0.05, 1.0, ROOM_Z], fov: 44 }, 'inOut'),
      ],
      rig: { kind: 'walk', amount: 0.55 },
      // wide enough that a phone keeps all three inside the scroll's ends
      keep: [5.8, 3],
    },
    cast: [
      // the doors of the tomb in its wall, shut, then opened on the lamplight. the doorway is a
      // painted plane, not a hole: the door fades as the light floods out, before the walk
      // reaches it, and the room shows through the gap in the wall
      fig({ kit: 'door', v: { material: 'bronze', lit: true } }, [0, 0, 2], {
        h: 4.6,
        flat: true,
        pose: keys([0, 'shut'], [2.6, 'ajar'], [3.6, 'open']),
        show: keys([0, 1], [4.4, 1], [5.6, 0]),
      }),
      // the walls of her mausoleum, fortified as the queen had it (the stone is low in its box)
      fig({ kit: 'wall', v: { kind: 'greek' } }, [-20.8, 0, 2.05], { h: 12, flat: true }),
      fig({ kit: 'wall', v: { kind: 'greek' } }, [20.8, 0, 2.05], { h: 12, flat: true }),
      // the room: a painted dado, lamps, and the couch of gold; above them the wall is painted
      // with her forebears in two files that meet over her, the "so many kings" of Charmion's
      // answer, under the sky sign of a tomb's ceiling
      ...band('blocks', 0.5, ROOM_Z - 1.2, -12, 12, 0.5),
      ...band('blocks', 1.42, ROOM_Z - 1.2, -12, 12, 0.24),
      ...FOREBEARS,
      ...band('sky', 3.3, ROOM_Z - 1.2, -12, 12, 0.42),
      fig({ kit: 'lampstand', pose: 'burn', seed: 2 }, [-3.4, 0, ROOM_Z + 0.4], { flat: true }),
      fig({ kit: 'lampstand', pose: 'burn', seed: 3 }, [3, 0, ROOM_Z + 0.4], { flat: true }),
      fig('couch', [-0.4, 0, ROOM_Z], { h: 1.3, flat: true }),
      // laid on her couch as the walls paint the dead, in her crown and royal dress
      fig(queen({ carry: 'none' }), [1.05, 0.56, ROOM_Z + 0.05], { pose: 'rest', turn: 90, h: 2.5, flat: true }),
      // Charmion at her head, setting the diadem straight; Iras sunk at her feet
      fig({ kit: 'woman', seed: 26 }, [-1.85, 0, ROOM_Z + 0.2], { pose: 'point', flat: true }),
      fig(MAID, [2.3, 0, ROOM_Z + 0.25], { pose: 'kneel', face: -1, flat: true }),
      fig({ kit: 'cleopatra-figs' }, [0.9, 0, ROOM_Z + 0.9], { flat: true }),
    ],
    fx: [fx('glow', [-3.4, 2.15, ROOM_Z + 0.4], { size: 3.2, colour: 'fire', strength: 0.6, flicker: 0.4 }), fx('glow', [3, 2.15, ROOM_Z + 0.4], { size: 3.2, colour: 'fire', strength: 0.6, flicker: 0.4 })],
    captions: [
      say(0.8, 7, 'Octavian needs her alive for his triumph. Nine days later his men run to the tomb and throw open the doors.'),
      quote(8.2, 5.7, 'It is very well done, and fitting for one descended from so many kings.', "her woman Charmion, dying beside her, to Octavian's men (Plutarch, Antony 85)"),
      say(14.3, 6.5, 'One story blames an asp in a basket of figs. Plutarch says nobody knows how she died.'),
    ],
    still: 12,
    sources: ['Plutarch, Antony 78-86', 'Cassius Dio 51.11-14', 'Strabo, Geography 17.1.10', 'Suetonius, Augustus 17.4'],
  }),

  globe('egypt', 15.2, {
    into: { kind: 'fade', dur: 1.2 },
    year: -30,
    roman: keys([0, 'deaths-30bce'], [7.6, 'egypt-annexed-30bce']),
    shots: [k(0, { at: [31.6, 28.6], d: 0.5 }), k(15.2, { at: [30.8, 29.4], d: 0.62 }, 'inOut')],
    routes: [{ id: 'caesarion', path: [ALEXANDRIA, [31.25, 30.0], [32.7, 26.0], [35.48, 23.91]], from: 0.8, to: 4.4, ink: 'accent', dashed: true }],
    marks: [
      { id: 'alexandria', at: ALEXANDRIA, text: 'Alexandria', glyph: 'death', from: 0.4 },
      { id: 'berenice', at: [35.48, 23.91], text: 'Berenice', glyph: 'ship', from: 4 },
    ],
    lit: [{ target: { region: 'aegyptus' }, from: 7.8, ink: 'rome', pulse: true }],
    still: 13,
    names: 'story',
    captions: [
      say(0.6, 7, 'They lure Caesarion back from the road to India and kill him at seventeen. Too many Caesars, says an adviser.'),
      say(8, 6.9, 'Rome takes Egypt. Octavian keeps it for himself. Senators need his permission to set foot there.'),
    ],
    sources: ['Plutarch, Antony 81-82', 'Suetonius, Augustus 17.5 and 18', 'Cassius Dio 51.15-17', 'Tacitus, Annals 2.59', 'Augustus, Res Gestae 27'],
  }),

  stage('dendera', 15, {
    into: { kind: 'fade', dur: 1.4 },
    set: wall(),
    // from the two of them out to the wall they stand on, register over register
    camera: { ...dolly({ from: [-0.6, 1.9, 6.2], to: [-0.6, 3.85, 13.4], look: [[-0.6, 1.9, -2], [-0.6, 3.85, -2]], t1: 15, fov: [36, 40] }), keep: [6, 4] },
    cast: [
      ...band('blocks', 0.3, -2, -20, 20, 0.3),
      fig(queen({ carry: 'sistrum' }), [-3.4, 0.3, -2], { flat: true }),
      fig(king(7, { crown: 'double' }), [-1.4, 0.3, -2], { pose: 'offer', flat: true }),
      fig(queen({ crown: 'hathor', carry: 'ankh' }), [1.6, 0.3, -2], { face: -1, flat: true }),
      fig(king(9, { crown: 'blue', carry: 'staff' }), [3.6, 0.3, -2], { face: -1, flat: true }),
      fig(queen({ carry: 'ankh' }), [-9.4, 0.3, -2], { flat: true }),
      fig(king(7, { crown: 'blue', carry: 'staff' }), [-7.4, 0.3, -2], { flat: true }),
      fig(queen({ crown: 'hathor', carry: 'sistrum' }), [7.6, 0.3, -2], { flat: true }),
      fig(king(11, { crown: 'nemes' }), [9.6, 0.3, -2], { pose: 'offer', flat: true }),
      ...band('blocks', 3.3, -2, -20, 20, 0.3),
      fig(queen({ carry: 'sistrum' }), [-7.4, 3.3, -2], { flat: true }),
      fig(king(7, { crown: 'nemes' }), [-5.4, 3.3, -2], { pose: 'offer', flat: true }),
      fig(queen({ crown: 'hathor', carry: 'ankh' }), [-2.4, 3.3, -2], { face: -1, flat: true }),
      fig(queen({ carry: 'sistrum' }), [2.6, 3.3, -2], { flat: true }),
      fig(king(7, { crown: 'double' }), [4.6, 3.3, -2], { pose: 'offer', flat: true }),
      fig(queen({ crown: 'hathor', carry: 'ankh' }), [7.6, 3.3, -2], { face: -1, flat: true }),
      ...band('sky', 6.7, -2, -20, 20, 0.45),
    ],
    fx: [fx('scroll-unroll', [0, 0, 0], { close: true, dur: 2.4 }, { from: 12.5 })],
    captions: [
      say(0.8, 6.1, 'At Dendera the temple carvings still show Cleopatra and Caesarion as pharaohs.'),
      say(7.3, 7, "She's the last of the Ptolemies. For 670 years Egypt takes orders from Rome and then from Constantinople."),
    ],
    still: 12,
    sources: ['the reliefs on the south wall of the temple of Hathor at Dendera', 'Hölbl, A History of the Ptolemaic Empire (2001)'],
  }),
];
