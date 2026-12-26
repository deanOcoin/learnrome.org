import { crowd, fig, fx, k, pushIn, quote, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { ANTONINUS, HADRIAN, HEIR, LUCIUS_BOY } from './look';

/**
 * the philosopher boy, and the heir. the first scene is the Historia Augusta's story of the boy
 * sleeping on the floor, and his own notebook bears it out (Meditations 1.6); the second is the
 * adoption of 138, two reigns planned at once, and the line he later wrote about the purple.
 */

export const BOY_SCENES: readonly Scene[] = [
  stage('boy', 14.4, {
    chapter: 'The truest boy',
    into: { kind: 'ink', dur: 1.2 },
    set: {
      sky: { preset: 'interior', sun: { az: -110, el: 30 } },
      ground: { kind: 'marble' },
      fog: { density: 0.3 },
      light: { from: 'left', strength: 1.15 },
    },
    camera: { ...pushIn({ pos: [0.9, 1.05, 2.4], look: [-0.1, 1.0, -3], t1: 14.4, by: 0.14, fov: 42 }), keep: [4.2, 2.2] },
    cast: [
      fig('library', [-3.8, 0, -5.6], { h: 4.4, flat: true }),
      fig('library', [5.2, 0, -5.8], { h: 4.4, flat: true }),
      // the couch he won't sleep on, just behind the boy on the floor in his rough cloak, where a
      // phone's narrow view still has both, and a book beside his head
      fig('couch', [-1.9, 0, -4.4]),
      fig('marcus-aurelius-sleeper', [-0.3, 0, -2.6]),
      fig({ kit: 'scroll', v: { open: true } }, [-1.5, 0, -2.1], { h: 0.26 }),
      // his mother comes in to coax him up onto it
      fig({ kit: 'woman', v: { veil: true }, seed: 9 }, [1.5, 0, -3.0], { face: -1, pose: [k(0, 'stand'), k(8.2, 'point')] }),
      fig({ kit: 'lampstand', pose: 'burn' }, [-3.3, 0, -4.1]),
    ],
    fx: [fx('glow', [-3.3, 2.05, -4.1], { size: 3.2, colour: 'fire', strength: 0.65, flicker: 0.35 })],
    captions: [
      say(0.8, 6.8, "At twelve Marcus wears a philosopher's rough cloak and sleeps on the floor, says the Historia Augusta."),
      quote(8.2, 5.8, 'From Diognetus: to want a plank bed and a hide, and all the rest of the Greek training.', 'Marcus, Meditations 1.6'),
    ],
    still: 10,
    sources: ['Historia Augusta, Marcus 2.6', 'Marcus Aurelius, Meditations 1.6'],
  }),

  stage('heir', 14, {
    into: { kind: 'ink', dur: 1.2 },
    // a hall of the palace, open to the day
    set: {
      sky: { preset: 'afternoon', sun: { az: 60, el: 24 }, clouds: 0.2 },
      ground: { kind: 'marble' },
      fog: { density: 0.3 },
      light: { from: 'right', strength: 1.15 },
    },
    camera: {
      keys: [k(0, { pos: [-1.6, 1.4, 5], look: [-0.5, 1.75, -4], fov: 36 }), k(14, { pos: [0.2, 1.45, 4.4], look: [0, 1.75, -4], fov: 35 }, 'inOut')],
      keep: [5.2, 3],
    },
    cast: [
      fig('palace', [0, 0, -22], { h: 13, flat: true }),
      fig('gallery-column', [-5, 0, -7], { h: 7.5 }),
      fig('gallery-column', [5.4, 0, -7.2], { h: 7.5 }),
      fig({ kit: 'statue', v: { kind: 'emperor' } }, [8.6, 0, -11], { h: 5.2, face: -1 }),
      // Hadrian on his throne, ill; the heir he names; and the two he makes that heir adopt
      fig(HADRIAN, [-1.7, 0, -3.8], { pose: 'sit' }),
      fig(ANTONINUS, [-0.3, 0, -3.5], { face: -1 }),
      fig(HEIR, [0.9, 0, -3.7], { face: -1 }),
      // the boy close at Marcus's side and the senators kept back, so no stranger stands between the
      // two brothers and a phone still has the boy
      fig(LUCIUS_BOY, [1.55, 0, -3.45], { face: -1 }),
      crowd('senator', [6.2, 0, -7.2], 7, { spread: 1.3, seed: 12 }),
    ],
    fx: [fx('light-shaft', [6, 9, -6], { angle: -24, length: 12, width: 2.4, strength: 0.35, shafts: 2 })],
    captions: [
      say(0.8, 7, "Hadrian nicknames him Verissimus, truest. In 138 he names Antoninus heir if he'll adopt Marcus and Lucius."),
      quote(8.2, 5.4, 'See that you are not made into a Caesar, not dyed in the purple. It happens.', 'Marcus, Meditations 6.30'),
    ],
    still: 6,
    sources: ['Cassius Dio 69.20-21', 'Historia Augusta, Hadrian 24 and Marcus 1.10 and 5', 'Marcus Aurelius, Meditations 6.30'],
  }),
];
