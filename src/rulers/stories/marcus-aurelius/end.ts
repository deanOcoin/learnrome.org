import { army, aside, card, crane, far, fig, globe, k, pushIn, quote, say, stage, title } from '../../../stage/dsl';
import type { Scene, Vec2 } from '../../../stage/script';
import { atTable, camp, campNight, COMMODUS, LEGION, legion, MARCUS_FIELD } from './look';

/**
 * the last years: the general in Syria who believed him dead, the son made his partner, his death
 * in camp told at his table (the stylus laid down, then the lamp out), Dio's verdict, and the
 * bronze horseman that lived because Rome forgot whose it was.
 */

const SIRMIUM: Vec2 = [19.61, 44.97];
const BYZANTIUM: Vec2 = [28.98, 41.01];
const ANCYRA: Vec2 = [32.86, 39.93];
const TARSUS: Vec2 = [34.9, 36.92];
const ANTIOCH: Vec2 = [36.16, 36.2];

const LIT = camp();
const DARK = camp(false);

export const END: readonly Scene[] = [
  globe('cassius', 14.6, {
    chapter: 'A false report',
    into: { kind: 'fade', dur: 1.2 },
    year: 175,
    roman: 'marcomannic-166ce',
    shots: [k(0, { at: [33, 37.6], d: 0.6 }), k(7, { at: [29.5, 39.6], d: 0.72 }, 'inOut'), k(14.6, { at: [31, 38.6], d: 0.7 }, 'inOut')],
    routes: [{ id: 'east', path: [SIRMIUM, BYZANTIUM, ANCYRA, TARSUS, ANTIOCH], from: 7.8, to: 12.2, ink: 'rome', dashed: true }],
    marks: [
      { id: 'cassius', at: ANTIOCH, text: 'Avidius Cassius', glyph: 'crown', from: 1.4 },
      { id: 'sirmium', at: SIRMIUM, text: 'Sirmium', glyph: 'city', from: 7.4 },
    ],
    lit: [
      { target: { region: 'syria' }, from: 1, ink: 'rival', pulse: true },
      { target: { region: 'aegyptus' }, from: 3.6, ink: 'rival', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.8, "In 175 word reaches Syria that Marcus is dead. It's false. The governor, Avidius Cassius, claims the throne."),
      say(7.6, 7, "Marcus heads east hoping to pardon him. A centurion kills Cassius first. Marcus won't look at the head."),
    ],
    still: 12,
    sources: ['Cassius Dio 72.22-31', 'Historia Augusta, Avidius Cassius 7-8', 'Historia Augusta, Marcus 24-26'],
  }),

  stage('commodus', 14.6, {
    chapter: 'His son',
    into: { kind: 'ink', dur: 1.2 },
    set: {
      sky: { preset: 'overcast', sun: { az: -30, el: 10 }, clouds: 0.6 },
      ground: { kind: 'snow' },
      fog: { density: 0.42 },
      weather: { kind: 'snow', amount: 0.22 },
      far: [far('forest', -160, { h: 24, seed: 6 }), far('hills', -900, { h: 140, seed: 2 })],
      light: { from: 'left', strength: 1.1 },
    },
    // near enough that father and son read as people, the pair in the middle and the ranks beside
    camera: { ...pushIn({ pos: [-1.5, 1.75, 4.2], look: [-1.3, 2.55, -6], t1: 14.6, by: 0.12, fov: 38 }), keep: [5.4, 3.4] },
    cast: [
      fig('camp', [-30, 0, -60], { h: 7 }),
      fig('camp', [34, 0, -64], { h: 7, face: -1 }),
      // father and son on the turf platform, the army in the snow before them
      fig({ kit: 'tribunal', v: { kind: 'turf' } }, [-2.2, 0, -6.1]),
      fig(MARCUS_FIELD, [-2.9, 1.4, -6.25], { pose: [k(0, 'stand'), k(6.4, 'raise')] }),
      fig(COMMODUS, [-1.5, 1.4, -6.2]),
      fig('eagle-standard', [-4.4, 0, -7.4]),
      fig('vexillum', [-0.2, 0, -7.6], { motion: { kind: 'sway', speed: 0.3, amount: 3 } }),
      army(LEGION, [6.4, 0, -8.6], 24, { kind: 'stand', rows: 3, gap: [1.35, 1.6], face: -1, seed: 91, variants: legion(5, 90) }),
    ],
    // made co-emperor in Rome in 177; the snow is the war he joins with his father in August 178
    captions: [
      say(0.8, 7, 'Of some fourteen children one son grows up. Commodus becomes co-emperor at sixteen and joins the war in 178.'),
      say(8, 6.6, 'His four predecessors had no sons to pass over. Almost any Roman father would choose as Marcus does.'),
    ],
    still: 7,
    sources: ['Historia Augusta, Marcus 16.1-2 and 27.5, Commodus 1-2 and 12.6', 'Cassius Dio 72.33-34', 'Herodian 1.2-4'],
  }),

  stage('last', 11, {
    chapter: 'Iron and rust',
    into: { kind: 'dip', dur: 1.4 },
    set: campNight(),
    camera: atTable(11, 'rest', [0.3, 0.1]),
    cast: LIT.cast,
    fx: LIT.fx,
    captions: [
      title(0.6, 3.4, 'The Danube, March 180'),
      say(1, 5.2, 'At fifty-eight Marcus falls ill in camp. It may be the plague.'),
      say(6.6, 4.2, 'Did he die at Vindobona or Sirmium? Our sources disagree.'),
    ],
    still: 5,
    sources: ['Cassius Dio 72.33-34', 'Aurelius Victor, On the Caesars 16.14', 'Tertullian, Apology 25.5', 'Historia Augusta, Marcus 28'],
  }),

  // the same table a moment on: the lamp goes out
  stage('out', 8.6, {
    into: { kind: 'cut' },
    set: campNight(),
    camera: atTable(8.6, 'out', [0.1, 0]),
    cast: DARK.cast,
    fx: DARK.fx,
    captions: [quote(0.8, 6.8, 'Go on your way, then, at peace. The one who releases you is at peace.', 'the last words of his notebook (Meditations 12.36)')],
    still: 4,
    sources: ['Marcus Aurelius, Meditations 12.36'],
  }),

  card('gold', 12, {
    into: { kind: 'fade', dur: 1.6 },
    set: {
      sky: { preset: 'dawn', sun: { az: 30, el: 2 }, clouds: 0.3 },
      ground: { kind: 'snow', river: { at: -60, width: 40, along: 'z' } },
      fog: { density: 0.5 },
      far: [far('forest', -140, { h: 22, seed: 3 }), far('hills', -800, { h: 140, seed: 5 })],
    },
    card: {
      title: 'Marcus Aurelius',
      lines: ['Born in Rome in 121. Emperor from 161. Died on the Danube in 180.'],
      emblem: { kit: 'coin', v: { beard: 'philosopher', hair: 'curls', crown: 'laurel', nose: 'straight', age: 'old', face: 'lean', metal: 'gold' } },
    },
    captions: [
      quote(0.8, 6.2, 'Our history now falls from a kingdom of gold to one of iron and rust.', 'Cassius Dio, who lived through what came next (72.36.4)'),
      aside(7.4, 4.2, 'Within months Commodus makes peace and returns to Rome.'),
    ],
    sources: ['Cassius Dio 72.36.4 and 73.1-2', 'Herodian 1.6'],
  }),

  stage('horseman', 15, {
    chapter: 'The horseman',
    into: { kind: 'ink', dur: 1.4 },
    set: {
      sky: { preset: 'afternoon', sun: { az: -35, el: 20 }, clouds: 0.3 },
      ground: { kind: 'stone' },
      fog: { density: 0.45 },
      far: [far('city', -500, { h: 60, v: { city: 'rome' }, seed: 9 })],
      light: { from: 'left', strength: 1.2 },
    },
    // from the foot of the pedestal, rising until the rider stands against the sky
    camera: { ...crane({ at: [-1.2, 5.2], y: [1.2, 3.4], look: [[0.3, 5.6, -8], [0.3, 7.4, -8]], t1: 15, fov: 40 }), keep: [7.6, 7] },
    cast: [
      // the Capitol: a palace off to one side in the haze, the horseman in the middle of the square.
      // never straight behind him: its roofline met the pedestal's top and set him on the roof
      fig('palace', [-38, 0, -84], { h: 24 }),
      fig({ kit: 'statue', v: { kind: 'horseman' } }, [0.3, 0, -8], { h: 11 }),
      army('crowd-person', [-4.2, 0, -3.2], 3, { kind: 'stand', shape: 'line', gap: [1.3, 1], seed: 77, face: 1 }),
      fig({ kit: 'crowd-person', seed: 83 }, [4.4, 0, -3.8], { face: -1, pose: 'point' }),
    ],
    captions: [
      say(0.8, 7, 'Nearly all bronze emperors were melted down. Romans took this one for the Christian Constantine and spared it.'),
      // Paul III ordered the move; Michelangelo, who disliked the placing, made the base
      say(8.2, 6.6, "In 1538 a pope set him on Michelangelo's pedestal on the Capitol. The rider there today is a copy."),
    ],
    still: 9,
    sources: ['The equestrian statue of Marcus Aurelius, about 176 (Capitoline Museums)', 'Mirabilia Urbis Romae (about 1140)', 'Giorgio Vasari, Lives of the Artists (Michelangelo)'],
  }),
];
