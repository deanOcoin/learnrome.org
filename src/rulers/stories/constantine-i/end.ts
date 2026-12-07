import { aside, crane, crowd, fig, fx, globe, k, keys, pushIn, say, stage, title } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { BYZANTIUM, CHRYSOPOLIS, CONSTANTINE_LATE, NICOMEDIA } from './look';

/**
 * the last chapters: the deaths of Crispus and Fausta in 326, told as the sources tell them and no
 * further; New Rome on the Bosporus; the baptism at the end; and the coda, the mosaic over the
 * south-west door of Hagia Sophia, where he holds out his city in gold.
 */

// the statue of the son on its base, and where it comes down
const STATUE: Vec3 = [-2.2, 1.25, -14.4];

// the mosaic over the south-west door: the Virgin enthroned with the Child, Justinian with his
// church on her right hand, Constantine with his city on her left
const MOSAIC_SET = { sky: { preset: 'gold' }, ground: { kind: 'none' }, fog: { density: 0 } } as const;
const EMPEROR_FRONT = { dress: 'loros', crown: 'crown', nimbus: true, holding: 'none', beard: 'short' } as const;
const MOSAIC = [
  fig('constantine-i-theotokos', [0, 0, -8]),
  fig({ kit: 'emperor-front', v: EMPEROR_FRONT, seed: 2 }, [-2.4, 0, -8], { pose: 'hold' }),
  fig('hagia-sophia', [-2.4, 0.98, -7.9], { h: 0.42 }),
  fig({ kit: 'emperor-front', v: EMPEROR_FRONT, seed: 7 }, [2.4, 0, -8], { pose: 'hold' }),
  fig('constantine-i-city', [2.4, 0.96, -7.9], { h: 0.46 }),
];

export const END: readonly Scene[] = [
  stage('crispus', 20.4, {
    chapter: 'Crispus and Fausta',
    into: { kind: 'dip', dur: 1.2 },
    still: 12,
    set: {
      sky: { preset: 'dusk', sun: { az: -66, el: 1 }, clouds: 0.55 },
      ground: { kind: 'stone' },
      fog: { density: 0.42 },
      far: [
        { kind: 'sea', z: -420, seed: 3 },
        { kind: 'hills', z: -1700, h: 140, seed: 7 },
      ],
      light: { from: 'left' },
    },
    // on the statue as it is let down, then across to the bath house as the steam rises, then back
    camera: {
      keys: [
        k(0, { pos: [-0.6, 1.5, -2], look: [-2, 2.5, -14.4], fov: 38 }),
        k(7.6, { pos: [-0.2, 1.5, -3.2], look: [-1.6, 2.1, -14.4], fov: 38 }, 'inOut'),
        k(13.6, { pos: [2.4, 1.6, -4], look: [9.6, 3.4, -32], fov: 38 }, 'inOut'),
        k(20.4, { pos: [1.6, 1.7, -1], look: [4, 3.2, -28], fov: 40 }, 'inOut'),
      ],
      keep: [7, 4],
    },
    cast: [
      fig('basilica', [-34, 0, -78], { h: 20 }),
      // the bath house, lamplight in its door and its steam going up into the evening
      fig('villa', [12, 0, -36], { h: 9, face: -1 }),
      fig({ kit: 'lampstand', v: { kind: 'torch' } }, [8.6, 0, -31], { pose: 'burn', h: 2.3 }),
      fig({ kit: 'tribunal', v: { kind: 'stone' } }, [STATUE[0], 0, -14], { h: 2.2 }),
      // his statue is let down behind its base, as his name is cut from the stones
      fig({ kit: 'emperor', v: { dress: 'cuirass', crown: 'laurel', beard: 'none', age: 'young' }, seed: 12 }, keys<Vec3>([0, STATUE], [4.2, STATUE], [8.6, [STATUE[0] + 0.5, -2.6, STATUE[2]], 'inOut']), {
        pose: 'stand',
        h: 3.2,
        turn: keys([0, 0], [4.2, 0], [5.6, -9, 'inOut'], [8.6, -14, 'inOut']),
      }),
      // the men who take it down work at its feet with picks (raised empty arms read as a salute)
      fig({ kit: 'worker', v: { tool: 'pick' }, seed: 3 }, [0.3, 0, -13.4], { pose: keys([0, 'stand'], [3.6, 'work'], [8, 'stand']), face: -1 }),
      fig({ kit: 'worker', v: { tool: 'pick' }, seed: 5 }, [1.5, 0, -14.2], { pose: keys([0, 'stand'], [4.1, 'work'], [8.2, 'stand']), face: -1 }),
      fig('tree-cypress', [-12, 0, -24], { h: 12 }),
      fig('tree-cypress', [-7, 0, -22], { h: 13, face: -1 }),
    ],
    fx: [
      fx('smoke', [-2, 1.2, -14.6], { size: 1, height: 3, rise: 0.4, wind: 0.4, amount: 0.5, colour: 'ash' }, { from: 7.4, to: 11.4 }),
      fx('smoke', [10.6, 7, -37], { size: 2.8, height: 24, rise: 0.7, wind: 0.45, amount: 1, colour: 'marble' }, { from: 7.2 }),
      fx('smoke', [14.2, 6.4, -37], { size: 2.4, height: 22, rise: 0.65, wind: 0.45, amount: 1, colour: 'marble' }, { from: 7.8 }),
      fx('glow', [8.6, 2.2, -31], { size: 3.4, colour: 'fire', strength: 0.6, flicker: 0.4 }),
      // the furnace under the hot room, stoked
      fx('glow', [15.6, 0.8, -34.6], { size: 5.5, colour: 'fire', strength: 0.85, flicker: 0.5 }, { from: 6.8 }),
    ],
    captions: [
      say(0.8, 6.6, '326. He has his eldest son Crispus, the victor of the Hellespont, put to death at Pola, in Istria.'),
      say(7.8, 7, 'His wife Fausta is killed in an overheated bath. Zosimus says Crispus was suspected of an affair with her.'),
      aside(15, 5.2, "No source we can trust says why. Crispus's name is cut from the inscriptions."),
    ],
    sources: ['Zosimus, New History 2.29', 'Epitome de Caesaribus 41.11-12', 'Ammianus Marcellinus 14.11.20', 'Eutropius, Breviarium 10.6', 'David Potter, Constantine the Emperor (2013)'],
  }),

  globe('founding', 15, {
    chapter: 'New Rome',
    // the city named and the grain road from Alexandria all but drawn to it, before the dip into
    // the forum starts darkening the picture
    still: 13.9,
    year: keys([0, 324], [7.4, 330]),
    roman: keys([0, 'constantine-sole-324ce'], [7.4, 'constantinople-330ce']),
    shots: [k(0, { at: [29.3, 40.9], d: 0.13 }), k(6.6, { at: [29, 41.02], d: 0.1 }, 'inOut'), k(15, { at: [28.2, 37], d: 0.42 }, 'inOut')],
    routes: [{ id: 'grain', path: [[29.92, 31.2], [28.2, 36.2], [26.35, 39.7], [27.4, 40.6], BYZANTIUM], from: 9.4, to: 14.4, ink: 'sea', dashed: true }],
    marks: [
      { id: 'chrysopolis', at: CHRYSOPOLIS, text: 'Chrysopolis', glyph: 'battle', from: 0, to: 5 },
      { id: 'nicomedia', at: NICOMEDIA, text: 'Nicomedia', glyph: 'city', from: 1.2 },
      { id: 'constantinople', at: BYZANTIUM, text: 'Constantinople', glyph: 'founding', from: 2.8 },
      { id: 'alexandria', at: [29.92, 31.2], text: 'Alexandria', glyph: 'city', from: 9.2 },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.4, 'Within weeks of Chrysopolis he marks out a new city on the site of Byzantium, above the strait.'),
      say(7.4, 7, "On 11 May 330 it is dedicated as New Rome. People call it Constantinople, and Egypt's grain ships sail there."),
    ],
    sources: ['Eusebius, Life of Constantine 3.48-49', 'Zosimus, New History 2.30-32', 'Chronicon Paschale, for the date', 'Socrates Scholasticus, Ecclesiastical History 1.16'],
  }),

  stage('forum', 14.6, {
    into: { kind: 'dip', dur: 1 },
    still: 11,
    set: {
      sky: { preset: 'dusk', sun: { az: 36, el: 4 }, clouds: 0.3 },
      ground: { kind: 'stone' },
      fog: { density: 0.3 },
      far: [
        { kind: 'sea', z: -650, seed: 6 },
        { kind: 'hills', z: -2200, h: 160, seed: 4 },
      ],
      light: { from: 'right' },
    },
    // from the crowd in the new forum, up the column to the statue against the evening
    camera: { ...crane({ at: [-3, 10], y: [1.4, 6], look: [[2, 9, -30], [2.8, 40, -30]], t1: 14.6, fov: [42, 44] }), keep: [16, 22] },
    cast: [
      fig('constantine-i-column', [3, 0, -30]),
      fig('palace', [-70, 0, -150], { h: 26 }),
      fig('basilica', [52, 0, -110], { h: 22, face: -1 }),
      fig('church', [-34, 0, -96], { h: 16 }),
      crowd('crowd-person', [2, 0, -18], 30, { spread: 1.7, seed: 61, variants: ['crowd-person', 'citizen', 'senator'] }),
      crowd('crowd-person', [-6, 0, -9], 8, { spread: 1.3, seed: 63, pose: 'point' }),
    ],
    captions: [
      say(0.6, 6.8, 'In six years he raises a land wall and a palace, enlarges the hippodrome and founds a senate of his own.'),
      say(7.6, 6.4, 'On a porphyry column in his forum stands his statue, crowned with the rays of the sun god.'),
    ],
    sources: ['Zosimus, New History 2.30-31', 'Eusebius, Life of Constantine 3.48', 'Chronicon Paschale, year 328', 'Malalas, Chronicle 13.7'],
  }),

  stage('deathbed', 16, {
    chapter: 'Baptised',
    into: { kind: 'dip', dur: 1.2 },
    still: 10,
    set: {
      sky: { preset: 'interior' },
      ground: { kind: 'floor' },
      fog: { density: 0.55 },
      light: { from: 'left' },
    },
    camera: { ...pushIn({ pos: [-0.9, 1.65, -2.6], look: [0.3, 1.2, -10], t1: 16, by: 0.16, fov: 36 }), keep: [5.8, 2.8] },
    cast: [
      // the villa's hall at night: its great door shut on the dark, the bed lit by the lamps
      fig({ kit: 'door', v: { material: 'wood', lit: false } }, [1.6, 0, -17], { h: 6.4, pose: 'shut' }),
      fig('couch', [0.4, 0, -10], { h: 1.2 }),
      fig(CONSTANTINE_LATE, [0.4, 0.62, -10], { pose: 'lie' }),
      fig({ kit: 'bishop', v: { cross: false }, seed: 3 }, [-1.9, 0, -10.6], { pose: keys([0, 'stand'], [7.4, 'raise']), face: 1 }),
      fig({ kit: 'priest', seed: 4 }, [-3.2, 0, -11.2], { pose: 'stand', face: 1 }),
      crowd('courtier-front', [3.6, 0, -12.6], 4, { spread: 1.1, seed: 71 }),
      fig({ kit: 'guard-late', seed: 6 }, [5.6, 0, -13.4], { pose: 'stand', face: -1 }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [-4.6, 0, -9], { pose: 'burn' }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [2.6, 0, -8.6], { pose: 'burn' }),
    ],
    fx: [
      fx('light-shaft', [-4, 9, -10.4], { angle: -22, length: 10, width: 2, strength: 0.5, shafts: 3 }),
      fx('glow', [0.4, 1, -10], { size: 3.2, colour: 'marble', strength: 0.45 }, { from: 9 }),
      fx('glow', [-4.6, 2.2, -9], { size: 3, colour: 'fire', strength: 0.6, flicker: 0.35 }),
      fx('glow', [2.6, 2.2, -8.6], { size: 3, colour: 'fire', strength: 0.6, flicker: 0.35 }),
    ],
    captions: [
      title(0.6, 3.4, 'Near Nicomedia, May 337'),
      say(1.2, 6.6, 'Preparing a war against Persia, he falls ill, and asks at last to be baptised.'),
      say(8.2, 7, 'Eusebius of Nicomedia, a bishop of the party that lost at Nicaea, baptises him. He dies in white on 22 May.'),
    ],
    sources: ['Eusebius, Life of Constantine 4.56-64', 'Jerome, Chronicle, year 337', 'Socrates Scholasticus, Ecclesiastical History 1.39'],
  }),

  stage('mosaic', 8.6, {
    // the coda in glass and gold: the mosaic made about 1000, under Basil II, over the door
    chapter: 'The city in his hands',
    style: 'gold-mosaic',
    into: { kind: 'fade', dur: 1.6 },
    set: MOSAIC_SET,
    camera: { keys: [k(0, { pos: [0, 1.45, -1.5], look: [0, 1.4, -8], fov: 36 }), k(8.6, { pos: [0, 1.45, -1.9], look: [0, 1.4, -8], fov: 36 }, 'inOut')], keep: [5.9, 2.7] },
    cast: MOSAIC,
    captions: [say(0.8, 7.2, 'Around the year 1000 a mosaic over a door of Hagia Sophia shows him giving his city to the Virgin and Child.')],
    sources: ['the mosaic over the south-west vestibule door of Hagia Sophia, from the reign of Basil II (976-1025)', 'Robin Cormack, Writing in Gold (1985)'],
  }),

  stage('gift', 8.4, {
    style: 'gold-mosaic',
    into: { kind: 'cut' },
    still: 5,
    set: MOSAIC_SET,
    // close on the face and the city: the stones keep their size on screen, so nearer is finer
    camera: { keys: [k(0, { pos: [2.3, 1.44, -5.5], look: [2.36, 1.41, -8], fov: 36 }), k(8.4, { pos: [2.34, 1.44, -5.95], look: [2.38, 1.41, -8], fov: 36 }, 'inOut')], keep: [1.2, 1.4] },
    cast: MOSAIC,
    captions: [say(0.6, 7, 'The Orthodox church counts him a saint. His city is still the capital of a Roman empire in 1453.')],
    sources: ['the mosaic over the south-west vestibule door of Hagia Sophia, from the reign of Basil II (976-1025)', 'Socrates Scholasticus, Ecclesiastical History 1.16, on the name New Rome'],
  }),
];
