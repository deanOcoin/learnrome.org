import { army, fig, globe, k, keys, quote, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene, Vec2 } from '../../../stage/script';
import { carve, tablet, THEO_FRONT } from './look';

/**
 * how he came to rule, and what he did first: Adrianople and the call from Spain on the globe; the
 * edict of 380 read out to a city, its first words cut over the picture; the Goths settled inside
 * the frontier, the march against Maximus, and Milan, where Ambrose is bishop.
 */

const ADRIANOPLE: Vec2 = [26.56, 41.67];
const CONSTANTINOPLE: Vec2 = [28.98, 41.01];
const CAUCA: Vec2 = [-4.52, 41.22];
const SIRMIUM: Vec2 = [19.61, 44.97];
const THESSALONICA: Vec2 = [22.94, 40.64];
const SISCIA: Vec2 = [16.37, 45.48];
const POETOVIO: Vec2 = [15.87, 46.42];
const AQUILEIA: Vec2 = [13.37, 45.77];
const MILAN: Vec2 = [9.19, 45.46];

/** the people hearing the edict, seen from behind, heads and shoulders along the foot of the picture */
const listeners = (n: number, x0: number, z: number, y: number, seed: number) =>
  army('crowd-back', [x0, y, z], n, { kind: 'stand', shape: 'line', gap: [1.05, 0], pose: 'sway', jitter: 0.15, seed, variants: Array.from({ length: 5 }, (_, i): ArtRef => ({ kit: 'crowd-back', seed: seed + i })) });

export const EAST: readonly Scene[] = [
  globe('adrianople', 15, {
    chapter: 'Emperor of the east',
    year: keys([0, 378], [9, 379]),
    roman: 'adrianople-378ce',
    shots: [
      k(0, { at: [26.4, 42.1], d: 0.3 }),
      k(1.6, { at: [26.2, 42.1], d: 0.31 }, 'linear'),
      k(8.6, { at: [10.5, 43.4], d: 0.92 }, 'inOut'),
      k(15, { at: [18.6, 44.6], d: 0.46 }, 'inOut'),
    ],
    routes: [{ id: 'call', path: [CAUCA, [2.2, 41.6], [8.9, 44.4], AQUILEIA, SIRMIUM], from: 8.8, to: 12.6, ink: 'rome' }],
    marks: [
      { id: 'constantinople', at: CONSTANTINOPLE, text: 'Constantinople', glyph: 'city', from: 0.4 },
      { id: 'adrianople', at: ADRIANOPLE, text: 'Adrianople', glyph: 'battle', from: 1 },
      { id: 'cauca', at: CAUCA, text: 'Cauca', glyph: 'dot', from: 8.4 },
      { id: 'sirmium', at: SIRMIUM, text: 'Sirmium', glyph: 'crown', from: 12.4 },
    ],
    lit: [{ target: { region: 'thracia' }, from: 0.8, to: 8.6, ink: 'rival', pulse: true }],
    names: 'story',
    still: 13.2,
    captions: [
      say(0.6, 6.4, 'On 9 August 378 the Goths destroy the eastern army at Adrianople. No one ever finds Emperor Valens.'),
      say(7.4, 6.8, 'In 379 a general from Spain, Theodosius, becomes emperor in the east. Gratian, ruler of the west, picks him.'),
    ],
    sources: ['Ammianus Marcellinus 31.12-13', 'Zosimus 4.24', 'Epitome de Caesaribus 48'],
  }),

  stage('edict', 14.6, {
    still: 11,
    set: tablet(),
    // as the silver dish made for his tenth year shows him: face on under a gable, handing down a document
    camera: { keys: [k(0, { pos: [0.5, 1.9, 3.2], look: [0, 2.15, -10], fov: 40 }), k(14.6, { pos: [0, 1.85, 2.6], look: [0, 2.15, -10], fov: 39 }, 'inOut')], keep: [5.6, 5.4] },
    cast: [
      fig('theodosius-i-kathisma', [0, 0, -10.5], { h: 5.4, flat: true }),
      fig({ ...THEO_FRONT, v: { ...THEO_FRONT.v, holding: 'scroll' } }, [0, 0.25, -10.2], { h: 2.95, pose: 'hold', flat: true }),
      // officials either side, one holding out his hands for it; guards at the ends
      fig({ kit: 'courtier-front', v: { holding: 'codex', tablion: true }, seed: 51 }, [-1.75, 0, -10.0], { h: 2.35, pose: 'hold', flat: true }),
      fig({ kit: 'courtier-front', v: { tablion: true }, seed: 52 }, [1.75, 0, -10.0], { h: 2.35, flat: true, face: -1 }),
      fig({ kit: 'guard-front', v: { chi: true }, seed: 53 }, [-3.2, 0, -10.1], { h: 2.5, flat: true }),
      fig({ kit: 'guard-front', v: { chi: true }, seed: 54 }, [3.2, 0, -10.1], { h: 2.5, flat: true, face: -1 }),
      // the city behind, and its people listening, seen from behind
      fig({ kit: 'wall', v: { kind: 'roman' } }, [-16, 0, -34], { h: 6.5 }),
      fig({ kit: 'wall', v: { kind: 'roman' } }, [16, 0, -34], { h: 6.5 }),
      // at the two sides only, clear of the words in the middle on a wide screen and outside an
      // upright phone's view, where they stood full length under the caption
      listeners(2, -3.85, -6.4, -0.95, 61),
      listeners(2, 3.85, -6.4, -0.95, 66),
      listeners(1, -3.4, -5.1, -1.35, 71),
      listeners(1, 3.4, -5.1, -1.35, 75),
    ],
    // the edict is known by its first two words, cut over the picture as the quote begins
    fx: [carve('CVNCTOS POPVLOS', { from: 7.2, time: 3.6, y: 0.115, size: 0.044 })],
    captions: [
      title(0.6, 3.4, 'Thessalonica, 380'),
      say(1.0, 5.6, "Theodosius is gravely ill when he's baptized. Most emperors wait until they're dying."),
      quote(7.0, 7.2, 'All peoples shall keep the faith the apostle Peter gave the Romans. The rest we judge demented and insane.', 'his edict of 27 February 380 (Theodosian Code 16.1.2)'),
    ],
    sources: ['Theodosian Code 16.1.2 (Cunctos populos)', 'Socrates, Church History 5.6', 'Sozomen, Church History 7.4', 'The Missorium of Theodosius, Madrid (388)'],
  }),

  globe('goths', 17.4, {
    year: keys([0, 382], [7.6, 388]),
    roman: 'foederati-382ce',
    shots: [
      k(0, { at: [25, 43.3], d: 0.36 }),
      k(7.2, { at: [23.4, 43.6], d: 0.42 }, 'inOut'),
      k(13, { at: [15.6, 45.2], d: 0.42 }, 'inOut'),
      k(17.4, { at: [11.2, 45.3], d: 0.34 }, 'inOut'),
    ],
    routes: [
      { id: 'maximus', path: [THESSALONICA, [21.9, 43.32], [20.46, 44.82], SIRMIUM, SISCIA, POETOVIO, [14.51, 46.05], AQUILEIA], from: 8.2, to: 12.8, ink: 'rome' },
      { id: 'to-milan', path: [AQUILEIA, [10.99, 45.44], MILAN], from: 13.4, to: 14.8, ink: 'rome' },
    ],
    marks: [
      { id: 'goths', at: [25.4, 43.4], text: 'Goths, 382', glyph: 'founding', from: 1.4, to: 7.8 },
      { id: 'siscia', at: SISCIA, text: 'Siscia', glyph: 'battle', from: 10.4 },
      { id: 'poetovio', at: POETOVIO, text: 'Poetovio', glyph: 'battle', from: 11.2 },
      { id: 'aquileia', at: AQUILEIA, text: 'Aquileia', glyph: 'death', from: 12.6 },
      { id: 'milan', at: MILAN, text: 'Milan', glyph: 'city', from: 14.4 },
    ],
    lit: [
      { target: { region: 'thracia' }, from: 0.8, to: 7.6, ink: 'rival', pulse: true },
      { target: { region: 'moesia' }, from: 0.8, to: 7.6, ink: 'rival', pulse: true },
    ],
    names: 'story',
    still: 14.8,
    captions: [
      say(0.6, 7, "He can't defeat the Goths. In 382 they settle south of the Danube, keeping their chiefs and owing him troops."),
      say(7.8, 5.6, 'The usurper Magnus Maximus killed Gratian. In 388 Theodosius marches west and defeats him.'),
      say(13.4, 4, 'He stays on in Italy, at Milan, where Ambrose is bishop.'),
    ],
    sources: ['Themistius, Oration 16', 'Pacatus, Panegyric of Theodosius 30-45', 'Zosimus 4.42-47', 'Orosius 7.35.1-5'],
  }),
];
