import { army, fig, fx, globe, k, keys, quote, say, stage, title } from '../../../stage/dsl';
import type { Scene, Vec2, Vec3 } from '../../../stage/script';
import { AMBRACIA, ASCULUM, TARENTUM } from './italy';
import { ELEPHANT, field, PIKEMAN, ROMAN } from './look';

/**
 * 278 to 272: Sicily on the globe, Maleventum at dawn, where the Romans turn his elephants back
 * on his own men (Plutarch, Pyrrhus 25), and the road home and on to Argos.
 */

const SYRACUSE: Vec2 = [15.29, 37.07];
const ERYX: Vec2 = [12.59, 38.03];
const LILYBAEUM: Vec2 = [12.44, 37.8];
const STRAIT: Vec2 = [15.62, 38.2];
const MALEVENTUM: Vec2 = [14.78, 41.13];
const MACEDON: Vec2 = [22.32, 40.48];
const SPARTA: Vec2 = [22.43, 37.08];
const ARGOS: Vec2 = [22.73, 37.63];

// his elephants turn and run back through his own men
const TURN = 7.4;

export const SICILY: readonly Scene[] = [
  globe('sicily', 17.4, {
    chapter: 'Sicily',
    into: { kind: 'fade', dur: 1 },
    year: keys<number>([0, -278], [8, -277], [12.6, -276]),
    roman: 'pyrrhus-280bce',
    shots: [k(0, { at: [16.4, 39.3], d: 0.3 }), k(5, { at: [14.4, 37.7], d: 0.27 }, 'inOut'), k(10.8, { at: [13.6, 37.7], d: 0.27 }, 'inOut'), k(17.4, { at: [15.2, 38.6], d: 0.32 }, 'inOut')],
    routes: [
      { id: 'over', path: [TARENTUM, [16.7, 39.3], STRAIT, [15.4, 37.6], SYRACUSE], from: 0.8, to: 4.4, ink: 'rival' },
      { id: 'west', path: [SYRACUSE, [14.2, 37.3], [13.3, 37.7], ERYX, LILYBAEUM], from: 4.8, to: 9.2, ink: 'rival' },
      { id: 'back', path: [SYRACUSE, [15.4, 37.6], STRAIT, [16.7, 39.3], TARENTUM], from: 12.8, to: 16, ink: 'rival', dashed: true },
    ],
    marks: [
      { id: 'asculum', at: ASCULUM, text: 'Asculum', glyph: 'battle', from: 0.3, to: 4.6 },
      { id: 'syracuse', at: SYRACUSE, text: 'Syracuse', glyph: 'city', from: 4 },
      { id: 'eryx', at: ERYX, text: 'Eryx', glyph: 'siege', from: 7.6 },
      { id: 'lilybaeum', at: LILYBAEUM, text: 'Lilybaeum', glyph: 'siege', from: 9 },
    ],
    lit: [{ target: { region: 'sicilia' }, from: 4.4, to: 12.4, ink: 'rival', pulse: true }],
    names: 'story',
    captions: [
      say(0.6, 6.9, 'The Greeks of Sicily call for help against Carthage in 278. At Eryx Pyrrhus goes over the wall first.'),
      say(7.9, 5.2, 'Lilybaeum holds. The Sicilians tire of him. In 276 he sails back to Italy.'),
      quote(13.2, 4.2, 'What a wrestling ground we leave for Carthage and Rome!', 'Pyrrhus, looking back at Sicily (Plutarch, Pyrrhus 23)'),
    ],
    sources: ['Plutarch, Pyrrhus 22-24', 'Diodorus Siculus 22.10', 'Justin 23.3'],
  }),

  stage('maleventum', 15, {
    chapter: 'Maleventum',
    into: { kind: 'turn', dur: 1.2 },
    still: 10,
    set: field({ sky: { preset: 'dawn' }, ground: { kind: 'grass' }, far: [{ kind: 'hills', z: -420, h: 60, seed: 9 }], light: { from: 'right' } }),
    camera: { keys: [k(0, { pos: [-1.2, 1, 0.8], look: [-1.2, 1.6, -10], fov: 40 }), k(15, { pos: [5.2, 1, 0.6], look: [5.2, 1.6, -10], fov: 40 }, 'inOut')], keep: [10, 5] },
    cast: [
      // the woods his night march lost its way in
      fig('tree-oak', [-16, 0, -22], { h: 9 }),
      fig('tree-pine', [-24, 0, -28], { h: 12 }),
      // the Romans come down at a run, javelins first
      army(ROMAN, [-12, 0, -7.4], 10, { kind: 'run', rows: 2, gap: [1.3, 1.2], speed: 1.1, dir: [1, 0, 0], seed: 61, show: keys([0, 1], [TURN + 4, 0, 'hold']) }),
      army(ROMAN, [0.54, 0, -7.4], 10, { kind: 'stand', pose: 'fight', rows: 2, gap: [1.3, 1.2], seed: 61, show: keys([0, 0], [TURN + 4, 1, 'hold']) }),
      // the elephants charge, then wheel and run back through his own ranks, a calf at its mother's side
      fig(ELEPHANT, keys<Vec3>([0, [7, 0, -12]], [TURN, [2.8, 0, -12], 'out']), { pose: 'gallop', face: -1, motion: { kind: 'gallop', speed: 1.2 }, show: keys([0, 1], [TURN, 0, 'hold']) }),
      fig(ELEPHANT, keys<Vec3>([TURN, [2.8, 0, -12]], [15, [18, 0, -12.6], 'in']), { pose: 'gallop', motion: { kind: 'gallop', speed: 2.6 }, show: keys([0, 0], [TURN, 1, 'hold']) }),
      fig({ kit: 'elephant', v: { kind: 'indian' }, seed: 8 }, keys<Vec3>([0, [9.4, 0, -10.6]], [TURN, [5.4, 0, -10.6], 'out'], [15, [20, 0, -11], 'in']), { h: 1.9, pose: 'walk', face: -1, motion: { kind: 'walk', speed: 1.4 }, show: keys([0, 1], [TURN, 0, 'hold']) }),
      fig({ kit: 'elephant', v: { kind: 'indian' }, seed: 8 }, keys<Vec3>([TURN, [5.4, 0, -10.6]], [15, [21, 0, -11], 'in']), { h: 1.9, pose: 'walk', motion: { kind: 'walk', speed: 2.4 }, show: keys([0, 0], [TURN, 1, 'hold']) }),
      // his phalanx breaking as its own beasts come back through it
      army(PIKEMAN, [10.4, 0, -9.4], 10, { kind: 'stand', pose: 'fight', rows: 2, gap: [1.1, 1.2], face: -1, seed: 62, show: keys([0, 1], [TURN + 4.2, 0, 'hold']) }),
      {
        ...army(PIKEMAN, [10.4, 0, -9.4], 10, { kind: 'run', rows: 2, gap: [1.1, 1.2], speed: 1.8, seed: 62, show: keys([0, 0], [TURN + 4.2, 1, 'hold']) }),
        at: keys<Vec3>([TURN + 4.2, [10.4, 0, -9.4]], [15, [16.52, 0, -9.4], 'linear']),
      },
    ],
    fx: [
      fx('arrows', [0, 0, 0], { from: [-10, 1.6, -7], to: [5, 2.6, -11], n: 22, spread: 6, flight: 1.3, height: 6, every: 2.2, volleys: 3 }, { from: 3.4 }),
      fx('dust-cloud', [6, 0, -11], { width: 24, size: 3, amount: 0.5, drift: 2 }, { from: TURN - 1 }),
    ],
    captions: [
      title(0.5, 3.2, 'Maleventum, 275 BCE'),
      say(1.1, 6.4, 'He marches by night to surprise the Romans but gets lost in the woods. At dawn they spot him.'),
      say(8, 6.6, "The Romans hold firm this time. They turn the elephants back on Pyrrhus's own men."),
    ],
    sources: ['Plutarch, Pyrrhus 25', 'Florus 1.13.12', 'Orosius 4.2.3-6'],
  }),

  globe('home', 14.4, {
    still: 13.55,
    into: { kind: 'fade', dur: 1 },
    year: keys<number>([0, -275], [6, -274], [10.4, -272]),
    roman: keys<string>([0, 'pyrrhus-280bce'], [10.4, 'tarentum-272bce']),
    shots: [k(0, { at: [15.4, 41], d: 0.26 }), k(5.4, { at: [19.2, 39.8], d: 0.48 }, 'inOut'), k(14.4, { at: [22.4, 38.4], d: 0.36 }, 'inOut')],
    routes: [
      { id: 'home', path: [TARENTUM, [18.5, 40.2], [19.5, 39.8], [20.3, 39.35], AMBRACIA], from: 3.4, to: 6.2, ink: 'rival', dashed: true },
      { id: 'to-macedon', path: [AMBRACIA, [21.4, 39.9], MACEDON], from: 6.6, to: 8.4, ink: 'rival' },
      { id: 'south', path: [MACEDON, [22.4, 39.5], [22.1, 38.3], SPARTA], from: 8.8, to: 11.6, ink: 'rival' },
      { id: 'to-argos', path: [SPARTA, ARGOS], from: 12, to: 13.4, ink: 'rival' },
    ],
    marks: [
      { id: 'beneventum', at: MALEVENTUM, text: 'Beneventum', glyph: 'battle', from: 0.3 },
      { id: 'macedon', at: MACEDON, text: 'Macedon', glyph: 'crown', from: 8 },
      { id: 'sparta', at: SPARTA, text: 'Sparta', glyph: 'siege', from: 11.2 },
      { id: 'argos', at: ARGOS, text: 'Argos', glyph: 'battle', from: 13.2 },
    ],
    lit: [{ target: { polity: 'epirus' }, from: 5.6, ink: 'rival' }],
    names: 'story',
    captions: [
      say(0.6, 6.2, 'Maleventum sounds unlucky to Roman ears. They later call the town Beneventum.'),
      say(7.2, 6.8, 'He sails home and takes most of Macedon. Sparta holds him off. In 272 he marches on Argos.'),
    ],
    sources: ['Plutarch, Pyrrhus 26-31', 'Livy 9.27.14', 'Pliny the Elder, Natural History 3.105', 'Festus, On the Meaning of Words, s.v. Beneventum'],
  }),
];
