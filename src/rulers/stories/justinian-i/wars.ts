import { fig, globe, k, keys, say, stage, view } from '../../../stage/dsl';
import type { Scene, Vec2 } from '../../../stage/script';
import { green, wall } from './look';

/**
 * Belisarius's wars as the app tells them (justinian-527ce): Africa in a single season, 533 to
 * 534, with Gelimer's three requests from his mountain; then Italy, quick at first and then nearly
 * twenty years of war, Roman again in 554 and in ruins. Rome's lands stay as they stood before
 * him until each war is won, the lands being fought for lit as they fall.
 */

const CONSTANTINOPLE: Vec2 = [28.98, 41.01];
const METHONE: Vec2 = [21.7, 36.82];
const CAUCANA: Vec2 = [14.53, 36.78];
const CAPUT_VADA: Vec2 = [11.15, 35.24];
const HADRUMETUM: Vec2 = [10.64, 35.83];
const AD_DECIMUM: Vec2 = [10.22, 36.76];
const CARTHAGE: Vec2 = [10.32, 36.85];
const TRICAMARUM: Vec2 = [9.98, 36.92];
const PAPUA: Vec2 = [7.55, 36.95];
const SYRACUSE: Vec2 = [15.29, 37.08];
const RHEGIUM: Vec2 = [15.65, 38.11];
const NAPLES: Vec2 = [14.25, 40.85];
const ROME: Vec2 = [12.48, 41.9];
const RAVENNA: Vec2 = [12.2, 44.42];
const SALONA: Vec2 = [16.48, 43.54];
const BUSTA_GALLORUM: Vec2 = [12.78, 43.23];

const ITALY = ['venetia', 'apulia', 'lucania-bruttium', 'magna-graecia', 'samnium', 'etruria', 'umbria', 'picenum', 'liguria'];

/**
 * the three men who carry up the loaf, the sponge and the lyre in a line toward the king, each held
 * up in both hands against the gold, where it reads
 */
function bearers() {
  const one = (x: number, z: number, seed: number, helmet: 'none' | 'ridge', thing: { kit: string; v?: Record<string, string>; h: number }) => [
    fig({ kit: 'soldier-front', v: { helmet, carry: 'none', shield: false }, seed }, [x, 0, z], { pose: 'raise', flat: true }),
    // the hands of the raised pose are 1.6 m up: the gift sits on them
    fig({ kit: thing.kit, ...(thing.v ? { v: thing.v } : {}) }, [x, 1.6, z + 0.05], { h: thing.h, flat: true }),
  ];
  return [
    ...one(-2.05, -8.62, 73, 'none', { kit: 'justinian-i-gift', v: { item: 'loaf' }, h: 0.46 }),
    ...one(-1.33, -8.55, 72, 'ridge', { kit: 'justinian-i-gift', v: { item: 'sponge' }, h: 0.46 }),
    ...one(-0.6, -8.5, 71, 'none', { kit: 'lyre', h: 0.86 }),
  ];
}

export const WARS: readonly Scene[] = [
  globe('africa', 20, {
    chapter: 'Africa and Italy',
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 533], [15, 534]),
    roman: 'nepos-480ce',
    shots: [k(0, { at: [22, 38.5], d: 0.62 }), k(6, { at: [16, 36.6], d: 0.5 }, 'inOut'), k(20, { at: [10.4, 36.3], d: 0.3 }, 'inOut')],
    // by sea the whole way, as Procopius sails it (Wars 3.12-14): out through the Hellespont, round
    // Malea and Taenarum to Methone. straight lines from the Aegean crossed the Troad and the Peloponnese
    routes: [{ id: 'fleet', path: [CONSTANTINOPLE, [26.7, 40.42], [26.2, 40.05], [24.65, 38.06], [23.3, 36.3], [23.0, 36.05], [22.45, 36.25], METHONE, CAUCANA, CAPUT_VADA, HADRUMETUM, AD_DECIMUM, CARTHAGE], from: 1, to: 11, ink: 'rome' }],
    marks: [
      { id: 'constantinople', at: CONSTANTINOPLE, text: 'Constantinople', glyph: 'city', from: 0.4 },
      { id: 'caput-vada', at: CAPUT_VADA, text: 'Caput Vada', glyph: 'ship', from: 8 },
      { id: 'ad-decimum', at: AD_DECIMUM, text: 'Ad Decimum', glyph: 'battle', from: 10.4 },
      { id: 'carthage', at: CARTHAGE, text: 'Carthage', glyph: 'city', from: 11 },
      { id: 'tricamarum', at: TRICAMARUM, text: 'Tricamarum', glyph: 'battle', from: 13.4 },
      { id: 'papua', at: PAPUA, text: 'Mount Papua', glyph: 'siege', from: 15.6 },
    ],
    lit: [
      { target: { polity: 'vandals' }, from: 1, to: 11.4, ink: 'rival' },
      { target: { region: 'africa-proconsularis' }, from: 11.4, ink: 'rome', pulse: true },
      { target: { region: 'numidia' }, from: 11.4, ink: 'rome', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.6, '533. Belisarius sails for Africa against the Vandals with about 15,000 men, Procopius says.'),
      say(7.6, 6.6, 'Two battles win Africa back in one season, nearly a century after the Vandals took Carthage.'),
      say(14.4, 5.4, 'The Vandal king, Gelimer, holds out on a mountain through the winter.'),
    ],
    still: 17,
    sources: ['Procopius, Wars 3.10-4.7', 'Procopius, Wars 3.11.2 and 3.11.13-16, for the numbers'],
  }),

  stage('gelimer', 15.6, {
    into: { kind: 'fade', dur: 1.2 },
    set: wall(),
    // the line of gifts and the king at its head, kept whole inside a phone's frame
    camera: { keys: [k(0, view([-0.75, 1.3, -3.6], [-0.75, 1.34, -8.6], 36)), k(15.6, view([-0.7, 1.32, -4.2], [-0.7, 1.36, -8.6], 36), 'inOut')], keep: [3.5, 2.6] },
    cast: [
      // Mount Papua, its rocks as the mosaics draw them, at the king's back and the line's end
      fig('rock', [0.95, 0, -9.1], { h: 1.25, face: -1, flat: true }),
      fig('rock', [-2.75, 0, -9.0], { h: 0.9, flat: true }),
      // the king, as thin as his people, and the three things he asked for brought up to him as
      // the Magi bring their gifts on Theodora's hem
      fig({ kit: 'emperor-front', v: { dress: 'chlamys', crown: 'diadem', nimbus: false, holding: 'none', beard: 'full' }, seed: 534 }, [0.25, 0, -8.75], { flat: true }),
      ...bearers(),
      ...green(-9.4, 'grass', 0.15),
    ],
    captions: [
      say(0.8, 7, 'Starving on Mount Papua, Gelimer sends down to the besiegers for a lyre, a sponge and a loaf.'),
      say(8.2, 7, 'The lyre for a lament he has made, Procopius says, a sponge for a swollen eye, bread he hasn’t seen in months.'),
    ],
    still: 9.5,
    sources: ['Procopius, Wars 4.6.15-34 (the three requests at 4.6.30-33)'],
  }),

  globe('italy', 20, {
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 535], [3.5, 536], [6.4, 540], [8.8, 546], [14, 552], [17.4, 554]),
    roman: keys([0, 'nepos-480ce'], [17.4, 'justinian-527ce']),
    shots: [k(0, { at: [13.5, 37.6], d: 0.42 }), k(7.6, { at: [13.2, 41.6], d: 0.5 }, 'inOut'), k(20, { at: [13.4, 41.8], d: 0.6 }, 'inOut')],
    routes: [
      { id: 'south', path: [CAUCANA, SYRACUSE, RHEGIUM, NAPLES, ROME], from: 0.8, to: 5, ink: 'rome' },
      { id: 'north', path: [ROME, [12.9, 43.1], RAVENNA], from: 4.6, to: 6.6, ink: 'rome' },
      { id: 'narses', path: [SALONA, [14.6, 45.4], [13.4, 45.75], RAVENNA, [12.6, 43.6], BUSTA_GALLORUM], from: 13.6, to: 16.4, ink: 'rome' },
    ],
    marks: [
      { id: 'naples', at: NAPLES, text: 'Naples', glyph: 'siege', from: 2.8 },
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'city', from: 4.4 },
      { id: 'ravenna', at: RAVENNA, text: 'Ravenna', glyph: 'city', from: 6.4 },
      { id: 'busta-gallorum', at: BUSTA_GALLORUM, text: 'Busta Gallorum', glyph: 'battle', from: 16 },
    ],
    lit: [
      { target: { polity: 'ostrogothic-italy' }, from: 0.4, to: 17.4, ink: 'rival' },
      // Africa and Sardinia are his again since 534, before Rome's lands say so at the end
      ...['africa-proconsularis', 'numidia', 'sardinia-corsica'].map((region) => ({ target: { region }, from: 0, to: 17.4, ink: 'rome' as const })),
      // won fast, then lost again to Totila until Narses ends it
      { target: { region: 'sicilia' }, from: 1.6, to: 9, ink: 'rome' },
      { target: { region: 'campania' }, from: 3, to: 9, ink: 'rome' },
      { target: { region: 'latium' }, from: 4.4, to: 9, ink: 'rome' },
      ...ITALY.map((region) => ({ target: { region }, from: 6.6, to: 9, ink: 'rome' as const })),
    ],
    names: 'story',
    captions: [
      say(0.6, 6.8, '535: Italy, held by the Goths. Sicily falls, then Naples. Rome opens its gates in 536, Ravenna in 540.'),
      say(7.8, 6.4, 'Then the Goths fight back under a new king, Totila, and the war drags on for nearly twenty years.'),
      say(14.4, 5.4, 'In 554 Italy is Roman again, and in ruins.'),
    ],
    still: 18.6,
    sources: ['Procopius, Wars 5-8', 'Agathias, Histories 1-2', 'Justinian, Pragmatic Sanction of 554'],
  }),
];
