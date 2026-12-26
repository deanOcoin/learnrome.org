import { afternoon, army, dolly, fig, globe, k, layers, ride, say, stage, title } from '../../../stage/dsl';
import type { Scene, Vec2 } from '../../../stage/script';
import { DOMNA, LEGION, SEVERUS_TOGA } from './look';

/**
 * the family the panel shows, posing for it in Egypt; then the last campaign, in Britain, told
 * from inside the litter the old emperor was carried in through the Caledonian bogs.
 */

const EBORACUM: Vec2 = [-1.08, 53.96];
const CARPOW: Vec2 = [-3.32, 56.36];

export const FAMILY: readonly Scene[] = [
  stage('painter', 15, {
    chapter: 'His family',
    into: { kind: 'fade', dur: 1.2 },
    set: afternoon({ ground: { kind: 'marble' }, far: layers(['dunes', -300]), fog: { density: 0.25 }, light: { from: 'left', strength: 1.05 } }),
    // from the sitters across to the panel on the easel, ending close on it
    camera: { ...dolly({ from: [-1.2, 2.0, 6.4], to: [0.6, 1.8, 3.6], look: [[-0.8, 1.6, -4.5], [0.4, 1.45, -4.2]], t1: 15, fov: [42, 38] }), keep: [6.8, 4] },
    cast: [
      fig({ kit: 'tree-palm', pose: 'sway', seed: 6 }, [-8, 0, -14], { h: 9 }),
      fig({ kit: 'tree-palm', pose: 'sway', seed: 2 }, [9, 0, -16], { h: 10.5 }),
      fig({ kit: 'temple-greek' }, [0, 0, -40], { h: 14 }),
      // the sitters: the emperor, Julia Domna, the boys in front
      fig(SEVERUS_TOGA, [-2.5, 0, -5.4], { face: 1 }),
      fig(DOMNA, [-1.3, 0, -5.2], { face: 1 }),
      fig({ kit: 'child', seed: 188 }, [-2.2, 0, -4.4], { face: 1, h: 1.75 }),
      fig({ kit: 'child', seed: 189 }, [-1.0, 0, -4.2], { face: 1, h: 1.7 }),
      // the painter at his easel, his brush raised
      fig('septimius-severus-easel', [1.5, 0, -4.1]),
      fig({ kit: 'citizen', seed: 27 }, [2.7, 0, -4.4], { face: -1, pose: 'point' }),
    ],
    captions: [
      title(0.6, 3.4, 'Egypt, about 200'),
      // where and when the panel was made is the usual guess from its style and its find, so it says so
      say(1, 6.5, "The family tours Egypt. It's probably here, about this time, that a painter makes the round portrait."),
      say(7.9, 7, 'His wife Julia Domna follows the army. Their sons Caracalla and Geta fight over everything, Herodian says.'),
    ],
    still: 12,
    sources: ['The Severan tondo, probably from Egypt, about 200 (Antikensammlung, Berlin)', 'Cassius Dio 76.13.1-2', 'Herodian 3.10.3-4', 'Coins of Julia Domna as mater castrorum, from 195'],
  }),

  globe('britain', 15.3, {
    chapter: 'Britain',
    into: { kind: 'dip' },
    year: [k(0, 208), k(7, 209)],
    roman: 'severus-193ce',
    shots: [k(0, { at: [3.5, 49.5], d: 0.5 }), k(6, { at: [-1.2, 54.2], d: 0.32 }, 'inOut'), k(15.3, { at: [-2.6, 55.8], d: 0.26 }, 'inOut')],
    routes: [
      { id: 'to-britain', path: [[7.7, 45.1], [4.83, 45.76], [2.35, 48.85], [1.61, 50.73], [0.2, 51.9], EBORACUM], from: 0.8, to: 5.8, ink: 'rome' },
      { id: 'north', path: [EBORACUM, [-2.0, 54.97], [-2.7, 55.6], [-3.3, 55.97], CARPOW, [-3.0, 56.8]], from: 7, to: 13, ink: 'rome' },
    ],
    marks: [
      { id: 'eboracum', at: EBORACUM, text: 'Eboracum', glyph: 'crown', from: 5 },
      { id: 'carpow', at: CARPOW, text: 'The Tay', glyph: 'dot', from: 11.5 },
    ],
    lit: [{ target: { region: 'caledonia' }, from: 7, ink: 'rival', pulse: true }],
    names: 'story',
    captions: [
      say(0.6, 7, "In 208 Severus takes his wife and sons to Britain. He's 63, and gout means he must be carried."),
      say(8, 7, 'The legions head north from York into Caledonia. Herodian says Severus also wants his sons out of Rome.'),
    ],
    // the still: the march north drawn and the second line up
    still: 12,
    sources: ['Cassius Dio 77.11-13 and 77.16.1', 'Herodian 3.14'],
  }),

  // first person: the old emperor in his litter, the curtains drawn back on the mist
  stage('litter', 15.5, {
    into: { kind: 'dip' },
    set: {
      sky: { preset: 'overcast', clouds: 0.8 },
      ground: { kind: 'grass', tint: 'green-earth' },
      far: [
        { kind: 'forest', z: -70, seed: 2 },
        { kind: 'hills', z: -260, h: 60, seed: 4 },
        { kind: 'mountains', z: -1400, h: 500, seed: 6 },
      ],
      fog: { density: 0.48 },
      weather: { kind: 'mist', amount: 0.38 },
      light: { from: 'left', strength: 0.75 },
    },
    camera: { ...ride({ path: [[0, 0, 10], [0.4, 0, -4]], t1: 15.5, rig: 'walk', amount: 0.35, eye: 1.9, ahead: 30, fov: 46, hold: [{ kit: 'septimius-severus-hold', v: { where: 'litter' } }] }), keep: [12, 6] },
    cast: [
      // the column ahead crossing a causeway into the mist
      army(LEGION, [-14, 0, -26], 30, { kind: 'march', rows: 3, gap: [1.35, 1.4], dir: [1, 0, 0], speed: 1.1, face: 1, seed: 208 }),
      army({ kit: 'legionary', v: { shield: 'legion-red', carry: 'vexillum' } }, [-2, 0, -25], 1, { kind: 'march', dir: [1, 0, 0], speed: 1.1, face: 1, seed: 3 }),
      // men felling the forest for the road
      army({ kit: 'worker', seed: 4 }, [7, 0, -16], 4, { kind: 'stand', pose: 'work', shape: 'line', gap: [2.6, 1], face: -1, seed: 9 }),
      fig({ kit: 'tree-pine', seed: 7 }, [12.5, 0, -19], { h: 13 }),
      fig({ kit: 'tree-pine', seed: 11 }, [-10.5, 0, -15], { h: 12 }),
      fig({ kit: 'reeds', pose: 'sway', seed: 2 }, [-4.5, 0, -6], { h: 2.2 }),
      fig({ kit: 'reeds', pose: 'sway', seed: 5 }, [4.5, 0, -7], { h: 2.4 }),
      // the Caledonians up the slope at the forest's edge, watching, never coming down: high enough
      // to stand clear above the column, near enough to show through the mist
      // on a rise of their own, so they stand on ground and not in the air over the legion's heads
      fig({ kit: 'far-hills', seed: 8 }, [-5, 0, -39], { h: 12.5 }),
      army({ kit: 'briton' }, [-5.5, 2.6, -36], 6, { kind: 'stand', pose: 'stand', shape: 'scatter', gap: [2.4, 1.2], face: 1, seed: 210 }),
    ],
    captions: [
      title(0.6, 3.4, 'Caledonia, 209'),
      say(1, 7, 'Look out from his litter. Dio says the legions fell trees, fill in marshes and build bridges across rivers.'),
      say(8.4, 7, 'The Caledonians avoid a pitched battle. Dio puts Roman deaths at 50,000, a figure many think too high.'),
    ],
    still: 9,
    sources: ['Cassius Dio 77.13', 'Herodian 3.14.2-3 and 3.14.10'],
  }),
];
