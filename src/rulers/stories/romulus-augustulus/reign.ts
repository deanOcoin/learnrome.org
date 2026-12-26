import { army, fig, fx, globe, k, keys, pushIn, say, stage } from '../../../stage/dsl';
import type { Scene, Vec2 } from '../../../stage/script';
import { BOY_H, BOY_THRONED, FEDERATES, ground, hill, ORESTES, rod, SCREEN } from './look';

/**
 * the reign, ten months of it: the boy on the throne and his father's shadow behind it, held so
 * near the lamp that it fills the screen; the soldiers asking for land, on the founder's own
 * field; and Odoacer on the globe, from Placentia to Ravenna.
 */

const PLACENTIA: Vec2 = [9.69, 45.05];
const RAVENNA: Vec2 = [12.2, 44.42];

// the father's shadow, held back toward the lamp behind the throne: huge, soft and pale
const SHADOW_AT = [-30, -58, -150] as const;
const SHADOW_GROW = 56;
// the boy's rod, from his shoulders up to his father's hand
const ROD_TURN = 165;
const ROD_LEN = 2.3;

export const REIGN: readonly Scene[] = [
  stage('throne', 15, {
    chapter: 'Little Augustus',
    into: { kind: 'dip', dur: 1 },
    set: SCREEN,
    camera: { ...pushIn({ pos: [0.2, 1.7, 10.6], look: [0.2, 2.2, -2], t1: 15, by: 0.08, fov: 36 }), keep: [8, 6.4] },
    cast: [
      // Orestes, a puppet held close to the lamp: what the boy does, his father's hand does
      fig({ ...ORESTES, pose: 'point' }, SHADOW_AT, { grow: keys([0, SHADOW_GROW * 0.94], [15, SHADOW_GROW, 'inOut']), show: [k(0, 0), k(1.4, 1, 'out')] }),
      // the dais, and the boy on his throne, his feet short of the floor
      fig({ kit: 'tribunal', v: { kind: 'stone' } }, [0.6, 0, -1.3], { h: 0.62 }),
      fig(BOY_THRONED, [0.6, 0.52, -1.1], { h: BOY_H, pose: 'sit' }),
      // the boy's rod runs up from his back to the hand of the shadow behind him
      rod([0.5, 1.42, -1.12], ROD_TURN, ROD_LEN),
      // the guards either side, and the lamps
      fig({ kit: 'guard-late', seed: 18 }, [-3.4, 0, -1.4], { pose: 'stand' }),
      fig({ kit: 'guard-late', seed: 19 }, [4.5, 0, -1.4], { pose: 'stand', face: -1 }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' }, pose: 'burn', seed: 3 }, [-1.5, 0, -1.6], { h: 2 }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' }, pose: 'burn', seed: 4 }, [3.1, 0, -1.6], { h: 2 }),
      ...ground('rock', -2.6, 0, 7),
    ],
    fx: [
      fx('glow', [-1.5, 2.05, -1.6], { size: 1.6, colour: 'fire', strength: 0.6, flicker: 0.35 }),
      fx('glow', [3.1, 2.05, -1.6], { size: 1.6, colour: 'fire', strength: 0.6, flicker: 0.35 }),
    ],
    captions: [
      say(0.8, 7, "Look at the names on his coins. Romulus Augustus, for Rome's founder and its first emperor."),
      say(8.2, 6.4, 'The Romans call him Augustulus, little Augustus, says Procopius. His father does the governing.'),
    ],
    sources: ['Procopius, Wars 5.1.2-3', 'Anonymus Valesianus 8.37', 'his gold coins: Roman Imperial Coinage X, Romulus Augustus'],
    still: 10,
  }),

  // the soldiers ask for land: the founder's hut stands on the field they want
  stage('thirds', 15, {
    chapter: 'A third of Italy',
    into: { kind: 'dip', dur: 1 },
    set: SCREEN,
    // the players stand close, so an upright phone can keep them all in a narrower box
    camera: { ...pushIn({ pos: [0, 1.6, 11.2], look: [0, 1.6, -2], t1: 15, by: 0.06, fov: 34 }), keep: [10.2, 4.8] },
    cast: [
      hill(-140, { seed: 23 }),
      hill(160, { seed: 24, face: -1, far: 400 }),
      // the land: a hut, a field, a plough left in the furrow, sheep
      fig({ kit: 'romulus-hut', pose: 'burn', seed: 9 }, [1, 0, -2.2], { h: 2.9 }),
      fig({ kit: 'romulus-plough' }, [-0.8, 0, -1.9], { h: 0.95, flat: true }),
      fig({ kit: 'sheep', seed: 3 }, [2.5, 0, -1.8], { face: -1, h: 0.95 }),
      // the federate soldiers, many peoples in one army, their spokesman pointing at the land
      {
        // packed in toward the middle: spread wider, the push-in left the end men outside a desktop's
        // frame and two of them outside a phone's
        ...army(FEDERATES[0], [-3.4, 0, -1], 5, { kind: 'stand', shape: 'line', gap: [0.62, 1], variants: FEDERATES, jitter: 0.12, seed: 6 }),
        pose: keys([0, 'stand'], [12.4, 'cheer']),
        motion: { kind: 'cheer', speed: 0.8 },
      },
      fig({ kit: 'german', seed: 17 }, keys([0, [-3, 0, -0.7]], [2.4, [-3, 0, -0.7]], [4.4, [-1.4, 0, -0.7], 'out']), {
        pose: keys([0, 'stand'], [2.4, 'walk'], [4.4, 'point'], [10.4, 'stand']),
        motion: { kind: 'walk', speed: 0.9 },
      }),
      // and as Orestes goes, one of their officers steps out to them: Odoacer, though no one names him yet
      fig({ kit: 'guard-late', seed: 27 }, keys([0, [-7.6, 0, -0.62]], [9.6, [-7.6, 0, -0.62]], [12.4, [-1.1, 0, -0.62], 'out']), {
        pose: keys([0, 'stand'], [9.6, 'walk'], [12.4, 'raise']),
        motion: { kind: 'walk', speed: 1.2 },
        show: [k(0, 0), k(9.5, 0), k(9.7, 1)],
      }),
      // Orestes hears them, then turns his back: a shadow puppet is turned by turning its rod
      fig(ORESTES, [3.6, 0, -0.9], { face: -1, pose: keys([0, 'stand'], [8.8, 'raise']), show: [k(0, 1), k(10, 1), k(10.1, 0)] }),
      fig(ORESTES, keys([0, [3.6, 0, -0.9]], [10, [3.6, 0, -0.9]], [15, [7.6, 0, -0.9], 'inOut']), {
        pose: keys([0, 'stand'], [10.2, 'walk'], [15, 'walk']),
        motion: { kind: 'walk', speed: 0.9 },
        show: [k(0, 0), k(10, 0), k(10.1, 1)],
      }),
      ...ground('grass', -2.6, 0, 9),
    ],
    captions: [
      say(0.8, 6.9, "In 476 the army, federate soldiers drawn from many peoples, wants a third of Italy's land."),
      say(8.2, 6.4, 'Other allied peoples already hold land. Procopius says Orestes turns the soldiers down.'),
    ],
    sources: ['Procopius, Wars 5.1.4-8', 'Anonymus Valesianus 8.37'],
    still: 6,
  }),

  // August 476 on the globe: Odoacer made king, Orestes caught at Placentia, Ravenna taken
  globe('coup', 15.2, {
    year: 476,
    roman: keys([0, 'puppet-emperors-455ce'], [11.4, 'odoacer-476ce']),
    shots: [k(0, { at: [10.2, 44.6], d: 0.34 }), k(8, { at: [10.6, 44.8], d: 0.3 }, 'inOut'), k(15.2, { at: [11.4, 44.2], d: 0.36 }, 'inOut')],
    routes: [{ id: 'odoacer', path: [PLACENTIA, [10.33, 44.8], [11.34, 44.49], RAVENNA], from: 9.4, to: 11.4, ink: 'rival' }],
    marks: [
      { id: 'placentia', at: PLACENTIA, text: 'Placentia, 28 August', glyph: 'death', from: 8.2 },
      { id: 'ravenna', at: RAVENNA, text: 'Ravenna, 4 September', glyph: 'siege', from: 11.2 },
    ],
    lit: [{ target: { polity: 'odoacer' }, from: 11.8, ink: 'rival', pulse: true }],
    names: 'story',
    captions: [
      // an Edeco was his father (John of Antioch); that he is Attila's envoy is likely, not certain
      say(0.6, 7, "One officer promises them land. On 23 August they make him king. He's Odoacer, very likely Edeco's son."),
      say(8.0, 6.8, 'Orestes falls into their hands at Placentia. They execute him. On 4 September Odoacer takes Ravenna.'),
    ],
    // the three days are the Fasti's: 23 and 28 August, and 4 September, when Paulus dies at Ravenna
    sources: ['Anonymus Valesianus 8.37', 'Procopius, Wars 5.1.6-7', 'Fasti Vindobonenses priores, year 476', 'John of Antioch, fragment 209', 'Marcellinus Comes, Chronicle 476'],
    still: 12.5,
  }),
];
