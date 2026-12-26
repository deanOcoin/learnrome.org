import { army, crowd, dolly, fig, pushIn, quote, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { carve, PRINCEPS, tablet } from './stone';

/**
 * January 27 BCE: the state handed back in a session rehearsed beforehand (Dio says so), the
 * provinces with the legions handed straight back to him, and the name, with the laurels and the
 * oak crown the senate voted his door.
 */

export const PRINCEPS_SCENES: readonly Scene[] = [
  stage('senate', 15.5, {
    chapter: 'I was named Augustus',
    set: tablet({ sky: { preset: 'interior' } }),
    camera: { ...pushIn({ pos: [0, 1.6, 8], look: [0, 1.9, -10], t1: 15.5, by: 0.14, fov: 36 }), keep: [11, 5] },
    cast: [
      fig('curia', [0, 0, -40], { h: 10.5 }),
      // the senators on their benches either side, turned to the middle
      army('senator', [-5.6, 0, -8], 12, { kind: 'stand', pose: 'sit', rows: 2, gap: [1.05, 1.4], face: 1, seed: 41, variants: ['senator', { kit: 'senator', v: { age: 'old' } }] }),
      army('senator', [5.6, 0, -8], 12, { kind: 'stand', pose: 'sit', rows: 2, gap: [1.05, 1.4], face: -1, seed: 42, variants: ['senator', { kit: 'senator', v: { age: 'old' } }] }),
      // and he stands between them with the state in his hands, offering it back
      fig(PRINCEPS, [0.2, 0, -6.6], { pose: 'raise', face: -1 }),
      fig('curule-chair', [1.6, 0, -7.4], { h: 1 }),
    ],
    fx: [carve('REM PVBLICAM EX MEA POTESTATE IN SENATVS|POPVLIQVE ROMANI ARBITRIVM TRANSTVLI', { from: 1, time: 6 })],
    captions: [
      title(0.6, 3.4, 'Rome, January 27 BCE'),
      quote(1.2, 7, 'I transferred the republic from my power to the control of the senate and the Roman people.', 'Augustus, Res Gestae 34'),
      say(8.8, 6.4, 'The senate begs him to keep the provinces with legions under his command. He agrees to ten years.'),
    ],
    sources: ['Res Gestae 34.1', 'Cassius Dio 53.2-12', 'Strabo 17.3.25'],
  }),

  stage('door', 14.5, {
    still: 6.2,
    set: tablet(),
    camera: { ...dolly({ from: [-1, 1.6, 8], to: [0.4, 1.6, 7.2], look: [[-0.3, 2.6, -14], [0.2, 2.7, -14]], t1: 14.5, fov: 38 }), keep: [13, 6.5] },
    cast: [
      fig('augustus-door', [0, 0, -16], { h: 6.6 }),
      // people come to look at the honours, one pointing them out: no raised arms, which in
      // profile read as the modern salute his twentieth-century admirers claimed from him
      crowd('crowd-person', [-6.4, 0, -9], 7, { spread: 1.1, seed: 51, pose: 'stand' }),
      crowd('crowd-person', [6.6, 0, -9.4], 7, { spread: 1.1, seed: 52, pose: 'stand' }),
      fig({ kit: 'citizen', seed: 53 }, [-4.4, 0, -8.2], { face: 1, pose: 'point' }),
      fig({ kit: 'priest', seed: 3 }, [-2.4, 0, -11.4], { face: 1 }),
      fig({ kit: 'vestal', seed: 2 }, [2.6, 0, -11.6], { face: -1 }),
    ],
    fx: [carve('QVO PRO MERITO MEO SENATVS CONSVLTO|AVGVSTVS APPELLATVS SVM', { from: 0.6, time: 5 })],
    captions: [
      quote(0.8, 6.6, 'For this the senate named me Augustus, and the doorposts of my house were dressed in laurel.', 'Augustus, Res Gestae 34'),
      say(7.8, 6.4, 'The name Romulus sounds too much like a king. They settle on Augustus, a word for sacred things.'),
    ],
    sources: ['Res Gestae 34.2', 'Suetonius, Augustus 7.2', 'Cassius Dio 53.16.6-8', 'Ovid, Fasti 1.587-616'],
  }),
];
