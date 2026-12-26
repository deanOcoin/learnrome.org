import { army, card, dolly, fig, fx, globe, k, keys, quote, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene, Vec3 } from '../../../stage/script';
import { ANTIOCH, ARGENTORATUM, CONSTANTINOPLE, LUTETIA, MEDIOLANUM, MOPSUCRENAE, NAISSUS, people, REMI, RIDER, sheet, SIRMIUM, SOLDIERS, TARSUS, VIENNA } from './look';

/**
 * Caesar in Gaul, 355 to 360: made Caesar with a line of Homer on his lips, the battle at
 * Strasbourg and Ammianus's count of its dead, the night at Paris when the army lifted him on a
 * shield (in first person, the neck chain coming up to crown him), and the march east that never
 * had to fight.
 */

const ALAMANNI: ArtRef[] = people(6, 40, 'german');

export const GAUL: readonly Scene[] = [
  globe('gaul', 12.2, {
    chapter: 'Caesar in Gaul',
    year: keys([0, 355], [6.5, 356], [9.8, 357]),
    roman: 'constantine-sons-337ce',
    shots: [k(0, { at: [9.5, 45.6], d: 0.34 }), k(5.2, { at: [6.2, 47.2], d: 0.42 }, 'inOut'), k(12.2, { at: [6.4, 48.1], d: 0.36 }, 'inOut')],
    routes: [
      { id: 'to-gaul', path: [MEDIOLANUM, [7.2, 45.1], VIENNA], from: 1.4, to: 5, ink: 'rome' },
      { id: 'rhine', path: [VIENNA, [4.8, 47.3], REMI, [6.4, 48.7], ARGENTORATUM], from: 5.6, to: 10.4, ink: 'rome' },
    ],
    marks: [
      { id: 'mediolanum', at: MEDIOLANUM, text: 'Mediolanum', glyph: 'crown', from: 0.4 },
      { id: 'vienna', at: VIENNA, text: 'Vienna', glyph: 'city', from: 4.6 },
      { id: 'argentoratum', at: ARGENTORATUM, text: 'Argentoratum', glyph: 'battle', from: 10.2 },
    ],
    lit: [{ target: { polity: 'alamanni' }, from: 5.6, ink: 'rival', pulse: true }],
    names: 'story',
    captions: [
      quote(0.6, 4.2, 'Purple death and mighty fate seized him.', 'Julian in his new purple, quoting the Iliad (Ammianus 15.8.17)'),
      say(5.3, 6.4, 'Emperor Constantius gives his bookish cousin the rank of Caesar and sends him to Gaul.'),
    ],
    still: 10.6,
    sources: ['Ammianus Marcellinus 15.8', 'Julian, Letter to the Athenians 277a-278a', 'Zosimus 3.1-3'],
  }),

  stage('strasbourg', 13, {
    set: sheet({ ground: { kind: 'grass', river: { at: -30, width: 10, along: 'z' } }, weather: { kind: 'dust', amount: 0.3 } }),
    camera: { ...dolly({ from: [-3.4, 2.0, 9], to: [0.4, 1.9, 8.5], look: [[-3, 1.6, -4], [-1, 1.6, -4]], t1: 13, fov: 38 }), keep: [6, 4] },
    cast: [
      // the Roman line on the left, the Alamanni on the right, the Rhine behind them
      army(SOLDIERS[0], [-5.6, 0, -6], 30, { kind: 'stand', pose: 'fight', rows: 3, gap: [0.85, 0.7], variants: SOLDIERS, seed: 5, jitter: 0.25 }),
      army(ALAMANNI[0], [6.2, 0, -6.2], 36, { kind: 'stand', pose: 'fight', rows: 3, gap: [0.8, 0.7], face: -1, variants: ALAMANNI, seed: 6, jitter: 0.35 }),
      // the horsemen who broke, turned back by him: riding in from the left under his standard
      fig(RIDER, keys<Vec3>([0, [-13, 0, -2.2]], [5.4, [-13, 0, -2.2]], [11, [-1.6, 0, -2.2], 'out']), { pose: keys<string>([0, 'stand'], [5.4, 'gallop'], [11, 'stand']), motion: { kind: 'gallop', speed: 3 } }),
      fig({ kit: 'draco-standard', pose: 'fly' }, keys<Vec3>([0, [-14.2, 2.2, -2.3]], [5.4, [-14.2, 2.2, -2.3]], [11, [-2.8, 2.2, -2.3], 'out']), { h: 2.6 }),
      army('cavalry', [-19, 0, -3.4], 5, { kind: 'gallop', shape: 'line', gap: [2.6, 1], speed: 2.2, dir: [1, 0, 0], seed: 9, from: 6.4 }),
      fig('tree-oak', [-16, 0, -22], { h: 8 }),
      fig('tree-oak', [17, 0, -24], { h: 9, face: -1 }),
    ],
    fx: [
      fx('dust-cloud', [0, 0, -7], { width: 16, size: 2.4, amount: 0.45, drift: 1 }),
      // the Alamanni's missiles falling on the Roman line
      fx('arrows', [0, 0, 0], { from: [7, 1.6, -7], to: [-5, 1.2, -6.5], n: 30, spread: 5, flight: 1.4, height: 6, every: 2.2, volleys: 4 }, { from: 0.5 }),
    ],
    captions: [
      title(0.6, 3.4, 'Argentoratum (Strasbourg), 357'),
      say(0.8, 4.5, "By Ammianus's count, 13,000 Romans face 35,000 Alamanni."),
      say(5.7, 6.3, 'His cavalry breaks. Under his dragon standard Julian rides out and turns the men back.'),
    ],
    still: 10.5,
    sources: ['Ammianus Marcellinus 16.12', 'Libanius, Oration 18.53-62', 'Julian, Letter to the Athenians 279a-c'],
  }),

  card('count', 10, {
    into: { kind: 'fade', dur: 1 },
    set: sheet(),
    card: {
      emblem: { kit: 'trophy' },
      figure: {
        value: '6,000',
        label: 'Alamanni dead on the field at Strasbourg, by Ammianus’s count',
        note: 'Rome lost 243 soldiers and four officers, he says. More Alamanni drowned in the Rhine than anyone could count.',
      },
    },
    captions: [say(0.8, 5.8, 'The Romans take Chnodomar, king of the Alamanni, alive. He dies a captive in Rome.')],
    sources: ['Ammianus Marcellinus 16.12.60-66'],
  }),

  stage('shield', 13.6, {
    chapter: 'Augustus',
    set: sheet({ ground: { kind: 'stone' }, far: [{ kind: 'walls', z: -120, h: 14, seed: 4 }] }),
    // first person: lifted on a shield above the soldiers' heads, then a fist comes up with the chain
    camera: {
      keys: [
        k(0, { pos: [0, 1.7, 6], look: [0, 1.8, -20], fov: 48 }),
        k(2.6, { pos: [0, 1.7, 6], look: [0, 1.8, -20], fov: 48 }),
        k(6, { pos: [0.1, 3.3, 6], look: [0, 2.2, -20], fov: 50, roll: -2 }, 'inOut'),
        k(13.6, { pos: [0, 3.4, 5.8], look: [0, 2.6, -20], fov: 50, roll: 1 }, 'inOut'),
      ],
      rig: { kind: 'stand', amount: 1.2 },
      shake: keys<number>([0, 0], [2.6, 0], [3.2, 0.35], [6.2, 0.15], [13.6, 0.05]),
      keep: [8, 4],
    },
    cast: [
      // the town on its island in the Seine, beyond the soldiers
      fig('palace', [10, 0, -60], { h: 12, face: -1 }),
      army(SOLDIERS[0], [0, 0, -2], 30, { kind: 'stand', pose: 'cheer', rows: 3, gap: [1.0, 1.6], variants: SOLDIERS, seed: 21, jitter: 0.4 }),
      army(SOLDIERS[1], [0.5, 0, -9], 40, { kind: 'stand', pose: 'raise', rows: 3, gap: [1.1, 1.8], variants: SOLDIERS, seed: 22, jitter: 0.5 }),
      fig({ kit: 'draco-standard', pose: 'fly' }, [-3.4, 1.6, -6], { h: 2.4 }),
      fig({ kit: 'draco-standard', pose: 'fly', seed: 2 }, [4.2, 1.6, -11], { h: 2.4 }),
      // the shield he stands on, rising into the foot of the view as they lift him
      fig('julian-shield', keys<Vec3>([0, [0, -1.1, -1.2]], [2.6, [0, -1.1, -1.2]], [6, [0, -0.29, -1.2], 'out'], [13.6, [0, -0.28, -1.2]]), { on: 'camera', h: 1.3 }),
      // the neck chain, held up from below into the view and on, over the top of it
      // near the middle, where an upright phone's narrow view still has it
      fig('julian-torque', keys<Vec3>([0, [0.06, -1.0, -1.1]], [7.6, [0.06, -1.0, -1.1]], [10, [0.06, -0.1, -1.1], 'out'], [11.8, [0.05, -0.02, -1.1]], [13.6, [0.04, 0.85, -1.1], 'in']), { on: 'camera', h: 0.5 }),
    ],
    captions: [
      title(0.6, 3.4, 'Lutetia (Paris), 360'),
      say(0.8, 5.6, "Constantius orders the troops east to fight Persia. Julian's men refuse."),
      say(6.8, 6.5, "They hoist Julian on a shield and hail him Augustus. A soldier's neck chain serves as a crown."),
    ],
    still: 10.6,
    sources: ['Ammianus Marcellinus 20.4.1-18', 'Julian, Letter to the Athenians 283a-285d', 'Zosimus 3.9'],
  }),

  globe('east', 14.1, {
    year: 361,
    roman: 'julian-361ce',
    shots: [k(0, { at: [11, 47], d: 0.5 }), k(6.5, { at: [24, 41.5], d: 0.58 }, 'inOut'), k(14.1, { at: [28.6, 40.4], d: 0.44 }, 'inOut')],
    routes: [
      { id: 'julian', path: [LUTETIA, [7.6, 47.56], [10, 48.4], [16.4, 48.2], SIRMIUM, NAISSUS], from: 0.8, to: 6.4, ink: 'rome' },
      { id: 'constantius', path: [ANTIOCH, TARSUS, MOPSUCRENAE], from: 6.2, to: 8.2, ink: 'rival', dashed: true },
      { id: 'city', path: [NAISSUS, [26.6, 42.1], CONSTANTINOPLE], from: 8.8, to: 11, ink: 'rome' },
    ],
    marks: [
      { id: 'lutetia', at: LUTETIA, text: 'Lutetia', glyph: 'crown', from: 0.4 },
      { id: 'naissus', at: NAISSUS, text: 'Naissus', glyph: 'dot', from: 6 },
      { id: 'mopsucrenae', at: MOPSUCRENAE, text: 'Constantius dies', glyph: 'death', from: 8.2 },
      { id: 'constantinople', at: CONSTANTINOPLE, text: 'Constantinople', glyph: 'crown', from: 10.8 },
    ],
    names: 'story',
    captions: [
      say(0.6, 6, 'In 361 Julian marches east along the Danube to wrest the empire from Constantius.'),
      say(7, 7, 'Marching to meet him, Constantius dies of fever in Cilicia. They say he named Julian heir.'),
    ],
    still: 11.6,
    sources: ['Ammianus Marcellinus 21.8-21.15.5 and 22.2', 'Zosimus 3.10-11', 'Julian, Letter 8 (to Maximus)'],
  }),
];

