import { army, fig, fx, globe, k, keys, quote, say, stage, title } from '../../../stage/dsl';
import type { CameraKey, Key, Scene } from '../../../stage/script';
import { ATHENS, board, BRUNDISIUM, CAPUA, CHAERONEA, COLLINE, DARDANUS, MARIAN, PATRAE, PRAENESTE, ROME, SULLAN, sullans } from './kit';

/**
 * the second march on Rome and the night battle at the Colline Gate, then the lists, read in
 * first person: your finger runs down a board in the Forum and stops at a name.
 */

// the board you read: its foot at y 0.9, 1.75 m in front of you; 1.5 m tall and 2.1 m wide. the
// left column's names start 0.855 m left of its middle, and row r's letters are centred at about
// 1.958 - 0.129 r m (sulla-board's boardSlot, in metres, checked against a frame). the finger's tip
// is held at the middle of the view, a hair above, so the eye looks that much below it
const BOARD_Z = -1;
const D = 1.75;
const TIP_ABOVE = 0.02 * D;
const COL_X = -0.905;
const ROW_Y = (r: number) => 1.95 - 0.129 * r;

/** the eye moves down the left column a row at a time, resting on each, and stops on Aurelius */
function reading(): Key<CameraKey>[] {
  const at = (t: number, x: number, y: number, ease?: 'inOut' | 'out' | 'in'): Key<CameraKey> =>
    k<CameraKey>(t, { pos: [x + 0.03, y - TIP_ABOVE + 0.03, BOARD_Z + D], look: [x, y - TIP_ABOVE, BOARD_Z], fov: 48 }, ease);
  // first under the red heading, then down the names
  const out: Key<CameraKey>[] = [at(0, -0.32, 2.06), at(2.4, -0.32, 2.06), at(4.2, COL_X, ROW_Y(0), 'inOut')];
  let t = 4.2;
  for (const r of [1, 2, 3, 4, 5]) {
    t += r === 5 ? 1.7 : 1.3;
    out.push(at(t, COL_X, ROW_Y(r), 'inOut'));
  }
  out.push(at(19.2, COL_X, ROW_Y(5) - 0.004));
  return out;
}

export const WAR: readonly Scene[] = [
  // the war in Greece won at Chaeronea, the peace made at Dardanus, then home and the second march
  globe('return', 12.6, {
    chapter: 'The Colline Gate',
    year: keys([0, -86], [5.4, -85], [7.2, -83], [11.4, -82]),
    roman: keys([0, 'marius-cinna-87bce'], [7.2, 'sulla-returns-83bce']),
    shots: [
      k(0, { at: [24, 39.2], d: 0.42 }),
      k(5.8, { at: [24, 39.6], d: 0.4 }, 'inOut'),
      k(7.8, { at: [18, 40.6], d: 0.36 }, 'inOut'),
      k(12.6, { at: [13.8, 41.5], d: 0.24 }, 'inOut'),
    ],
    routes: [
      { id: 'home', path: [ATHENS, PATRAE, BRUNDISIUM], from: 4.4, to: 7.4, ink: 'rome', dashed: true },
      { id: 'italy', path: [BRUNDISIUM, [16.4, 41.1], CAPUA, [13.33, 41.6], ROME], from: 7.6, to: 11.6, ink: 'rome' },
    ],
    marks: [
      { id: 'chaeronea', at: CHAERONEA, text: 'Chaeronea', glyph: 'battle', from: 0.8, to: 7.6 },
      { id: 'dardanus', at: DARDANUS, text: 'Peace at Dardanus', glyph: 'dot', from: 2.8, to: 7.6 },
      { id: 'brundisium', at: BRUNDISIUM, text: 'Brundisium', glyph: 'ship', from: 7.2 },
      { id: 'praeneste', at: PRAENESTE, text: 'Praeneste', glyph: 'siege', from: 10.8 },
      { id: 'colline', at: COLLINE, text: 'Colline Gate', glyph: 'battle', from: 11.6 },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.4, "He beats the king's armies at Chaeronea, then lets Mithridates off lightly to get home to Italy."),
      say(7.4, 4.8, 'In 83 he lands at Brundisium and marches on Rome for the second time.'),
    ],
    sources: ['Plutarch, Sulla 16-24 and 27-29', 'Appian, Civil Wars 1.79-93', 'Appian, Mithridatic Wars 41-58', 'Velleius Paterculus 2.24-27'],
  }),

  stage('colline', 15, {
    into: { kind: 'dip' },
    set: {
      // the sun going down behind the city in a red sky: the armies black against it
      sky: { preset: 'fire', sun: { az: 4, el: 1.5 }, clouds: 0.4 },
      ground: { kind: 'dry' },
      fog: { density: 0.18 },
      far: [{ kind: 'city', z: -600, h: 60, v: { city: 'generic' }, seed: 9 }],
      weather: { kind: 'embers', amount: 0.3 },
      light: { from: 'right' },
    },
    // a slow push that ends with the white horse still whole inside a phone's keep box
    camera: { keys: [k(0, { pos: [-4.2, 1.35, 4.2], look: [-0.8, 3.2, -40], fov: 40 }), k(15, { pos: [-3.0, 1.3, 2.6], look: [-0.9, 3.1, -40], fov: 38 }, 'inOut')], keep: [14, 6] },
    cast: [
      // the wall and its gate, the city behind
      fig('gate', [2, 0, -62], { h: 16 }),
      fig({ kit: 'wall', v: { kind: 'greek' } }, [-24, 0, -63], { h: 8.5, flat: true }),
      fig({ kit: 'wall', v: { kind: 'greek' } }, [28, 0, -63], { h: 8.5, flat: true }),
      // Sulla's line on the left, the Samnites and the last Marians coming at it from the right
      army(SULLAN, [-8, 0, -20], 36, { kind: 'stand', rows: 3, gap: [1.25, 1.6], pose: 'fight', face: 1, variants: sullans(6, 30), seed: 31 }),
      army(MARIAN, [7.5, 0, -19], 40, { kind: 'stand', rows: 3, gap: [1.25, 1.6], pose: 'fight', face: -1, seed: 32 }),
      // his left wing breaking: men running back past him, from the moment the caption says so
      army(SULLAN, [-1.2, 0, -9.5], 6, { kind: 'run', shape: 'scatter', speed: 1.7, dir: [-1, 0, 0.2], face: -1, variants: sullans(3, 50), seed: 33, from: 7.6 }),
      // his standards held up behind the line
      fig('eagle-standard', [-9.5, 0, -15.5], { h: 3.4 }),
      fig('vexillum', [-13, 0, -17], { h: 3.4, pose: 'sway' }),
      // Sulla on his white horse, turning to rally them
      fig({ kit: 'cavalry', v: { colour: 'white' } }, [-3.2, 0, -6.4], { pose: 'rear', face: 1 }),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn' }, [-11, 0, -14]),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 3 }, [12, 0, -13]),
    ],
    fx: [
      fx('glow', [-11, 2.1, -14], { size: 4, colour: 'fire', strength: 0.8, flicker: 0.5 }),
      fx('glow', [12, 2.1, -13], { size: 4, colour: 'fire', strength: 0.8, flicker: 0.5 }),
      fx('fire', [9, 0, -48], { size: 3, width: 4, embers: 0.6 }),
      fx('smoke', [9, 3, -48], { size: 4, height: 60, rise: 1.6, wind: 1, amount: 0.45 }),
      fx('arrows', [0, 0, 0], { from: [12, 1.5, -21], to: [-7, 1.5, -20], n: 24, spread: 5, flight: 1.4, height: 8, every: 2.4, volleys: 5 }, { from: 2 }),
      fx('dust-cloud', [0, 0, -18], { width: 24, size: 2.2, amount: 0.45, drift: 0.6 }),
    ],
    captions: [
      title(0.6, 3.8, 'The Colline Gate, November 82 BCE'),
      say(0.8, 6.6, 'The last army against him, Marians and Samnites, attacks Rome itself. The fighting runs into the night.'),
      say(7.8, 6.8, 'His own wing breaks. He prays to the gold Apollo he carries, Plutarch says. On the right, Crassus wins.'),
    ],
    sources: ['Appian, Civil Wars 1.93', 'Plutarch, Sulla 29-30', 'Velleius Paterculus 2.27'],
    still: 6,
  }),

  stage('lists', 19.2, {
    chapter: 'The lists',
    into: { kind: 'ink' },
    still: 16.5,
    set: {
      sky: { preset: 'morning', sun: { az: -30, el: 14 }, clouds: 0.3 },
      ground: { kind: 'stone' },
      fog: { density: 0.2 },
      light: { from: 'left' },
    },
    // first person: you stand at the board, your finger under each name in turn
    camera: { keys: reading(), rig: { kind: 'stand', amount: 0.35 }, keep: [0.9, 0.5] },
    cast: [
      fig({ kit: 'wall', v: { kind: 'greek' } }, [0, 0, BOARD_Z - 0.12], { h: 6.5, flat: true }),
      board([0, 0.9, BOARD_Z], 0),
      board([-2.4, 1.0, BOARD_Z - 0.04], 5, { turn: 1.5 }),
      board([2.4, 0.95, BOARD_Z - 0.04], 8, { turn: -2 }),
      // your own hand, the finger under each name in turn
      fig('sulla-hold-finger', [0, 0.02, -1], { on: 'camera', h: 0.9 }),
    ],
    captions: [
      say(0.8, 6.6, 'The lists go up. Each killer is paid two talents a head, Plutarch says, even a slave who kills his master.'),
      say(7.6, 6.6, 'Soon names are added for their land and money. A quiet man, Quintus Aurelius, finds his own.'),
      quote(14.4, 4.6, 'Poor me. My Alban estate is hunting me.', 'Quintus Aurelius, at the board. He is killed a few steps on (Plutarch, Sulla 31)'),
    ],
    sources: ['Plutarch, Sulla 31', 'Appian, Civil Wars 1.95-96', 'Cicero, For Sextus Roscius 21 and 126', 'Velleius Paterculus 2.28'],
  }),
];
