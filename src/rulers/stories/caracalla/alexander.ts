import { army, dolly, fig, fx, globe, k, keys, say, stage, title, view } from '../../../stage/dsl';
import type { Scene, Vec2 } from '../../../stage/script';
import { CARACALLA, tablet } from './look';

/**
 * 213 to 215: the Alamanni, then the long road east by Alexander's lands on the globe; the
 * "Macedonian" phalanx and the statues; Alexander's tomb in first person, his own cloak in his
 * hands (Herodian 4.8.9); and Alexandria, told with restraint: the soldiers drawn up, the city
 * under smoke, nobody shown dying (Dio 78.22-23).
 */

const ROME: Vec2 = [12.48, 41.9];
const RAETIA: Vec2 = [10.2, 48.9];
const TROY: Vec2 = [26.24, 39.96];
const NICOMEDIA: Vec2 = [29.92, 40.77];
const ANTIOCH: Vec2 = [36.16, 36.2];
const ALEXANDRIA: Vec2 = [29.92, 31.2];

export const ALEXANDER: readonly Scene[] = [
  globe('march', 14, {
    chapter: 'The new Alexander',
    // the whole road east drawn, for a reader who asked for stills
    still: 12.9,
    year: keys<number>([0, 213], [5.6, 214], [10.6, 215]),
    roman: 'citizenship-212ce',
    shots: [k(0, { at: [12, 45.5], d: 0.72 }), k(7, { at: [24, 41], d: 0.8 }, 'inOut'), k(14, { at: [30.5, 35], d: 0.74 }, 'inOut')],
    routes: [
      {
        id: 'east',
        // the Raetian frontier, down the Danube, through Thrace to Troy, the winter at Nicomedia, Antioch, Egypt
        path: [ROME, RAETIA, [16.9, 48.1], [19.6, 45], [24.75, 42.15], TROY, [27.18, 39.13], NICOMEDIA, ANTIOCH, [34.3, 31.3], ALEXANDRIA],
        from: 1.2,
        // in Alexandria before the still, and before the fade into the next scene at 13
        to: 12.6,
        ink: 'rome',
      },
    ],
    marks: [
      { id: 'alamanni', at: RAETIA, text: 'Alamanni', glyph: 'battle', from: 2.2 },
      { id: 'troy', at: TROY, text: 'Troy', glyph: 'dot', from: 8.0 },
      { id: 'antioch', at: ANTIOCH, text: 'Antioch', glyph: 'city', from: 10.6 },
      { id: 'alexandria', at: ALEXANDRIA, text: 'Alexandria', glyph: 'city', from: 12.2 },
    ],
    names: 'story',
    captions: [
      say(0.6, 6, 'We first hear of the Alamanni in 213. Caracalla fights them beyond the upper Danube.'),
      say(7.2, 6.2, "He follows Alexander's route east, through Thrace and Troy to Syria and Egypt."),
    ],
    sources: ['Cassius Dio 78.13.3-6, 78.16.7 and 78.18-20', 'Herodian 4.7-8'],
  }),

  stage('phalanx', 14, {
    still: 10.4,
    set: tablet({ far: [{ kind: 'hills', z: -600, h: 40, seed: 2 }] }),
    // along the phalanx as it marches past him, then on to one of his portraits
    camera: { ...dolly({ from: [2, 1.6, 4.6], to: [-1.2, 1.6, 4], look: [[1.6, 3.0, -12], [-1.6, 2.4, -10]], t1: 14, fov: 42 }), keep: [9, 6.4] },
    cast: [
      // the phalanx marching past with the long pikes up
      army('phalangite', [2.6, 0, -11.5], 16, { kind: 'march', rows: 2, gap: [1.1, 1.4], speed: 0.45, seed: 71 }),
      // the emperor watching his Macedonians go by
      fig(CARACALLA, [-0.9, 0, -5.4], { pose: keys<string>([0, 'stand'], [2.6, 'point'], [6.6, 'stand']) }),
      // and the portrait, half Alexander and half him, on its pillar
      fig('caracalla-two-faces', [-3, 0, -7.6], { flat: true, h: 3.6 }),
    ],
    captions: [
      say(0.8, 6.6, "He recruits 16,000 Macedonians for a phalanx, Dio says, and arms them with long pikes like Alexander's."),
      say(7.8, 5.8, 'Herodian describes portraits with a single face, Alexander on one side, Caracalla on the other.'),
    ],
    sources: ['Cassius Dio 78.7.1-2', 'Herodian 4.8.1-3'],
  }),

  stage('tomb', 14.4, {
    into: { kind: 'fade', dur: 1.2 },
    still: 7,
    set: tablet({ sky: { preset: 'interior' } }),
    // first person, standing over the coffin with the cloak he has just unpinned in his hands
    camera: {
      keys: [k(0, view([0, 1.72, 4.6], [0, 1.05, -1.2], 46)), k(14.4, view([0, 1.66, 3.3], [0, 0.95, -1.2], 46), 'inOut')],
      rig: { kind: 'stand', amount: 0.5, hold: [{ kit: 'caracalla-hold-cloak', pose: 'still' }] },
      // the coffin's width: a phone held upright sees it whole and close, the lamps are for wider screens
      keep: [3.9, 2.6],
    },
    cast: [
      fig('caracalla-sarcophagus', [0, 0, -1.2]),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [-2.5, 0, -1.6], { pose: 'burn' }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [2.5, 0, -1.6], { pose: 'burn' }),
    ],
    captions: [
      title(0.6, 3.2, 'Alexandria, 215'),
      // short enough for three lines in first person on an upright phone
      say(1.0, 6.6, "On Alexander's tomb, Herodian says, he lays his purple cloak, his rings and his belt."),
      say(8.0, 6, 'The Alexandrians joke about him and his brother. They laugh at the way he plays Alexander.'),
    ],
    sources: ['Herodian 4.8.6-9 and 4.9.2-3', 'Cassius Dio 76.13.2 and 78.22.1'],
  }),

  stage('alexandria', 13.6, {
    into: { kind: 'dip', dur: 1.2 },
    still: 7,
    set: tablet({ far: [{ kind: 'city', z: -420, h: 46, v: { city: 'alexandria' }, seed: 4 }] }),
    camera: { ...dolly({ from: [-1, 1.7, 1.5], to: [1, 1.9, 0.6], look: [[0, 5, -40], [0.6, 5.4, -40]], t1: 13.6, fov: 42 }), keep: [15, 9] },
    cast: [
      fig({ kit: 'pharos' }, [26, 0, -150], { h: 46, face: -1 }),
      // the army drawn up before the city, its back to us
      army({ kit: 'legionary', v: { shield: 'legion-red' } }, [0, 0, -16], 30, { kind: 'stand', rows: 3, gap: [1.3, 1.6], pose: 'stand', seed: 81 }),
      fig('eagle-standard', [-3.2, 0, -14.2]),
      fig('vexillum', [4.4, 0, -14.4], { motion: { kind: 'sway', speed: 0.3, amount: 3 } }),
    ],
    fx: [
      fx('smoke', [-30, 10, -160], { size: 14, height: 90, rise: 1.6, wind: 2, amount: 0.4 }),
      fx('smoke', [14, 10, -170], { size: 12, height: 80, rise: 1.4, wind: 2, amount: 0.35 }),
    ],
    captions: [
      say(0.8, 6.6, 'He sends his soldiers against the city. So many people die that Dio refuses to give a number.'),
      say(7.8, 5.6, 'The count hardly matters, Caracalla writes to the senate, since they all deserved it.'),
    ],
    sources: ['Cassius Dio 78.22.1-78.23.3', 'Herodian 4.9.4-8'],
  }),
];

