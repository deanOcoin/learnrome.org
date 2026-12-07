import { crowd, dolly, fig, k, keys, pushIn, quote, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { carve, LIVIA, tablet } from './stone';

/**
 * how it ended: first person from the bed at Nola, the mirror, the friends asked whether he had
 * played his part well; then he sends them away and dies in Livia's arms (Suetonius 99, told as
 * Suetonius tells it: he asks for applause, but no source says it came, so none is drawn). the
 * month that carries his name; and the last line of his account, which survives because a city in
 * Galatia cut a copy on its temple wall.
 */

export const NOLA: readonly Scene[] = [
  stage('nola', 21, {
    chapter: 'In my seventy-sixth year',
    into: { kind: 'fade', dur: 1.4 },
    still: 12.4,
    set: tablet({ sky: { preset: 'interior' } }),
    // first person, lying back on the pillows: the friends stand round the bed, looking down
    camera: {
      // still while the friends are there; once they have gone, the eyes go to Livia
      keys: [
        k(0, { pos: [0.2, 0.8, 2.6], look: [0, 2.05, -6], fov: 46 }),
        k(14.6, { pos: [0.15, 0.79, 2.42], look: [0, 2.07, -6], fov: 45.5 }, 'inOut'),
        k(21, { pos: [0.05, 0.78, 2.3], look: [-1, 2.05, -6], fov: 45 }, 'inOut'),
      ],
      rig: { kind: 'stand', amount: 0.35 },
      keep: [6, 2.4],
    },
    cast: [
      fig({ kit: 'lampstand', pose: 'burn' }, [-3.4, 0, -4.6]),
      // Livia at his side, the friends behind her; he sends them away and she stays
      fig(LIVIA, [-0.85, 0, -2.1], { face: 1 }),
      { ...crowd('senator', [0.7, 0, -3.5], 4, { spread: 1.1, seed: 71 }), face: 1, show: keys([0, 1], [14.6, 1], [16.4, 0, 'in']) },
      { ...crowd('senator', [2.9, 0, -3.3], 4, { spread: 1.1, seed: 73 }), face: -1, show: keys([0, 1], [14.9, 1], [16.7, 0, 'in']) },
      // the mirror he asked for, lowered once his hair is done
      fig('augustus-mirror', keys([0, [0, -0.43, -1]], [6.6, [0, -0.43, -1]], [8.4, [0, -1.3, -1], 'in']), { on: 'camera', h: 0.85 }),
    ],
    captions: [
      title(0.6, 3.4, 'Nola, August 14 CE'),
      say(1.2, 6.8, 'Dying at seventy-five, in the room where his father died, he asks for a mirror and has his hair combed.'),
      quote(8.2, 6.8, 'Have I played my part in the comedy of life well? Then applaud, and see me off the stage.', 'Augustus to his friends, as Suetonius tells it (Augustus 99)'),
      quote(15.6, 5, 'Livia, live mindful of our marriage, and farewell.', 'His last words, as Suetonius gives them (Augustus 99)'),
    ],
    sources: ['Suetonius, Augustus 98-100', 'Cassius Dio 56.29-31', 'Tacitus, Annals 1.5'],
  }),

  stage('august', 13.5, {
    into: { kind: 'fade', dur: 1.2 },
    still: 10,
    set: tablet(),
    camera: { ...pushIn({ pos: [0, 1.7, 7], look: [0, 1.95, -12], t1: 13.5, by: 0.1, fov: 36 }), keep: [10, 5] },
    cast: [
      // a calendar of Caesar's year cut in stone; once the decree is cut, SEX is recut as AVG. the
      // recut one comes up in front of the old, which stays whole: two half-faded slabs read as blank
      fig({ kit: 'augustus-fasti', v: { renamed: false } }, [0, 0, -12], { h: 3.6 }),
      fig({ kit: 'augustus-fasti', v: { renamed: true } }, [0, 0, -11.98], { h: 3.6, show: keys([0, 0], [5.4, 0], [6.6, 1]) }),
      fig({ kit: 'citizen', seed: 41 }, [-4.9, 0, -9.4], { face: 1, pose: 'point' }),
      fig({ kit: 'woman', seed: 42 }, [5, 0, -9.6], { face: -1 }),
    ],
    // the senate's decree, as Macrobius gives it: that this month be called Augustus
    fx: [carve('VT HIC MENSIS AVGVSTVS APPELLETVR', { from: 0.8, time: 4.4, y: 0.2, size: 0.05 })],
    captions: [
      say(0.8, 6, 'He dies on 19 August. In 8 BCE the senate had renamed the month Sextilis for him.'),
      say(7.2, 6.2, 'Suetonius says he chose it over September, his birth month, for its victories.'),
    ],
    sources: ['Suetonius, Augustus 31.2 and 100.1', 'Macrobius, Saturnalia 1.12.35', 'Cassius Dio 55.6.6-7'],
  }),

  stage('ankara', 13, {
    into: { kind: 'fade', dur: 1.2 },
    still: 10,
    set: tablet(),
    camera: { ...dolly({ from: [0.4, 1.7, 6], to: [0, 2, 11], look: [[0, 4.4, -24], [0, 4.6, -24]], t1: 13, fov: 40 }), keep: [16, 9] },
    cast: [
      // the temple of Rome and Augustus at Ancyra, its wall carved with the whole account
      fig({ kit: 'temple-roman', v: { columns: 8 } }, [0, 0, -30], { h: 13 }),
      fig({ kit: 'citizen', seed: 30 }, [-4.2, 0, -16], { face: 1, pose: 'point' }),
      fig({ kit: 'scholar', seed: 3 }, [-3, 0, -16.4], { face: 1 }),
      fig('tree-cypress', [-12, 0, -40], { h: 12 }),
      fig('tree-cypress', [13, 0, -42], { h: 13, face: -1 }),
    ],
    fx: [carve('CVM SCRIPSI HAEC ANNVM AGEBAM|SEPTVAGENSVMVM SEXTVM', { from: 0.6, time: 4.6, size: 0.052 })],
    captions: [
      quote(0.8, 5, 'When I wrote this I was in my seventy-sixth year.', 'Augustus, Res Gestae 35'),
      say(6.2, 6.4, 'The bronze in Rome is long gone. We can read it because a copy was cut on a temple wall at Ankara.'),
    ],
    sources: ['Res Gestae 35.2', 'The Monumentum Ancyranum, the temple of Rome and Augustus, Ankara'],
  }),
];
