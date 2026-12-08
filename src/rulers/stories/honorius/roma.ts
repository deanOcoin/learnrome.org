import { crowd, fig, fx, k, keys, pushIn, quote, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { HEN, HONORIUS, KEEPER, ROMA, yard } from './look';

/**
 * the turn, as Procopius tells it (Wars 3.2.25-26): first person, the bird eating from your hand
 * as the news comes, then the same yard seen from a step back, a still beat before the answer.
 * he gives it as something people said, and his own verdict says so. then Jerome's line and Augustine.
 */

const YARD_CAST = [
  fig('basilica', [-8, 0, -46], { h: 22 }),
  fig('church', [24, 0, -58], { h: 20, face: -1 }),
  fig('well', [-6.4, 0, -14], { h: 2.2 }),
  fig('tree-cypress', [9, 0, -24], { h: 10 }),
  fig('tree-cypress', [-15, 0, -30], { h: 12 }),
];

export const ROMA_SCENES: readonly Scene[] = [
  stage('news', 13.6, {
    // not the keeper's words: the title shows five seconds before he says them
    chapter: 'News from Rome',
    still: 8,
    set: yard(),
    // first person, crouched in the yard with grain in your hand; she eats from it
    camera: {
      keys: [k(0, { pos: [0, 1.05, 0], look: [-0.6, 0.95, -12], fov: 46 }), k(13.6, { pos: [0, 1.05, -0.3], look: [0.2, 1, -12], fov: 46 }, 'inOut')],
      rig: { kind: 'kneel', amount: 0.5, hold: [{ kit: 'honorius-hold-roma', pose: 'peck' }] },
    },
    cast: [
      ...YARD_CAST,
      crowd(HEN, [3.6, 0, -12.6], 5, { spread: 1.3, seed: 21, pose: 'peck' }),
      // the keeper of the birds comes across the yard from the right, where the bird in your hand
      // leaves him room (and where a phone's narrow view still has him), and stops before you
      fig(KEEPER, keys([0, [7, 0, -14.4]], [5.4, [1.2, 0, -10.4], 'linear']), { pose: keys([0, 'walk'], [5.4, 'raise']), motion: { kind: 'walk', speed: 1.3 }, face: -1 }),
    ],
    captions: [
      say(0.8, 4.8, 'At Ravenna, a eunuch who keeps the birds brings the emperor the news.'),
      quote(6, 3.4, 'Roma has perished.', 'the keeper of the poultry, as Procopius tells it (Wars 3.2.25)'),
      quote(9.8, 3.6, 'And yet she has just eaten from my hands!', 'Honorius, as Procopius tells it (Wars 3.2.25)'),
    ],
    sources: ['Procopius, Wars 3.2.25'],
  }),

  stage('relief', 16, {
    into: { kind: 'cut' },
    still: 8.6,
    set: yard(),
    // a step back from where he crouched: the emperor, his bird, the eunuch on his knees
    camera: { ...pushIn({ pos: [-1.3, 1.15, 1.2], look: [-0.3, 1.1, -6], t1: 16, by: 0.12, fov: 36 }), keep: [5.4, 2.4] },
    cast: [
      ...YARD_CAST,
      fig({ ...HONORIUS }, [1.4, 0, -6.2], { face: -1, pose: keys([0, 'stand'], [5.4, 'raise'], [9.8, 'stand']) }),
      fig(ROMA, [-0.1, 0, -5.4], { h: 0.88, pose: 'peck' }),
      fig(KEEPER, [-2.1, 0, -6.4], { face: 1, pose: keys([0, 'point'], [5.2, 'kneel']) }),
      crowd(HEN, [4.2, 0, -9.4], 4, { spread: 1.2, seed: 23, pose: 'peck' }),
    ],
    fx: [fx('light-shaft', [-7, 14, -7], { angle: 24, length: 20, width: 4, strength: 0.4, shafts: 3 })],
    // the bird's name was given at the start, so the first line only has to turn it; Procopius's
    // own verdict closes the scene, slowly, in his words and with his "they say"
    captions: [
      say(0.6, 4.4, 'The eunuch explains that he means the city, taken by Alaric.'),
      quote(5.4, 4.4, 'But I, my friend, thought my bird Roma had perished.', 'Honorius, as Procopius tells it (Wars 3.2.26)'),
      quote(10.2, 5.6, 'Such, they say, was the folly of this emperor.', 'Procopius, writing over a century later (Wars 3.2.26)'),
    ],
    sources: ['Procopius, Wars 3.2.25-26'],
  }),

  stage('city-of-god', 13, {
    chapter: 'The City of God',
    // inside the line about Augustine: the middle of the scene is where that line is still arriving
    still: 9,
    set: {
      sky: { preset: 'afternoon', sun: { az: 50, el: 18 }, clouds: 0.3 },
      // plain paving: the tiled floor printed as a grid of dots that ran into the sea behind it
      ground: { kind: 'stone' },
      fog: { density: 0.3 },
      far: [{ kind: 'sea', z: -900, seed: 5 }, { kind: 'hills', z: -2400, h: 160, seed: 9 }],
      light: { from: 'right', strength: 1 },
    },
    // close on the bishop at his books, the sea of Hippo beyond the columns
    camera: { ...pushIn({ pos: [-1.1, 1.25, -1.6], look: [0.5, 1.2, -6.4], t1: 13, by: 0.18, fov: 38 }), keep: [4.6, 2.6] },
    cast: [
      fig('gallery-column', [-3.2, 0, -8], { h: 7.5 }),
      fig('gallery-column', [3.6, 0, -8.2], { h: 7.5 }),
      fig('gallery-column', [10.4, 0, -8.6], { h: 7.5 }),
      fig({ kit: 'bishop', seed: 5 }, [0.3, 0, -6.4], { pose: 'sit', face: 1 }),
      fig({ kit: 'books', v: { kind: 'heap' } }, [1.5, 0, -6.1], { h: 0.8 }),
      fig({ kit: 'books', v: { kind: 'capsa' } }, [-1.1, 0, -6.6], { h: 0.8 }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [2.4, 0, -6.8], { pose: 'burn', h: 2 }),
      fig({ kit: 'merchant' }, [-60, 0, -500], { h: 16, motion: { kind: 'float', speed: 0.1, amount: 0.3 } }),
    ],
    captions: [
      quote(0.8, 4.8, 'The city which had taken the whole world is itself taken.', 'Jerome, in Bethlehem (Letter 127.12)'),
      say(6, 6.8, 'Pagans blame the sack on the Christians. In Africa, Augustine begins the City of God to answer them.'),
    ],
    sources: ['Jerome, Letter 127.12', 'Augustine, City of God 1.1 and Retractations 2.43', 'Possidius, Life of Augustine'],
  }),
];
