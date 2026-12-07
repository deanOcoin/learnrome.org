import { army, dolly, fig, fx, globe, k, keys, say, stage, title } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec3 } from '../../../stage/script';
import { CONSTANTINE_YOUNG, DRACO, ITALY_AFRICA, lands, NICOMEDIA, ROME, SOLDIER, STANDARD, TRIER, WEST, YORK } from './look';

/**
 * the hook and the first chapter: the son passed over in 305 rides west by night, is proclaimed at
 * York in 306, and the system of four emperors comes apart around him.
 */

// the ride: he gallops left to right along the road and the camera keeps pace beside him
const RIDE_T = 14.2;
const RIDE_X0 = -44;
const RIDE_X1 = 70;
const RIDE_Z = -10;

/** things along the road at depth z, every `gap` metres, so the speed shows as they pass */
function roadside(art: string, z: number, x0: number, x1: number, gap: number, seed: number, h?: number): CastSpec[] {
  const out: CastSpec[] = [];
  let i = 0;
  for (let x = x0; x <= x1; x += gap) {
    out.push(fig({ kit: art, seed: seed + i }, [x + ((i * 37) % 11) - 5, 0, z - ((i * 53) % 7)], { ...(h ? { h: h * (0.85 + ((i * 29) % 7) / 20) } : {}), face: i % 2 ? -1 : 1 }));
    i++;
  }
  return out;
}

// the parade ground at York: soldiers either side of the turf platform, facing it
const TRIBUNAL: Vec3 = [0, 0, -15];
// the ranks stand until his name is called, then raise their arms
const CHEER: Pick<CastSpec, 'pose' | 'motion'> = { pose: keys([0, 'stand'], [6.6, 'cheer']), motion: { kind: 'cheer', speed: 0.8 } };

export const RISE: readonly Scene[] = [
  stage('ride', RIDE_T, {
    chapter: 'The son who was passed over',
    // on the road at night, inside the second caption
    still: 10.5,
    set: {
      sky: { preset: 'moonlit', moon: { az: -4.6, el: 5.2, phase: 1 }, stars: 0.7, clouds: 0.2 },
      ground: { kind: 'dry' },
      fog: { density: 0.36 },
      far: [
        { kind: 'hills', z: -650, h: 42, seed: 12 },
        { kind: 'mountains', z: -2600, h: 560, seed: 5 },
      ],
      light: { from: 'left', strength: 0.9 },
    },
    camera: {
      ...dolly({ from: [RIDE_X0 + 1, 1.5, 3], to: [RIDE_X1 + 1, 1.6, 3], look: [[RIDE_X0 + 2, 1.9, RIDE_Z], [RIDE_X1 + 2, 1.9, RIDE_Z]], t1: RIDE_T, fov: 36, ease: 'linear' }),
      keep: [9, 4],
    },
    cast: [
      // the rider, flat out, alone on the road
      fig({ kit: 'cavalry', v: { colour: 'grey' } }, keys<Vec3>([0, [RIDE_X0, 0, RIDE_Z]], [RIDE_T, [RIDE_X1, 0, RIDE_Z], 'linear']), { pose: 'gallop', motion: { kind: 'gallop', speed: 8.4 } }),
      // a post station by the road, a lamp in its door, and nobody to follow him from it
      fig('villa', [34, 0, -58], { h: 9, face: -1 }),
      fig({ kit: 'lampstand', v: { kind: 'torch' } }, [30.5, 0, -50], { pose: 'burn', h: 2.4 }),
      ...roadside('tree-cypress', -34, -70, 110, 23, 3, 13),
      ...roadside('tree-pine', -70, -60, 120, 41, 9, 15),
      // close to the lens, the scrub flicks past
      ...roadside('bush', -3.6, -50, 84, 13, 21, 0.9),
      ...roadside('rock', -6, -46, 84, 19, 31, 1),
    ],
    fx: [fx('glow', [30.5, 2.3, -50], { size: 5, colour: 'fire', strength: 0.7, flicker: 0.4 }), fx('dust-cloud', keys<Vec3>([0, [RIDE_X0 - 4, 0, RIDE_Z]], [RIDE_T, [RIDE_X1 - 4, 0, RIDE_Z], 'linear']), { width: 8, size: 1.6, amount: 0.35, drift: -2 })],
    captions: [
      title(0.6, 3.4, 'The road west, 305'),
      say(1.2, 6, 'Diocletian retires and new emperors are named. Constantine, son of an emperor, is passed over.'),
      say(7.4, 6.6, 'One night he slips away and rides for his father, Lactantius says, leaving no fresh horses behind him.'),
    ],
    sources: ['Lactantius, On the Deaths of the Persecutors 18-19 and 24', 'Zosimus, New History 2.8', 'Origo Constantini 2.2-4'],
  }),

  stage('york', 15, {
    into: { kind: 'dip', dur: 1 },
    // the ranks cheering and the new emperor's arm raised
    still: 10.5,
    set: {
      sky: { preset: 'dawn', sun: { az: 38, el: 3 }, clouds: 0.45 },
      ground: { kind: 'grass' },
      fog: { density: 0.42 },
      weather: { kind: 'mist', amount: 0.3 },
      far: [
        { kind: 'walls', z: -240, h: 16, seed: 4 },
        { kind: 'hills', z: -1500, h: 120, seed: 8 },
      ],
      light: { from: 'right' },
    },
    // in low between the ranks, rising as they raise him
    camera: { keys: [k(0, { pos: [0.3, 1.1, 6], look: [0, 2.4, -15], fov: 38 }), k(15, { pos: [0, 2.9, 0.5], look: [0, 2.9, -15], fov: 32 }, 'inOut')], keep: [7, 4] },
    cast: [
      fig('gate', [-16, 0, -120], { h: 18 }),
      fig({ kit: 'tribunal', v: { kind: 'turf' } }, TRIBUNAL),
      fig(CONSTANTINE_YOUNG, [TRIBUNAL[0], 1.4, TRIBUNAL[2]], { pose: keys([0, 'stand'], [6.4, 'raise']), face: 1 }),
      fig(DRACO, [-2.2, 1.4, TRIBUNAL[2] - 0.4], { pose: 'stand', face: 1 }),
      // the army either side, turned to the platform; they cheer once the name is called
      { ...army(SOLDIER, [-6.5, 0, -10], 28, { kind: 'stand', rows: 4, gap: [1.15, 1.8], face: 1, variants: [SOLDIER, SOLDIER, STANDARD], seed: 61, jitter: 0.3 }), ...CHEER },
      { ...army(SOLDIER, [6.5, 0, -10], 28, { kind: 'stand', rows: 4, gap: [1.15, 1.8], face: -1, variants: [SOLDIER, DRACO, SOLDIER], seed: 62, jitter: 0.3 }), ...CHEER },
      fig('tent', [-22, 0, -48], { crowd: { n: 8, shape: 'line', gap: [7, 0], seed: 3 } }),
    ],
    captions: [
      title(0.6, 3.4, 'York, 25 July 306'),
      say(1.2, 6.4, 'His father Constantius dies at York, on campaign. The same day the army proclaims Constantine emperor.'),
      say(8, 6.8, 'Galerius, now the senior emperor, cannot undo it. He sends the purple, with the lesser rank of Caesar.'),
    ],
    sources: ['Lactantius, On the Deaths of the Persecutors 24-25', 'Eusebius, Life of Constantine 1.21-22', 'Zosimus, New History 2.9', 'Epitome de Caesaribus 41.3'],
  }),

  globe('six', 19, {
    year: keys([0, 306], [8.2, 307], [11, 308], [14.6, 310]),
    roman: 'abdication-305ce',
    shots: [k(0, { at: [0.5, 52], d: 0.42 }), k(6.4, { at: [12, 46], d: 0.86 }, 'inOut'), k(19, { at: [16, 44.5], d: 0.94 }, 'inOut')],
    routes: [{ id: 'ride', path: [NICOMEDIA, [20.47, 44.82], [13.37, 45.77], [4.85, 45.76], [1.61, 50.72], YORK], from: 0.2, to: 2.6, ink: 'rome', dashed: true }],
    // the emperors where they sit: the college of four comes apart into six
    marks: [
      // proclaimed at York, he rules from Trier
      { id: 'constantine', at: YORK, text: 'Constantine', glyph: 'crown', from: 1.8, to: 6.6 },
      { id: 'constantine-trier', at: TRIER, text: 'Constantine', glyph: 'crown', from: 6.8 },
      { id: 'severus', at: [9.19, 45.46], text: 'Severus', glyph: 'crown', from: 2.4, to: 8.2 },
      { id: 'galerius', at: [22.94, 40.64], text: 'Galerius', glyph: 'crown', from: 2.8 },
      { id: 'maximinus', at: [36.16, 36.2], text: 'Maximinus', glyph: 'crown', from: 3.2 },
      { id: 'maxentius', at: ROME, text: 'Maxentius', glyph: 'crown', from: 4.6 },
      { id: 'maximian', at: [4.63, 43.68], text: 'Maximian', glyph: 'crown', from: 9.4, to: 14.6 },
      { id: 'licinius', at: [16.86, 48.11], text: 'Licinius', glyph: 'crown', from: 11 },
      { id: 'massilia', at: [5.37, 43.3], text: 'Massilia', glyph: 'death', from: 14.8 },
    ],
    lit: [...lands(WEST, 'rome', 2.4), ...lands(ITALY_AFRICA, 'rival', 4.8)],
    names: 'story',
    captions: [
      say(0.6, 6.6, "Months later Maxentius, another emperor's son passed over, takes Rome with the help of the guard."),
      say(7.4, 6.6, "In 307 Constantine marries Maxentius's sister Fausta. By 308 six men claim a college built for four."),
      say(14.2, 4.8, 'In 310 his father-in-law Maximian turns on him, and is made to hang himself.'),
    ],
    sources: ['Lactantius, On the Deaths of the Persecutors 26-30', 'Zosimus, New History 2.9-11', 'Latin Panegyrics 7(6), for the wedding of 307', 'Timothy Barnes, Constantine and Eusebius (1981)'],
  }),
];
