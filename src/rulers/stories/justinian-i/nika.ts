import { fig, fx, k, keys, quote, say, stage, title, view } from '../../../stage/dsl';
import type { CastSpec, FxSpec, Scene, SetSpec } from '../../../stage/script';
import { courtier, FACE, green, guard, JUSTINIAN_BARE, shouting, soldier, THEODORA_BARE, wall } from './look';

/**
 * January 532. the Hippodrome seen from the emperor's box, first person, the Gospels in his hands
 * and the crowd's arms up against him; the council in the palace over the harbour and Theodora's
 * line; and the Hippodrome again, empty but for the soldiers. the killing is told in the words and
 * never drawn.
 */

// the box stands over the track, the city burning beyond the stands
const BOX_EYE = 2.5;

const HIPPODROME: SetSpec = wall();

/**
 * the light of the fires over the drawn city (justinian-i-burning), near and low, just over the last
 * rows. it is a glow: a phone draws no bloom and all but loses it, so the flames are drawn too
 */
const BURNING: FxSpec[] = [
  fx('fire', [-3.1, 2.0, -13], { size: 2.2, width: 3.4, embers: 0.9 }),
  fx('smoke', [-3.1, 3.0, -13.5], { size: 2.2, height: 18, rise: 0.9, wind: 0.6, amount: 1 }),
  fx('fire', [3.3, 2.2, -15], { size: 2.6, width: 4.2, embers: 1 }),
  fx('smoke', [3.3, 3.2, -15.5], { size: 2.6, height: 20, rise: 1, wind: 0.6, amount: 1 }),
  // one farther off, over the middle of the crowd, the one an upright phone sees
  fx('fire', [0.3, 2.7, -17], { size: 3.2, width: 4.2, embers: 0.9 }),
];

/** the crowd on the track below the box, row behind row, faces and arms turned up toward him */
const CROWD: CastSpec[] = [shouting(-2.6, 0, 9, 101), shouting(-3.7, 0, 11, 111), shouting(-4.8, 0, 13, 121), shouting(-5.9, 0, 15, 131), shouting(-7.0, 0, 17, 141)];

export const NIKA: readonly Scene[] = [
  stage('box', 16.4, {
    chapter: 'Nika',
    into: { kind: 'fade', dur: 1.2 },
    set: HIPPODROME,
    // first person in the emperor's box, the Gospels held up before the crowd
    camera: {
      keys: [k(0, view([0, BOX_EYE, 0.6], [0, 1.2, -9], 46)), k(16.4, view([0, BOX_EYE, -0.2], [0.3, 1.25, -9], 46), 'inOut')],
      rig: { kind: 'stand', amount: 0.5, hold: [{ kit: 'justinian-i-hold-gospels' }] },
      keep: [2.2, 1.8],
    },
    // the city's heart burning beyond the stands, drawn, over the crowd's heads
    cast: [fig({ kit: 'justinian-i-burning', pose: 'burn' }, [0.3, 0, -16], { h: 5, flat: true }), ...CROWD],
    fx: BURNING,
    captions: [
      title(0.6, 3.4, 'The Hippodrome, January 532'),
      say(1.2, 6.6, 'The Blues and the Greens, the Hippodrome’s racing fans, unite against him. Their cry is Nika, win.'),
      say(8.4, 7, 'The city burns. In his box he swears on the Gospels to pardon them. Many jeer.'),
    ],
    still: 11,
    sources: ['Procopius, Wars 1.24.1-31', 'Chronicon Paschale, year 532', 'John Malalas, Chronicle 18.71', 'Geoffrey Greatrex, The Nika Riot: A Reappraisal (1997)'],
  }),

  stage('council', 16, {
    into: { kind: 'dip', dur: 1 },
    set: wall(),
    // from the harbour below the palace, along to the council, and in to her face as she speaks
    camera: {
      keys: [
        k(0, view([-11.1, 1.3, -2.2], [-11.1, 1.25, -9.8], 36)),
        k(4.8, view([-10.8, 1.3, -2.5], [-10.8, 1.25, -9.8], 36), 'linear'),
        k(8.2, view([-0.3, 1.0, -3.4], [-0.3, 0.98, -8], 36), 'inOut'),
        k(16, view([0.12, FACE - 0.02, -5.5], [0.12, FACE - 0.04, -7.5], 32), 'inOut'),
      ],
      keep: [1, 1.1],
    },
    cast: [
      // the harbour as Ravenna's mosaics show the port of Classe: a band of water, ships on it
      ...green(-9.8, 'water', 1, [-24]),
      fig({ kit: 'trireme', v: { sail: true } }, [-13.4, 1, -10], { h: 1.45, flat: true }),
      fig('merchant', [-9.3, 1, -10.1], { h: 1.9, face: -1, flat: true }),
      // a column of the palace's portico where the sea ends, as Ravenna draws Theodoric's palace
      fig('gallery-column', [-8.6, 0, -9.3], { h: 4.4, flat: true }),
      fig(guard(16), [-2.45, 0, -8.35], { flat: true }),
      fig(courtier(26), [-1.7, 0, -8.2], { flat: true }),
      fig(JUSTINIAN_BARE, [-0.85, 0, -8], { flat: true }),
      fig(courtier(27, 'scroll'), [1.05, 0, -8.2], { flat: true }),
      fig(guard(17, 'red'), [1.85, 0, -8.35], { flat: true }),
      // she rises to speak in front of them all
      fig(THEODORA_BARE, [0.12, 0, -7.5], { flat: true, pose: keys<string>([0, 'stand'], [8.4, 'hold']) }),
      // the green runs on under the harbour: the quay below the palace, the sea beyond it
      ...green(-8.7),
    ],
    captions: [
      say(0.6, 5.4, 'In the palace his council talks of escape. Ships wait at the harbour below.'),
      quote(7.2, 7, 'As for me, I agree with an old saying: royalty is a good burial shroud.', 'Theodora to the council, in Procopius (Wars 1.24.37)'),
    ],
    // once the camera has come to her: at 11 an upright phone cut her in half as she speaks
    still: 13.4,
    sources: ['Procopius, Wars 1.24.32-38', 'Diodorus 14.8.5, the old saying told of Dionysius of Syracuse'],
  }),

  stage('hippodrome', 14.6, {
    into: { kind: 'dip', dur: 1.2 },
    set: { ...HIPPODROME, weather: { kind: 'ash', amount: 0.35 } },
    // the soldiers in a line, still, the two generals at its middle, the smoke going up behind
    camera: { keys: [k(0, view([0.2, 1.0, -3.2], [0.2, 1.1, -8.6], 36)), k(14.6, view([-0.2, 1.05, -4.0], [-0.2, 1.15, -8.6], 36), 'inOut')], keep: [2.2, 1.8] },
    cast: [
      ...[-2.9, -2.15, -1.4, -0.65, 0.65, 1.4, 2.15, 2.9].map((x, i) => fig(soldier(61 + i), [x, 0, -8.6 + (i % 2) * 0.12], { flat: true })),
      // Belisarius and Mundus, a step in front of the line, swords sheathed
      fig({ kit: 'soldier-front', v: { helmet: 'ridge', carry: 'sword', shield: false }, seed: 532 }, [-0.3, 0, -8.25], { flat: true }),
      fig({ kit: 'soldier-front', v: { helmet: 'ridge', carry: 'sword', shield: false }, seed: 533 }, [0.34, 0, -8.3], { flat: true }),
      ...green(-9.3, 'grass', 0.3),
    ],
    fx: [
      fx('smoke', [-3.5, 3.6, -14], { size: 1.6, height: 14, rise: 0.6, wind: 0.4, amount: 0.75 }),
      fx('smoke', [2.6, 3.6, -14.5], { size: 1.9, height: 16, rise: 0.7, wind: 0.4, amount: 0.8 }),
      fx('fire', [2.6, 3.3, -14.4], { size: 1.2, width: 2.2, embers: 0.5 }),
    ],
    captions: [
      say(0.8, 6.6, 'He stays. Belisarius and Mundus bring their soldiers into the packed Hippodrome by two gates.'),
      say(7.8, 6.6, 'More than thirty thousand die there, Procopius says. The man they crowned is put to death next day.'),
    ],
    still: 10,
    sources: ['Procopius, Wars 1.24.39-58', 'John Malalas, Chronicle 18.71', 'Chronicon Paschale, year 532'],
  }),
];
