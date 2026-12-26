import { aside, crane, crowd, dolly, far, fig, globe, k, quote, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { carve, tablet } from './stone';

/**
 * 43 and 42 BCE: the three men made a dictatorship by law, the lists in the Forum, Cicero, and
 * Philippi, where his own account and what happened part company. nothing is drawn of the killing.
 */

const BRUNDISIUM: readonly [number, number] = [17.94, 40.64];
const DYRRHACHIUM: readonly [number, number] = [19.45, 41.32];
const PHILIPPI: readonly [number, number] = [24.29, 41.01];

const FORUM = tablet({ far: [far('city', -260, { h: 34, v: { city: 'rome' }, seed: 2 })] });

export const TRIUMVIRS: readonly Scene[] = [
  stage('lists', 18, {
    chapter: 'Three men to set the state in order',
    set: FORUM,
    camera: { ...dolly({ from: [-4, 1.6, 8], to: [1.5, 1.6, 7.4], look: [[-3, 2.3, -12], [1.5, 2.3, -12]], t1: 18, fov: 40 }), keep: [13, 6] },
    cast: [
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [-22, 0, -70], { h: 20 }),
      fig('basilica', [26, 0, -84], { h: 18, face: -1 }),
      fig('augustus-rostra', [11, 0, -34], { h: 4 }),
      // the boards with the names, tall enough to read over the heads of the people reading them
      fig({ kit: 'augustus-list', seed: 1 }, [-5, 0, -12], { h: 3.2 }),
      fig({ kit: 'augustus-list', seed: 2 }, [-1.5, 0, -12.6], { h: 3.2 }),
      fig({ kit: 'augustus-list', seed: 3 }, [2, 0, -12.2], { h: 3.2 }),
      crowd('crowd-person', [-1.6, 0, -9.4], 13, { spread: 1.3, seed: 31, pose: 'stand' }),
      fig({ kit: 'crowd-person', seed: 40 }, [-3.4, 0, -10.6], { pose: 'point' }),
      fig({ kit: 'legionary', v: { era: 'republic' }, seed: 5 }, [5.6, 0, -11], { face: -1 }),
      fig({ kit: 'legionary', v: { era: 'republic' }, seed: 6 }, [6.8, 0, -11.8], { face: -1 }),
    ],
    fx: [carve('TRIVMVIRVM REI PVBLICAE CONSTITVENDAE|FVI PER CONTINVOS ANNOS DECEM', { from: 0.6, time: 5.6 })],
    captions: [
      quote(0.8, 6.4, 'For ten years running I was one of the three men for setting the state in order.', 'Augustus, Res Gestae 7'),
      say(7.6, 6.3, 'In 43 BCE a law gives Octavian, Antony and Lepidus that power. Their death lists appear in the Forum.'),
      say(14, 3.9, 'On those lists Appian finds about 300 senators and 2,000 knights.'),
    ],
    sources: ['Res Gestae 7', 'Appian, Civil Wars 4.2-11', 'Cassius Dio 47.2-3'],
  }),

  stage('cicero', 14, {
    still: 11,
    set: FORUM,
    camera: { ...crane({ at: [0.4, 8], y: [1.3, 2.1], look: [[0.6, 2.0, -12], [0.8, 2.7, -12]], t1: 14, fov: 36 }), keep: [10.5, 5] },
    cast: [
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [-20, 0, -60], { h: 14 }),
      fig('basilica', [24, 0, -70], { h: 13, face: -1 }),
      fig('augustus-rostra', [0.6, 0, -12], { h: 3.4 }),
      // the crowd keeps its distance either side and looks up at the empty platform
      crowd('crowd-person', [-5.2, 0, -6.4], 7, { spread: 1.1, seed: 33, pose: 'stand' }),
      crowd('crowd-person', [6, 0, -6.8], 7, { spread: 1.1, seed: 35, pose: 'stand' }),
      fig({ kit: 'citizen', seed: 36 }, [-2.6, 0, -5], { face: 1, pose: 'point' }),
    ],
    // his name, cut as the narration reaches his death
    fx: [carve('M TVLLIVS CICERO', { from: 7.4, time: 2.8, y: 0.2, size: 0.07 })],
    captions: [
      say(0.8, 6.2, 'Antony wants Cicero on the list. Octavian resists for two days, Plutarch says, then gives in.'),
      say(7.2, 6.7, 'Cicero is killed in December. His head and hands go on display on the Rostra where he once spoke.'),
    ],
    sources: ['Plutarch, Cicero 46-49', 'Appian, Civil Wars 4.19-20', 'Suetonius, Augustus 27.1'],
  }),

  globe('philippi', 18, {
    chapter: 'I beat them twice in battle',
    year: -42,
    roman: 'philippi-42bce',
    shots: [k(0, { at: [17.5, 41.2], d: 0.5 }), k(7, { at: [21.6, 41.0], d: 0.34 }, 'inOut'), k(18, { at: [24.1, 41.0], d: 0.16 }, 'inOut')],
    routes: [
      { id: 'egnatia', path: [BRUNDISIUM, DYRRHACHIUM, [20.8, 41.11], [22.94, 40.64], [23.85, 40.95], PHILIPPI], from: 1, to: 8.4, ink: 'rome' },
      { id: 'liberators', path: [[28.04, 38.48], [26.4, 40.15], [25.3, 40.85], PHILIPPI], from: 2, to: 8.4, ink: 'rival', dashed: true },
    ],
    marks: [
      { id: 'brundisium', at: BRUNDISIUM, text: 'Brundisium', glyph: 'city', from: 0.6 },
      { id: 'philippi', at: PHILIPPI, text: 'Philippi', glyph: 'battle', from: 8.2 },
    ],
    names: 'story',
    captions: [
      quote(0.6, 7, 'Those who killed my father I drove into exile, and when they made war I beat them twice in battle.', 'Augustus, Res Gestae 2'),
      // the first battle is Antony's against Cassius while Brutus takes Octavian's camp; the second is Antony's too
      say(8, 5.7, 'At Philippi in 42 BCE Antony wins the day. Octavian lies ill as Brutus takes his camp.'),
      aside(13.8, 4.2, "Pliny lists three days hiding in a marsh among Octavian's troubles."),
    ],
    sources: ['Res Gestae 2', 'Plutarch, Brutus 41-52 and Antony 22', 'Suetonius, Augustus 13 and 91', 'Pliny the Elder, Natural History 7.148', 'Appian, Civil Wars 4.105-131'],
  }),
];
