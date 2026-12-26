import { crowd, far, fig, globe, k, keys, pushIn, say, stage } from '../../../stage/dsl';
import type { Scene, Vec2 } from '../../../stage/script';
import { LUCIUS, MARCUS } from './look';

/**
 * 161 to about 170: two emperors at once, the war Lucius's generals win in the east, and what
 * the army brings home with it. the plague is drawn on the globe in plain ink: it is nobody's
 * army, only the empire's own roads.
 */

const ROME: Vec2 = [12.48, 41.9];
const BRUNDISIUM: Vec2 = [17.94, 40.64];
const CORINTH: Vec2 = [22.93, 37.94];
const EPHESUS: Vec2 = [27.34, 37.94];
const ANTIOCH: Vec2 = [36.16, 36.2];
const MELITENE: Vec2 = [38.32, 38.35];
const ARTAXATA: Vec2 = [44.55, 39.95];
const ZEUGMA: Vec2 = [37.86, 37.06];
const DURA: Vec2 = [40.73, 34.75];
const SELEUCIA: Vec2 = [44.52, 33.1];
const ALEXANDRIA: Vec2 = [29.92, 31.2];
const AQUILEIA: Vec2 = [13.37, 45.77];
const CARNUNTUM: Vec2 = [16.87, 48.11];
const LUGDUNUM: Vec2 = [4.83, 45.76];
const COLONIA: Vec2 = [6.96, 50.94];

export const EAST: readonly Scene[] = [
  stage('brothers', 13, {
    chapter: 'Two emperors',
    into: { kind: 'ink', dur: 1.2 },
    set: {
      sky: { preset: 'afternoon', sun: { az: -40, el: 18 }, clouds: 0.3 },
      ground: { kind: 'stone' },
      fog: { density: 0.3 },
      far: [far('city', -700, { h: 80, v: { city: 'rome' }, seed: 4 })],
      light: { from: 'left', strength: 1.1 },
    },
    camera: { ...pushIn({ pos: [0.2, 1.5, 5.4], look: [-0.6, 2.4, -6], t1: 13, by: 0.12, fov: 38 }), keep: [6.2, 3.8] },
    cast: [
      fig('curia', [-16, 0, -46], { h: 22 }),
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [18, 0, -54], { face: -1, h: 24 }),
      // the two of them side by side on the platform, the senate and the guard below
      fig({ kit: 'tribunal', v: { kind: 'stone' } }, [-1.6, 0, -6.3]),
      fig(MARCUS, [-2.3, 1.4, -6.45], { pose: [k(0, 'stand'), k(4.6, 'raise')] }),
      fig(LUCIUS, [-0.9, 1.4, -6.4]),
      crowd('senator', [4.2, 0, -5.4], 9, { spread: 1.25, seed: 23, pose: 'raise' }),
      crowd({ kit: 'legionary', v: { shield: 'imperial-purple' } }, [6.6, 0, -8.6], 7, { spread: 1.4, seed: 24, cheer: true }),
      crowd('crowd-person', [-6.4, 0, -4.6], 6, { spread: 1.3, seed: 25, cheer: true }),
    ],
    captions: [
      say(0.8, 7, 'When Antoninus dies in 161, they offer Marcus the throne. He insists his adoptive brother Lucius share it.'),
      say(8.2, 4.4, 'Now Rome has two emperors, a first in its history.'),
    ],
    still: 8,
    // Boissevain's book 71 is only these first chapters; his 72 runs from 72.3 to the death
    sources: ['Historia Augusta, Marcus 7.5-7', 'Cassius Dio 71.1', 'Eutropius 8.9'],
  }),

  globe('parthia', 10, {
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 161], [3.6, 163], [6.6, 165]),
    roman: 'parthian-war-161ce',
    shots: [k(0, { at: [27, 38.6], d: 0.62 }), k(3.6, { at: [37.2, 37], d: 0.5 }, 'inOut'), k(10, { at: [40.2, 35.8], d: 0.46 }, 'inOut')],
    routes: [
      { id: 'lucius', path: [ROME, BRUNDISIUM, CORINTH, EPHESUS, ANTIOCH], from: 0.6, to: 3.4, ink: 'rome', dashed: true },
      { id: 'armenia', path: [MELITENE, ARTAXATA], from: 3.6, to: 5.2, ink: 'rome' },
      { id: 'euphrates', path: [ANTIOCH, ZEUGMA, DURA, SELEUCIA], from: 5, to: 8.6, ink: 'rome' },
    ],
    marks: [
      { id: 'antioch', at: ANTIOCH, text: 'Antioch', glyph: 'crown', from: 3 },
      { id: 'artaxata', at: ARTAXATA, text: 'Artaxata', glyph: 'battle', from: 5 },
      { id: 'dura', at: DURA, text: 'Dura-Europos', glyph: 'dot', from: 7.2 },
      { id: 'seleucia', at: SELEUCIA, text: 'Seleucia and Ctesiphon', glyph: 'siege', from: 8.4 },
    ],
    lit: [{ target: { polity: 'parthia' }, from: 0.4, ink: 'rival' }],
    names: 'story',
    captions: [say(0.6, 7, 'Parthia attacks first. Lucius stays at Antioch as his generals win and sack the Greek city of Seleucia.')],
    // before the plague's fade begins, with all four places named
    still: 8.6,
    sources: ['Cassius Dio 71.2', 'Historia Augusta, Verus 6-8', 'Lucian, How to Write History', 'Ammianus Marcellinus 23.6.24'],
  }),

  // the globe flies on from the war to the plague (the look's own ink-blot would cross the map)
  globe('plague', 14.8, {
    into: { kind: 'fade', dur: 1 },
    year: keys([0, 166], [6, 168], [11, 170]),
    roman: 'antonine-plague-165ce',
    shots: [k(0, { at: [39, 35], d: 0.5 }), k(5.4, { at: [24, 40.5], d: 1.0 }, 'inOut'), k(14.8, { at: [17.5, 43.5], d: 1.08 }, 'inOut')],
    routes: [
      { id: 'home', path: [SELEUCIA, ANTIOCH, EPHESUS, CORINTH, BRUNDISIUM, ROME], from: 0.8, to: 5.8, ink: 'ink', dashed: true },
      { id: 'egypt', path: [ANTIOCH, ALEXANDRIA], from: 3.2, to: 5.6, ink: 'ink', dashed: true },
      { id: 'danube', path: [ROME, AQUILEIA, CARNUNTUM], from: 6.2, to: 9, ink: 'ink', dashed: true },
      { id: 'rhine', path: [ROME, LUGDUNUM, COLONIA], from: 7, to: 10.4, ink: 'ink', dashed: true },
    ],
    marks: [
      { id: 'seleucia', at: SELEUCIA, text: 'Seleucia', glyph: 'death', from: 0.4 },
      { id: 'alexandria', at: ALEXANDRIA, text: 'Alexandria', glyph: 'death', from: 5.4 },
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'death', from: 5.6 },
      { id: 'aquileia', at: AQUILEIA, text: 'Aquileia', glyph: 'death', from: 8.6 },
    ],
    lit: [
      { target: { region: 'syria' }, from: 2, ink: 'ink', pulse: true },
      { target: { region: 'aegyptus' }, from: 5.4, ink: 'ink', pulse: true },
      { target: { region: 'latium' }, from: 5.8, ink: 'ink', pulse: true },
      { target: { region: 'pannonia' }, from: 8.8, ink: 'ink', pulse: true },
      { target: { region: 'gallia-lugdunensis' }, from: 9.6, ink: 'ink', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 7, "Troops bring home a disease, most likely early smallpox. Marcus's doctor Galen describes the black rash."),
      say(7.8, 6.8, 'It sweeps from Egypt to the Rhine. How many die? Perhaps a few in a hundred, perhaps one in four.'),
    ],
    still: 12,
    sources: ['Galen, Method of Healing 5.12', 'Historia Augusta, Verus 8.1-2', 'Ammianus Marcellinus 23.6.24', 'Kyle Harper, The Fate of Rome (2017)'],
  }),
];
