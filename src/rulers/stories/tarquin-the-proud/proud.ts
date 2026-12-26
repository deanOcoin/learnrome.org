import { crowd, dolly, far, fig, fx, k, keys, pushIn, say, stage } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec3 } from '../../../stage/script';
import { drawing, hall, lamp, man, outdoors, paintedWall, SIBYL, TARQUIN } from './look';

/**
 * the proud king: the great works on the Capitol, then the comic beat of the legend, the old
 * woman with nine books who burns them three at a time and never lowers her price.
 */

// the hall where the king sits to hear her: the throne on the left, the brazier, her books;
// close enough together that a phone's narrow view keeps both of them clear of its edges
const BRAZIER: Vec3 = [-0.25, 0, -4.6];
const BOOKS_AT: Vec3 = [0.8, 0, -4.7];
const KING_AT: Vec3 = [-1.7, 0, -5];
const HER_AT: Vec3 = [1.85, 0, -4.9];
const BURN_1 = 8.2;
const BURN_2 = 2.4;

const KING_SITTING = { ...TARQUIN, v: { ...TARQUIN.v, seat: 'throne' } };

/** the king on his throne, shaking with laughter between `from` and `to` */
function king(laugh: readonly [number, number][] = [], dur = 16): CastSpec[] {
  const out: CastSpec[] = [];
  let t = 0;
  for (const [a, b] of [...laugh, [dur, dur] as [number, number]]) {
    if (a > t) out.push(fig(KING_SITTING, KING_AT, { pose: 'sit', face: 1, show: drawing(t, a < dur ? a : undefined) }));
    if (b > a) out.push(fig(KING_SITTING, KING_AT, { pose: 'sit', face: 1, show: drawing(a, b < dur ? b : undefined), motion: { kind: 'bob', speed: 2.4, amount: 0.035 } }));
    t = b;
  }
  return out;
}

/** the books on their stand: n of them, between two times */
const books = (n: 9 | 6 | 3, from?: number, to?: number): CastSpec => fig({ kit: 'tarquin-the-proud-books', v: { n } }, BOOKS_AT, { h: 0.95, show: drawing(from, to) });

/** three books catching on the brazier at `at` */
const burning = (at: number) => [
  fx('fire', [BRAZIER[0], 0.95, BRAZIER[2]], { size: 0.75, width: 0.5, embers: 0.6, glow: 0.7 }, { from: at, to: at + 3.2 }),
  fx('glow', [BRAZIER[0], 1.3, BRAZIER[2]], { size: 2.8, colour: 'fire', strength: 0.55, flicker: 0.6 }, { from: at, to: at + 3.4 }),
];

const SERVANT = man('noble', 64);
const SERVANT_PATH = keys<Vec3>([0, [-5.6, 0, -6]], [6, [-5.6, 0, -6]], [9.8, [0, 0, -5.37], 'linear'], [10.6, [0.6, 0, -5.3], 'out'], [10.9, [0.6, 0, -5.3]], [13, [-3, 0, -6.2], 'linear']);

const COURT = [fig(man('noble', 61), [-3.6, 0, -6.4], { face: 1 }), fig(man('noble', 62), [-4.5, 0, -7], { face: 1 })];
const HALL_LAMPS = [lamp([-6.2, 0, -6.6], 3, 0.5), lamp([5.6, 0, -6.6], 4, 0.5)];

export const PROUD: readonly Scene[] = [
  // the Capitol: the people at work on the temple, the king watching
  stage('temple', 14.3, {
    chapter: 'The Proud',
    into: { kind: 'dip' },
    set: outdoors({ preset: 'morning', sun: { az: -50, el: 24 } }, { far: [far('hills', -380, { seed: 3 }), far('hills', -1200, { seed: 8 })] }),
    camera: { ...dolly({ from: [-3.2, 1.3, 7.6], to: [-1.2, 1.5, 6.4], look: [[0.4, 3.6, -20], [1.4, 4.4, -20]], t1: 14.3, fov: 42 }), keep: [12, 7] },
    cast: [
      // the temple of Jupiter going up in its scaffolding
      fig({ kit: 'tarquin-the-proud-temple', v: { built: 'rising' } }, [2, 0, -24], { h: 13, flat: true }),
      fig('tree-cypress', [-12, 0, -26], { h: 9 }),
      fig({ kit: 'tree-cypress', seed: 3 }, [15, 0, -27], { h: 10 }),
      // gangs of citizens cutting and hauling stone
      { art: man('worker', 1), at: [2.6, 0, -12.5], crowd: { n: 8, shape: 'scatter', gap: [1.9, 1.5], seed: 4, variants: [1, 2, 3, 4, 5].map((s) => man('worker', s)) }, pose: 'fight', motion: { kind: 'bob', speed: 0.7, amount: 0.01 } },
      fig({ kit: 'rock', seed: 7 }, [1.2, 0, -11.6], { h: 0.9 }),
      fig({ kit: 'rock', seed: 8 }, [5.6, 0, -12.6], { h: 0.8 }),
      fig({ kit: 'cart', v: {} }, [-5.4, 0, -13.5], { pose: 'still', h: 1.8 }),
      crowd(man('worker', 9), [1, 0, -18.5], 9, { spread: 2.2, seed: 9, pose: 'walk', variants: [6, 7, 8].map((s) => man('worker', s)) }),
      fig(TARQUIN, [-3.4, 0, -3.6], { pose: 'point', face: 1 }),
    ],
    captions: [
      say(0.8, 6.7, 'Tarquin ignores the senate and kills the leading men. The Romans call him Superbus, the Proud.'),
      say(7.9, 5.8, 'The people have to dig an enormous drain for him and build a vast temple to Jupiter.'),
    ],
    sources: ['Livy 1.49, 1.53.3, 1.55-56', 'Dionysius of Halicarnassus 4.41-44, 4.59-61'],
    // early, while the words are about him: by the middle the dolly has taken him off a phone's left edge
    still: 3.5,
  }),

  // the old woman and the nine books: she names her price and he laughs
  stage('sibyl', 15.4, {
    chapter: 'Nine books',
    into: { kind: 'dip' },
    set: hall(),
    camera: { ...pushIn({ pos: [0.1, 1.35, 3.4], look: [0.1, 1.45, -5], t1: 15.4, by: 0.12, fov: 38 }), keep: [5.8, 3] },
    cast: [
      ...paintedWall([0, 0, -9.5], 'room', 5.4, 3),
      ...king([[5.6, 7.9], [12.6, 15.4]], 15.4),
      fig({ kit: 'brazier', pose: 'burn' }, BRAZIER, { h: 1.1 }),
      books(9, 0, BURN_1 + 0.5),
      books(6, BURN_1 + 0.5),
      fig(SIBYL, HER_AT, { face: -1, pose: keys<string>([0, 'stand'], [3.5, 'point'], [5.5, 'stand']) }),
      ...COURT,
      ...HALL_LAMPS.map((l) => l.cast),
    ],
    fx: [...HALL_LAMPS.map((l) => l.light), fx('glow', [BRAZIER[0], 1.2, BRAZIER[2]], { size: 2.4, colour: 'fire', strength: 0.5, flicker: 0.5 }), ...burning(BURN_1)],
    captions: [
      say(0.8, 6.9, "In one story an old woman he doesn't know offers him nine books of prophecy. He laughs at her price."),
      say(9.2, 5.5, 'She burns three. The six that are left cost just as much. He laughs harder.'),
    ],
    sources: ['Aulus Gellius, Attic Nights 1.19', 'Dionysius of Halicarnassus 4.62'],
    still: 10,
  }),

  // the same, nearer: three more go, a still beat, and the king pays
  stage('sibyl-paid', 13, {
    into: { kind: 'cut' },
    set: hall(),
    camera: { ...pushIn({ pos: [0.3, 1.3, 1.4], look: [0.2, 1.35, -5], t1: 13, by: 0.1, fov: 38 }), keep: [5.4, 2.8] },
    cast: [
      ...paintedWall([0, 0, -9.5], 'room', 5.4, 3),
      // still laughing when the second three catch, and then not
      ...king([[0, BURN_2 + 0.6]], 13),
      fig({ kit: 'brazier', pose: 'burn' }, BRAZIER, { h: 1.1 }),
      books(6, 0, BURN_2 + 0.5),
      books(3, BURN_2 + 0.5, 10.6),
      // she faces the king until she is paid, then turns and walks out of the door, at a pace her
      // stride keeps up with; nobody sees her again
      fig(SIBYL, HER_AT, { face: -1, pose: 'stand', show: drawing(0, 8.6) }),
      fig(SIBYL, keys<Vec3>([0, HER_AT], [8.6, HER_AT], [12.4, [4.8, 0, -9.2], 'linear']), { face: 1, pose: 'walk', motion: { kind: 'walk', speed: 1.2 }, show: [...drawing(8.6), k(11.4, 1), k(12.4, 0)] }),
      // a servant takes up the three books, and turns to carry them off
      fig(SERVANT, SERVANT_PATH, { face: 1, pose: keys<string>([0, 'stand'], [6, 'walk'], [10.6, 'stand']), motion: { kind: 'walk', speed: 1.5 }, show: drawing(0, 10.9) }),
      fig(SERVANT, SERVANT_PATH, { face: -1, pose: 'walk', motion: { kind: 'walk', speed: 1.75 }, show: drawing(10.9) }),
      ...HALL_LAMPS.map((l) => l.cast),
    ],
    fx: [...HALL_LAMPS.map((l) => l.light), fx('glow', [BRAZIER[0], 1.2, BRAZIER[2]], { size: 2.4, colour: 'fire', strength: 0.5, flicker: 0.5 }), ...burning(BURN_2)],
    captions: [say(0.6, 4.3, 'Three more burn. She asks the same for the last three.'), say(6.8, 5.5, 'The laughter stops. Tarquin pays for three what she wanted for nine.')],
    sources: ['Aulus Gellius, Attic Nights 1.19', 'Dionysius of Halicarnassus 4.62', 'Lactantius, Divine Institutes 1.6.10-11 (from Varro, who tells it of the first Tarquin, Priscus)'],
    // before the servant walks in behind the throne, where his head stands over the king's
    still: 7.3,
  }),
];
