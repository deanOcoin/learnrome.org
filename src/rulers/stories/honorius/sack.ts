import { army, dolly, fig, fx, globe, k, keys, ride, say, stage, title } from '../../../stage/dsl';
import type { Scene, SetSpec } from '../../../stage/script';
import { AQUILEIA, EMONA, GOTHS, PORTUS, RAVENNA, ROME } from './look';

/**
 * 408 to 410: the massacre that sent Stilicho's soldiers to Alaric, the three sieges on the globe,
 * the Salarian Gate in first person on 24 August, and the three days, told as the
 * app tells them: plunder and fire, but the churches spared and the city still standing.
 */

// late light as a print shows it: a pale sky low down with the stars coming out, the walls black
// against it, so the fires (the one red) stand out
const DUSK: SetSpec = {
  sky: { preset: 'dusk', sun: { az: 4, el: -1 }, moon: { az: -26, el: 24, phase: 0.9 }, stars: 0.8, clouds: 0.2 },
  ground: { kind: 'stone' },
  fog: { density: 0.3 },
  light: { from: 'right', strength: 0.8 },
};

export const SACK: readonly Scene[] = [
  globe('sieges', 19.6, {
    chapter: 'Three sieges',
    year: keys([0, 408], [14.8, 409]),
    roman: keys([0, 'rhine-crossing-406ce'], [14.8, 'vandals-spain-409ce']),
    shots: [k(0, { at: [12.4, 44.6], d: 0.36 }), k(7.4, { at: [12.2, 43.6], d: 0.3 }, 'inOut'), k(19.6, { at: [12.4, 42.1], d: 0.17 }, 'inOut')],
    routes: [
      { id: 'alaric-408', path: [EMONA, AQUILEIA, [10.02, 45.13], [11.34, 44.49], [12.57, 44.06], [13.5, 43.3], [13.1, 42.4], ROME], from: 2.2, to: 7.6, ink: 'rival' },
    ],
    marks: [
      { id: 'ravenna', at: RAVENNA, text: 'Ravenna', glyph: 'crown', from: 0.5 },
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'siege', from: 7.4 },
      { id: 'portus', at: PORTUS, text: 'Portus', glyph: 'dot', from: 15.4 },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.8, "Roman soldiers kill the families of the army's barbarian troops. Thirty thousand join Alaric, Zosimus says."),
      say(7.8, 6.8, 'Alaric starves Rome. The senate buys him off with gold, silver, silk, and three thousand pounds of pepper.'),
      say(15, 4.6, 'In 409 he is back, and makes the senate crown his own emperor, Attalus.'),
    ],
    sources: ['Zosimus, New History 5.35-42 and 6.6-12', 'Olympiodorus, in Photius, Library 80', 'Sozomen, Church History 9.6-8'],
  }),

  stage('gate', 14, {
    // first person in the street inside the gate, a torch in your hand. the sources disagree on how
    // the gate was opened and when, so the words leave the hour out and the print is a dusk
    still: 12,
    set: DUSK,
    camera: ride({ path: [[1.6, 0, -2.5], [1.2, 0, -10]], t1: 14, rig: 'walk', amount: 0.5, eye: 1.7, ahead: 30, fov: 46, hold: [{ kit: 'hold-torch', pose: 'flicker' }] }),
    cast: [
      fig({ kit: 'wall', v: { kind: 'roman' } }, [-19.5, 0, -32.4], { h: 10.5, flat: true }),
      fig({ kit: 'wall', v: { kind: 'roman' } }, [19.5, 0, -32.4], { h: 10.5, flat: true }),
      fig('gate', [0, 0, -32], { h: 15, flat: true }),
      // the gate's own doors, opening on the torchlight outside
      fig({ kit: 'door', v: { material: 'wood', lit: true } }, [0, 0, -31.9], { pose: keys([0, 'shut'], [4.2, 'ajar'], [5.4, 'open']), h: 5.1, flat: true }),
      fig('insula', [-15, 0, -12], { h: 15, face: 1 }),
      fig('insula', [16, 0, -14], { h: 16, face: -1 }),
      // they come in through the arch with their torches and fill the street
      army(GOTHS[0], [0, 0, -32.4], 18, { kind: 'walk', rows: 6, gap: [1.3, 1.7], speed: 1.5, dir: [0, 0, 1], variants: GOTHS, seed: 61, from: 5.4, jitter: 0.3 }),
      // their torches, carried along with them at their pace: drawn fire, so they print red
      ...([[-1.3, 0], [1.4, 0.8], [0.1, 2.2], [-0.6, 3.6], [1.0, 5]] as const).map(([x, dz], i) =>
        fig({ kit: 'torch', seed: i + 1 }, keys([5.4, [x, 0.9, -32.4 - dz]], [14, [x, 0.9, -32.4 - dz + 1.5 * 8.6], 'linear']), { pose: 'burn', h: 2.6, from: 5.4 + dz * 0.2 }),
      ),
    ],
    fx: [
      // the gate's arch fills with torchlight as it opens
      fx('glow', [0, 2.2, -32.2], { size: 6.5, strength: 1.6, colour: 'fire', flicker: 0.4 }, { from: 4 }),
    ],
    captions: [
      title(0.6, 3.6, 'Rome, 24 August 410'),
      say(1.2, 6.4, 'In the third siege someone opens the Salarian Gate to the Goths. The sources disagree on who.'),
      say(8.2, 5.4, 'For the first time in eight hundred years, a foreign enemy is inside Rome.'),
    ],
    sources: ['Procopius, Wars 3.2.14-27', 'Sozomen, Church History 9.9-10', 'Jerome, Letter 127.12', 'Orosius, Histories 7.39'],
  }),

  stage('three-days', 13, {
    // by day, under the smoke: the three days, not the hour they came in
    still: 9.4,
    set: { sky: { preset: 'overcast', clouds: 0.6 }, ground: { kind: 'stone' }, fog: { density: 0.32 }, weather: { kind: 'embers', amount: 0.4 }, far: [{ kind: 'city', z: -420, h: 54, v: { city: 'rome' }, seed: 3 }], light: { from: 'left', strength: 0.9 } },
    camera: { ...dolly({ from: [-1.8, 1.6, 2.6], to: [0.8, 1.7, 1], look: [[-1.6, 3, -24], [3.4, 2.6, -24]], t1: 13, fov: 44 }), keep: [16, 7] },
    cast: [
      // a church's open door on the right: the people of the city going in, safe. their seeds are
      // chosen for plain cloth: a woman's mantle in the accent prints red here, and three of them in
      // the dark doorway read as fire inside the church
      fig('church', [12, 0, -32], { h: 12.5, face: -1 }),
      fig({ kit: 'door', v: { material: 'bronze' } }, [6.6, 0, -26.4], { pose: 'open', h: 4.6, flat: true }),
      army({ kit: 'crowd-person' }, [4.2, 0, -14], 12, { kind: 'walk', shape: 'column', rows: 6, gap: [1.1, 1.2], speed: 0.6, dir: [0.18, 0, -1], seed: 71, jitter: 0.4, variants: [{ kit: 'crowd-person', seed: 4 }, { kit: 'citizen', v: { woman: true }, seed: 3 }, { kit: 'crowd-person', seed: 6 }, 'monk'] }),
      fig({ kit: 'bishop', seed: 2 }, [7.8, 0, -25.4], { face: -1, pose: 'raise' }),
      // the Goths pass the other way with their plunder
      army(GOTHS[0], [1.6, 0, -12.6], 7, { kind: 'walk', rows: 2, gap: [1.7, 1.4], speed: 0.4, dir: [-1, 0, 0.05], face: -1, variants: GOTHS, seed: 72 }),
      fig({ kit: 'cart' }, keys([0, [0.4, 0, -10.5]], [13, [-6, 0, -10]]), { pose: 'roll', face: -1 }),
      fig({ kit: 'chest', v: { open: true } }, keys([0, [0.7, 0.9, -10.5]], [13, [-5.7, 0.9, -10]]), { face: -1 }),
      fig({ kit: 'statue', v: { kind: 'god' } }, [-1.4, 0, -21], { h: 4.4, pose: 'topple', turn: 64 }),
      // the houses by the gate burning beyond
      fig('insula', [-13, 0, -36], { h: 11 }),
      fig('insula', [-25, 0, -46], { h: 13, face: -1 }),
      fig('honorius-flames', [-13, 10.4, -35.8], { pose: 'burn', h: 5.4 }),
      fig('honorius-flames', [-25.4, 12.3, -45.8], { pose: 'burn', h: 6.4, face: -1 }),
      fig('honorius-flames', [-6, 0, -30], { pose: 'burn', h: 3 }),
    ],
    fx: [

      fx('smoke', [-18, 16, -40], { size: 6, height: 60, rise: 2, wind: 1.6, amount: 0.5, colour: 'ash' }),
    ],
    captions: [
      say(0.8, 5.6, 'For three days the Goths plunder the city, and houses burn near the Salarian Gate.'),
      say(6.6, 6.2, 'They are Christians. Those who shelter in the churches of Peter and Paul are spared, Orosius says.'),
    ],
    sources: ['Orosius, Histories 7.39', 'Augustine, City of God 1.1-7', 'Procopius, Wars 3.2.24', 'Marcellinus Comes, Chronicle 410'],
  }),
];
