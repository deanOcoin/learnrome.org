import { dolly, fig, fx, keys, pushIn, quote, say, stage } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec3 } from '../../../stage/script';
import { BRUTUS, COLLATINUS, drawing, hall, lamp, LUCRETIA, LUCRETIUS, man, paintedWall, VALERIUS, woman } from './look';

/**
 * Lucretia, told plainly and with care: the wager at Ardea, the night visit that finds her at her
 * wool, then her house, where nothing of what Sextus did is shown, only her and the men she sends
 * for; and Brutus's oath, with the knife held up and nobody else in the picture hurt.
 */

// two rooms side by side: the princes' wives at their feast on the left, Lucretia's on the right
const FEAST_X = -6.5;
const HOUSE_X = 6.5;
const LOOM_AT: Vec3 = [HOUSE_X + 1.3, 0, -6.4];
// at her wool she sits at the loom itself, so the picture says who is working; later, alone
// with what has happened, she sits away from it
const AT_LOOM: Vec3 = [HOUSE_X + 0.75, 0, -5.6];
const HER_SEAT: Vec3 = [HOUSE_X - 0.5, 0, -5.4];
// the door in the painted wall of her room (the room wall's door stands 4.1 m right of its middle)
const DOOR: Vec3 = [HOUSE_X + 3.6, 0, -8.4];

const FEAST_LAMPS = [lamp([FEAST_X - 3.4, 0, -6.6], 5), lamp([FEAST_X + 3.4, 0, -6.8], 6)];
const HOUSE_LAMP = lamp([HOUSE_X - 2.2, 0, -6.4], 7, 0.65);
// with her maids round her the lamp stands further left, so its stand doesn't rise out of a maid's head
const WOOL_LAMP = lamp([HOUSE_X - 2.9, 0, -6.6], 7, 0.65);
// in the oath the lamp stands further off, clear of the men's heads
const OATH_LAMP = lamp([HOUSE_X - 3.3, 0, -6.6], 7, 0.6);

/** a wife at the feast on her couch */
const guest = (x: number, z: number, seed: number, face: 1 | -1): CastSpec[] => [
  fig('couch', [x, 0, z - 0.25], { face, h: 1.15 }),
  fig(woman('lady', seed), [x + face * 0.25, 0.32, z], { pose: 'sit', face, h: 2.05 }),
];

// her maids round her, all turned to her
const MAIDS = [
  fig(woman('maid', 81, { seat: 'stool' }), [HOUSE_X - 0.7, 0, -4.6], { pose: 'sit', face: 1, h: 2 }),
  fig(woman('maid', 82, { seat: 'stool' }), [HOUSE_X - 1.9, 0, -5.9], { pose: 'sit', face: 1, h: 2 }),
  fig(woman('maid', 83, { seat: 'stool' }), [HOUSE_X + 2.5, 0, -5.6], { pose: 'sit', face: -1, h: 2 }),
];

/**
 * a man coming in at her door and walking up to `to`, arriving at `t1`: a steady pace, slowing
 * over the last second, with a stride that keeps up with the floor
 */
const arriving = (art: CastSpec['art'], to: Vec3, t0: number, t1: number): CastSpec => {
  const d = Math.hypot(to[0] - DOOR[0], to[2] - DOOR[2]);
  const v = d / (t1 - t0 - 0.5);
  const u = (v * (t1 - t0 - 1)) / d;
  const mid: Vec3 = [DOOR[0] + (to[0] - DOOR[0]) * u, 0, DOOR[2] + (to[2] - DOOR[2]) * u];
  return fig(art, keys<Vec3>([0, DOOR], [t0, DOOR], [t1 - 1, mid, 'linear'], [t1, to, 'out']), {
    face: -1,
    pose: keys<string>([0, 'stand'], [t0, 'walk'], [t1, 'stand']),
    motion: { kind: 'walk', speed: v },
    show: keys<number>([0, 0], [t0, 0], [t0 + 0.6, 1]),
  });
};

export const LUCRETIA_SCENES: readonly Scene[] = [
  // the camera crosses from the princes' wives at their feast to Lucretia at her wool
  stage('wives', 15.7, {
    chapter: 'Lucretia',
    into: { kind: 'dip' },
    set: hall({ fog: { density: 0.38 } }),
    camera: { ...dolly({ from: [FEAST_X, 1.5, 2.4], to: [HOUSE_X, 1.5, 2.2], look: [[FEAST_X, 1.5, -6], [HOUSE_X, 1.45, -6]], t1: 12, t0: 8.6, fov: 38 }), keep: [6, 3.4] },
    cast: [
      ...paintedWall([FEAST_X, 0, -9.4], 'feast', 4.6, 5),
      ...guest(FEAST_X - 2.1, -5.6, 91, 1),
      ...guest(FEAST_X + 2.1, -5.8, 92, -1),
      fig(woman('dancer', 93), [FEAST_X - 0.2, 0, -6.9], { pose: 'cheer', face: 1, motion: { kind: 'bob', speed: 1.1, amount: 0.02 } }),
      fig(man('musician', 94), [FEAST_X + 0.8, 0, -7.4], { face: -1, motion: { kind: 'bob', speed: 1, amount: 0.015 } }),
      ...FEAST_LAMPS.map((l) => l.cast),
      ...paintedWall([HOUSE_X, 0, -8.6], 'room', 4.6, 6),
      fig('tarquin-the-proud-loom', LOOM_AT, { h: 2.2 }),
      fig({ ...LUCRETIA, v: { ...LUCRETIA.v, seat: 'stool' } }, AT_LOOM, { pose: 'sit', face: 1, h: 2.1 }),
      ...MAIDS,
      WOOL_LAMP.cast,
    ],
    fx: [...FEAST_LAMPS.map((l) => l.light), WOOL_LAMP.light],
    captions: [
      say(0.6, 5.7, 'In 509 BCE, besieging Ardea, the princes and Collatinus argue over who has the best wife.'),
      say(6.6, 3.9, "They ride home and find the princes' wives feasting."),
      say(10.9, 4.4, "It's late. Collatinus's wife Lucretia works wool with her maids."),
    ],
    sources: ['Livy 1.57.4-11', 'Ovid, Fasti 2.721-758', 'Dionysius of Halicarnassus 4.64 (who has no wager: his Sextus comes to Collatia on army business)'],
    still: 13.4,
  }),

  // her house again: she sits alone; at the end her father and her husband come in at the door
  stage('lucretia', 15.8, {
    into: { kind: 'dip', dur: 1.4 },
    set: hall({ fog: { density: 0.42 } }),
    camera: { ...pushIn({ pos: [HOUSE_X + 0.6, 1.4, 2.2], look: [HOUSE_X + 0.8, 1.45, -6], t1: 15.8, by: 0.12, fov: 38 }), keep: [5.4, 3.2] },
    cast: [
      ...paintedWall([HOUSE_X, 0, -8.6], 'room', 4.6, 6),
      fig('tarquin-the-proud-loom', LOOM_AT, { h: 2.2 }),
      fig({ ...LUCRETIA, v: { ...LUCRETIA.v, seat: 'stool' } }, HER_SEAT, { pose: 'sit', face: 1, h: 2.1 }),
      HOUSE_LAMP.cast,
      // her father and her husband
      arriving(LUCRETIUS, [HOUSE_X + 0.9, 0, -4.7], 9.2, 12.8),
      arriving(COLLATINUS, [HOUSE_X + 2.2, 0, -5.3], 9.9, 13.6),
    ],
    fx: [HOUSE_LAMP.light, fx('glow', [HOUSE_X - 0.5, 1.5, -5.4], { size: 2.6, colour: 'fire', strength: 0.25, flicker: 0.2 })],
    captions: [
      say(0.8, 7, 'Sextus saw her. Days later he returns without Collatinus. They welcome him. That night he rapes Lucretia.'),
      say(8.2, 7, 'Lucretia summons her father and husband. She tells them, makes them swear to punish Sextus and kills herself.'),
    ],
    sources: ['Livy 1.58', 'Dionysius of Halicarnassus 4.64-67', 'Ovid, Fasti 2.761-834'],
    still: 6,
  }),

  // the oath: Brutus holds up the knife, the others raise their hands to swear
  stage('oath', 15.8, {
    into: { kind: 'cut' },
    set: hall({ fog: { density: 0.4 }, light: { from: 'right', strength: 1.15 } }),
    camera: { ...pushIn({ pos: [HOUSE_X + 0.2, 1.05, 2.6], look: [HOUSE_X, 2.0, -5], t1: 15.8, by: 0.16, fov: 38 }), keep: [5.2, 3.2] },
    cast: [
      ...paintedWall([HOUSE_X, 0, -8.6], 'room', 5.6, 6),
      // Brutus stands empty-handed while the words tell who he is, then holds the knife up to swear
      fig(BRUTUS, [HOUSE_X - 0.3, 0, -4.4], { face: 1, pose: 'stand', show: drawing(0, 7.2) }),
      fig({ ...BRUTUS, v: { ...BRUTUS.v, knife: true } }, [HOUSE_X - 0.3, 0, -4.4], { face: 1, pose: 'raise', show: drawing(7.2) }),
      fig(LUCRETIUS, [HOUSE_X + 1.3, 0, -4.9], { face: -1, pose: keys<string>([0, 'stand'], [9.2, 'raise']) }),
      fig(COLLATINUS, [HOUSE_X + 2.4, 0, -5.4], { face: -1, pose: keys<string>([0, 'stand'], [9.6, 'raise']) }),
      fig(VALERIUS, [HOUSE_X - 1.8, 0, -5.4], { face: 1, pose: keys<string>([0, 'stand'], [10, 'raise']) }),
      OATH_LAMP.cast,
    ],
    // the light finds Brutus while the words say who he is
    fx: [OATH_LAMP.light, fx('light-shaft', [HOUSE_X - 0.3, 7, -4.4], { angle: 8, length: 7, width: 1.6, shafts: 1, strength: 0.42, colour: 'fire' }, { from: 0.6 })],
    captions: [
      say(0.8, 7, "The king's nephew Brutus has spent years pretending to be a fool to survive. His name means dullard."),
      quote(8.2, 7, 'I swear to drive out Tarquin, his wicked wife and all his children, and let no one be king in Rome.', 'Brutus as Livy tells it (1.59)'),
    ],
    sources: ['Livy 1.56.7-8, 1.59.1-2', 'Dionysius of Halicarnassus 4.68-70'],
    still: 11,
  }),
];
