import { army, globe, k, keys, pushIn, say, stage } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec2, Vec3 } from '../../../stage/script';
import { JOLT, land, PIKEMAN, STRUCK } from './look';

/**
 * 359 to 356: the beaten kingdom he is handed at twenty-three, the army he makes of it, and the
 * first years of conquest on the globe, west against the Illyrians and east to the gold.
 */

export const PELLA: Vec2 = [22.52, 40.76];
const ILLYRIANS: Vec2 = [20.9, 41.05];
const PAEONIANS: Vec2 = [21.9, 41.75];
const THRACIANS: Vec2 = [24.9, 41.45];
const ATHENS: Vec2 = [23.73, 37.97];
const AMPHIPOLIS: Vec2 = [23.85, 40.82];
const PHILIPPI: Vec2 = [24.29, 41.01];

// the block marches in from the right and halts on the word (keyed, so the march is only their
// legs); then the front ranks bring their pikes down, rank by rank, as the caption names the sarissa
const HALT = 6.2;
const MARCHED = 5.6;
// how long the stage takes to fade a cast in or out at its from and to (build.ts, poseCast)
const FADE = 0.25;
const LEVEL = 8.6;

export const ARMY: readonly Scene[] = [
  globe('borders', 13, {
    chapter: 'A beaten kingdom',
    into: { kind: 'fade', dur: 1.2 },
    year: -359,
    roman: 'licinio-sextian-367bce',
    shots: [k(0, { at: [22.6, 39.6], d: 0.44 }), k(13, { at: [22.6, 40.6], d: 0.3 }, 'inOut')],
    marks: [
      { id: 'pella', at: PELLA, text: 'Pella', glyph: 'city', from: 0.8 },
      { id: 'illyrians', at: ILLYRIANS, text: 'Illyrians', glyph: 'battle', from: 1.6 },
      { id: 'paeonians', at: PAEONIANS, text: 'Paeonians', glyph: 'dot', from: 7.4 },
      { id: 'thracians', at: THRACIANS, text: 'Thracians', glyph: 'dot', from: 7.9 },
      { id: 'athens', at: ATHENS, text: 'Athens', glyph: 'city', from: 9.6 },
    ],
    lit: [{ target: { polity: 'argead-macedon' }, from: 0.6, ink: 'accent', pulse: true }],
    names: 'story',
    captions: [
      say(0.6, 6.2, 'In 359 BCE the Illyrians kill his brother King Perdiccas and over 4,000 men, Diodorus says.'),
      say(6.9, 6.0, 'Philip, twenty-three, faces Illyrians, Paeonians and Thracians. Athens backs a rival.'),
    ],
    // every enemy named and marked
    still: 10.6,
    sources: ['Diodorus 16.2.4-6 and 16.3.3-6', 'Justin 7.5'],
  }),

  stage('phalanx', 13.4, {
    into: STRUCK,
    set: land({ far: [{ kind: 'hills', z: -300, h: 60, seed: 8 }, { kind: 'mountains', z: -2200, h: 600, seed: 4 }] }),
    // side on to the block, low, so the pikes stand up into the field
    camera: { ...pushIn({ pos: [-0.3, 1.6, 5.2], look: [0.1, 2.52, -8], t1: 13.4, by: 0.06, fov: 42 }), shake: JOLT, keep: [9.6, 9.6] },
    cast: [
      // four ranks marching in, pikes upright; at the halt each rank is swapped for the same rank
      // standing (the same seed stands every man in the same place; a march motion would keep
      // bobbing them in step). the stage fades a cast in and out over a quarter second, so the
      // two overlap by that much once the march has arrived, or the block would blink out. then
      // the front three bring their pikes down one after another while the rear keeps them up
      ...[0, 1, 2, 3].flatMap((r): CastSpec[] => {
        const end: Vec3 = [-1.2 + r * 0.35, 0, -6 - r * 1.3];
        const start: Vec3 = [end[0] + MARCHED, 0, end[2]];
        const rank = { shape: 'line', gap: [1.02, 1], jitter: 0.05, face: -1, seed: 31 + r } as const;
        return [
          { ...army(PIKEMAN, start, 8, { ...rank, kind: 'march', pose: 'march', speed: MARCHED / (HALT - FADE), to: HALT }), at: keys<Vec3>([0, start], [HALT - FADE, end, 'linear']) },
          { ...army(PIKEMAN, end, 8, { ...rank, kind: 'stand', from: HALT - FADE }), pose: r < 3 ? keys([0, 'stand'], [LEVEL + r * 0.55, 'fight']) : 'stand' },
        ];
      }),
    ],
    captions: [
      say(0.8, 6.0, 'Arms and food on their backs, his men march 300 stades, about 55 km, says Polyaenus.'),
      say(6.9, 6.4, 'His farmers drill in a phalanx sixteen deep. Their pike, the *sarissa*, is at least five meters long.'),
    ],
    // halted, the front ranks' pikes down
    still: 10.6,
    sources: ['Diodorus 16.3.1-2', 'Polyaenus, Stratagems 4.2.10', 'Theophrastus, History of Plants 3.12.2', 'Polybius 18.29-30'],
  }),

  globe('east', 12.2, {
    into: { kind: 'fade', dur: 1 },
    year: keys([0, -358], [5.2, -357], [8, -356]),
    roman: 'licinio-sextian-367bce',
    shots: [k(0, { at: [21.8, 40.9], d: 0.32 }), k(5, { at: [22.4, 40.9], d: 0.32 }, 'inOut'), k(12.2, { at: [23.5, 40.9], d: 0.28 }, 'inOut')],
    routes: [
      { id: 'west', path: [PELLA, [21.6, 41.0], ILLYRIANS], from: 0.6, to: 3, ink: 'accent' },
      { id: 'east', path: [PELLA, [23.0, 40.75], AMPHIPOLIS, PHILIPPI], from: 5.6, to: 9.8, ink: 'accent' },
    ],
    marks: [
      { id: 'bardylis', at: ILLYRIANS, text: 'Illyrians, 358', glyph: 'battle', from: 2.8 },
      { id: 'amphipolis', at: AMPHIPOLIS, text: 'Amphipolis, 357', glyph: 'siege', from: 7.4 },
      { id: 'philippi', at: PHILIPPI, text: 'Philippi, 356', glyph: 'founding', from: 9.6 },
    ],
    lit: [{ target: { polity: 'argead-macedon' }, from: 0, ink: 'accent' }],
    names: 'story',
    captions: [
      say(0.6, 5.2, 'In 358 Philip routs the Illyrians. Diodorus puts their dead at over 7,000.'),
      say(6.0, 6.0, 'He takes Amphipolis and the gold mines of Mount Pangaeum. He calls the mining town Philippi.'),
    ],
    // the road east drawn to Philippi
    still: 10.4,
    sources: ['Diodorus 16.4.3-7 and 16.8.2-7', 'Strabo 7 fr. 34'],
  }),
];
