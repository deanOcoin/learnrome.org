import { army, fig, globe, k, keys, quote, say, stage, title, view } from '../../../stage/dsl';
import type { Scene, Vec2 } from '../../../stage/script';
import { APER, draft, opts, site } from './look';

/**
 * 284: the army home from Persia with a dead emperor in a closed litter; at Nicomedia the
 * commander of the guard on the tribunal, in first person, the army below in the flat caps of the
 * age. he swears, and kills Aper with his own sword: on the sheet Aper is rubbed out, nothing more
 * is drawn. the pun lands as the Historia Augusta lands it. then the march west to the Margus.
 */

const NICOMEDIA: Vec2 = [29.92, 40.77];
const MARGUS: Vec2 = [21.19, 44.62];

// Aper as he stands at the tribunal's front edge, on his left, and the same drawing rubbed out
// when the sword falls. he faces right, as the pen draws him, so nothing flips at the stroke
const APER_AT = [-0.6, 1.45, -5.7] as const;
const STRIKE = 11.4;

export const APER_SCENES: readonly Scene[] = [
  stage('litter', 10, {
    chapter: 'The boar',
    into: { kind: 'wipe', dur: 1.2 },
    set: site({ sky: { preset: 'night', moon: { az: 30, el: 14, phase: 0.5 } }, far: [{ kind: 'hills', z: -400, h: 50, seed: 4 }] }),
    // the camera keeps pace with the litter, so a phone has it in the middle
    camera: { keys: [k(0, view([-6.4, 1.9, 9], [-6, 2.1, -12], 40)), k(10, view([0.4, 1.9, 8], [0.8, 2.1, -12], 40), 'inOut')], keep: [8, 5] },
    cast: [
      // the closed litter on its bearers' shoulders, in the middle of the column
      fig({ kit: 'litter', v: { curtains: 'closed', bearers: true } }, keys([0, [-6, 0, -11]], [10, [0.8, 0, -11]]), { pose: 'walk', motion: { kind: 'walk', speed: 0.7 } }),
      // the column runs on ahead of the litter as well as behind it
      army({ kit: 'legionary', v: { era: 'late' } }, [-5, 0, -15], 18, { kind: 'march', rows: 2, gap: [1.5, 1.6], speed: 0.7, seed: 41 }),
      army({ kit: 'legionary', v: { era: 'late' } }, [-14, 0, -7.6], 9, { kind: 'march', shape: 'line', gap: [1.7, 1], speed: 0.7, seed: 42 }),
      fig({ kit: 'moon', v: { phase: 'crescent' } }, [-40, 46, -300], { h: 18 }),
    ],
    captions: [
      title(0.6, 3.4, 'Asia Minor, 284'),
      say(1, 7, 'Emperor Numerian comes home from Persia in a closed litter, until the smell tells the army he is dead.'),
    ],
    still: 6,
    sources: ['Historia Augusta, Carus, Carinus and Numerian 12', 'Aurelius Victor, On the Caesars 38', 'Zonaras 12.30'],
  }),

  // first person on the tribunal at Nicomedia: the army below in its flat caps, the sword in hand
  stage('tribunal', 19.2, {
    into: { kind: 'wipe', dur: 1.2 },
    set: site({ far: [{ kind: 'hills', z: -500, h: 60, seed: 7 }, { kind: 'city', z: -900, h: 40, seed: 2 }] }),
    camera: {
      keys: [
        k(0, view([0, 3.2, 1.6], [0, 1.6, -30], 46)),
        k(9.6, view([0.2, 3.25, 1.2], [0.6, 1.9, -30], 46), 'inOut'),
        // he turns to Aper as he strikes, then back toward the army
        k(STRIKE, view([0.3, 3.25, 1.1], [-3.4, 2.4, -26], 46), 'inOut'),
        k(19.2, view([0.3, 3.3, 1.2], [-1.6, 2.0, -30], 46), 'inOut'),
      ],
      rig: { kind: 'stand', amount: 0.5, hold: [{ kit: 'hold-sword', pose: 'still' }] },
      keep: [16, 7],
    },
    cast: [
      // the tribunal's front edge just above the captions, its top at his feet's height (the art's
      // top is at 1.4 m in 2.6), so Aper plainly stands up here with him and not among the army
      fig('tribunal', [-0.2, 0, -5.9], { h: 2.7 }),
      // the army of the east, face on, in the Pannonian caps of the soldiers who made him; the
      // front ranks breathe, and hail him as the caption says they do
      {
        ...army({ kit: 'soldier-front', v: { helmet: 'pannonian', carry: 'spear', shield: false } }, [0, 0, -14], 40, { kind: 'stand', rows: 4, gap: [1.4, 2.4], jitter: 0.25, seed: 51 }),
        pose: keys<string>([0, 'sway'], [2.6, 'raise'], [6.6, 'sway']),
      },
      army({ kit: 'soldier-front', v: { helmet: 'pannonian', carry: 'standard', shield: false } }, [-1, 0, -21], 8, { kind: 'stand', shape: 'line', gap: [4.6, 1], jitter: 0.3, seed: 52, pose: 'stand' }),
      army({ kit: 'soldier-front', v: { helmet: 'ridge', carry: 'spear', shield: false } }, [0, 0, -27], 44, { kind: 'stand', rows: 3, gap: [1.6, 2.6], jitter: 0.3, seed: 53, pose: 'stand' }),
      // Aper beside him, until the sword falls
      fig(APER, APER_AT, { to: STRIKE }),
    ],
    fx: [draft('general', APER_AT, { h: 2.5, opts: opts({ helmet: false, beard: 'short' }), seed: 12, mode: 'down', erase: true, dur: 1.4, from: STRIKE, ghost: 0, glow: 1.6, px: 760 })],
    captions: [
      title(0.6, 3.4, 'Nicomedia, 20 November 284'),
      say(1.2, 6.4, 'The army blames Numerian’s father-in-law Aper, and hails Diocles, commander of the bodyguard.'),
      say(8, 6.4, 'He swears on the tribunal he had no part in it, then turns and kills Aper, whose name means boar.'),
      quote(14.8, 4, 'At last I have killed the fated boar.', 'Diocletian, as the Historia Augusta tells it (Carus 15)'),
    ],
    // the still: Aper beside him, a moment before
    still: 10.6,
    sources: ['Historia Augusta, Carus, Carinus and Numerian 13-15', 'Eutropius 9.20', 'Aurelius Victor, On the Caesars 39', 'Zonaras 12.30-31'],
  }),

  globe('margus', 12.4, {
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 284], [6, 285]),
    roman: 'diocletian-284ce',
    shots: [k(0, { at: [29.4, 40.9], d: 0.32 }), k(5, { at: [25, 42.6], d: 0.46 }, 'inOut'), k(12.4, { at: [22, 44], d: 0.36 }, 'inOut')],
    routes: [{ id: 'west', path: [NICOMEDIA, [26.55, 41.68], [24.75, 42.15], [23.32, 42.7], [21.9, 43.32], MARGUS], from: 3.4, to: 8.4, ink: 'rome' }],
    marks: [
      { id: 'nicomedia', at: NICOMEDIA, text: 'Nicomedia', glyph: 'crown', from: 0.6 },
      { id: 'margus', at: MARGUS, text: 'The Margus', glyph: 'battle', from: 8.2 },
    ],
    names: 'story',
    captions: [
      say(0.6, 5.8, 'He takes a grander name, Diocletian, and marches west against Numerian’s brother, Carinus.'),
      say(7, 5, 'At the river Margus in 285 Carinus is killed, by his own officers, most say.'),
    ],
    still: 10,
    sources: ['Aurelius Victor, On the Caesars 39', 'Eutropius 9.20', 'Epitome de Caesaribus 38.8'],
  }),
];
