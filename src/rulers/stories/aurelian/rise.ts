import { army, fig, globe, k, keys, say, stage, title } from '../../../stage/dsl';
import type { Scene, Vec2 } from '../../../stage/script';
import { AURELIAN, DRACO, FIELD, JOLT, land, ROME, SIRMIUM, SOLDIER, struck } from './look';

/**
 * 270 and 271: the cavalryman the soldiers named for his hand on his sword, made emperor by the
 * Danube legions; the Juthungi in Italy, a defeat and then two victories; and Rome walled.
 */

const RAETIA: Vec2 = [10.9, 48.37];
const BRENNER: Vec2 = [11.5, 47.0];
const VERONA: Vec2 = [10.99, 45.44];
const PLACENTIA: Vec2 = [9.69, 45.05];
const BONONIA: Vec2 = [11.34, 44.49];
const FANUM: Vec2 = [13.02, 43.84];
const TICINUM: Vec2 = [9.16, 45.19];

export const RISE: readonly Scene[] = [
  stage('hilt', 7.8, {
    chapter: 'Hand on hilt',
    into: { kind: 'flash', dur: 0.5, colour: 'marble-light' },
    set: FIELD,
    camera: struck(7.8),
    cast: [fig('aurelian-hilt', [0, 0.05, 0], { h: 3.9, flat: true })],
    captions: [say(0.6, 7, 'Born poor on the Danube, Aurelian joins the cavalry. His men call him hand on hilt, says the Historia Augusta.')],
    sources: ['Historia Augusta, Aurelian 3-6', 'Aurelius Victor, On the Caesars 35', 'Eutropius 9.13'],
  }),

  stage('hailed', 8.6, {
    set: land({}, true),
    // as the coins strike an emperor speaking to his army: the platform, the raised hand, the
    // dragon standards in the ranks before him
    camera: { keys: [k(0, { pos: [0.3, 1.5, 1.6], look: [0.3, 1.3, -6.4], fov: 40 }), k(8.6, { pos: [0.3, 1.5, 1.1], look: [0.3, 1.3, -6.4], fov: 40 }, 'inOut')], shake: JOLT, keep: [6, 6] },
    cast: [
      fig({ kit: 'tribunal', v: { kind: 'turf' } }, [1.45, 0, -6.6], { h: 1.25 }),
      fig(AURELIAN, [1.45, 0.66, -6.7], { face: -1, pose: keys<string>([0, 'stand'], [1.4, 'raise']), h: 2.45 }),
      army(SOLDIER, [-0.85, 0, -6.2], 9, { kind: 'stand', pose: 'cheer', rows: 3, gap: [0.62, 0.42], face: 1, seed: 7, variants: [SOLDIER, DRACO, SOLDIER], h: 2.4 }),
    ],
    captions: [say(0.6, 7.4, 'In 270 plague takes the emperor Claudius. The legions on the Danube hail Aurelian as his successor.')],
    still: 5,
    sources: ['Zosimus 1.47', 'Historia Augusta, Claudius 12 and Aurelian 17', 'Aurelius Victor, On the Caesars 34-35'],
  }),

  globe('italy', 13.6, {
    into: { kind: 'fade', dur: 1.2 },
    year: 271,
    roman: 'claudius-ii-268ce',
    shots: [k(0, { at: [12.2, 45.6], d: 0.5 }), k(13.6, { at: [11.6, 44.6], d: 0.4 }, 'inOut')],
    routes: [
      { id: 'in', path: [RAETIA, BRENNER, VERONA, PLACENTIA], from: 1, to: 4.2, ink: 'rival' },
      { id: 'south', path: [PLACENTIA, BONONIA, [12.57, 44.06], FANUM], from: 5.6, to: 7.8, ink: 'rival' },
      { id: 'back', path: [FANUM, BONONIA, TICINUM], from: 9.2, to: 11.4, ink: 'rival', dashed: true },
      { id: 'him', path: [SIRMIUM, [14.5, 45.8], VERONA, PLACENTIA], from: 2.4, to: 4.4, ink: 'rome' },
    ],
    marks: [
      { id: 'placentia', at: PLACENTIA, text: 'Placentia', glyph: 'battle', from: 4.4 },
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'city', from: 6.4 },
      { id: 'fanum', at: FANUM, text: 'Fanum Fortunae', glyph: 'battle', from: 7.8 },
      { id: 'ticinum', at: TICINUM, text: 'Ticinum', glyph: 'battle', from: 11.4 },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.2, 'In 271 the Juthungi sweep over the Alps into Italy. They ambush and defeat him near Placentia.'),
      say(7.2, 6, 'Rome panics. Aurelian defeats them at Fanum Fortunae and Ticinum, driving them out of Italy.'),
    ],
    still: 12,
    sources: ['Historia Augusta, Aurelian 18-21', 'Aurelius Victor, On the Caesars 35', 'Epitome de Caesaribus 35', 'Dexippus, Scythica (fragments)'],
  }),

  stage('walls', 15.4, {
    into: { kind: 'turn', dur: 0.9 },
    set: land({}, true),
    // as a coin strikes a city gate: the gate between its round towers in the middle of the field,
    // the new wall running off either side, finished on one hand and still low on the other, the
    // builders at its foot
    camera: { keys: [k(0, { pos: [0, 3.6, 12.5], look: [0, 4.1, -14], fov: 40 }), k(15.4, { pos: [0, 3.5, 10.8], look: [0, 4.0, -14], fov: 40 }, 'inOut')], keep: [17, 15] },
    cast: [
      // the gate set left of the middle, so the stretch still rising and its scaffold come inside
      // the beads on the right (at the middle the rim cut them off, and the builders with them)
      fig('aurelian-gate', [-2.6, 0, -14], { h: 9.6 }),
      // the builders: picks at the footings of the unfinished stretch, a man carrying, a cart of brick
      fig({ kit: 'worker', seed: 3 }, [2.7, 0, -10.4], { pose: 'work', motion: { kind: 'flicker', speed: 0.9, amount: 0 }, h: 2.2 }),
      fig({ kit: 'worker', seed: 8 }, [4.4, 0, -10.8], { pose: 'work', face: -1, motion: { kind: 'flicker', speed: 0.8, amount: 0 }, h: 2.2 }),
      fig({ kit: 'worker', v: { tool: 'none' }, seed: 5 }, keys([0, [-5.2, 0, -9.4]], [15.4, [-0.6, 0, -9.4], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 0.3 }, h: 2.2 }),
      fig('cart', [6.0, 0, -11.8], { h: 1.9, face: -1 }),
    ],
    captions: [
      title(0.5, 3.4, 'Rome, 271'),
      // the title gives the year, so the caption needn't
      say(0.9, 7, 'Aurelian starts laying nineteen kilometers of brick. Rome last built a new wall over six centuries ago.'),
      say(8.1, 6.6, "John Malalas credits Rome's guilds. The wall is finished after Aurelian's death. Much still stands."),
    ],
    still: 9,
    sources: ['Zosimus 1.49', 'Historia Augusta, Aurelian 21.9 and 39.2', 'Aurelius Victor, On the Caesars 35.7', 'John Malalas, Chronicle 12.30', 'Hendrik Dey, The Aurelian Wall and the Refashioning of Imperial Rome (2011)'],
  }),
];
