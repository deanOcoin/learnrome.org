import { army, crowd, fig, fx, globe, k, keys, say, stage, title, view } from '../../../stage/dsl';
import type { Scene, Vec2, Vec3 } from '../../../stage/script';
import { CLEAR } from './opening';
import { JANISSARY, people, SULTAN } from './look';

/**
 * 1452 and the winter after: Mehmed's fortress on the Bosporus, Orban's gun (offered first to
 * the emperor, who could not pay for it) tried at Edirne, and on the globe the gun, the army and
 * the fleet closing on the city in the spring of 1453.
 */

const CITY: Vec2 = [28.95, 41.01];
const EDIRNE: Vec2 = [26.56, 41.68];
const HISAR: Vec2 = [29.056, 41.085];
const GALLIPOLI: Vec2 = [26.67, 40.41];

export const NOOSE: readonly Scene[] = [
  stage('fortress', 15, {
    chapter: 'The throat-cutter',
    into: { kind: 'dip', dur: 1 },
    still: 10.9,
    set: {
      sky: { preset: 'afternoon', sun: { az: 58, el: 12 }, clouds: 0.35 },
      // seen from the Asian side: the strait, the fortress on the European shore and the hills of Thrace beyond
      ground: { kind: 'water' },
      fog: { density: 0.3 },
      far: [
        { kind: 'hills', z: -900, h: 60, seed: 4 },
        { kind: 'hills', z: -2600, h: 160, seed: 9 },
      ],
      light: { from: 'right', strength: 1.05 },
    },
    // the fortress and the ship it stops, both inside a phone's frame
    camera: {
      keys: [
        k(0, view([10, 12, 40], [-18, 30, -420], 36)),
        k(9.6, view([13, 22, 20], [-9, 24, -420], 30), 'inOut'),
        k(15, view([14, 26, 12], [0, 20, -420], 28), 'inOut'),
      ],
      keep: [260, 80],
    },
    cast: [
      // the shore's hills behind it to either side, each strip's end hidden behind its mass
      fig({ kit: 'far-hills', seed: 14 }, [-180, 0, -470], { h: 50 }),
      fig({ kit: 'far-hills', seed: 15 }, [200, 0, -480], { h: 40 }),
      // (the drawing's foot at the left stands where it always did, at x -113.5)
      fig('constantine-xi-fortress', [-22.5, 0, -420], { h: 70 }),
      // a merchant ship running down the strait toward the city, and the sultan's galleys by the shore
      fig({ kit: 'merchant', seed: 3 }, keys<Vec3>([0, [70, 0, -240]], [10.6, [44, 0, -247]], [15, [39, 0, -249], 'out']), { h: 16, face: -1, motion: { kind: 'float', speed: 0.12, amount: 0.3 } }),
      fig({ kit: 'galley-ottoman', seed: 2 }, [-110, 0, -360], { h: 12, motion: { kind: 'float', speed: 0.1, amount: 0.2 } }),
      fig({ kit: 'galley-ottoman', seed: 5 }, [-150, 0, -380], { h: 11, face: -1, motion: { kind: 'float', speed: 0.1, amount: 0.2 } }),
    ],
    fx: [
      // a warning shot from the shore battery, and its splash ahead of the ship
      fx('flash', [-22, 6, -410], { size: 26, strength: 1.1, decay: 0.5, colour: 'flame' }, { from: 9.6 }),
      fx('smoke', [-22, 6, -410], { size: 6, rise: 1.2, wind: 2, amount: 0.6, height: 40 }, { from: 9.6 }),
      fx('splash', [30, 0, -235], { size: 8, drops: 50 }, { from: 10.6 }),
      fx('ripples', [30, 0, -235], { size: 18, every: 1.3 }, { from: 10.7 }),
    ],
    captions: [
      title(0.8, 3.6, 'The Bosporus, 1452'),
      say(1.4, 6.8, 'Mehmed II, the new sultan, is twenty. In four and a half months his fortress rises on the Bosporus.'),
      say(8.5, 6.4, 'The Turks call it Boğazkesen, the throat-cutter. Its guns can stop any ship sailing for the city.'),
    ],
    sources: ['Kritoboulos, History of Mehmed the Conqueror 1', 'Doukas, History (the fortress of 1452)', 'Nicolò Barbaro, Diary of the Siege of Constantinople (November 1452)'],
  }),

  stage('orban', 16, {
    into: { kind: 'dip', dur: 1 },
    // the moment of the shot
    still: 10.15,
    set: {
      sky: { preset: 'dusk', sun: { az: -24, el: 2 }, clouds: 0.45 },
      ground: { kind: 'snow' },
      fog: { density: 0.36 },
      far: [
        { kind: 'city', z: -900, h: 50, v: { city: 'generic' }, seed: 8 },
        { kind: 'hills', z: -2200, h: 120, seed: 3 },
      ],
      light: { from: 'left', strength: 1 },
    },
    camera: { keys: [k(0, view([-9, 1.7, 13], [-0.5, 2.6, -30], 38)), k(16, view([-5, 1.6, 9], [1.5, 2.8, -30], 38), 'inOut')], keep: [30, 9] },
    cast: [
      // the great gun on its timber bed, aimed off to the right; the sultan and his men watching
      fig('bombard', [1.5, 0, -14], { h: 4 }),
      fig(SULTAN, [-6.6, 0, -11], { pose: keys<string>([0, 'stand'], [11.6, 'point']) }),
      army(JANISSARY, [-10.4, 0, -13], 6, { kind: 'stand', rows: 2, gap: [1.3, 1.4], pose: 'stand', seed: 6 }),
      fig({ kit: 'worker', v: { tool: 'none' }, seed: 3 }, [9.4, 0, -12.6], { pose: 'stand', face: -1 }),
      fig({ kit: 'worker', seed: 5 }, [10.8, 0, -13.4], { pose: 'stand', face: -1 }),
      crowd('crowd-person', [-2, 0, -24], 22, { spread: 1.6, seed: 61, variants: people(8, 60) }),
      fig({ kit: 'tent', seed: 3 }, [-22, 0, -40], { h: 6 }),
      fig('banner', [-20, 6, -40], { pose: 'fly', h: 5 }),
    ],
    fx: [
      // the trial shot: a short flash at the muzzle (a big one reads as a second sun), and a bank of
      // smoke rolling out ahead of it
      // (the drawing's mouth is 0.8 of its half-width right of its middle, 0.29 of its height up)
      fx('flash', [5, 1.2, -14], { size: 4.5, strength: 1.5, decay: 0.45, colour: 'flame' }, { from: 10 }),
      fx('smoke', [5.6, 1.2, -14], { size: 4, rise: 0.7, wind: 3.5, amount: 1, height: 16 }, { from: 10 }),
      fx('smoke', [9, 1, -14.5], { size: 5, rise: 0.4, wind: 2.5, amount: 0.9, height: 10 }, { from: 10.15 }),
      fx('dust-cloud', [1.5, 0, -14], { width: 14, size: 1.6, amount: 0.45, colour: 'snow', drift: 1 }, { from: 10.2 }),
    ],
    captions: [
      title(0.8, 3.6, 'Edirne, early 1453'),
      say(1.4, 6.4, "Orban offers to cast cannon for Constantine. The emperor can't pay the gunmaker's price."),
      say(8.4, 7, 'Orban goes to Mehmed. At a test firing in Edirne, Doukas says, his great gun hurls a stone a mile.'),
    ],
    sources: ['Doukas, History (Orban and the great gun)', 'Kritoboulos, History of Mehmed the Conqueror 1', 'Laonikos Chalkokondyles, Histories 8'],
  }),

  globe('noose', 16.5, {
    into: { kind: 'fade', dur: 1.2 },
    // both routes drawn, the city marked under siege
    still: 14,
    year: keys<number>([0, 1452], [7, 1453]),
    roman: CLEAR,
    shots: [k(0, { at: [27.7, 41.25], d: 0.16 }), k(16.5, { at: [28.15, 41.05], d: 0.09 }, 'inOut')],
    routes: [
      { id: 'gun', path: [EDIRNE, [27.3, 41.45], [27.9, 41.25], [28.5, 41.08], [28.91, 41.02]], from: 1.6, to: 7.6, ink: 'rival' },
      { id: 'fleet', path: [GALLIPOLI, [27.4, 40.7], [28.3, 40.9], [28.98, 40.99], [29.02, 41.04]], from: 8.4, to: 13.6, ink: 'rival', dashed: true },
    ],
    marks: [
      { id: 'edirne', at: EDIRNE, text: 'Edirne', glyph: 'city', from: 0.6 },
      { id: 'hisar', at: HISAR, text: 'Rumeli Hisarı', glyph: 'dot', from: 1.2 },
      { id: 'gallipoli', at: GALLIPOLI, text: 'Gallipoli', glyph: 'ship', from: 8 },
      { id: 'city', at: CITY, text: 'Constantinople', glyph: 'siege', from: 7.6 },
    ],
    names: 'story',
    captions: [
      say(0.8, 6.6, 'From Edirne sixty oxen pull the gun, Doukas says. Hundreds of men keep it steady on the road.'),
      say(8, 7, 'From Gallipoli the fleet sails up in April 1453. The army makes camp outside the land walls.'),
    ],
    sources: ['Doukas, History (the gun brought from Edirne)', 'Nicolò Barbaro, Diary of the Siege of Constantinople (2-12 April 1453)', 'Kritoboulos, History of Mehmed the Conqueror 1'],
  }),
];
