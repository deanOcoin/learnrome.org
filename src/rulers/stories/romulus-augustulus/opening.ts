import { dolly, fig, fx, globe, k, keys, pushIn, say, stage } from '../../../stage/dsl';
import type { CastSpec, Scene, Vec2 } from '../../../stage/script';
import { ATTILA, audience, BOY, BOY_H, EDECO, ground, hill, rod, SCREEN, SECRETARY } from './look';

/**
 * the hook is Romulus's own first picture: the listeners, the fig tree, the she-wolf with the
 * twins. then the shadow player draws her back toward the lamp and brings a new puppet out of the
 * light into her place, a boy in a diadem. after it, the boy's father at Attila's court, and the
 * year he makes his son emperor.
 */

const RAVENNA: Vec2 = [12.2, 44.42];
const SALONA: Vec2 = [16.48, 43.54];

// the fig tree of the founder's story, where it stood
const FIG_TREE = fig('tree-olive', [-2.8, 0, -1.6], { h: 4.6, pose: 'sway', flat: true });

// the she-wolf is drawn back toward the lamp from here, as the founder was in his storm
const BACK = 6.6;
const GONE = 10.2;
// and the boy is brought the other way, out of the light: big and soft near the lamp, then pressed
// to the cloth where she stood, sharp and small
const COME = 8.6;
const STOOD = 12;

/** what moves back toward the lamp with the she-wolf: grows, sinks, softens, goes */
const drawnBack = (at: readonly [number, number, number], to: readonly [number, number, number]) => ({
  at: keys([0, at], [BACK, at], [GONE, to, 'in']),
  grow: keys([0, 1], [BACK, 1], [GONE, 22, 'in']),
  show: [k(0, 1), k(BACK + 1.8, 1), k(GONE, 0, 'in')],
});

const WOLF_BACK = drawnBack([0.3, 0, -0.8], [0.6, -16, -96]);
// the rod's pin keeps its place on her as she grows: its offset from her feet, times her growth
const ROD_BACK = drawnBack([1.05, 1.18, -0.82], [17.1, 10, -96.02]);

/** Attila's men waiting with the horses for the envoys' ride east */
// near enough that an upright phone, which keeps the middle of the frame, sees the two men reach them
const HORSES: CastSpec[] = [
  fig({ kit: 'horse', v: { colour: 'black' }, seed: 2 }, [4.5, 0, -1.5], { pose: 'stand', face: -1 }),
  fig({ kit: 'horse', v: { colour: 'black' }, seed: 5 }, [5.9, 0, -1.9], { pose: 'stand', face: -1 }),
];

export const OPENING: readonly Scene[] = [
  stage('lamp', 15.2, {
    chapter: 'The last Romulus',
    set: SCREEN,
    camera: { ...pushIn({ pos: [0, 1.35, 9.6], look: [0, 1.4, -2], t1: 15.2, by: 0.07, fov: 34 }), keep: [7, 3.6] },
    cast: [
      hill(150, { seed: 3 }),
      hill(-170, { seed: 5, face: -1, far: 380 }),
      FIG_TREE,
      // the founder's opening picture, the twins stirring under her
      fig({ kit: 'wolf', v: { twins: true }, pose: 'walk' }, WOLF_BACK.at, { h: 1.9, flat: true, grow: WOLF_BACK.grow, show: WOLF_BACK.show }),
      rod(ROD_BACK.at, 18, 1.8, { grow: ROD_BACK.grow, show: ROD_BACK.show }),
      // the new puppet, brought out of the lamp's light into her place on his own rod
      fig(BOY, keys([0, [0.2, -15, -96]], [COME, [0.2, -15, -96]], [STOOD, [0.5, 0, -0.8], 'inOut']), {
        h: BOY_H,
        face: -1,
        grow: keys([0, 22], [COME, 22], [STOOD, 1, 'inOut']),
        show: [k(0, 0), k(COME, 0), k(COME + 1.4, 1, 'out')],
      }),
      rod(keys([0, [2.84, 11.4, -96.02]], [COME, [2.84, 11.4, -96.02]], [STOOD, [0.62, 1.2, -0.82], 'inOut']), -10, 3.2, {
        grow: keys([0, 22], [COME, 22], [STOOD, 1, 'inOut']),
        show: [k(0, 0), k(COME, 0), k(COME + 1.4, 1, 'out')],
      }),
      fig('reeds', [3.4, 0, -0.6], { h: 1.7, pose: 'sway', flat: true }),
      fig('reeds', [-5.2, 0, -0.4], { h: 1.4, pose: 'sway', face: -1, flat: true }),
      ...ground('bank', -2.6, 0, 2, true),
      ...audience([0.4, -1.66, 4.6], 2),
    ],
    captions: [
      say(0.9, 6.6, "There's a she-wolf in the story of Rome's beginnings, nursing twin boys. One of them is Romulus."),
      say(8.0, 6.8, 'Twelve centuries later the name returns. The last emperor in the west is a boy called Romulus.'),
    ],
    sources: ['Livy 1.4', 'Plutarch, Romulus 3-6', 'Anonymus Valesianus 8.37', 'Jordanes, Romana 344'],
    still: 13,
  }),

  // the father: a Roman at Attila's court, his secretary, sent east with another of his men
  stage('attila', 14.6, {
    chapter: 'Attila’s secretary',
    into: { kind: 'dip', dur: 1 },
    set: SCREEN,
    camera: { ...dolly({ from: [-2.2, 1.45, 9.4], to: [1.2, 1.5, 9], look: [[-2.4, 1.5, -2], [1.4, 1.5, -2]], t1: 14.6, fov: 34 }), keep: [7.4, 3.8] },
    cast: [
      hill(-130, { seed: 13 }),
      hill(170, { seed: 14, face: -1, far: 400 }),
      // the camp behind, its tents along the screen's foot
      fig({ kit: 'tent' }, [-6.8, 0, -2.3], { h: 2.6, flat: true }),
      fig({ kit: 'tent' }, [1.6, 0, -2.35], { h: 2.3, flat: true, face: -1 }),
      // Attila on his seat on a mound, a guard with his bow behind him
      fig({ kit: 'romulus-hill', seed: 15 }, [-4.2, 0, -1.7], { h: 1.3, flat: true }),
      fig(ATTILA, [-4.2, 0.86, -1.6], { pose: 'sit' }),
      fig({ kit: 'hun', seed: 21 }, [-6.1, 0, -1.75], { pose: 'stand' }),
      // the secretary with his scroll before him, then away to the horses with Edeco
      fig(SECRETARY, keys([0, [-2, 0, -1]], [8, [-2, 0, -1]], [13.4, [2.4, 0, -1], 'inOut']), {
        face: -1,
        pose: keys([0, 'stand'], [8, 'walk'], [13.4, 'stand']),
        motion: { kind: 'walk', speed: 1 },
        show: [k(0, 1), k(7.9, 1), k(8, 0)],
      }),
      fig(SECRETARY, keys([0, [-2, 0, -1]], [8, [-2, 0, -1]], [13.4, [2.4, 0, -1], 'inOut']), {
        pose: keys([0, 'walk'], [13.4, 'stand']),
        motion: { kind: 'walk', speed: 1 },
        show: [k(0, 0), k(7.9, 0), k(8, 1)],
      }),
      fig(EDECO, keys([0, [-0.4, 0, -1.3]], [8.6, [-0.4, 0, -1.3]], [13.8, [3.5, 0, -1.3], 'inOut']), {
        face: -1,
        pose: keys([0, 'stand'], [8.6, 'walk'], [13.8, 'stand']),
        motion: { kind: 'walk', speed: 1 },
        show: [k(0, 1), k(8.5, 1), k(8.6, 0)],
      }),
      fig(EDECO, keys([0, [-0.4, 0, -1.3]], [8.6, [-0.4, 0, -1.3]], [13.8, [3.5, 0, -1.3], 'inOut']), {
        pose: keys([0, 'walk'], [13.8, 'stand']),
        motion: { kind: 'walk', speed: 1 },
        show: [k(0, 0), k(8.5, 0), k(8.6, 1)],
      }),
      // the court's fire, between the king and his envoys
      fig({ kit: 'campfire', pose: 'burn' }, [-1.1, 0, -1.5], { h: 0.9 }),
      ...HORSES,
      ...ground('grass', -2.6, 0, 5),
    ],
    fx: [
      fx('glow', [-1.1, 0.5, -1.5], { size: 2.6, colour: 'fire', strength: 0.7, flicker: 0.45 }),
      fx('smoke', [-1.1, 1.2, -1.6], { size: 0.7, rise: 0.8, wind: 0.3, amount: 0.35, height: 10, colour: 'puppet' }),
    ],
    captions: [
      say(0.8, 7, "The boy's father Orestes, a Roman from Pannonia, once worked as secretary to Attila the Hun."),
      say(8.2, 6, 'In 449 Attila sends two envoys to Constantinople, Orestes and Edeco, one of his leading men.'),
    ],
    sources: ['Priscus, fragment 11.1 (Blockley)', 'Anonymus Valesianus 8.38'],
    still: 5,
  }),

  // 475: the emperor Julius Nepos driven out of Ravenna, and the boy made emperor there
  globe('nepos', 15.2, {
    year: 475,
    roman: 'puppet-emperors-455ce',
    shots: [k(0, { at: [12.6, 43.2], d: 0.42 }), k(6.4, { at: [14.2, 43.8], d: 0.3 }, 'inOut'), k(15.2, { at: [12.9, 43.4], d: 0.36 }, 'inOut')],
    routes: [{ id: 'nepos', path: [RAVENNA, [13.6, 44.1], [15.4, 43.7], SALONA], from: 3.4, to: 6.6, ink: 'ink', dashed: true }],
    marks: [
      { id: 'ravenna', at: RAVENNA, text: 'Ravenna', glyph: 'city', from: 0.6, to: 8.2 },
      { id: 'salona', at: SALONA, text: 'Nepos at Salona', glyph: 'dot', from: 6.2 },
      { id: 'proclaimed', at: RAVENNA, text: 'Romulus, 31 October 475', glyph: 'crown', from: 8.4 },
    ],
    lit: ['latium', 'etruria', 'umbria', 'picenum', 'samnium', 'campania', 'apulia', 'lucania-bruttium', 'magna-graecia', 'cisalpina', 'liguria', 'venetia'].map((region) => ({
      target: { region },
      from: 10.2,
      ink: 'rome' as const,
      pulse: true,
    })),
    names: 'story',
    captions: [
      say(0.6, 7, 'By 475 the army in Italy answers to Orestes. He turns on Emperor Julius Nepos, who flees by sea to Dalmatia.'),
      say(8.0, 6.8, 'At Ravenna on 31 October, Orestes puts his son on the throne. Little beyond Italy remains of the west.'),
    ],
    // the days, 28 August for Nepos and 31 October for the boy, are the Fasti's
    sources: ['Anonymus Valesianus 7.36-37', 'Fasti Vindobonenses priores, year 475', 'Jordanes, Getica 241 and Romana 344', 'Marcellinus Comes, Chronicle 475'],
    still: 12,
  }),
];
