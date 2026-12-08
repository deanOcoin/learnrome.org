import { army, dolly, fig, k, pushIn, quote, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { AGRIPPA, carve, tablet, YOUNG } from './stone';

/**
 * the hook and the heir: the bronze account set up before his tomb, its first line cut as he
 * speaks it, then the eighteen-year-old at Apollonia who hears that Caesar is dead and his heir.
 */

export const HEIR: readonly Scene[] = [
  stage('tomb', 15, {
    chapter: 'I raised an army',
    still: 13.6,
    set: tablet(),
    camera: { ...pushIn({ pos: [0, 1.6, 10], look: [0, 1.7, -9], t1: 15, by: 0.08, fov: 36 }), keep: [10.4, 4.6] },
    cast: [
      // the great drum of the Mausoleum under its earth and evergreens, his statue on top
      fig('augustus-mausoleum', [0, 0, -100], { h: 18 }),
      fig('tree-cypress', [-20, 0, -96], { h: 10 }),
      fig('tree-cypress', [-25, 0, -104], { h: 11.5 }),
      fig('tree-cypress', [21, 0, -97], { h: 10.5, face: -1 }),
      fig('tree-cypress', [26.5, 0, -106], { h: 12, face: -1 }),
      // the two bronze pillars before its door, with the account cut on them
      fig({ kit: 'augustus-pillar', seed: 1 }, [-3.35, 0, -9], { h: 3.3 }),
      fig({ kit: 'augustus-pillar', seed: 2 }, [3.35, 0, -9], { h: 3.3 }),
      // a few Romans come to read it, inside the frame at the end of the push-in (a phone keeps only the pillars)
      fig({ kit: 'citizen', seed: 4 }, [-5.0, 0, -5.4], { face: 1, pose: 'point' }),
      fig({ kit: 'woman', seed: 3 }, [-5.8, 0, -6.2], { face: 1 }),
      fig({ kit: 'senator', seed: 9 }, [4.9, 0, -5.6], { face: -1 }),
      fig({ kit: 'child', seed: 2 }, [5.6, 0, -5.3], { face: -1 }),
    ],
    fx: [
      carve('RES GESTAE DIVI AVGVSTI', { from: 0.3, time: 3.2, y: 0.125, size: 0.062 }),
      carve('ANNOS VNDEVIGINTI NATVS EXERCITVM PRIVATO|CONSILIO ET PRIVATA IMPENSA COMPARAVI', { from: 8.2, time: 5.2, y: 0.245, size: 0.034 }),
    ],
    captions: [
      say(0.8, 6.6, 'When he dies in 14 CE, he leaves an account of his life, to be cut in bronze before his tomb.'),
      quote(8.2, 6.4, 'At nineteen, on my own initiative and at my own expense, I raised an army.', 'Augustus, Res Gestae 1'),
    ],
    sources: ['Suetonius, Augustus 101.4', 'Res Gestae 1', 'Strabo, Geography 5.3.8'],
  }),

  stage('apollonia', 18, {
    still: 16.6,
    set: tablet(),
    // the same drift as before, set 0.8 m to the right so the three men are the middle of the picture
    // at the end, and a box an upright phone can hold them in at twice the size (it was 7.5 m)
    camera: { ...dolly({ from: [3.0, 1.6, 7], to: [1.2, 1.6, 6.2], look: [[1.6, 1.7, -4], [0.6, 1.7, -4]], t1: 18, fov: 36 }), keep: [4.6, 3.4] },
    cast: [
      // the army gathering for Caesar's war in Parthia, drilling by the sea
      fig({ kit: 'liburnian', v: { sail: true } }, [-30, 0, -95], { h: 8, motion: { kind: 'float', speed: 0.1, amount: 0.2 } }),
      fig({ kit: 'liburnian', v: { sail: false } }, [24, 0, -120], { h: 7, face: -1, motion: { kind: 'float', speed: 0.12, amount: 0.2 } }),
      fig('tent', [-14, 0, -30], { crowd: { n: 5, shape: 'line', gap: [7, 0], seed: 3 } }),
      army({ kit: 'legionary', v: { era: 'republic' } }, [-10, 0, -17], 18, { kind: 'march', rows: 2, gap: [1.4, 1.5], speed: 0.9, seed: 12 }),
      // the young man and Agrippa, and the freedman come with his mother's letter
      fig(YOUNG, [1.2, 0, -3.6], { face: -1 }),
      fig(AGRIPPA, [2.6, 0, -4.4], { face: -1 }),
      fig({ kit: 'citizen', seed: 21 }, [k(0, [-6.5, 0, -3.4]), k(6, [-0.2, 0, -3.5], 'out')], { pose: [k(0, 'walk'), k(6, 'stand')], motion: { kind: 'walk', speed: 1.1 } }),
    ],
    // the name he takes from the will
    fx: [carve('C IVLIVS CAESAR', { from: 13.6, time: 2.8, y: 0.2, size: 0.07 })],
    captions: [
      title(0.6, 3.4, 'Apollonia, March 44 BCE'),
      say(1.2, 6.4, "Gaius Octavius is eighteen and often ill, waiting across the Adriatic for Caesar's war in Parthia."),
      say(8, 5, 'A letter from his mother brings the news. Caesar is dead.'),
      // he learns of the adoption only once he has crossed to Italy (Appian 3.10-11, Nicolaus 17-18)
      say(13.2, 4.7, "In Italy he learns the will makes him Caesar's son. He takes the name."),
    ],
    sources: ['Nicolaus of Damascus, Life of Augustus 16-18', 'Suetonius, Augustus 8.2', 'Appian, Civil Wars 3.9-11', 'Velleius Paterculus 2.59-60'],
  }),
];
