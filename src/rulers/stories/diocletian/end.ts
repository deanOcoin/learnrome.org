import { army, fig, globe, k, keys, quote, say, stage, title, view } from '../../../stage/dsl';
import type { ArtRef, Scene, Vec2, Vec3 } from '../../../stage/script';
import { draft, OLD_DIOCLETIAN, opts, sheet, site } from './look';

/**
 * the turn and the end: the purple laid down on the hill outside Nicomedia, the palace at Split
 * drawn up in plan and elevation, a camp in four quarters; his system breaking on the globe; then
 * in first person, kneeling in his garden, the cabbages he would not leave (the Epitome's story,
 * late and polished, the refusal itself a fact); and the coda, his palace filling with a town.
 */

// where he stands on the tribunal, and when the purple comes off
const DIOC_AT: Vec3 = [-0.6, 1.4, -9.45];
const UNROBED = 10.6;
// a private man again, in the toga, the same face
const PRIVATE: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', beard: 'stubble', age: 'old', seat: 'none' } };

const YORK: Vec2 = [-1.08, 53.96];
const ROME: Vec2 = [12.48, 41.9];
const SALONA: Vec2 = [16.48, 43.54];
const CARNUNTUM: Vec2 = [16.86, 48.11];

// the palace on the sheet: the plan above, the sea front below it
const PLAN_AT: Vec3 = [0, 6.6, -12];
const FRONT_AT: Vec3 = [0, 0.2, -12];

export const END: readonly Scene[] = [
  stage('purple', 15.8, {
    chapter: 'Laying down the purple',
    into: { kind: 'wipe', dur: 1.2 },
    set: site({ ground: { kind: 'grass' }, far: [{ kind: 'hills', z: -380, h: 50, seed: 9 }, { kind: 'city', z: -900, h: 40, seed: 4 }] }),
    // the tribunal and the two men on it in the middle, clear of the captions; Jupiter's column
    // behind; the troops either side
    camera: { keys: [k(0, view([-1.4, 2.2, 4.2], [0.3, 2.9, -10], 38)), k(15.8, view([-0.2, 2.3, 2.6], [0.4, 2.8, -10], 38), 'inOut')], keep: [5.6, 6] },
    cast: [
      // the column with Jupiter on it, where Galerius had been given the purple
      fig({ kit: 'statue', v: { kind: 'god' } }, [5.2, 0, -17], { h: 8.4, face: -1 }),
      // at its own size, its top at 1.4 m, which is where they stand
      fig('tribunal', [0, 0, -9.6]),
      fig(OLD_DIOCLETIAN, DIOC_AT, { face: 1, pose: keys([0, 'stand'], [6, 'raise'], [9, 'stand']), to: UNROBED }),
      fig({ kit: 'emperor', v: { dress: 'cuirass', crown: 'none', beard: 'short', age: 'young', seat: 'none' }, seed: 63 }, [0.9, 1.4, -9.5], { face: -1 }),
      army({ kit: 'legionary', v: { era: 'late' } }, [-6.2, 0, -11], 12, { kind: 'stand', rows: 3, gap: [1.2, 1.5], face: 1, seed: 71, pose: 'stand' }),
      army({ kit: 'legionary', v: { era: 'late' } }, [6.4, 0, -11.4], 12, { kind: 'stand', rows: 3, gap: [1.2, 1.5], face: -1, seed: 72, pose: 'stand' }),
    ],
    // he takes the purple off and puts it on Daia, and is Diocles again (Lactantius 19.5-6): the
    // pen rubs out the robed emperor and draws a private man in his place
    fx: [
      draft('emperor', DIOC_AT, { opts: opts(OLD_DIOCLETIAN.v ?? {}), seed: OLD_DIOCLETIAN.seed, mode: 'down', erase: true, dur: 1.2, from: UNROBED, ghost: 0, glow: 1.4, px: 480 }),
      draft('emperor', DIOC_AT, { opts: opts(PRIVATE.v ?? {}), seed: OLD_DIOCLETIAN.seed, mode: 'up', dur: 1.8, from: UNROBED + 0.9, ghost: 0, px: 480 }),
    ],
    captions: [
      title(0.6, 3.4, 'Nicomedia, 1 May 305'),
      say(1.2, 6.8, 'On a hill outside the city, before the army, he takes off the purple. No emperor has given it up before.'),
      // Lactantius 19.4: he proclaims Severus and Maximinus Caesars, not Daia alone
      say(8.4, 6.8, 'The troops expect Constantine to be made Caesar, Lactantius says. He names Severus and Maximinus Daia.'),
    ],
    still: 7.4,
    sources: ['Lactantius, On the Deaths of the Persecutors 18-19', 'Eutropius 9.27', 'Aurelius Victor, On the Caesars 39'],
  }),

  stage('palace', 13.8, {
    into: { kind: 'wipe', dur: 1.2 },
    set: sheet(),
    // the box a little taller than the two drawings and aimed below their middle, so the plan's
    // north towers stay clear of the sheet's border and the sea front stands above the captions
    camera: { keys: [k(0, view([0, 4.35, 5.4], [0, 4.35, -12], 40)), k(13.8, view([0.3, 4.35, 3.8], [0.3, 4.35, -12], 40), 'inOut')], keep: [12.6, 12.6] },
    fx: [
      // the plan struck round from its crossing, the elevation built up from the water
      draft('diocletian-plan', PLAN_AT, { h: 7.4, mode: 'radial', cx: 0.5, cy: 0.45, start: 0, dur: 5.4, from: 0.4, ghost: 0.1 }),
      draft('diocletian-seafront', FRONT_AT, { h: 2.6, mode: 'up', dur: 3.6, from: 5.6, ghost: 0.1 }),
    ],
    captions: [
      say(0.8, 6.6, 'He goes home to Dalmatia, to the palace he has built by the sea near Salona, half villa and half fort.'),
      say(7.8, 5.6, 'It is laid out like an army camp: two streets cross it and cut it in four.'),
    ],
    still: 11,
    sources: ['Eutropius 9.28', 'Lactantius, On the Deaths of the Persecutors 19.6', 'J. J. Wilkes, Diocletian’s Palace, Split (1986)'],
  }),

  globe('carnuntum', 13.2, {
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 306], [6.4, 308]),
    roman: 'abdication-305ce',
    shots: [k(0, { at: [5, 49], d: 0.95 }), k(6, { at: [10, 46], d: 0.95 }, 'inOut'), k(13.2, { at: [15.4, 46.2], d: 0.55 }, 'inOut')],
    routes: [{ id: 'north', path: [SALONA, [15.97, 45.8], CARNUNTUM], from: 8.4, to: 10.2, ink: 'accent' }],
    marks: [
      { id: 'york', at: YORK, text: 'York, 306', glyph: 'crown', from: 1 },
      { id: 'rome', at: ROME, text: 'Rome, 306', glyph: 'crown', from: 6.6 },
      { id: 'salona', at: SALONA, text: 'Salona', glyph: 'dot', from: 8 },
      { id: 'carnuntum', at: CARNUNTUM, text: 'Carnuntum', glyph: 'city', from: 10 },
    ],
    names: 'story',
    captions: [
      say(0.6, 6, 'His system lasts fourteen months. In 306 the army at York hails Constantius’s son Constantine.'),
      say(6.8, 6.2, 'Maxentius takes Rome. By 308 six men claim the purple, and the emperors call him to Carnuntum.'),
    ],
    // with Carnuntum named (the caption ends on it), before the wipe to the garden at 12
    still: 11.2,
    sources: ['Lactantius, On the Deaths of the Persecutors 24-29', 'Zosimus 2.10', 'Eutropius 10.1-4'],
  }),

  // first person, kneeling in the garden: the cabbage in his own hands
  stage('cabbages', 16, {
    into: { kind: 'wipe', dur: 1.2 },
    set: site({ ground: { kind: 'grass' }, far: [{ kind: 'sea', z: -240, seed: 4 }, { kind: 'hills', z: -900, h: 90, seed: 6 }] }),
    camera: { keys: [k(0, view([0, 1.15, 2], [0, 0.7, -20], 48)), k(16, view([0, 1.1, 1.4], [0, 0.75, -20], 48), 'inOut')], rig: { kind: 'kneel', amount: 0.35, hold: [{ kit: 'diocletian-hold-cabbage' }] }, keep: [10, 4] },
    cast: [
      army({ kit: 'cabbage', seed: 3 }, [-3.2, 0, -5], 12, { kind: 'stand', rows: 3, gap: [1.1, 1.5], h: 0.55, jitter: 0.2, seed: 81 }),
      army({ kit: 'cabbage', seed: 6 }, [3.4, 0, -5.4], 12, { kind: 'stand', rows: 3, gap: [1.1, 1.5], h: 0.55, jitter: 0.2, seed: 82 }),
      fig('diocletian-seafront', [0, 0, -46], { h: 9 }),
      fig('tree-cypress', [-9, 0, -18], { h: 8 }),
      fig('tree-cypress', [10, 0, -22], { h: 9, face: -1 }),
    ],
    // no place title: the asking is at Carnuntum, the picture is the garden he is thinking of
    captions: [
      say(1, 6.2, 'At Carnuntum they beg him to rule again. He recoils as if from the plague, the Epitome says.'),
      quote(7.5, 7, 'If you could see the cabbages I have planted with my own hands at Salona, you would never ask me to try it.', 'Diocletian, as the Epitome de Caesaribus tells it (39.6)'),
    ],
    still: 10,
    sources: ['Epitome de Caesaribus 39.6', 'Eutropius 9.28', 'Zosimus 2.10'],
  }),

  stage('split', 14.6, {
    into: { kind: 'fade', dur: 1.4 },
    set: sheet(),
    camera: { keys: [k(0, view([0, 6.4, -2.6], [0, 6.4, -12], 40)), k(14.6, view([0, 4.35, 5.4], [0, 4.35, -12], 40), 'inOut')], keep: [12.6, 12.6] },
    // the sheet again, quickly, then the town drawn into it (effects all: a cut-out would cover them)
    fx: [
      draft('diocletian-plan', PLAN_AT, { h: 7.4, mode: 'radial', cx: 0.5, cy: 0.45, dur: 1.6, ghost: 0.2 }),
      draft('diocletian-seafront', FRONT_AT, { h: 2.6, mode: 'up', dur: 1.2, ghost: 0.2 }),
      draft('diocletian-plan', [PLAN_AT[0], PLAN_AT[1], PLAN_AT[2] + 0.03], { h: 7.4, mode: 'down', opts: 'town=true', dur: 5, from: 6.8, ghost: 0 }),
    ],
    captions: [
      say(0.8, 6.4, 'He dies in his palace about 311, having watched his system fall apart and his persecution given up.'),
      say(7.6, 6.8, 'Three centuries later, people fleeing Salona move inside its walls, which hold the old town of Split today.'),
    ],
    still: 13,
    sources: ['Lactantius, On the Deaths of the Persecutors 42', 'Epitome de Caesaribus 39.7', 'Constantine Porphyrogenitus, On the Administration of the Empire 29'],
  }),
];
