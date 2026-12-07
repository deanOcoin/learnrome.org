import { fig, fx, globe, k, keys, say, stage, title, view } from '../../../stage/dsl';
import type { Scene, Vec2 } from '../../../stage/script';
import { draft, site } from './look';

/**
 * the road: the two great journeys on the globe, 121 to 125 and 128 to 132, with the Wall drawn
 * along the Tyne and the Solway; the Wall in first person, its plan in your hands as it goes up on
 * the crags; and the Nile, where Antinous drowned in 130 and a city was founded in his name.
 */

const ROME: Vec2 = [12.48, 41.9];
const LUGDUNUM: Vec2 = [4.83, 45.76];
const MOGONTIACUM: Vec2 = [8.27, 49.99];
const LONDINIUM: Vec2 = [-0.12, 51.51];
const EBORACUM: Vec2 = [-1.08, 53.96];
const TARRACO: Vec2 = [1.25, 41.12];
const LUTETIA: Vec2 = [2.35, 48.86];
// where he built a basilica for Plotina on his way to Spain (Historia Augusta, Hadrian 12.2)
const NEMAUSUS: Vec2 = [4.36, 43.84];
const ATHENS: Vec2 = [23.73, 37.97];
const LAMBAESIS: Vec2 = [6.26, 35.49];
const CARTHAGE: Vec2 = [10.32, 36.85];
const EPHESUS: Vec2 = [27.34, 37.94];
const ANTIOCH: Vec2 = [36.16, 36.2];
const GERASA: Vec2 = [35.89, 32.28];
const JERUSALEM: Vec2 = [35.23, 31.78];
const ALEXANDRIA: Vec2 = [29.92, 31.2];
const ANTINOOPOLIS: Vec2 = [30.88, 27.81];
// the Wall from the Tyne to the Solway
const WALL: readonly Vec2[] = [
  [-1.53, 54.99],
  [-1.85, 55.0],
  [-2.14, 55.03],
  [-2.33, 55.01],
  [-2.6, 54.99],
  [-2.93, 54.89],
  [-3.21, 54.95],
];

export const ROAD: readonly Scene[] = [
  globe('travels', 19.6, {
    chapter: 'The road',
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 121], [5, 122], [9.4, 124], [12.2, 128], [15.6, 130]),
    // the still shows every journey drawn
    still: 18,
    roman: 'hadrian-117ce',
    shots: [
      k(0, { at: [8, 47.5], d: 0.95 }),
      k(6.4, { at: [1, 51], d: 0.7 }, 'inOut'),
      k(12.6, { at: [16, 40], d: 1.15 }, 'inOut'),
      k(19.6, { at: [29, 34], d: 0.95 }, 'inOut'),
    ],
    routes: [
      { id: 'north', path: [ROME, LUGDUNUM, MOGONTIACUM, LONDINIUM, EBORACUM, WALL[3]], from: 0.8, to: 5.4, ink: 'rome' },
      { id: 'wall', path: WALL, from: 5.4, to: 7.2, ink: 'accent' },
      { id: 'spain', path: [LONDINIUM, LUTETIA, NEMAUSUS, TARRACO], from: 7.2, to: 9, ink: 'rome' },
      { id: 'greece', path: [TARRACO, [9, 38.6], ATHENS], from: 9, to: 11, ink: 'rome' },
      { id: 'africa', path: [ROME, CARTHAGE, LAMBAESIS], from: 11.6, to: 13.2, ink: 'rome' },
      { id: 'east', path: [ATHENS, EPHESUS, ANTIOCH, GERASA, JERUSALEM, ALEXANDRIA, ANTINOOPOLIS], from: 13.4, to: 17.6, ink: 'rome' },
    ],
    marks: [
      { id: 'wall-line', at: WALL[3], text: "Hadrian's Wall", glyph: 'founding', from: 6.4 },
      { id: 'tarraco', at: TARRACO, text: 'Spain', glyph: 'dot', from: 8.8 },
      { id: 'athens', at: ATHENS, text: 'Athens', glyph: 'city', from: 10.8 },
      { id: 'lambaesis', at: LAMBAESIS, text: 'Africa', glyph: 'dot', from: 13 },
      { id: 'antioch', at: ANTIOCH, text: 'Syria', glyph: 'dot', from: 14.8 },
      { id: 'alexandria', at: ALEXANDRIA, text: 'Egypt', glyph: 'city', from: 16.6 },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.4, 'He spends more than half his reign on the road, and sees nearly every province, Britain to Egypt.'),
      say(7.4, 6.2, 'He marches with the troops, Dio says, bareheaded in the German snow and the Egyptian sun.'),
      say(14, 5.4, 'He eats their bacon and cheese, his biographer adds, and drinks their sour wine.'),
    ],
    sources: ['Cassius Dio 69.9-11', 'Historia Augusta, Hadrian 10-13', "Hadrian's address to the army at Lambaesis (CIL VIII 2532)"],
  }),

  // first person on the crags, the plan in your hands, the Wall going up across the view
  stage('wall', 15.8, {
    into: { kind: 'wipe', dur: 1.2 },
    set: site({
      sky: { preset: 'overcast' },
      ground: { kind: 'grass' },
      far: [
        { kind: 'hills', z: -420, h: 60, seed: 8 },
        { kind: 'hills', z: -1100, h: 150, seed: 2 },
      ],
    }),
    // centred a little right, on the milecastle and the men at work, and a keep box a phone can fill
    camera: { keys: [k(0, view([3, 3, 9], [3, 4.2, -36], 46)), k(15.8, view([3, 3, 7], [3, 4.1, -36], 46), 'inOut')], rig: { kind: 'stand', amount: 0.5, hold: [{ kit: 'hadrian-hold-plan' }] }, keep: [28, 12] },
    cast: [
      fig('hadrians-wall', [-71, 0, -36.4], { h: 14, flat: true }),
      fig('hadrians-wall', [71, 0, -36.6], { h: 14, flat: true }),
      fig({ kit: 'worker', seed: 3 }, [-9, 0, -34.6], { pose: 'work' }),
      fig({ kit: 'worker', seed: 5 }, [-5.8, 0, -34.8], { pose: 'work', face: -1 }),
      fig({ kit: 'worker', seed: 8 }, [12, 0, -34.6], { pose: 'work' }),
      fig({ kit: 'legionary', v: { era: 'empire' } }, [5.4, 0, -34.4], { pose: 'stand', face: -1 }),
      fig({ kit: 'centurion' }, [3.4, 0, -34.2], { pose: 'point' }),
    ],
    fx: [draft('hadrians-wall', [0, 0, -36.5], { h: 14, mode: 'right', dur: 8 })],
    captions: [
      title(0.6, 3.4, 'Britain, 122'),
      say(1.2, 6.6, 'He orders a wall from sea to sea, eighty Roman miles, with a small fort and a gate at every mile.'),
      say(8.4, 6.4, 'Three legions build it in about six years. People pass its gates to be watched and taxed.'),
    ],
    still: 12,
    sources: ['Historia Augusta, Hadrian 11.2', 'RIB 1638 (a milecastle built for Hadrian under the governor Platorius Nepos)', "D. J. Breeze and B. Dobson, Hadrian's Wall (2000)"],
  }),

  stage('nile', 20.2, {
    into: { kind: 'wipe', dur: 1.2 },
    set: site({
      sky: { preset: 'dawn', sun: { az: 30, el: 2 } },
      ground: { kind: 'water' },
      far: [{ kind: 'dunes', z: -500, h: 30, seed: 6 }],
    }),
    camera: { keys: [k(0, view([-2, 2.2, 10], [0, 4, -40], 42)), k(20.2, view([1.5, 2.6, 8], [1, 6.5, -40], 42), 'inOut')], keep: [26, 13] },
    cast: [
      fig('tree-palm', [-24, 0, -46], { h: 13 }),
      fig('tree-palm', [-18, 0, -52], { h: 15, face: -1 }),
      fig('tree-palm', [16, 0, -50], { h: 12 }),
      fig('tree-palm', [26, 0, -58], { h: 14, face: -1 }),
      // the boat drifting empty past the reeds
      fig('boat', [k(0, [-6, 0, -16]), k(20.2, [2.5, 0, -17], 'linear')], { h: 1.8, motion: { kind: 'float', speed: 0.2, amount: 0.15 } }),
      fig('reeds', [-9.5, 0, -12], { h: 1.6, pose: 'sway' }),
      fig('reeds', [8.5, 0, -13], { h: 1.4, pose: 'sway', face: -1 }),
    ],
    fx: [
      // the new city drawn up on the far bank
      draft('temple-greek', [-2, 0, -60], { h: 8, mode: 'right', dur: 4, from: 8 }),
      draft('obelisk', [11, 0, -62], { h: 14, mode: 'up', dur: 3, from: 9.8 }),
      // the new star he sees, set out with the compass as the caption names it
      draft('hadrian-star', [-8, 38, -160], { h: 20, mode: 'radial', from: 14.6, dur: 2.2, ghost: 0 }),
      fx('glow', [-8, 38, -160.5], { size: 10, strength: 0.6, colour: 'snow', flicker: 0.2 }, { from: 16.4 }),
    ],
    captions: [
      title(0.6, 3.4, 'The Nile, October 130'),
      // "whom": without it "the young Greek Hadrian" reads as Hadrian, whom the beard scene calls the little Greek
      say(1.2, 6.7, 'Antinous, the young Greek whom Hadrian loves, drowns in the Nile. Hadrian writes that he fell in.'),
      say(8, 6.2, 'Dio believes it was a sacrifice. On the bank Hadrian founds a city in his name, Antinoopolis.'),
      // Dio 69.11.4: he declared he had seen a star, and gladly believed it was Antinous's soul
      say(14.4, 5.6, "He says he saw a new star, Dio adds, and gladly hears it is the young man's soul."),
    ],
    still: 17.4,
    sources: ['Cassius Dio 69.11', 'Historia Augusta, Hadrian 14.5-7', 'Pausanias 8.9.7-8'],
  }),
];
