import { army, dolly, fig, fx, globe, k, keys, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene } from '../../../stage/script';
import { ADRIANOPLE, BALKANS, BYZANTIUM, CHRYSOPOLIS, CONSTANTINE_LATE, EAST, ITALY_AFRICA, lands, SPAIN, WEST } from './look';

/**
 * the east: the partnership with Licinius ends in two wars, the second in 324 leaving one emperor;
 * then the council at Nicaea in 325, where the emperor presides over the bishops.
 */

// no cross-staff: a bishop's staff with a cross is centuries later than Nicaea
const BISHOP: ArtRef = { kit: 'bishop', v: { cross: false } };

const AQUILEIA: readonly [number, number] = [13.37, 45.77];
const CIBALAE: readonly [number, number] = [18.8, 45.29];
const THESSALONICA: readonly [number, number] = [22.94, 40.64];

export const EAST_SCENES: readonly Scene[] = [
  globe('licinius', 20.4, {
    chapter: 'One emperor',
    year: keys([0, 316], [6.8, 324]),
    roman: keys([0, 'milan-313ce'], [17, 'constantine-sole-324ce']),
    shots: [k(0, { at: [20, 44.2], d: 0.55 }), k(7, { at: [25, 41.6], d: 0.36 }, 'inOut'), k(20.4, { at: [27.6, 41], d: 0.22 }, 'inOut')],
    routes: [
      { id: 'to-cibalae', path: [AQUILEIA, CIBALAE, [25.95, 42.05]], from: 0.8, to: 4.8, ink: 'rome' },
      { id: 'to-adrianople', path: [THESSALONICA, ADRIANOPLE], from: 7.2, to: 9.4, ink: 'rome' },
      // Crispus brings the fleet up from Piraeus through the Hellespont
      { id: 'fleet', path: [[23.63, 37.94], [26.15, 39.95], [26.68, 40.4], [27.6, 40.75], BYZANTIUM], from: 9.6, to: 13.4, ink: 'rome', dashed: true },
      { id: 'to-chrysopolis', path: [ADRIANOPLE, BYZANTIUM, CHRYSOPOLIS], from: 13.6, to: 15.6, ink: 'rome' },
    ],
    marks: [
      { id: 'cibalae', at: CIBALAE, text: 'Cibalae', glyph: 'battle', from: 2.4 },
      { id: 'adrianople', at: ADRIANOPLE, text: 'Adrianople', glyph: 'battle', from: 9.2 },
      { id: 'hellespont', at: [26.4, 40.2], text: 'Hellespont', glyph: 'ship', from: 11.6 },
      { id: 'chrysopolis', at: CHRYSOPOLIS, text: 'Chrysopolis', glyph: 'battle', from: 15.4 },
    ],
    lit: [
      ...lands([...WEST, ...SPAIN, ...ITALY_AFRICA], 'rome', 0),
      ...lands(BALKANS, 'rival', 0, 4.8),
      ...lands(BALKANS, 'rome', 4.8),
      ...lands(EAST, 'rival', 0, 16.4),
      ...lands(EAST, 'rome', 16.4, undefined, true),
    ],
    names: 'story',
    captions: [
      say(0.6, 6, 'Soon the two are enemies. Their first war in 316 costs Licinius most of the Balkans.'),
      say(7.2, 6.6, "In 324 Constantine beats Licinius at Adrianople. Constantine's son Crispus takes the Hellespont by sea."),
      say(14, 6.3, "Licinius surrenders after Chrysopolis. Within a year he's hanged. One emperor rules east and west."),
    ],
    sources: ['Origo Constantini 5.14-29', 'Zosimus, New History 2.18-28', 'Eusebius, Life of Constantine 2.1-18', 'Aurelius Victor, On the Caesars 41.2-9'],
  }),

  stage('nicaea', 16.4, {
    into: { kind: 'dip', dur: 1 },
    still: 9,
    set: {
      sky: { preset: 'interior' },
      ground: { kind: 'marble' },
      fog: { density: 0.55 },
      light: { from: 'right' },
    },
    // up the hall between the benches of bishops to the emperor on his throne
    camera: { ...dolly({ from: [0.3, 1.7, 1.5], to: [0, 1.9, -4.5], look: [[0, 2.5, -17], [0, 2.7, -17]], t1: 16.4, fov: 38 }), keep: [10, 5] },
    cast: [
      // the emperor raised on a dais at the head of the hall, the great door behind him
      fig({ kit: 'door', v: { material: 'bronze', lit: true } }, [0, 0, -21], { h: 7, pose: 'open' }),
      fig({ kit: 'tribunal', v: { kind: 'stone' } }, [0, 0, -17], { h: 1.6 }),
      fig({ ...CONSTANTINE_LATE, v: { ...CONSTANTINE_LATE.v, seat: 'throne' } }, [0, 0.86, -17.2], { pose: 'sit', face: 1 }),
      army(BISHOP, [-4.6, 0, -11], 21, { kind: 'stand', pose: 'sit', rows: 3, gap: [1.25, 2.4], face: 1, seed: 91, jitter: 0.2 }),
      army(BISHOP, [4.6, 0, -11], 21, { kind: 'stand', pose: 'sit', rows: 3, gap: [1.25, 2.4], face: -1, seed: 92, jitter: 0.2 }),
      fig({ kit: 'guard-late', seed: 2 }, [-2.4, 0, -18.4], { pose: 'stand', face: 1 }),
      fig({ kit: 'guard-late', seed: 4 }, [2.4, 0, -18.4], { pose: 'stand', face: -1 }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [-2.4, 0, -6.4], { pose: 'burn' }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' } }, [2.6, 0, -6.8], { pose: 'burn' }),
    ],
    fx: [
      fx('light-shaft', [-5, 16, -18], { angle: -16, length: 22, width: 3.4, strength: 0.55, shafts: 3 }),
      fx('glow', [0, 2.6, -17.2], { size: 5, colour: 'flame', strength: 0.35 }),
      fx('glow', [-2.4, 2.2, -6.4], { size: 2.6, colour: 'fire', strength: 0.5, flicker: 0.3 }),
      fx('glow', [2.6, 2.2, -6.8], { size: 2.6, colour: 'fire', strength: 0.5, flicker: 0.3 }),
    ],
    captions: [
      title(0.6, 3.4, 'Nicaea, summer 325'),
      say(1, 7, 'He calls 250 to 300 bishops from across the empire to Nicaea and opens the council in purple and gold.'),
      say(8.6, 6.8, 'Nearly every bishop signs the creed. Arius, whose teaching sparked the dispute, goes into exile.'),
    ],
    sources: ['Eusebius, Life of Constantine 3.6-14', 'Socrates Scholasticus, Ecclesiastical History 1.8-9', 'Athanasius, On the Decrees of the Synod of Nicaea'],
  }),
];
