import { fig, globe, k, keys, say, stage, view } from '../../../stage/dsl';
import type { Scene, Vec2 } from '../../../stage/script';
import { green, JUSTINIAN_BARE, people, wall } from './look';

/**
 * 541 and 542: the plague on the globe, out of Egypt and along the sea lanes, and the capital in
 * its worst months. no one sick or dying is drawn: the street is quiet, the dead are shrouded on
 * their biers, and the emperor stands by the chest that pays for the burials.
 */

const PELUSIUM: Vec2 = [32.55, 31.04];
const ALEXANDRIA: Vec2 = [29.92, 31.2];
const CONSTANTINOPLE: Vec2 = [28.98, 41.01];
const ANTIOCH: Vec2 = [36.16, 36.2];

export const PLAGUE: readonly Scene[] = [
  globe('plague', 14.4, {
    chapter: 'The plague',
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 541], [6, 542]),
    roman: 'justinian-527ce',
    shots: [k(0, { at: [31, 33.5], d: 0.5 }), k(14.4, { at: [26, 37.5], d: 0.78 }, 'inOut')],
    routes: [
      { id: 'egypt', path: [PELUSIUM, ALEXANDRIA], from: 1, to: 3, ink: 'accent', dashed: true },
      { id: 'syria', path: [PELUSIUM, [34.5, 31.5], [35.5, 33.9], ANTIOCH], from: 2.4, to: 6, ink: 'accent', dashed: true },
      // up the Aegean, west of Lesbos and through the Hellespont: a straight line from Chios crossed Asia Minor
      { id: 'sea', path: [ALEXANDRIA, [27.5, 35.5], [26.3, 38.6], [25.7, 39.15], [26.2, 40.05], [26.7, 40.42], CONSTANTINOPLE], from: 3.6, to: 7.4, ink: 'accent', dashed: true },
      { id: 'west', path: [ALEXANDRIA, [20.5, 34.8], [15.3, 37.1], [10.3, 36.9]], from: 7.6, to: 12.6, ink: 'accent', dashed: true },
    ],
    marks: [
      { id: 'pelusium', at: PELUSIUM, text: 'Pelusium, 541', glyph: 'dot', from: 0.6 },
      { id: 'constantinople', at: CONSTANTINOPLE, text: 'Constantinople, 542', glyph: 'city', from: 7.2 },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.2, 'In 541 a plague breaks out at Pelusium in Egypt. By the spring of 542 it is in Constantinople.'),
      say(7.4, 6.8, 'It is the first great outbreak of bubonic plague on record, and it keeps coming back for two centuries.'),
    ],
    still: 10,
    sources: ['Procopius, Wars 2.22', 'John of Ephesus, in the Chronicle of Zuqnin', 'Kyle Harper, The Fate of Rome (2017), ch. 6'],
  }),

  stage('city', 13, {
    into: { kind: 'dip', dur: 1.2 },
    // the city's walls and domes far off over a raised band of green, as the mosaics draw a city
    set: wall({ far: [{ kind: 'city', z: -170, h: 80, v: { city: 'constantinople' }, seed: 8 }], weather: { kind: 'dust', amount: 0.15 } }),
    camera: { keys: [k(0, view([-0.7, 1.0, -3.2], [-0.6, 1.02, -8.4], 36)), k(13, view([2.1, 1.05, -3.6], [2.2, 1.07, -8.4], 36), 'inOut')], keep: [2.0, 1.6] },
    cast: [
      // the dead carried out shrouded on their biers
      fig({ kit: 'bier', v: { body: true, poles: true } }, [-1.2, 0, -8.5], { h: 1.25, flat: true }),
      fig({ kit: 'bier', v: { body: true, poles: true }, seed: 2 }, [0.9, 0, -9.1], { h: 1.1, flat: true }),
      // the emperor, who pays for the burials from the treasury, and lives through it himself
      fig(JUSTINIAN_BARE, [2.55, 0, -8.35], { flat: true }),
      fig({ kit: 'chest', v: { open: true } }, [1.85, 0, -8.0], { h: 0.45, flat: true }),
      // the few left in the street, standing back
      ...people(3, 201).map((p, i) => fig(p, [-3.3 + i * 0.6, 0, -8.7 - (i % 2) * 0.2], { pose: 'sway', flat: true })),
      ...green(-9.4, 'grass', 0.97),
    ],
    captions: [
      say(0.8, 7, 'At its height, Procopius says, ten thousand die in the city in a day. The emperor pays for the burials.'),
      say(8.2, 4.4, 'Justinian himself catches it, and lives.'),
    ],
    still: 10,
    sources: ['Procopius, Wars 2.23', 'John of Ephesus, in the Chronicle of Zuqnin'],
  }),
];
