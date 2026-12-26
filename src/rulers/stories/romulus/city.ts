import { army, fadeIn, fadeOut, fig, fx, k, keys, pushIn, say, stage } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Scene } from '../../../stage/script';
import { ground, hill, KING, ROMAN, SABINE, SCREEN } from './shadow';

/**
 * the city fills: the refuge on the Capitoline, the games where the Sabine women are carried off,
 * and the battle in the valley that the women themselves bring to an end.
 */

/** n different people, each its own drawing */
const folk = (n: number, from: number, kit = 'crowd-person'): ArtRef[] => Array.from({ length: n }, (_, i) => ({ kit, seed: from + i }));
const NEWCOMERS: ArtRef[] = [...folk(4, 1), { kit: 'worker', seed: 3 }, { kit: 'philosopher', seed: 8 }, { kit: 'citizen', seed: 12 }];

/** the Sabine guests at the games, women among them in their mantles, and where each stands */
const SABINES: readonly (readonly [ArtRef, number])[] = [
  [{ kit: 'woman', v: { veil: true }, seed: 3 }, 2.6],
  [{ kit: 'woman', seed: 5 }, 3.5],
  [{ kit: 'citizen', seed: 21 }, 4.4],
  [{ kit: 'woman', seed: 8 }, 5.2],
  [{ kit: 'child', v: { girl: true }, seed: 2 }, 5.9],
  [{ kit: 'woman', v: { veil: true }, seed: 11 }, 6.6],
  [{ kit: 'citizen', seed: 23 }, 7.5],
];

/** a woman running in between the lines, then holding up her arms to them */
function pleading(seed: number, from: number, to: number, t0: number, t1: number, face: 1 | -1): CastSpec {
  return fig({ kit: 'woman', seed }, keys([0, [from, 0, -0.9]], [t0, [from, 0, -0.9]], [t1, [to, 0, -0.9], 'out']), {
    face,
    pose: keys([0, 'run'], [t1, 'raise']),
    motion: { kind: 'run', speed: 2.8 },
    show: [k(0, 0), k(t0, 0), k(t0 + 0.3, 1)],
  });
}

export const CITY: readonly Scene[] = [
  // the refuge between the Capitoline's two tops, and everyone who comes to it
  stage('asylum', 15.2, {
    chapter: 'Anyone may come',
    set: SCREEN,
    camera: { ...pushIn({ pos: [0, 2, 14], look: [0, 2.3, -2], t1: 15.2, by: 0.08, fov: 34 }), keep: [11, 5] },
    cast: [
      hill(-150, { seed: 7, far: 380 }),
      hill(160, { seed: 8, face: -1 }),
      // the Capitoline, held back toward the lamp, and the fire in the grove between its tops
      fig({ kit: 'romulus-hill', v: { tops: 2, mist: true }, seed: 9 }, [0, -3, -150], { h: 52, flat: true }),
      fig({ kit: 'campfire', pose: 'burn' }, [0, 23.4, -149], { h: 5 }),
      // the king in the middle, arms open, and the comers walking up to him from either side
      fig(KING, [0.3, 0, -0.9], { pose: keys([0, 'stand'], [2.6, 'raise']) }),
      army('crowd-person', [-10.9, 0, -0.6], 6, { kind: 'walk', shape: 'column', rows: 1, gap: [1, 1.5], dir: [1, 0, 0], speed: 0.4, variants: NEWCOMERS, seed: 3 }),
      army('crowd-person', [10.8, 0, -0.4], 5, { kind: 'walk', shape: 'column', rows: 1, gap: [1, 1.6], dir: [-1, 0, 0], speed: 0.4, face: -1, variants: [...NEWCOMERS].reverse(), seed: 4 }),
      ...ground('grass', -2.6, 0, 31),
    ],
    fx: [fx('glow', [0, 26, -149], { size: 16, colour: 'fire', strength: 0.75, flicker: 0.5 }), fx('smoke', [0, 28, -150], { size: 4, rise: 3, wind: 1.2, amount: 0.3, height: 40 })],
    captions: [
      say(0.8, 7, "There's hardly anyone inside those walls. Between the two peaks of the Capitoline, Romulus opens a refuge."),
      say(8.2, 7, "Anyone can come. No one asks if you're free or enslaved. Livy calls this Rome's first source of strength."),
    ],
    sources: ['Livy 1.8.4-7', 'Plutarch, Romulus 9.3', 'Dionysius of Halicarnassus 2.15'],
    still: 11,
  }),

  // the games: horses racing, the guests watching, and the signal
  stage('games', 15.2, {
    chapter: 'The Sabine women',
    set: SCREEN,
    camera: { ...pushIn({ pos: [0, 1.5, 11.5], look: [0, 1.45, -2], t1: 15.2, by: 0.06, fov: 34 }), keep: [13, 4.5] },
    cast: [
      hill(-140, { seed: 13 }),
      hill(150, { seed: 14, face: -1, far: 400 }),
      fig({ kit: 'romulus-hill', seed: 15 }, [-4.5, 0, -1.6], { h: 1.5, flat: true }),
      fig(KING, [-4.5, 1.0, -1.5], { pose: keys([0, 'stand'], [7.8, 'raise']) }),
      // the race, round and round the valley: held well back toward the lamp, so it runs soft and
      // pale behind the guests, sunk so the hooves keep to the ground's edge as the eye sees it
      ...[-12, -35].map((x0, i) =>
        army({ kit: 'horse', v: { colour: 'black' } }, [x0, -1.12 - i * 0.1, -13 - i], 3, { kind: 'gallop', shape: 'column', rows: 1, gap: [1, 3.8], dir: [1, 0, 0], speed: 4.5, variants: [{ kit: 'horse', seed: 1 }, { kit: 'horse', seed: 2 }, { kit: 'horse', seed: 3 }], to: i ? 12 : 6.5, seed: 5 + i }),
      ),
      // the Sabine families watching, then running for home
      ...SABINES.map(([art, x], i) => fig(art, [x - 1.6, 0, -0.7 - (i % 2) * 0.3], { face: -1, show: [k(0, 1), ...fadeOut(9, 0.4)] })),
      ...SABINES.map(([art, x], i) => fig(art, [k(8.6, [x - 1.6, 0, -0.7 - (i % 2) * 0.3]), k(15.2, [x + 4.6, 0, -0.7 - (i % 2) * 0.3], 'linear')], { pose: 'run', motion: { kind: 'run', speed: 1 }, show: fadeIn(8.6, 0.4) })),
      // the young Romans, at a run
      army({ kit: 'citizen', seed: 4 }, [-10, 0, -0.4], 5, { kind: 'run', shape: 'line', gap: [1.3, 1], dir: [1, 0, 0], speed: 2.8, variants: folk(5, 30, 'citizen'), seed: 7, from: 8.1 }),
      ...ground('grass', -2.6, 0, 35),
    ],
    captions: [
      say(0.8, 6.8, "The neighbors won't let their daughters marry here. Romulus invites everyone to the games."),
      say(8, 7, 'The signal comes. Young Romans grab the Sabine women and carry them off as their parents flee.'),
    ],
    sources: ['Livy 1.9', 'Plutarch, Romulus 14', 'Dionysius of Halicarnassus 2.30'],
    still: 11.6,
  }),

  // the battle in the valley, and the women who stop it
  stage('between', 14.6, {
    set: SCREEN,
    // the two lines stand four deep, shoulder to shoulder and close in, so the frame holds both
    // whole on any screen: two deep and further out, it cut each through the shields
    camera: { ...pushIn({ pos: [0, 1.55, 12.5], look: [0, 1.5, -2], t1: 14.6, by: 0.08, fov: 36 }), keep: [13.6, 4.6] },
    cast: [
      hill(-150, { seed: 17 }),
      hill(150, { seed: 18, tops: 2, face: -1, far: 360 }),
      // spears levelled, then lowered once the women are between them
      { ...army(ROMAN, [-4.6, 0, -1.2], 12, { kind: 'stand', rows: 4, gap: [0.8, 0.9], seed: 8, jitter: 0.2, variants: [ROMAN, { kit: 'hoplite', seed: 3 }, { kit: 'hoplite', seed: 4 }] }), pose: keys([0, 'fight'], [12.4, 'stand']) },
      { ...army(SABINE, [4.6, 0, -1.2], 12, { kind: 'stand', rows: 4, gap: [0.8, 0.9], seed: 9, jitter: 0.2, face: -1, variants: [SABINE, { kit: 'hoplite', v: { device: 'star' }, seed: 8 }, { kit: 'hoplite', v: { device: 'crescent' }, seed: 9 }] }), pose: keys([0, 'fight'], [12.8, 'stand']) },
      pleading(4, -10.5, 0.5, 6.6, 10.2, 1),
      pleading(7, -11.6, 1.5, 7, 10.8, 1),
      pleading(9, 10.8, -0.6, 6.9, 10.4, -1),
      pleading(11, 11.9, -1.6, 7.3, 11, -1),
      fig({ kit: 'child', seed: 4 }, keys([0, [-12.4, 0, -0.7]], [7.4, [-12.4, 0, -0.7]], [11.2, [-0.1, 0, -0.7], 'out']), { h: 1.2, pose: keys([0, 'run'], [11.2, 'stand']), motion: { kind: 'run', speed: 2.4 }, show: [k(0, 0), k(7.4, 0), k(7.7, 1)] }),
      ...ground('grass', -2.6, 0, 37),
    ],
    captions: [
      say(0.6, 6.5, 'As the Sabines march on Rome, the armies come face to face in a marshy valley between the hills.'),
      say(7.5, 7, 'The women rush between them, begging their fathers and husbands to stop. The two peoples make peace.'),
    ],
    sources: ['Livy 1.10-1.13', 'Plutarch, Romulus 17-19', 'Dionysius of Halicarnassus 2.45-46'],
    still: 13,
  }),
];
