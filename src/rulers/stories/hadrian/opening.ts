import { fig, fx, k, quote, say, stage, title, view } from '../../../stage/dsl';
import type { Key } from '../../../stage/script';
import type { Scene } from '../../../stage/script';
import { APOLLODORUS, draft, sheet, TRAJAN, YOUNG_HADRIAN } from './look';

/**
 * the hook: the Pantheon drawn in section as a compass sweeps round the sphere it is built on;
 * then, years before, the young Hadrian at Trajan's side and the architect who told him to go and
 * draw his pumpkins (Dio 69.4), the insult the story comes back to.
 */

// the section is 30 m tall on the sheet; the sphere's centre stands 9.9 m up, 5.1 m right of the middle
const SECTION_AT = [0, 0, -30] as const;
const SPHERE = [5.1, 9.9, -30] as const;
const SWEEP = 7.5;

// the compass turns clockwise with the drawing's front, eased as the effect eases its pen
const COMPASS_TURN: Key<number>[] = Array.from({ length: 17 }, (_, i) => {
  const u = i / 16;
  const eased = 0.5 * u + 0.5 * (0.5 - 0.5 * Math.cos(Math.PI * u));
  return k(u * SWEEP, -360 * eased, i ? 'linear' : undefined);
});

export const OPENING: readonly Scene[] = [
  stage('oculus', 14, {
    chapter: 'Draw your pumpkins',
    set: sheet(),
    // close on the compass's centre as it swings, then back until the whole sheet shows
    camera: {
      keys: [k(0, view([5.1, 10.4, -9], [5.1, 10.4, -30], 40)), k(2.4, view([5.1, 10.6, -6], [5.0, 10.6, -30], 40), 'linear'), k(14, view([2.6, 11.4, 17], [2.6, 11.4, -30], 40), 'inOut')],
      keep: [32, 27],
    },
    cast: [
      fig('hadrian-compass', [SPHERE[0], SPHERE[1], -29.9], { flat: true, turn: COMPASS_TURN, show: [k(SWEEP, 1), k(SWEEP + 0.4, 0)], to: SWEEP + 0.4 }),
      // two visitors give the dome its scale as the compass lifts off the page
      fig({ kit: 'citizen', seed: 17 }, [3.1, 0, -29.75], { h: 1, flat: true, pose: 'point', show: [k(7.8, 0), k(8.6, 1)] }),
      fig({ kit: 'citizen', seed: 8 }, [4, 0, -29.75], { h: 1, flat: true, face: -1, show: [k(7.8, 0), k(8.6, 1)] }),
    ],
    fx: [
      draft('hadrian-section', SECTION_AT, { h: 30, mode: 'radial', cx: 0.613, cy: 0.63, start: 90, dur: SWEEP, band: 0.03 }),
      // daylight through the eye, once the dome is drawn
      fx('light-shaft', [SPHERE[0], 21.2, -29.8], { angle: 3, length: 20.5, width: 2.8, strength: 0.9, shafts: 3 }, { from: 7.8 }),
    ],
    captions: [
      title(2.6, 3.6, 'Rome, about 125'),
      say(1.2, 6.4, "Look up inside Hadrian's Pantheon. The concrete dome spans forty-three meters and opens to the sky."),
      say(8, 5.6, 'The height equals the width exactly. Complete the circle and a sphere fits inside.'),
    ],
    still: 11,
    sources: ['Cassius Dio 53.27 and 69.7', 'Historia Augusta, Hadrian 19.10', 'W. L. MacDonald, The Pantheon (1976)'],
  }),

  stage('pumpkins', 13, {
    into: { kind: 'wipe', dur: 1.2 },
    set: sheet(),
    // the three stand nearer than the sheet, so a phone held upright still sees their faces
    camera: { keys: [k(0, view([0.4, 2.3, 6.5], [1.4, 2.3, -10], 40)), k(13, view([1.0, 2.4, 5.2], [1.7, 2.3, -10], 40), 'inOut')], keep: [11.5, 7.5] },
    cast: [
      // Trajan and his architect at the board, and the young man who will not keep quiet
      fig(TRAJAN, [-1.95, 0, -6.6], { face: 1, pose: 'stand' }),
      fig(APOLLODORUS, [-0.45, 0, -6.2], { face: 1, pose: [k(0, 'stand'), k(6.8, 'point')] }),
      fig(YOUNG_HADRIAN, [1.1, 0, -5.8], { face: -1, pose: 'raise' }),
      // Apollodorus's own bridge over the Danube, pinned up behind them
      fig({ kit: 'bridge', v: { kind: 'danube' } }, [-3.2, 3.7, -11], { h: 1.3, flat: true }),
    ],
    fx: [draft('hadrian-pumpkin', [4.1, 0.4, -10.5], { h: 6.6, mode: 'right', dur: 5.5, from: 0.6 })],
    captions: [
      // Dio 69.4: Trajan is consulting Apollodorus, and Hadrian, proud of some such drawing, butts in
      say(0.8, 6.4, 'Years earlier, young Hadrian breaks in as Trajan consults his architect Apollodorus.'),
      quote(7.4, 5.4, 'Go away and draw your pumpkins. You know nothing about any of this.', 'Apollodorus to the young Hadrian as Dio tells it (69.4)'),
    ],
    still: 10,
    sources: ['Cassius Dio 69.4', 'Historia Augusta, Hadrian 1.5 and 14.8-9'],
  }),
];
