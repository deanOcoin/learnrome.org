import { aside, card, fig, fx, ground, k, keys, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';

/**
 * how it ended: the dish of mushrooms, shown and not tasted; then Seneca's satire, told as the
 * satire it is, its pumpkin, and the curtain drawn back over the scholar at his books.
 */

const CLAUDIUS = { kit: 'emperor', v: { dress: 'toga', crown: 'laurel', age: 'old', beard: 'none', seat: 'none' }, seed: 5 } as const;

export const END: readonly Scene[] = [
  stage('mushroom', 15, {
    chapter: 'The mushroom',
    still: 9,
    set: {
      sky: { preset: 'interior', sun: { az: 140, el: 28 } },
      ground: ground('marble'),
      fog: { density: 0.45 },
      light: { from: 'right', strength: 1.15 },
    },
    camera: {
      keys: [k(0, { pos: [0.3, 1.35, 3.6], look: [0, 0.75, -1], fov: 36 }), k(15, { pos: [0.15, 1.15, 2.1], look: [0, 0.82, -1], fov: 34 }, 'inOut')],
      keep: [2.2, 1.3],
    },
    cast: [
      fig('claudius-dish', [0, 0, -1]),
      fig('couch', [-0.6, 0, -3.4], { h: 1.3 }),
      fig({ kit: 'lampstand', pose: 'burn' }, [-2.7, 0, -3.6]),
      fig({ kit: 'lampstand', pose: 'burn', seed: 3 }, [2.9, 0, -4.6]),
    ],
    fx: [
      fx('stage-curtain', [0, 0, -6], { width: 16, height: 5, folds: 10, move: 'hang', colour: 'imperial-purple', sway: 0.15 }),
      fx('glow', [-2.7, 2.25, -3.6], { size: 3, colour: 'fire', strength: 0.75, flicker: 0.35 }),
      fx('glow', [2.9, 2.25, -4.6], { size: 3, colour: 'fire', strength: 0.6, flicker: 0.35 }),
    ],
    captions: [
      title(0.6, 3.5, 'Rome, 13 October 54'),
      say(1.2, 6.4, 'He is sixty-three. Tacitus and Dio say Agrippina poisoned him with a dish of mushrooms.'),
      say(8.6, 6.3, 'Some historians think he simply died. Within hours Nero, sixteen, is taken to the guard’s camp.'),
    ],
    sources: ['Tacitus, Annals 12.66-69', 'Suetonius, Claudius 44-45', 'Cassius Dio 60.34', 'Barbara Levick, Claudius (1990)'],
  }),

  // Seneca's satire: the gods' hall on its clouds, the gods as their statues stand, and the new
  // god limping up to the door
  stage('heaven', 15, {
    chapter: 'The pumpkin',
    into: { kind: 'ink', dur: 1.5 },
    set: {
      sky: { preset: 'gold', sun: { az: 30, el: 22 }, clouds: 0.5, tint: 'sepia-wash' },
      ground: ground('none'),
      fog: { density: 0.2 },
      light: { from: 'right', strength: 1.2 },
    },
    camera: {
      keys: [k(0, { pos: [-2.2, 2.3, 10], look: [0.6, 4.2, -8], fov: 42 }), k(15, { pos: [-0.8, 2.3, 9], look: [1.2, 4.4, -8], fov: 42 }, 'inOut')],
      keep: [10, 6],
    },
    cast: [
      fig({ kit: 'temple-greek' }, [2, -0.6, -34], { h: 19 }),
      fig({ kit: 'cloud', v: { shape: 'puff' } }, [-10, -3.2, -24], { h: 7 }),
      fig({ kit: 'cloud', v: { shape: 'puff' } }, [14, -3.4, -26], { h: 7.5, face: -1 }),
      // Jupiter on his pedestal, and the deified Augustus, his arm up to speak
      fig({ kit: 'statue', v: { kind: 'god' } }, [2.8, 0, -8.5], { h: 8.4, face: -1 }),
      fig({ kit: 'statue', v: { kind: 'emperor' } }, [8.2, 0, -10], { h: 7.6, face: -1 }),
      // the newcomer, limping up from the left
      fig(CLAUDIUS, keys([0, [-5, 0.9, -4.4]], [10.6, [-0.9, 0.9, -4.4], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 0.39 }, to: 10.8 }),
      fig(CLAUDIUS, [-0.9, 0.9, -4.4], { pose: 'point', from: 10.8 }),
      // and the cloud bank in front, hiding their feet
      fig({ kit: 'cloud', v: { shape: 'puff' } }, [-4, -2.3, -0.6], { h: 3.4 }),
      fig({ kit: 'cloud', v: { shape: 'puff' } }, [4.5, -2.3, -1.4], { h: 3.6, face: -1 }),
    ],
    fx: [fx('light-shaft', [6, 16, -12], { angle: -18, length: 22, width: 4, strength: 0.4, shafts: 3 })],
    captions: [
      say(0.8, 6.8, 'The senate makes him a god. Seneca, Nero’s tutor, mocks it in a satire of Claudius arriving in heaven.'),
      // at the door nobody knows his speech, until Hercules tries him in Homer's Greek (Apocolocyntosis 5)
      say(7.9, 6.4, 'At heaven’s door no one can make out a word he says. Augustus himself speaks against letting him in.'),
    ],
    sources: ['Seneca, Apocolocyntosis 5-11', 'Tacitus, Annals 13.2-4', 'Suetonius, Claudius 45'],
  }),

  card('pumpkin', 12.6, {
    into: { kind: 'ink', dur: 1.2 },
    card: { title: 'Apocolocyntosis', lines: ['The pumpkinification of Claudius'], emblem: { kit: 'claudius-gourd' } },
    captions: [
      say(0.6, 6, 'The title, as Dio gives it, twists apotheosis, becoming a god, into becoming a pumpkin.'),
      aside(7, 5.6, 'No pumpkin appears in what survives. He ends up among the dead, a slave of Caligula.'),
    ],
    sources: ['Cassius Dio 60.35.3', 'Seneca, Apocolocyntosis 13-15'],
  }),

  // the coda: the curtain drawn back over the scholar at his books
  stage('books', 13.4, {
    into: { kind: 'ink', dur: 1.2 },
    // the still catches the curtain half drawn across his books
    still: 8.4,
    set: {
      sky: { preset: 'interior', sun: { az: -120, el: 30 } },
      ground: ground('floor'),
      fog: { density: 0.3 },
      light: { from: 'left', strength: 1.15 },
    },
    camera: { keys: [k(0, { pos: [0, 1.55, 6.4], look: [0, 1.5, -4], fov: 40 }), k(13.4, { pos: [0, 1.6, 7.6], look: [0, 1.5, -4], fov: 40 }, 'inOut')], keep: [6, 3.6] },
    cast: [
      fig('library', [-3.6, 0, -4.6], { h: 4.8, flat: true }),
      fig('library', [6.4, 0, -4.8], { h: 4.8, flat: true }),
      // his chair, empty, and the lamp still lit
      fig('curule-chair', [0.6, 0, -2.4], { h: 0.95 }),
      fig({ kit: 'scroll', v: { open: true } }, [0.62, 0.86, -2.3], { h: 0.2 }),
      fig({ kit: 'lampstand', pose: 'burn' }, [-1.6, 0, -2.2]),
    ],
    fx: [
      fx('glow', [-1.6, 2.25, -2.2], { size: 3.2, colour: 'fire', strength: 0.7, flicker: 0.35 }),
      fx('stage-curtain', [0, 0, 3.2], { width: 8, height: 5, folds: 8, move: 'close', delay: 6.6, time: 3.4, colour: 'imperial-purple', sway: 0.4, fit: true }),
    ],
    captions: [
      say(0.6, 6.2, 'Nero calls mushrooms the food of the gods, Dio says, since Claudius became a god by eating one.'),
      say(7, 6.3, 'His histories are lost. A speech of his survives, on bronze, found at Lyon, where he was born.'),
    ],
    sources: ['Cassius Dio 60.35.4', 'Suetonius, Nero 33.1', 'The Lyon tablet (CIL XIII 1668)', 'Tacitus, Annals 11.23-25'],
  }),
];
