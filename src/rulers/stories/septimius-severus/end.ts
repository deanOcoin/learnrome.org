import { fig, k, keys, quote, say, stage, title, view } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { backWall, CARACALLA, DOMNA, GETA, lamp, room, tondo } from './look';

/**
 * York, 211, in first person from the bed: the two sons either side, as far apart as the room
 * allows, and the advice Dio says he gives word for word. then the panel again, as it was painted
 * and as it was left.
 */

const BED_LAMPS = [lamp([-3.5, 0, -5.6], 3, 0.7), lamp([3.8, 0, -6.2], 4, 0.5)];

export const END: readonly Scene[] = [
  stage('york', 17, {
    chapter: 'York',
    into: { kind: 'dip', dur: 1.2 },
    set: room({ ground: { kind: 'floor' }, fog: { density: 0.5 } }),
    // propped on the pillow, looking down the bed at them; a breath's rise and fall. framed on the
    // three of them, the foot of the bed hiding their legs. the sons stand in far enough that a phone
    // held upright keeps both clear of the frame's broken edges
    camera: {
      keys: [k(0, view([0, 1.3, 1.3], [0, 1.42, -4], 40)), k(17, view([0, 1.32, 0.8], [0, 1.45, -4], 38), 'inOut')],
      rig: { kind: 'stand', amount: 0.25, hold: [{ kit: 'septimius-severus-hold', v: { where: 'bed' } }] },
      keep: [5, 2.5],
    },
    cast: [
      backWall(-7.2, 'red'),
      fig(CARACALLA, [-1.15, 0, -3.5], { face: 1 }),
      fig(GETA, [1.2, 0, -3.7], { face: -1 }),
      fig(DOMNA, [0.1, 0, -4.7], { face: 1, pose: 'stand' }),
      ...BED_LAMPS.map((l) => l.cast),
    ],
    fx: BED_LAMPS.map((l) => l.light),
    captions: [
      title(0.6, 3.4, 'Eboracum, February 211'),
      say(1, 6.3, 'On his deathbed at York, Severus advises his sons. Dio claims to give us the exact words.'),
      quote(7.6, 5.8, 'Be harmonious, enrich the soldiers, and scorn all other men.', 'Septimius Severus, in Cassius Dio 77.15.2'),
      say(13.5, 3.5, "Severus dies on 4 February 211. He's 65."),
    ],
    still: 10.5,
    sources: ['Cassius Dio 77.15', 'Herodian 3.15.1-3'],
  }),

  stage('scraped', 15.5, {
    chapter: 'The scraped face',
    into: { kind: 'fade', dur: 1.4 },
    set: room({ fog: { density: 0.35 }, weather: { kind: 'dust', amount: 0.15 } }),
    // square on to the panel as it was painted, then in to the younger son as his face goes
    camera: {
      keys: [k(0, view([0, 2.7, 4.4], [0, 2.7, -6], 40)), k(6.5, view([0, 2.7, 4.0], [0, 2.68, -6], 40), 'inOut'), k(15.5, view([-0.5, 2.3, 1.2], [-0.45, 2.2, -6], 38), 'inOut')],
      keep: [3.6, 3.6],
    },
    cast: [
      backWall(-6.5, 'black'),
      tondo([0, 1.05, -6], 3.3, { face: 'whole', age: 'new' }, { show: keys<number>([0, 1], [7.4, 1], [9.6, 0, 'inOut']) }),
      tondo([0, 1.05, -6.02], 3.3, { face: 'scraped', age: 'old' }),
      ...[lamp([-2.9, 0, -5.2], 2, 0.75)].map((l) => l.cast),
    ],
    fx: [lamp([-2.9, 0, -5.2], 2, 0.75).light],
    captions: [
      say(0.8, 7, "The brothers reign together for ten months. On Caracalla's orders Geta is killed in their mother's arms."),
      say(8.2, 7, "They cut Geta's name out of inscriptions and scrape his face from portraits. Caracalla's story tells how."),
    ],
    still: 12,
    sources: ['Cassius Dio 78.2 and 78.12', 'Herodian 4.4', 'The Severan tondo (Antikensammlung, Berlin)', 'The Arch of Septimius Severus, Roman Forum (CIL 6.1033), its fourth line recut'],
  }),
];
