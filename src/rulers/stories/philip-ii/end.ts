import { crowd, fig, fx, k, keys, pushIn, say, stage, title, view } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Scene } from '../../../stage/script';
import { JOLT, oneEye, PAUSANIAS, STRUCK } from './look';

/**
 * 336: the walk into the theatre at Aigai in first person, through his one eye, behind the twelve
 * gods and his own statue, seen as film is (the coin's gold has no dark for the blind side). the
 * blow is told, never shown: the eye that is left closes. then the mound at Vergina, the tomb
 * found unrobbed in 1977, and the gold box whose bones are still argued over, struck as the story
 * began.
 */

const GOD: ArtRef = { kit: 'statue', v: { kind: 'god' } };
// the orchestra's middle, where the statues stand and he walks to
const ORCH_Z = -16;

/** the twelve gods, carried in at dawn and set up round the orchestra, six a side */
const GODS: CastSpec[] = Array.from({ length: 12 }, (_, i) => {
  const side = i < 6 ? -1 : 1;
  const j = i % 6;
  return fig({ ...GOD, seed: 20 + i }, [side * (2.6 + j * 1.7), 0, ORCH_Z + 4.6 - j * 1.6], { h: 4, face: side > 0 ? -1 : 1 });
});

// Pausanias comes out of the crowd on the left, on the side he can still see
const STEP = 11.8;
// long enough that the last caption is gone before the dip into Vergina goes dark (at 17 it
// still showed over the tomb), and the eye that is left is shut by then
const DUR = 17.8;
const SHUT = STEP + 2.8;

export const END: readonly Scene[] = [
  stage('theatre', DUR, {
    chapter: 'The wedding at Aigai',
    style: 'cinema',
    into: { kind: 'flash', dur: 0.6, colour: 'gold-light' },
    set: { sky: { preset: 'dawn', sun: { az: -8, el: 3 }, clouds: 0.35 }, ground: { kind: 'stone' }, fog: { density: 0.35 }, far: [{ kind: 'hills', z: -500, h: 70, seed: 6 }, { kind: 'mountains', z: -2600, h: 800, seed: 2 }], light: { from: 'left' } },
    // first person, through the one eye: in through the side passage and on toward the statues
    camera: {
      keys: [
        k(0, view([0.4, 1.75, 12], [0, 3.4, -40], 46)),
        k(STEP, view([0.2, 1.75, -1.6], [-0.3, 3.2, -40], 46), 'inOut'),
        k(STEP + 1.1, view([0.15, 1.72, -2.1], [-5.6, 1.9, -12], 44), 'out'),
        k(DUR, view([0.1, 1.68, -2.3], [-4.2, 1.8, -8], 42), 'inOut'),
      ],
      rig: { kind: 'walk', amount: 0.6 },
      keep: [14, 9],
    },
    cast: [
      // the theatre in its hillside, the people on its seats
      fig('theatre-greek', [0, 0, -70], { h: 26 }),
      crowd('crowd-person', [-11, 0, -30], 36, { cheer: true, spread: 1.6, seed: 91 }),
      crowd('crowd-person', [11, 0, -30], 36, { cheer: true, spread: 1.6, seed: 92 }),
      ...GODS,
      // the thirteenth, his own, among them
      fig({ kit: 'statue', v: { kind: 'emperor' }, seed: 13 }, [0.3, 0, ORCH_Z - 5.4], { h: 4.8 }),
      // Pausanias, out of the crowd at the passage's end, a blade in his hand
      fig(PAUSANIAS, keys([0, [-6.2, 0, -8.6]], [STEP - 0.4, [-6.2, 0, -8.6]], [STEP + 1.8, [-2.4, 0, -5.2], 'in']), { face: 1, pose: keys([0, 'stand'], [STEP - 0.4, 'run'], [STEP + 1.6, 'fight']), motion: { kind: 'run', speed: 2.4 } }),
      crowd('crowd-person', [-7.6, 0, -9.6], 7, { spread: 1.1, seed: 94 }),
    ],
    fx: [
      oneEye(),
      // and at the end the eye that is left closes too
      fx('one-eye', [0, 0, 0], { side: 'left', cover: 1.25, soft: 0.16, close: 2.2 }, { from: SHUT }),
    ],
    captions: [
      title(0.6, 3.4, 'Aigai, 336 BCE'),
      say(0.8, 6.2, "At his daughter's wedding in Aigai they carry statues of the twelve gods into the theater at dawn."),
      say(7.2, 4.8, 'The thirteenth statue is his. He holds his guards back and enters alone.'),
      say(12.1, 4.8, 'A guard named Pausanias rushes forward and stabs him. Philip is forty-six.'),
    ],
    still: 10,
    sources: ['Diodorus 16.91.4-16.94.4', 'Aristotle, Politics 5.1311b', 'Justin 9.6-7'],
  }),

  stage('vergina', 8.6, {
    chapter: 'The tomb at Vergina',
    // out of the dark the eye closed into, a breath, then the gold again
    into: { kind: 'dip', dur: 1.6, colour: 'letterbox' },
    set: { sky: { preset: 'afternoon', sun: { az: -35, el: 16 } }, ground: { kind: 'dry' }, fog: { density: 0.2 }, light: { from: 'left' } },
    // the façade in its cut in the mound, the diggers at work in front of it
    camera: { ...pushIn({ pos: [0.3, 1.8, 7.2], look: [0, 3.76, -12], t1: 8.6, by: 0.14, fov: 40 }), keep: [11, 11] },
    cast: [
      fig('philip-ii-tomb', [0, 0, -12], { h: 7.6, flat: true }),
      fig({ kit: 'worker', seed: 4 }, [-2.4, 0, -8.6], { pose: 'work', face: 1 }),
      fig({ kit: 'worker', seed: 7 }, [2.6, 0, -9.2], { pose: 'work', face: -1 }),
      fig({ kit: 'scholar', seed: 21 }, [1.2, 0, -6.4], { face: -1 }),
    ],
    captions: [say(0.6, 6.8, 'In 1977 Manolis Andronikos digs into a great mound at Vergina, once Aigai, and finds an intact royal tomb.')],
    still: 5.6,
    sources: ['M. Andronikos, Vergina: The Royal Tombs (1984)'],
  }),

  // the last coin: the gold box from the tomb's chamber, struck as the story began
  stage('larnax', 10, {
    into: STRUCK,
    set: { sky: { preset: 'interior' }, ground: { kind: 'none' }, fog: { density: 0 }, light: { from: 'left' } },
    camera: { ...pushIn({ pos: [0, 0.2, 1.5], look: [0, 0.17, 0], t1: 10, by: 0.08, fov: 30 }), shake: JOLT, keep: [0.62, 0.62] },
    cast: [fig('philip-ii-larnax', [0, 0, 0], { h: 0.34, flat: true })],
    captions: [
      say(0.6, 4.8, "A gold box with a star on its lid holds a man's burned bones."),
      say(5.5, 4.4, 'Whose? Andronikos says Philip. Others say his son Arrhidaeus.'),
    ],
    still: 6,
    sources: ['M. Andronikos, Vergina: The Royal Tombs (1984)', 'A. Bartsiokas and others, PNAS 112 (2015)', 'Diodorus 19.52.5'],
  }),
];
