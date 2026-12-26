import { dolly, fig, fx, globe, k, keys, quote, say, stage, title } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec2, Vec3 } from '../../../stage/script';
import { audience, BOY_H, BOY_PLAIN, ground, hill, rod, SCREEN, sea } from './look';

/**
 * how it ended, and gently: the doors of the palace at Ravenna seen from the throne, the boy's own
 * hands on its arms; the castle on the bay of Naples he is sent to; the regalia packed and shipped
 * east, the chest on the waves as the twins' basket once was; the globe, where the empire goes on
 * in the east; and the coin the founder's story ended on, held up to the lamp again.
 */

const RAVENNA: Vec2 = [12.2, 44.42];
const CONSTANTINOPLE: Vec2 = [28.98, 41.01];

/* ------------------------------------------------------------------ the doors */

// the doors swing in and the men come down the hall toward the throne
const OPEN = 2.6;
const NEAR = 9.4;

/** one of Odoacer's men, face on, coming down the hall from the doorway */
function comer(x0: number, x1: number, z1: number, t0: number, seed: number, more: Partial<CastSpec> = {}): CastSpec {
  return fig({ kit: 'soldier-front', v: { helmet: 'ridge', carry: 'spear', shield: true }, seed }, keys([0, [x0, 0, -21.4]], [t0, [x0, 0, -21.4]], [NEAR, [x1, 0, z1], 'out']), {
    show: [k(0, 0), k(t0, 0), k(t0 + 0.5, 1)],
    motion: { kind: 'bob', speed: 1.4, amount: 0.03 },
    ...more,
  });
}

/* ------------------------------------------------------------------ the bay */

const BAY_DUR = 15;
// the castle's size and place, and the height of its causeway's deck, which the shore meets
const CASTLE_H = 4.6;
const CASTLE_X = 4.6;
const CASTLE_Y = -0.4;
const DECK = CASTLE_Y + 0.16 * CASTLE_H;

/* ------------------------------------------------------------------ the regalia */

// the diadem lowered into the chest on its rod, the lid shut, and the ship away east
const DOWN = 4.2;
const SHUT = 5.2;
const SAIL = 7.2;
// moored close by, so an upright phone sees the chest swung aboard
const SHIP: readonly (readonly [number, Vec3])[] = [
  [0, [2.6, -0.2, -1.9]],
  [SAIL, [2.6, -0.2, -1.9]],
  [15, [6.8, -0.2, -1.9]],
];
// where the chest rides on the deck while the ship waits at the quay
const DECK_AT: Vec3 = [SHIP[1][1][0] - 0.7, SHIP[1][1][1] + 0.96, SHIP[1][1][2] + 0.05];
const LIFT = 5.7;
const ABOARD = 6.9;

export const END: readonly Scene[] = [
  // first person on the throne: the doors open at the end of the hall
  stage('doors', 14.2, {
    chapter: 'Spared',
    into: { kind: 'dip', dur: 1 },
    set: SCREEN,
    camera: {
      keys: [k(0, { pos: [0, 1.3, 6.4], look: [0, 1.7, -22], fov: 40 }), k(14.2, { pos: [0, 1.3, 5.6], look: [0, 1.62, -22], fov: 39 }, 'inOut')],
      rig: { kind: 'stand', amount: 0.35, hold: [{ kit: 'romulus-augustulus-hands', pose: 'rest' }] },
      keep: [8, 4.6],
    },
    cast: [
      // the hall: its columns either side, nearer and nearer, the great doors at its end
      ...[-22, -17, -12, -7, -2].flatMap((z, i): CastSpec[] => [
        fig('tiberius-column', [-3.3 - i * 0.02, 0, z], { h: 5.2, flat: true }),
        fig('tiberius-column', [3.3 + i * 0.02, 0, z], { h: 5.2, flat: true, face: -1 }),
      ]),
      fig({ kit: 'door', v: { material: 'bronze', lit: true } }, [0, 0, -23], { h: 5.4, flat: true, pose: keys([0, 'shut'], [OPEN, 'ajar'], [OPEN + 0.9, 'open']) }),
      comer(-0.6, -0.9, -4.6, OPEN + 1.2, 21),
      comer(0.7, 1.1, -6.2, OPEN + 1.6, 22),
      comer(-1.4, -2.2, -8, OPEN + 2, 23),
      comer(1.5, 2.3, -9.4, OPEN + 2.3, 24),
      // their officer comes nearest, and stops
      fig({ kit: 'soldier-front', v: { helmet: 'none', carry: 'sword', shield: false }, seed: 30 }, keys([0, [0.1, 0, -21.4]], [OPEN + 0.8, [0.1, 0, -21.4]], [NEAR + 0.4, [0.2, 0, -3.2], 'out']), {
        show: [k(0, 0), k(OPEN + 0.8, 0), k(OPEN + 1.3, 1)],
        pose: keys([0, 'stand'], [NEAR + 2.6, 'hold']),
        motion: { kind: 'bob', speed: 1.3, amount: 0.03 },
      }),
    ],
    fx: [fx('glow', [0, 2.4, -23.6], { size: 7, colour: 'fire', strength: 0.75, flicker: 0.2 }, { from: OPEN })],
    captions: [
      title(0.6, 3.6, 'Ravenna, 4 September 476'),
      say(1.2, 5.6, "Odoacer's men enter the palace. The boy has lost his father and his uncle Paulus."),
      say(7.4, 6.4, 'Odoacer takes pity on a boy so young and lets him live, the Anonymus Valesianus tells us.'),
    ],
    sources: ['Anonymus Valesianus 8.37-38', 'Jordanes, Getica 242'],
    still: 11,
  }),

  // the castle on the bay of Naples, and the boy on the causeway with his mother
  stage('bay', BAY_DUR, {
    into: { kind: 'dip', dur: 1.2 },
    set: SCREEN,
    camera: { ...dolly({ from: [-5.4, 1.6, 11.6], to: [1.8, 1.7, 11], look: [[-5.2, 1.76, -2], [2, 1.86, -2]], t1: BAY_DUR, fov: 34, ease: 'linear' }), keep: [9, 5.6] },
    cast: [
      // Vesuvius across the bay, far back toward the lamp
      fig({ kit: 'romulus-augustulus-vesuvius' }, [-120, -9, -420], { h: 130 }),
      hill(260, { seed: 41, far: 470, face: -1 }),
      // the castle on its islet, the causeway coming in from the shore on the left
      fig({ kit: 'romulus-augustulus-castle', v: { lit: true } }, [CASTLE_X, CASTLE_Y, -3.2], { h: CASTLE_H, flat: true }),
      ...sea(-2.4, -26, 8, 31, -1, 0.9),
      // the shore they walk along, level with the causeway's deck
      ...[-31.9, -11.5].map((x) => fig({ kit: 'romulus-ground', v: { edge: 'rock' }, seed: 44 }, [x + CASTLE_X - 4.2, DECK, -1.6], { flat: true, h: 6 })),
      // the boy and his mother walking out to the gate
      fig({ kit: 'woman', v: { veil: true }, seed: 33 }, keys([0, [-7.6, DECK, -1.25]], [BAY_DUR, [0.4, DECK, -1.25], 'linear']), { h: 2.1, pose: 'walk', motion: { kind: 'walk', speed: 0.55 } }),
      fig(BOY_PLAIN, keys([0, [-6.5, DECK, -1.2]], [BAY_DUR, [1.5, DECK, -1.2], 'linear']), { h: BOY_H * 0.95, pose: 'walk', motion: { kind: 'walk', speed: 0.55 } }),
      ...sea(-0.4, -30, 10, 41, 1, 1),
      ...ground('water', 0.6, 0, 45, false, -0.1),
    ],
    fx: [fx('ripples', [5, 0, -2.8], { size: 4, every: 2.4 })],
    captions: [
      say(0.8, 6.8, 'His good looks, the account adds, earn him six thousand gold coins a year from Odoacer.'),
      say(8, 6.8, 'The family settles near Naples at the Castellum Lucullanum, once the villa of Lucullus, the great gourmet.'),
    ],
    sources: ['Anonymus Valesianus 8.38', 'Jordanes, Getica 242', 'Marcellinus Comes, Chronicle 476', 'Plutarch, Lucullus 39-41'],
    still: 9,
  }),

  // the regalia: the diadem lowered into the chest, the lid shut, the ship away east over the waves
  stage('regalia', 15, {
    chapter: 'One emperor is enough',
    into: { kind: 'dip', dur: 1 },
    set: SCREEN,
    camera: {
      keys: [
        k(0, { pos: [-1.8, 1.4, 7.2], look: [-1.8, 1.35, -2], fov: 34 }),
        k(SHUT, { pos: [-1.3, 1.45, 7.8], look: [-1.3, 1.4, -2], fov: 34 }, 'inOut'),
        // over to the ship as the chest goes aboard, then after it as it sails
        k(SAIL, { pos: [0.3, 1.5, 8.6], look: [0.3, 1.42, -2], fov: 34 }, 'inOut'),
        k(15, { pos: [6.6, 1.6, 10.4], look: [6.6, 1.5, -2], fov: 34 }, 'inOut'),
      ],
      // a phone keeps the senators, the chest and the diadem over it, then the chest going aboard
      keep: [5.8, 3.4],
    },
    cast: [
      hill(-120, { seed: 51 }),
      hill(190, { seed: 52, face: -1, far: 420 }),
      // the quay at Classis, Ravenna's port, and the senators who send it
      fig({ kit: 'romulus-ground', v: { edge: 'rock' }, seed: 53 }, [-12.4, 0, -1.7], { flat: true, h: 8 }),
      // close enough together that an upright phone's still keeps the second one whole
      fig({ kit: 'senator', v: { age: 'old' }, seed: 54 }, [-2.9, 0, -1.2], { pose: keys([0, 'stand'], [1.6, 'point']) }),
      fig({ kit: 'senator', seed: 55 }, [-3.6, 0, -1.4], { pose: 'stand' }),
      // shut, then lifted aboard, and away with the ship
      fig({ kit: 'romulus-augustulus-chest' }, keys<Vec3>([0, [-1.4, 0, -1.1]], [LIFT, [-1.4, 0, -1.1]], [ABOARD, DECK_AT], [SAIL, DECK_AT], [15, [DECK_AT[0] + SHIP[2][1][0] - SHIP[1][1][0], DECK_AT[1], DECK_AT[2]]]), {
        h: 1.1,
        grow: keys([0, 1], [LIFT, 1], [ABOARD, 0.36, 'inOut']),
        pose: keys([0, 'open'], [SHUT, 'shut']),
      }),
      // the diadem on its rod, held up to the lamp and lowered into the chest
      fig({ kit: 'romulus-augustulus-diadem' }, keys([0, [-1.2, 2.15, -1.06]], [1.4, [-1.2, 2.15, -1.06]], [DOWN, [-1.25, 0.95, -1.06], 'inOut']), {
        h: 0.78,
        flat: true,
        motion: { kind: 'float', speed: 0.3, amount: 0.02 },
        show: [k(0, 1), k(DOWN, 1), k(DOWN + 0.4, 0)],
      }),
      // its pin just under the band, so the diadem sits on the rod rather than over it
      rod(keys([0, [-1.2, 2.03, -1.07]], [1.4, [-1.2, 2.03, -1.07]], [DOWN, [-1.25, 0.83, -1.07], 'inOut']), 12, 4.4, { show: [k(0, 1), k(DOWN, 1), k(DOWN + 0.4, 0)] }),
      // the ship at the quay: the chest goes aboard as it sails
      fig({ kit: 'merchant' }, keys<Vec3>(...SHIP.map(([t, v]) => [t, v] as [number, Vec3])), { h: 3.4, flat: true, pose: 'sway' }),
      ...sea(-2.3, -14, 10, 61, -1, 0.9),
      ...sea(-0.5, -12, 11, 71, 1, 1),
      ...ground('water', 0.6, 0, 47, false, -0.1),
    ],
    captions: [
      say(0.8, 6.9, "At Odoacer's order the senate ships the diadem and purple cloak to Emperor Zeno in Constantinople."),
      say(7.8, 6.8, 'Their message says one emperor can rule both halves. Odoacer will look after Italy for him.'),
    ],
    sources: ['Malchus, fragment 14 (Blockley; 10 Müller)', 'Anonymus Valesianus 12.64'],
    still: 3,
  }),

  // the regalia's voyage east, and the empire that goes on there
  globe('east', 15.2, {
    year: 476,
    roman: 'odoacer-476ce',
    shots: [k(0, { at: [14.6, 42.4], d: 0.5 }), k(6.4, { at: [24.4, 39.4], d: 0.62 }, 'inOut'), k(15.2, { at: [29.5, 36.6], d: 1.3 }, 'inOut')],
    routes: [
      {
        id: 'regalia',
        path: [RAVENNA, [15.2, 42.7], [18.6, 40.3], [20.1, 37.9], [22.4, 36.2], [24.7, 37.7], [26.1, 40.1], CONSTANTINOPLE],
        from: 0.6,
        to: 6.2,
        ink: 'accent',
      },
    ],
    marks: [{ id: 'constantinople', at: CONSTANTINOPLE, text: 'Constantinople', glyph: 'crown', from: 5.6 }],
    lit: ['thracia', 'macedonia', 'achaea', 'asia', 'bithynia-pontus', 'galatia', 'cappadocia', 'cilicia', 'lycia-pamphylia', 'syria', 'commagene', 'osroene', 'middle-euphrates', 'judaea', 'aegyptus', 'cyrenaica', 'moesia', 'epirus'].map((region) => ({
      target: { region },
      from: 7,
      ink: 'rome' as const,
      pulse: true,
    })),
    names: 'story',
    captions: [
      say(0.6, 7, 'Nobody then says Rome has fallen. In the east the Roman Empire lasts nearly another thousand years.'),
      // "quod ... Octavianus Augustus tenere coepit": he began to hold it, not to found it
      quote(8, 7, 'The western empire of the Roman people, which Augustus began to rule, perished with this Augustulus.', 'Marcellinus Comes, writing in Constantinople about 518, the first to make 476 an end (Chronicle, year 476)'),
    ],
    sources: ['Marcellinus Comes, Chronicle 476', 'Malchus, fragment 14 (Blockley)', 'Brian Croke, A.D. 476: The Manufacture of a Turning Point (1983)'],
    still: 12,
  }),

  // the coda: the coin the founder's story ended on, held up to the lamp again before the listeners
  stage('coin', 13.4, {
    chapter: 'After 476',
    into: { kind: 'fade', dur: 1.2 },
    set: SCREEN,
    camera: { ...dolly({ from: [0, 1.55, 6.4], to: [0, 1.4, 9.4], look: [[0, 1.6, -2], [0, 1.45, -2]], t1: 13.4, fov: 34, ease: 'inOut' }), keep: [3.4, 3.4] },
    cast: [
      fig({ kit: 'coin', v: { beard: 'none', hair: 'short', crown: 'pearls', age: 'young', face: 'round', metal: 'gold' } }, [0, 1.62, -2], { h: 2, flat: true, motion: { kind: 'float', speed: 0.12, amount: 0.05 } }),
      rod([0.02, 0.66, -2.01], 4, 3, { motion: { kind: 'float', speed: 0.12, amount: 0.05 } }),
      ...audience([0.2, -1.5, 4.4], 5),
    ],
    fx: [fx('glow', [0, 1.62, -2.4], { size: 6, colour: 'screen-hot', strength: 0.6, flicker: 0.15 })],
    captions: [
      // a place line sets the chapter's title in the corner with it, off the coin's face
      title(0.6, 3.6, 'Campania'),
      say(0.8, 5.4, "When Romulus slips out of the record, he's alive. We don't know when he died."),
      // Variae 3.35, of 507 to 511: what Liberius gave "to you or to your mother" stands
      say(6.6, 6.2, "Around 510 Italy's Gothic king confirms gifts to a man named Romulus and his mother. Perhaps it's him."),
    ],
    sources: ['Cassiodorus, Variae 3.35', 'Eugippius, Life of Severinus 46', 'Jordanes, Romana 344'],
    still: 11.5,
  }),
];
