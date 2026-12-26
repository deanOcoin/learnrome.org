import { army, dolly, fadeIn, fig, fx, k, keys, quote, say, stage, title, view } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec3 } from '../../../stage/script';
import { BOY, column, GALLUS, people, sheet, SOLDIERS, STUDENT } from './look';

/**
 * the hook: the author's own page, his portrait between two columns of his Greek, and the camera
 * goes into the beard his satire says is home to wild beasts. then the boy of 337, spared, and
 * the roll read along from Cappadocia, where he grew up under guard, to Athens.
 */

// the page: the portrait at its heart, a column of writing either side
const PAGE_Z = -3;
// the beard on the portrait (julian-head, 4.2 m to its box): its middle, in metres
const BEARD: Vec3 = [0.55, 1.95, PAGE_Z];

/** a tiny beast running through the beard from one side to the other, as the satire has it */
function beast(kit: string, y: number, x0: number, x1: number, t0: number, t1: number, h: number, seed: number): CastSpec {
  const face: 1 | -1 = x1 > x0 ? 1 : -1;
  return fig({ kit, seed }, keys<Vec3>([0, [x0, y, PAGE_Z + 0.1]], [t0, [x0, y, PAGE_Z + 0.1]], [t1, [x1, y, PAGE_Z + 0.1], 'linear']), {
    h,
    face,
    pose: 'run',
    motion: { kind: 'run', speed: 0.6 },
    show: [k(0, 0), k(t0, 0), k(t0 + 0.4, 1), k(t1 - 0.4, 1), k(t1, 0)],
  });
}

export const OPENING: readonly Scene[] = [
  stage('beard', 14.6, {
    chapter: 'The beard',
    set: sheet(),
    // from the whole page to the beard, slowly, then holding while the beasts run through it
    camera: {
      keys: [k(0, view([0, 2.3, 9.5], [0, 2.2, PAGE_Z], 38)), k(8.4, view([BEARD[0], BEARD[1] + 0.05, 1.6], BEARD, 38), 'inOut'), k(14.6, view([BEARD[0] + 0.05, BEARD[1], 1.2], BEARD, 38), 'inOut')],
      keep: [2.6, 2.8],
    },
    cast: [
      fig({ kit: 'julian-head', v: { beard: 'long' }, seed: 6 }, [0, 0, PAGE_Z], { h: 4.2, flat: true }),
      column(-4.1, PAGE_Z - 0.02, 4.6, 3),
      column(4.3, PAGE_Z - 0.02, 4.6, 4),
      // what lives in it, by his own account
      beast('lion', 1.18, 1.45, -0.15, 7.4, 13.6, 0.5, 1),
      beast('goat', 2.05, -0.2, 1.35, 8.2, 14.2, 0.44, 2),
      beast('wolf', 1.62, 1.35, 0.05, 9.2, 14.6, 0.4, 3),
    ],
    captions: [
      title(0.6, 3.4, 'Antioch, 363'),
      say(0.8, 5.8, 'The emperor Julian sits down to write a satire. Its target is his own beard.'),
      quote(7.1, 7, 'I put up with the lice that scamper about in it as though it were a thicket for wild beasts.', 'Julian, Misopogon 338c'),
    ],
    still: 12,
    sources: ['Julian, Misopogon 337a-339a', 'Ammianus Marcellinus 22.14.3'],
  }),

  stage('spared', 14.8, {
    chapter: 'Spared',
    set: sheet(),
    // starting further left, so a phone's narrow view meets the soldiers while the first line is up
    camera: { ...dolly({ from: [-5, 2.2, 11], to: [0.8, 2.0, 10], look: [[-5, 2.0, -3], [1.2, 1.8, -1]], t1: 14.8, fov: 38 }), keep: [5.5, 4.6] },
    cast: [
      // the palace at Constantinople, and soldiers marching through it with their spears
      fig('palace', [-2, 0, -40], { h: 16 }),
      army(SOLDIERS[0], [-14, 0, -6], 7, { kind: 'march', shape: 'line', gap: [1.5, 1], speed: 0.9, dir: [1, 0, 0], variants: SOLDIERS, seed: 3 }),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 2 }, [-6, 0, -7]),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 3 }, [3, 0, -7]),
      // the two boys, drawn small at the edge of it all, behind a column
      fig('gallery-column', [2.5, 0, 2.6], { h: 6, flat: true }),
      fig(BOY, [0.8, 0, 1.0], { h: 1.2, face: -1 }),
      fig(GALLUS, [1.6, 0, 0.9], { h: 1.5, face: -1 }),
      // his own account of it, in the letter he wrote to the Athenians: left of the palace and behind
      // the soldiers, who march past it, so its writing never lies over them or over the arcade
      column(-12.8, -9, 4.6, 9, { letter: true }),
    ],
    fx: [fx('glow', [-6, 2.2, -7], { size: 3, colour: 'fire', strength: 0.5, flicker: 0.4 }), fx('glow', [3, 2.2, -7], { size: 3, colour: 'fire', strength: 0.5, flicker: 0.4 })],
    captions: [
      title(0.6, 3.4, 'Constantinople, 337'),
      say(0.8, 6.5, "After Constantine's death, soldiers kill his relatives. Among the dead is Julian's father."),
      say(7.7, 6.6, "Libanius says they spare Julian because he's only about six and Gallus because he's ill."),
    ],
    still: 10,
    sources: ['Julian, Letter to the Athenians 270c-d', 'Libanius, Oration 18.10', 'Socrates, Church History 3.1', 'Zosimus 2.40'],
  }),

  stage('athens', 13.8, {
    // no far city: a far layer keeps its place in the frame as the camera moves, so its Parthenon
    // stood behind Cappadocia on a desktop and off the left edge of a phone. the temple below is
    // placed in the scene instead
    set: sheet({ far: [{ kind: 'hills', z: -800, h: 110, seed: 7 }] }),
    // reading along the roll: Cappadocia first, the boy and his books under guard; then Athens
    camera: { ...dolly({ from: [-7, 2.3, 10.5], to: [6, 2.3, 10.5], look: [[-7, 2.1, -3], [6, 2.1, -3]], t1: 13.8, fov: 38, ease: 'inOut' }), keep: [5.5, 4] },
    cast: [
      // Macellum: a lonely estate, a guard at its gate, the boy reading with his old tutor
      fig('villa', [-10, 0, -16], { h: 6 }),
      fig({ kit: 'guard-late', seed: 8 }, [-12.4, 0, -6], { face: 1 }),
      fig({ kit: 'scholar', v: {}, seed: 4 }, [-8.4, 0, -3.6], { pose: 'sit', face: 1 }),
      fig(BOY, [-6.9, 0, -3.5], { h: 1.45, pose: 'sit', face: -1 }),
      fig({ kit: 'scroll', v: { open: true } }, [-7.6, 0.55, -3.3], { h: 0.5 }),
      column(-2.4, -3.2, 4.6, 12),
      // Athens: the Parthenon behind the philosophers, coming in with its caption (a desktop sees
      // this far right from the middle of the roll) and whole on a phone at the end
      fig({ kit: 'temple-greek' }, [6.6, 0, -22], { h: 6, show: fadeIn(6.9, 0.8) }),
      // a portico's columns framing the philosophers, the student among them, and an olive
      fig('gallery-column', [2.2, 0, 1.5], { h: 6.5, flat: true }),
      fig('gallery-column', [10.4, 0, 1.5], { h: 6.5, flat: true }),
      fig('tree-olive', [12.5, 0, -8], { h: 5 }),
      fig({ kit: 'philosopher', seed: 2 }, [3.7, 0, -3.4], { pose: keys([0, 'stand'], [8.8, 'point'], [11.5, 'stand']), face: 1 }),
      fig(STUDENT, [5.2, 0, -3.2], { face: -1 }),
      fig({ kit: 'philosopher', v: { lamp: false }, seed: 9 }, [6.7, 0, -3.6], { face: -1, pose: keys([0, 'stand'], [11.5, 'raise']) }),
      ...people(2, 30).map((a, i) => fig(a, [8.4 + i * 1.1, 0, -4.4], { face: -1 })),
    ],
    captions: [
      say(0.8, 5.9, 'Julian grows up Christian and under guard in Cappadocia. He loves Homer.'),
      say(7.1, 6.4, 'He turns in secret to philosophy and the old gods. In 355 he studies in Athens.'),
    ],
    still: 10,
    sources: ['Julian, Letter to the Athenians 271b-c and Misopogon 351a-352c', 'Eunapius, Lives of the Sophists 473-475', 'Gregory of Nazianzus, Oration 5.23', 'Ammianus Marcellinus 15.2.8'],
  }),
];
