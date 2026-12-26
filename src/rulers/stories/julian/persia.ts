import { army, aside, fig, fx, globe, k, keys, pushIn, quote, say, stage, title, view } from '../../../stage/dsl';
import type { ArtRef, Scene } from '../../../stage/script';
import { ANTIOCH, CARRHAE, column, CTESIPHON, NISIBIS, people, SAMARRA, sheet, SINGARA } from './look';

/**
 * 363: the march down the Euphrates on the globe, the skirmish on the Tigris in first person (the
 * spear told, never shown), the night in his tent as Ammianus, who was there, tells it, the legend
 * told as legend, and Jovian's peace as the app tells it. the coda is his tomb at Tarsus and the
 * line of Homer on it.
 */

const PERSIANS: ArtRef[] = [{ kit: 'cataphract', seed: 2 }, { kit: 'horse-archer', seed: 3 }, { kit: 'cataphract', seed: 4 }, { kit: 'horse-archer', v: { shot: 'back' }, seed: 5 }];

export const PERSIA: readonly Scene[] = [
  globe('persia', 14.2, {
    chapter: 'Persia',
    year: 363,
    roman: 'julian-361ce',
    shots: [k(0, { at: [38.5, 35.5], d: 0.42 }), k(7, { at: [42.4, 34], d: 0.36 }, 'inOut'), k(14.2, { at: [43.6, 34.3], d: 0.3 }, 'inOut')],
    routes: [
      { id: 'euphrates', path: [ANTIOCH, [37.6, 36.3], CARRHAE, [40.1, 35.2], [40.9, 34.4], [42.4, 33.6], [43.6, 33.2], CTESIPHON], from: 0.8, to: 7, ink: 'rome' },
      { id: 'tigris', path: [CTESIPHON, [44.4, 33.5], [44.0, 33.9], SAMARRA], from: 8.6, to: 12.6, ink: 'rome', dashed: true },
    ],
    marks: [
      { id: 'antioch', at: ANTIOCH, text: 'Antioch', glyph: 'city', from: 0.3 },
      { id: 'ctesiphon', at: CTESIPHON, text: 'Ctesiphon', glyph: 'battle', from: 6.6 },
      { id: 'fleet', at: [44.3, 33.3], glyph: 'ship', from: 8.2 },
      { id: 'samarra', at: SAMARRA, text: 'Samarra', glyph: 'death', from: 12.4 },
    ],
    lit: [{ target: { polity: 'sasanian' }, from: 0.6, ink: 'rival' }],
    names: 'story',
    captions: [
      say(0.6, 6.5, "In 363 he invades Persia with 65,000 men by Zosimus's count. He wins outside Ctesiphon."),
      say(7.5, 6.4, 'The city holds. Julian sets fire to his own fleet and heads north under constant attack.'),
    ],
    // after the last mark, before the next scene starts to arrive
    still: 12.9,
    sources: ['Ammianus Marcellinus 23.2-24.8', 'Zosimus 3.12-29', 'Libanius, Oration 18.212-264'],
  }),

  stage('spear', 12.4, {
    into: { kind: 'dip', dur: 0.8 },
    set: sheet({ ground: { kind: 'dry' }, weather: { kind: 'dust', amount: 0.6 } }),
    // first person at a gallop toward the Persian horse, then the blow: the view lurches and drops
    camera: {
      keys: [
        k(0, view([0, 2.5, 30], [0, 2.3, -10], 50)),
        k(7.2, view([0.2, 2.5, 6], [0.3, 2.3, -30], 50), 'linear'),
        k(8, view([1.0, 2.1, 4.6], [6, 3.6, -28], 52, -18), 'in'),
        k(9.4, view([1.6, 1.2, 4.0], [9, 7, -24], 54, -30), 'out'),
        k(12.4, view([1.6, 1.1, 3.9], [9, 7.6, -24], 54, -31), 'linear'),
      ],
      rig: { kind: 'gallop', amount: 1, hold: [{ kit: 'hold-reins', pose: 'gallop' }] },
      shake: keys<number>([0, 0.15], [7.2, 0.2], [7.6, 0.9], [9.4, 0.2], [12.4, 0]),
      keep: [10, 5],
    },
    cast: [
      army(PERSIANS[0], [-8, 0, -18], 8, { kind: 'gallop', shape: 'line', gap: [3.2, 1], speed: 1.2, dir: [1, 0, 0.1], variants: PERSIANS, seed: 7 }),
      army(PERSIANS[1], [6, 0, -30], 7, { kind: 'gallop', shape: 'line', gap: [3.4, 1], speed: 1.1, dir: [-1, 0, 0.05], face: -1, variants: PERSIANS, seed: 8 }),
      army({ kit: 'guard-late', seed: 3 }, [-6, 0, 12], 6, { kind: 'run', shape: 'scatter', gap: [2, 2], speed: 2, dir: [0, 0, -1], variants: people(4, 70, 'guard-late'), seed: 9 }),
      fig('tree-palm', [-14, 0, -40], { h: 11 }),
      fig('tree-palm', [16, 0, -48], { h: 12, face: -1 }),
    ],
    fx: [
      fx('dust-cloud', [0, 0, -22], { width: 30, size: 3, amount: 0.6, drift: 2 }),
      // the blow, as a white flash and nothing more
      fx('flash', [0, 0, 0], { screen: true, strength: 0.7, decay: 0.7 }, { from: 7.5 }),
    ],
    captions: [
      title(0.6, 3.4, 'Near Samarra, 26 June 363'),
      say(0.8, 5.7, 'An attack on the rearguard brings him galloping out without his breastplate.'),
      say(6.9, 5.1, "A cavalry spear goes through his side. We don't know who threw it."),
    ],
    still: 6,
    sources: ['Ammianus Marcellinus 25.3.1-9', 'Libanius, Oration 18.268-275', 'Zosimus 3.29'],
  }),

  stage('tent', 14.6, {
    into: { kind: 'dip', dur: 1 },
    set: sheet({ sky: { preset: 'night' } }),
    camera: { ...pushIn({ pos: [0.4, 1.6, 8.5], look: [0.2, 1.4, -3], t1: 14.6, by: 0.18, fov: 36 }), keep: [5.2, 3.4] },
    cast: [
      // the sheet has no sky to darken, so night is told the painter's way, with stars over the tent:
      // a low band every screen shows, and a higher one only an upright phone's taller view reaches
      ...[-48, 0, 48].map((x, i) => fig({ kit: 'stars', v: { shape: 'carved' }, seed: 9 + i }, [x, 11.5, -60], { h: 16, flat: true })),
      ...[-18, 18].map((x, i) => fig({ kit: 'stars', v: { shape: 'carved' }, seed: 20 + i }, [x, 28, -60], { h: 12, flat: true })),
      fig({ kit: 'tent', v: { kind: 'command' } }, [0, 0, -9], { h: 6 }),
      fig('couch', [0, 0, -3.4], { h: 1.1 }),
      fig({ kit: 'emperor', v: { dress: 'robe', crown: 'none', beard: 'full', age: 'grown', seat: 'none' }, seed: 6 }, [0.1, 0.62, -3.35], { pose: 'lie' }),
      fig({ kit: 'philosopher', v: { lamp: false }, seed: 2 }, [-1.85, 0, -3.0], { pose: 'sit', face: 1 }),
      fig({ kit: 'philosopher', v: { lamp: false }, seed: 5 }, [1.9, 0, -3.1], { pose: 'sit', face: -1 }),
      fig({ kit: 'lampstand', pose: 'burn', seed: 2 }, [-1.5, 0, -4.2]),
      fig({ kit: 'guard-late', seed: 4 }, [-5.4, 0, -6], { face: 1 }),
      fig({ kit: 'guard-late', seed: 5 }, [5.6, 0, -6.2], { face: -1 }),
    ],
    fx: [fx('glow', [-1.5, 2.1, -4.2], { size: 3.4, colour: 'fire', strength: 0.6, flicker: 0.35 })],
    captions: [
      say(0.8, 6.5, "That night he dies talking about the soul with two philosophers. He's thirty-one."),
      aside(7.6, 6.8, '“You have won, Galilean” comes from legend. Theodoret first records it over eighty years later.'),
    ],
    // inside the aside, not between the two
    still: 10.5,
    sources: ['Ammianus Marcellinus 25.3.15-23', 'Libanius, Oration 18.272-274', 'Theodoret, Church History 3.25'],
  }),

  globe('nisibis', 14.2, {
    chapter: 'After him',
    into: { kind: 'fade', dur: 1 },
    year: 363,
    roman: keys([0, 'julian-361ce'], [5, 'jovian-cession-363ce']),
    shots: [k(0, { at: [43.4, 34.6], d: 0.3 }), k(5.5, { at: [41.4, 36.4], d: 0.28 }, 'inOut'), k(14.2, { at: [40.8, 36.6], d: 0.32 }, 'inOut')],
    routes: [{ id: 'home', path: [SAMARRA, [42.5, 35.5], [41.6, 36.6], NISIBIS, [38.4, 36.8], [36.6, 36.6]], from: 1, to: 9, ink: 'rome', dashed: true }],
    marks: [
      { id: 'nisibis', at: NISIBIS, text: 'Nisibis', glyph: 'city', from: 4 },
      { id: 'singara', at: SINGARA, text: 'Singara', glyph: 'city', from: 4.6 },
    ],
    // what Jovian gave up: Nisibis and Singara ('mesopotamia-north') and the land past the Tigris
    // ('corduene'); Edessa, Carrhae and Amida in 'osroene' stayed Roman
    lit: [
      { target: { region: 'mesopotamia-north' }, from: 5, ink: 'rival', pulse: true },
      { target: { region: 'corduene' }, from: 5, ink: 'rival', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.8, 'The army chooses Jovian. To get home he yields Nisibis and the lands beyond the Tigris.'),
      say(7.8, 6, 'Ammianus watches as Nisibis is emptied. The new border holds over a century.'),
    ],
    still: 10,
    sources: ['Ammianus Marcellinus 25.5-25.9', 'Eutropius 10.17', 'Zosimus 3.30-34'],
  }),

  stage('tarsus', 12.2, {
    into: { kind: 'fade', dur: 1.2 },
    set: sheet({ far: [{ kind: 'hills', z: -800, h: 130, seed: 5 }] }),
    camera: { ...pushIn({ pos: [0, 2.2, 10], look: [0, 2.2, -3], t1: 12.2, by: 0.14, fov: 36 }), keep: [4.6, 4.6] },
    cast: [
      // his tomb outside Tarsus, by the road, and the lines of Homer cut on it
      fig({ kit: 'inscription', v: { kind: 'stone', lines: 4, heading: true } }, [0, 0, -3.4], { h: 2.6 }),
      fig({ kit: 'julian-head', v: { beard: 'long' }, seed: 6 }, [0, 2.7, -3.5], { h: 1.9, flat: true }),
      column(-4.1, -3.3, 4.2, 41),
      column(4.1, -3.3, 4.2, 42),
      fig('tree-cypress', [-8, 0, -8], { h: 8 }),
      fig('tree-cypress', [8.4, 0, -9], { h: 9 }),
    ],
    captions: [
      say(0.8, 5.6, 'Julian lies buried outside Tarsus. Every later emperor is a Christian.'),
      quote(6.8, 4.6, 'Both a good king and a mighty spearman.', 'his epitaph, a line of Homer (Zosimus 3.34.4)'),
    ],
    still: 8,
    sources: ['Zosimus 3.34.4', 'Ammianus Marcellinus 25.9.12-13 and 25.10.5', 'Homer, Iliad 3.179'],
  }),
];

