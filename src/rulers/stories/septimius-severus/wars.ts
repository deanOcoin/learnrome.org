import { army, crane, crowd, dolly, fig, fx, globe, k, keys, layers, noon, overcast, say, stage, title } from '../../../stage/dsl';
import type { Scene, Vec2, Vec3 } from '../../../stage/script';
import { ALBINUS_LEGION, LEGION, SEVERUS_GENERAL } from './look';

/**
 * four years of civil war, east against Niger and west against Albinus; the Parthian capital
 * sacked; and the arch the senate put up in the Forum, which still stands.
 */

const ISSUS: Vec2 = [36.2, 36.84];
const ANTIOCH: Vec2 = [36.16, 36.2];
const BYZANTIUM: Vec2 = [28.98, 41.01];
const LUGDUNUM: Vec2 = [4.83, 45.76];
const CTESIPHON: Vec2 = [44.58, 33.09];
const HATRA: Vec2 = [42.72, 35.59];
const NISIBIS: Vec2 = [41.23, 37.07];

// where the emperor's horse goes down, in the middle of the picture
const FALL: Vec3 = [-0.6, 0, -6.4];

export const WARS: readonly Scene[] = [
  globe('rivals', 12.6, {
    chapter: 'Two rivals',
    into: { kind: 'dip' },
    year: [k(0, 194), k(8.6, 197)],
    roman: 'five-emperors-193ce',
    shots: [k(0, { at: [31.5, 39.2], d: 0.5 }), k(6.6, { at: [33.5, 38.2], d: 0.46 }, 'inOut'), k(12.6, { at: [12, 44.6], d: 0.58 }, 'inOut')],
    routes: [
      { id: 'east-194', path: [[27.96, 40.98], [27.88, 40.39], [29.72, 40.43], [32.8, 39.9], [34.9, 37.4], ISSUS], from: 0.8, to: 6, ink: 'rome' },
      { id: 'west-197', path: [[20.5, 44.8], [16.4, 46.3], [11.3, 46.4], [7.6, 45.4], LUGDUNUM], from: 8, to: 12.2, ink: 'rome' },
      { id: 'albinus', path: [[-0.1, 51.5], [1.61, 50.73], [2.35, 48.85], [3.9, 47.3], LUGDUNUM], from: 8.4, to: 12.2, ink: 'rival', dashed: true },
    ],
    marks: [
      { id: 'antioch', at: ANTIOCH, text: 'Niger at Antioch', glyph: 'crown', from: 0.6, to: 7.6 },
      { id: 'byzantium', at: BYZANTIUM, text: 'Byzantium', glyph: 'siege', from: 2, to: 8 },
      { id: 'issus', at: ISSUS, text: 'Issus, 194', glyph: 'battle', from: 5.6 },
      { id: 'lugdunum', at: LUGDUNUM, text: 'Lugdunum, 197', glyph: 'battle', from: 11.6 },
    ],
    lit: [{ target: { region: 'syria' }, from: 0.6, to: 7.6, ink: 'rival', pulse: true }],
    names: 'story',
    captions: [
      say(0.6, 7, 'At Issus, where Alexander beat Darius, his generals defeat the eastern emperor Pescennius Niger in 194.'),
      say(8, 3.9, 'Now he turns west to face Clodius Albinus.'),
    ],
    sources: ['Cassius Dio 75.6-8 and 75.10-14', 'Herodian 3.1-7'],
  }),

  stage('lugdunum', 14.5, {
    into: { kind: 'dip' },
    set: overcast({ ground: { kind: 'mud' }, far: layers(['hills', -320], ['mountains', -1800]), fog: { density: 0.45 }, light: { from: 'left', strength: 0.85 } }),
    camera: { ...dolly({ from: [-4.5, 2.3, 9], to: [-1.2, 2.0, 6.8], look: [[-1, 1.7, -6], [-0.6, 1.6, -6.4]], t1: 14.5, fov: 42 }), keep: [13, 6] },
    cast: [
      // his line giving way on the left, Albinus's men pressing from the right: a last rank still
      // fighting, and the men behind it running for the rear while the first caption says so
      army(LEGION, [-3.2, 0, -9], 6, { kind: 'stand', pose: 'fight', rows: 2, gap: [1.25, 1.5], face: 1, jitter: 0.3, seed: 31 }),
      army(ALBINUS_LEGION, [6, 0, -9.4], 16, { kind: 'stand', pose: 'fight', rows: 2, gap: [1.25, 1.5], face: -1, jitter: 0.3, seed: 32 }),
      { ...army(LEGION, [0, 0, 0], 10, { kind: 'run', rows: 2, gap: [1.4, 1.3], face: -1, seed: 35, to: 7.4, show: keys<number>([0, 1], [6.2, 1], [7.3, 0]) }), at: keys<Vec3>([0, [-7.8, 0, -8]], [7.4, [-14.6, 0, -8], 'linear']) },
      { ...army(LEGION, [0, 0, 0], 20, { kind: 'run', rows: 2, gap: [1.4, 1.6], face: -1, seed: 33, to: 7.4, show: keys<number>([0, 1], [6.2, 1], [7.3, 0]) }), at: keys<Vec3>([0, [-9, 0, -16]], [7.4, [-14, 0, -16], 'linear']) },
      // and the same men coming back at a run once he is on his feet with his sword out
      { ...army(LEGION, [0, 0, 0], 10, { kind: 'run', rows: 2, gap: [1.4, 1.3], face: 1, seed: 36, from: 7.6, show: keys<number>([7.6, 0], [8.6, 1]) }), at: keys<Vec3>([7.6, [-14.5, 0, -8]], [12.6, [-8.2, 0, -8], 'out']) },
      { ...army(LEGION, [0, 0, 0], 20, { kind: 'run', rows: 2, gap: [1.4, 1.6], face: 1, seed: 37, from: 7.6, show: keys<number>([7.6, 0], [8.6, 1]) }), at: keys<Vec3>([7.6, [-18, 0, -16]], [13.4, [-10, 0, -16], 'out']) },
      army(ALBINUS_LEGION, [10, 0, -17], 22, { kind: 'stand', pose: 'stand', rows: 2, gap: [1.4, 1.6], face: -1, seed: 34 }),
      // the horse down, then the emperor on foot, cloak gone, sword up
      fig({ kit: 'horse', v: { colour: 'grey', tack: true }, pose: 'rear' }, [FALL[0] + 1.6, 0, FALL[2] - 0.4], { face: -1, show: keys<number>([0, 1], [5.6, 1], [6.6, 0]), turn: keys<number>([0, 0], [4.6, 0], [6, 24, 'in']) }),
      // up from the fall with his sword drawn (the kit's general draws it in the fight pose)
      fig(SEVERUS_GENERAL, FALL, { face: 1, pose: keys<string>([0, 'kneel'], [7.4, 'fight']), show: keys<number>([0, 0], [5.4, 0], [6.4, 1]) }),
      fig({ kit: 'eagle-standard' }, [FALL[0] - 1.6, 0, FALL[2] - 0.6]),
    ],
    fx: [fx('dust-cloud', [0, 0, -8.8], { width: 16, size: 2.4, amount: 0.45, colour: 'earth', drift: 0.4 }, { from: 4.2, to: 10 })],
    captions: [
      title(0.6, 3.4, 'Lugdunum, February 197'),
      say(1, 6.1, "Two great Roman armies meet. As his line gives way, Severus's horse goes down."),
      say(7.5, 7, 'Dio says he flings off his cloak and rallies his men with sword drawn. Albinus takes his own life.'),
    ],
    still: 10,
    sources: ['Cassius Dio 76.6-7', 'Herodian 3.7'],
  }),

  globe('east', 15.3, {
    chapter: 'Ctesiphon',
    into: { kind: 'dip' },
    year: [k(0, 197), k(6, 198)],
    // the map stays as it was in 193 and Osroene and the north light as they become Roman. the
    // app's 'mesopotamia' is the south of Iraq (Ctesiphon to the Gulf), which Severus never kept;
    // his province is 'mesopotamia-north' (Nisibis, Singara)
    roman: 'five-emperors-193ce',
    shots: [k(0, { at: [39.5, 36.2], d: 0.42 }), k(7, { at: [43, 34.2], d: 0.3 }, 'inOut'), k(15.3, { at: [41.6, 35.4], d: 0.36 }, 'inOut')],
    routes: [{ id: 'euphrates', path: [[38.0, 36.5], [39.4, 35.9], [40.73, 34.75], [42.2, 34.2], [43.6, 33.4], CTESIPHON], from: 1, to: 6.4, ink: 'rome', dashed: true }],
    marks: [
      { id: 'ctesiphon', at: CTESIPHON, text: 'Ctesiphon', glyph: 'siege', from: 5.8 },
      { id: 'hatra', at: HATRA, text: 'Hatra', glyph: 'siege', from: 11 },
      { id: 'nisibis', at: NISIBIS, text: 'Nisibis, the new capital', glyph: 'city', from: 8.8 },
    ],
    lit: [
      { target: { region: 'osroene' }, from: 8.4, ink: 'rome', pulse: true },
      { target: { region: 'mesopotamia-north' }, from: 8.8, ink: 'rome', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 7, 'Severus sends his ships down the Euphrates. Early in 198 his men sack Ctesiphon, the Parthian capital.'),
      say(8, 7, 'Dio puts the number of captives led away at 100,000. Rome makes northern Mesopotamia a province.'),
    ],
    // the still: the new province lit and the second line up (the middle falls between the lines)
    still: 11.6,
    sources: ['Cassius Dio 76.9-12', 'Herodian 3.9'],
  }),

  stage('arch', 9.4, {
    into: { kind: 'fade', dur: 1 },
    set: noon({ ground: { kind: 'stone' }, fog: { density: 0.2 }, light: { from: 'left', strength: 1.1 } }),
    camera: { ...crane({ at: [1.5, 20], y: [1.8, 5.5], look: [[0, 9, -30], [0, 12, -30]], t1: 9.4, fov: [46, 44] }), keep: [30, 28] },
    cast: [
      fig({ kit: 'arch', v: { bays: 3 } }, [0, 0, -34], { h: 23 }),
      fig({ kit: 'curia' }, [-27, 0, -46], { h: 22 }),
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [27, 0, -50], { h: 21 }),
      crowd('crowd-person', [0, 0, -14], 16, { spread: 3.4, seed: 203, cheer: true }),
    ],
    captions: [title(0.6, 3.4, 'The Forum, 203'), say(1, 7, 'You can still see the arch the senate raised for him in the Forum, his Parthian war carved into it.')],
    sources: ['The Arch of Septimius Severus, Roman Forum (CIL 6.1033)', 'Cassius Dio 76.9-12'],
  }),
];
