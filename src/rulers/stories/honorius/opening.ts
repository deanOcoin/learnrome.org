import { crowd, fig, fx, globe, k, keys, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { AQUILEIA, CONSTANTINOPLE, EMONA, GUARD, GUARD2, HEN, HONORIUS, marsh, MILAN, POLLENTIA, RAVENNA, ROMA, STILICHO, VERONA, yard } from './look';

/**
 * the hook, at hen's height in the palace yard at Ravenna, then the boy made emperor in 395, the
 * Goths in Italy, and the court's move behind the marshes in 402.
 */

export const OPENING: readonly Scene[] = [
  stage('roma', 9, {
    chapter: 'A bird called Roma',
    still: 5,
    set: yard({ far: [{ kind: 'city', z: -700, h: 46, seed: 4 }] }),
    // down at the birds' own height: Roma near and large on the left, the emperor beyond her. the
    // keep box is wide enough that a phone held upright still has her tail
    camera: { keys: [k(0, { pos: [-0.2, 0.5, 2.2], look: [0.6, 0.55, -6], fov: 38 }), k(9, { pos: [0.3, 0.55, 1.4], look: [0.8, 0.6, -6], fov: 36 }, 'inOut')], keep: [6.8, 2.4] },
    cast: [
      fig('basilica', [-10, 0, -48], { h: 22 }),
      fig('church', [26, 0, -64], { h: 20, face: -1 }),
      fig('well', [-5.4, 0, -12], { h: 2.2 }),
      fig('tree-cypress', [8.5, 0, -22], { h: 10 }),
      fig({ ...HONORIUS }, [2.6, 0, -8.2], { face: -1, pose: 'point' }),
      crowd(HEN, [2, 0, -6.6], 6, { spread: 1.1, seed: 12, pose: 'peck' }),
      fig(HEN, [-2.6, 0, -5.4], { pose: 'walk', motion: { kind: 'walk', speed: 0.25, dir: [1, 0, 0] } }),
      fig(ROMA, [-0.3, 0, -1.7], { h: 0.88, pose: keys([0, 'stand'], [5.6, 'peck']) }),
    ],
    captions: [title(0.6, 3.2, 'Ravenna, about 410'), say(1.4, 6.6, 'The emperor of the West raises poultry, Procopius tells us. He names one enormous bird Roma.')],
    sources: ['Procopius, Wars 3.2.25-26'],
  }),

  stage('boy', 13.4, {
    chapter: 'A boy of ten',
    set: yard({ ground: { kind: 'marble' }, fog: { density: 0.3 }, sky: { preset: 'afternoon', sun: { az: -50, el: 26 }, clouds: 0.2 } }),
    // a slow step toward the throne, down at a man's chest height
    camera: { keys: [k(0, { pos: [1.4, 1.15, -3.6], look: [0.3, 1.2, -11.5], fov: 38 }), k(13.4, { pos: [0.9, 1.1, -5.4], look: [0.2, 1.15, -11.5], fov: 36 }, 'inOut')], keep: [5, 3] },
    cast: [
      ...[-7.5, -4, 4.4, 8].map((x) => fig('gallery-column', [x, 0, -15.5], { h: 9 })),
      fig('throne', [0, 0, -12.3], { h: 3 }),
      // the boy on the step of a throne made for a grown man, the general beside him
      fig({ ...HONORIUS }, [0.15, 0, -11.3], { h: 1.4 }),
      fig(STILICHO, [1.5, 0, -10.9], { face: -1 }),
      fig({ kit: 'senator', seed: 7 }, [-2.4, 0, -12.2], { face: 1 }),
      fig({ kit: 'senator', v: { age: 'old' }, seed: 8 }, [-3.4, 0, -12.8], { face: 1 }),
      fig(GUARD, [-4.8, 0, -12.8]),
      fig(GUARD2, [-6, 0, -13.4]),
      fig(GUARD, [4.4, 0, -12.8], { face: -1 }),
      fig(GUARD2, [5.6, 0, -13.4], { face: -1 }),
    ],
    fx: [fx('light-shaft', [-6, 13, -12], { angle: 22, length: 20, width: 3.6, strength: 0.45, shafts: 3 })],
    captions: [
      title(0.6, 3.4, 'Milan, January 395'),
      say(1.2, 6.6, 'Theodosius dies. His son Arcadius, seventeen, inherits the East. Honorius inherits the West at ten.'),
      say(8, 5.4, 'The general Stilicho, son of a Vandal officer, governs the West for him.'),
    ],
    sources: ['Zosimus, New History 4.59 and 5.1-4', 'Orosius, Histories 7.36', 'Claudian, On the Third Consulship of Honorius'],
  }),

  globe('italy', 12.6, {
    // the still: Alaric's road drawn, the two battles, the court at Ravenna (the middle of the
    // scene, which it had, is the empty map of 395 as the first line leaves)
    still: 11,
    year: keys([0, 395], [6.6, 401], [8.6, 402]),
    roman: 'theodosius-division-395ce',
    shots: [k(0, { at: [19, 42.5], d: 0.95 }), k(6.4, { at: [13, 44.6], d: 0.42 }, 'inOut'), k(12.6, { at: [11, 44.8], d: 0.3 }, 'inOut')],
    routes: [
      { id: 'alaric-401', path: [[19.8, 41.3], EMONA, AQUILEIA, VERONA, [9.6, 45.3]], from: 6.8, to: 8.8, ink: 'rival' },
      // done before the look's ink transition opens over the middle of the map at about 11.1
      { id: 'court', path: [MILAN, [10.3, 44.9], RAVENNA], from: 9.2, to: 10.4, ink: 'rome', dashed: true },
    ],
    marks: [
      { id: 'milan', at: MILAN, text: 'Milan', glyph: 'crown', from: 0.8 },
      { id: 'constantinople', at: CONSTANTINOPLE, text: 'Constantinople', glyph: 'crown', from: 1.6, to: 6.4 },
      { id: 'pollentia', at: POLLENTIA, text: 'Pollentia, 402', glyph: 'battle', from: 8.6 },
      { id: 'verona', at: VERONA, text: 'Verona, 403', glyph: 'battle', from: 9 },
      { id: 'ravenna', at: RAVENNA, text: 'Ravenna', glyph: 'crown', from: 10.2 },
    ],
    names: 'story',
    captions: [
      say(0.6, 6, "The laws bear both brothers' names. The empire stays one. No one will ever rule it all again."),
      say(7, 5.2, 'Alaric leads his Goths into Italy in 401. Stilicho fights them to a standstill.'),
    ],
    sources: ['Claudian, On the Gothic War and On the Sixth Consulship of Honorius', 'Orosius, Histories 7.37', 'Prosper of Aquitaine, Chronicle 402-403'],
  }),

  stage('ravenna', 9.8, {
    set: marsh({ far: [{ kind: 'walls', z: -130, h: 10, seed: 2 }, { kind: 'sea', z: -1600, seed: 3 }] }),
    // low over the water between the reeds, drifting toward the town
    camera: { keys: [k(0, { pos: [-1.5, 2.9, 6], look: [-6, 6, -140], fov: 36 }), k(9.8, { pos: [1, 1.65, 1.5], look: [2, 6.5, -140], fov: 31 }, 'inOut')] },
    cast: [
      fig('church', [-22, 0, -140], { h: 24 }),
      fig('tower', [2, 0, -137], { h: 26 }),
      fig('church', [24, 0, -146], { h: 20, face: -1 }),
      fig('palace', [56, 0, -156], { h: 24, face: -1 }),
      fig('tree-cypress', [-42, 0, -135], { h: 13 }),
      fig('tree-cypress', [36, 0, -134], { h: 12 }),
      fig('reeds', [-4.2, 0, -3], { h: 3.6, motion: { kind: 'sway', speed: 0.25, amount: 4 } }),
      fig('reeds', [-6.4, 0, -5], { h: 3.2, face: -1, motion: { kind: 'sway', speed: 0.22, amount: 4 } }),
      fig('reeds', [5.4, 0, -4], { h: 3.4, motion: { kind: 'sway', speed: 0.27, amount: 4 } }),
      fig('reeds', [7.8, 0, -6.5], { h: 3, face: -1, motion: { kind: 'sway', speed: 0.24, amount: 4 } }),
      // a narrow channel between the boat and the viewer, still visible on a phone
      fig('reeds', [-2.7, 0, -9], { h: 1.1, pose: 'sway', motion: { kind: 'sway', speed: 0.22, amount: 3 } }),
      fig('reeds', [2.9, 0, -12], { h: 1.4, face: -1, pose: 'sway', motion: { kind: 'sway', speed: 0.29, amount: 3 } }),
      fig('reeds', [-30, 0, -60], { crowd: { n: 8, shape: 'line', gap: [7, 0], seed: 4 }, h: 2.6, motion: { kind: 'sway', speed: 0.2, amount: 3 } }),
      fig('reeds', [34, 0, -80], { crowd: { n: 8, shape: 'line', gap: [8, 0], seed: 6 }, h: 2.6, motion: { kind: 'sway', speed: 0.2, amount: 3 } }),
      fig('boat', keys([0, [-9, 0, -26]], [9.8, [-2.2, 0, -28.6]]), { pose: 'row', h: 2.2, motion: { kind: 'row', speed: 0.45 } }),
      fig('rower', keys([0, [-9.2, 0.2, -26.1]], [9.8, [-2.4, 0.2, -28.7]]), { pose: 'row', h: 2, motion: { kind: 'row', speed: 0.45 } }),
      // a warship of the fleet, near enough to print dark (at 108 m the mist left it a ghost) and
      // inside a phone's narrow view
      fig({ kit: 'liburnian', v: { sail: true } }, [11, 0, -64], { h: 7, face: -1, motion: { kind: 'float', speed: 0.1, amount: 0.2 } }),
      fig('birds', [6, 16, -70], { h: 3, pose: 'fly', motion: { kind: 'float', speed: 0.15, amount: 0.6 } }),
    ],
    fx: [fx('ripples', keys([0, [-9.7, 0, -25.6]], [9.8, [-2.9, 0, -28.2]]), { size: 3, every: 1.6 })],
    captions: [
      say(0.8, 7, 'In 402 the court moves to Ravenna. Think of trying to march an army through those marshes and lagoons.'),
    ],
    sources: ['Procopius, Wars 5.1.16-23 (Ravenna and its marshes)', 'Jordanes, Getica 148-151', 'Sidonius Apollinaris, Letters 1.5 and 1.8'],
  }),
];
