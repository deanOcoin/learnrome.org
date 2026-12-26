import { army, crowd, fig, globe, k, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { COLOGNE, EDESSA, PALMYRA, rock, ROME } from './look';

/**
 * what became of him: the footstool and the flaying as Lactantius tells them, drawn in a book's
 * ink because they are a Christian writer's story and not the king's; the prisoners and Caesar's
 * dam; Gallienus left with an empire in three pieces; and back to the cliff.
 */

export const AFTER: readonly Scene[] = [
  stage('footstool', 15.6, {
    chapter: 'What became of him',
    into: { kind: 'ink', dur: 1.2 },
    // not the king's stone but a Christian's book: the one scene drawn in pen and ink
    style: 'ink',
    set: { sky: { preset: 'afternoon' }, ground: { kind: 'dry' }, fog: { density: 0.2 }, far: [{ kind: 'hills', z: -300, seed: 6 }, { kind: 'mountains', z: -1400, seed: 2 }], light: { from: 'left' } },
    camera: { keys: [k(0, { pos: [0.5, 1.7, 8.6], look: [0.3, 1.6, -2], fov: 40 }), k(15.6, { pos: [0.3, 1.35, 5.4], look: [0.2, 1.3, -2], fov: 40 }, 'inOut')], keep: [4.4, 3.4] },
    cast: [
      fig({ kit: 'tent', v: { kind: 'command' } }, [-9, 0, -16], { h: 6 }),
      army('persian', [-5.4, 0, -4.4], 5, { kind: 'stand', pose: 'stand', shape: 'line', gap: [1.1, 1], face: 1, seed: 11 }),
      army({ kit: 'persian', v: { immortal: true } }, [5.8, 0, -4.2], 4, { kind: 'stand', pose: 'stand', shape: 'line', gap: [1.1, 1], face: -1, seed: 13 }),
      fig('valerian-footstool', [0.2, 0, -1.6]),
    ],
    captions: [
      say(0.8, 7, 'Over fifty years later Lactantius, a Christian, says Shapur stepped on Valerian to mount his horse.'),
      say(8.2, 7, "In his tale of a persecutor punished, Valerian's skin is dyed red after death and hung in a temple."),
    ],
    still: 10,
    sources: ['Lactantius, On the Deaths of the Persecutors 5', 'Eutropius 9.7'],
  }),

  // the prisoners at work on the river at Shushtar
  stage('shushtar', 14, {
    into: { kind: 'ink', dur: 1.2 },
    set: rock({ ground: { kind: 'water' }, far: [{ kind: 'hills', z: -500, seed: 3 }] }),
    camera: { keys: [k(0, { pos: [-4, 2, 16], look: [-3, 3.2, -20], fov: 42 }), k(14, { pos: [4, 2.2, 15], look: [3, 3.3, -20], fov: 42 }, 'inOut')], keep: [14, 10] },
    cast: [
      // the dam-bridge, long and low across the river behind them, arch after arch
      fig({ kit: 'bridge', v: { kind: 'stone' } }, [-40, 0, -42], { h: 10 }),
      fig({ kit: 'bridge', v: { kind: 'stone' } }, [0, 0, -42.05], { h: 10 }),
      fig({ kit: 'bridge', v: { kind: 'stone' } }, [40, 0, -42.1], { h: 10 }),
      // Roman prisoners carrying stone along the bank, a Persian overseer
      army('worker', [-8, 0, -5], 8, { kind: 'walk', shape: 'column', rows: 1, gap: [2.2, 1], speed: 0.5, dir: [1, 0, 0], seed: 21 }),
      army('worker', [-2, 0, -8], 6, { kind: 'stand', pose: 'stand', shape: 'line', gap: [1.6, 1], seed: 24 }),
      fig({ kit: 'persian', seed: 9 }, [6.6, 0, -4.2], { pose: 'point', face: -1 }),
      crowd('worker', [9, 0, -8], 4, { spread: 1.4, seed: 29 }),
      // near the camera: two of them under a load, and a guard with his spear
      fig({ kit: 'worker', seed: 41 }, [-3.2, 0, 4], { pose: 'walk', motion: { kind: 'walk', speed: 0.6, dir: [1, 0, 0] } }),
      fig({ kit: 'worker', seed: 43 }, [-4.6, 0, 4.2], { pose: 'walk', motion: { kind: 'walk', speed: 0.6, dir: [1, 0, 0] } }),
      fig({ kit: 'persian', seed: 12 }, [5.2, 0, 4.6], { pose: 'stand', face: -1 }),
    ],
    captions: [
      say(0.8, 7, "His men march east to forced labor. At Shushtar a dam still bears the name Band-e Qaisar, Caesar's dam."),
      say(8.3, 5, "Valerian dies in captivity. We don't know when or how."),
    ],
    still: 9,
    sources: ['Shapur I, inscription on the Kaaba of Zoroaster (the deportations)', 'al-Tabari, History of the Prophets and Kings (the Shushtar dam)', 'Eutropius 9.7'],
  }),

  // 260 and after: Gallienus alone, Gaul gone its own way, Palmyra holding the east
  globe('broken', 15.5, {
    chapter: 'Gallienus alone',
    into: { kind: 'dip' },
    year: [k(0, 260), k(8, 262)],
    roman: [k(0, 'valerian-260ce'), k(4, 'gallic-empire-260ce')],
    // the last view lands before the still, which reduced motion shows for the whole scene: the
    // one before it has Postumus off the top
    shots: [k(0, { at: [20, 43], d: 1.25 }), k(6, { at: [9, 47], d: 0.8 }, 'inOut'), k(10.5, { at: [30, 39], d: 0.95 }, 'inOut'), k(13.4, { at: [22, 42], d: 1.3 }, 'inOut')],
    // out to the Euphrates, where he fell on Shapur's columns going home, and on up to Edessa: one
    // easy curve, since the dog-leg through the Khabur read as a squiggle at this distance
    routes: [{ id: 'odaenathus', path: [PALMYRA, [39.1, 35.9], EDESSA], from: 8.6, to: 12, ink: 'rome' }],
    marks: [
      { id: 'rome', at: ROME, text: 'Gallienus', glyph: 'crown', from: 0.6 },
      { id: 'cologne', at: COLOGNE, text: 'Postumus', glyph: 'crown', from: 4.2 },
      { id: 'palmyra', at: PALMYRA, text: 'Odaenathus', glyph: 'city', from: 8.4 },
    ],
    names: 'story',
    captions: [
      say(0.6, 7, 'Nobody comes for him. Gallienus fights in the west. Within months the Rhine army names an emperor of its own.'),
      say(8, 7, 'Palmyra holds the east for Gallienus. Ten years later Aurelian has to reunite the empire.'),
    ],
    // once the camera has stood back: all three pieces and their names inside the frame
    still: 13.6,
    sources: ['Zosimus 1.37-40', 'Aurelius Victor, On the Caesars 33', 'Historia Augusta, Gallienus 1-3 (with care)'],
  }),

  // the coda: back to the cliff, as the light goes
  stage('cliff', 9.5, {
    into: { kind: 'dip', dur: 1.2 },
    set: rock({ ground: { kind: 'none' } }),
    camera: {
      keys: [k(0, { pos: [0.9, 1.6, 5.4], look: [0.9, 1.45, -2], fov: 40 }), k(9.5, { pos: [1.4, 7, 44], look: [1.4, 9.5, -60], fov: 44 }, 'inOut')],
      keep: [4.8, 3.6],
    },
    cast: [fig('valerian-cliff', [0, -12, -60], { h: 34, flat: true }), fig('valerian-triumph', [0, 0, -2], { flat: true })],
    captions: [say(0.8, 6.6, "On that cliff you can still see the king on horseback, his hand closed around the emperor's wrist.")],
    still: 3,
    sources: ['The relief of Shapur I at Naqsh-e Rustam (Naqsh-e Rustam 6)'],
  }),
];
