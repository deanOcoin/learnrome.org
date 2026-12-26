import { aside, fig, globe, k, keys, pushIn, quote, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { carve, OLD, tablet } from './stone';

/**
 * the frontiers he moved, on the globe: Egypt, Galatia, the Alps and the Danube, Germany as far
 * as the Elbe; then Varus's march, and the old man at his door. the eagles go one by one: the
 * three legions' numbers were never used again. his own account, finished after it, still claims
 * Germany to the Elbe, and that is what is cut in the stone as he weeps.
 */

const VETERA: readonly [number, number] = [6.45, 51.66];
const ELBE: readonly [number, number] = [11.65, 52.13];
const KALKRIESE: readonly [number, number] = [8.13, 52.41];

export const GERMANY: readonly Scene[] = [
  globe('frontiers', 21.5, {
    chapter: 'I pacified Germany',
    year: keys([0, -30], [4, -25], [8, -16], [11, -12], [14, 6], [17, 9]),
    roman: keys([0, 'egypt-annexed-30bce'], [4, 'augustus-consolidates-25bce'], [8, 'danube-frontier-16bce'], [11, 'germania-campaigns-12bce'], [14, 'judaea-province-6ce'], [19.6, 'teutoburg-9ce']),
    shots: [k(0, { at: [24, 39], d: 1.25 }), k(8, { at: [18, 44.5], d: 1.0 }, 'inOut'), k(14, { at: [10.5, 49.6], d: 0.55 }, 'inOut'), k(21.5, { at: [8.6, 52], d: 0.24 }, 'inOut')],
    routes: [
      { id: 'drusus', path: [VETERA, [7.6, 51.75], [9.9, 51.9], ELBE], from: 10.6, to: 13.4, ink: 'rome', dashed: true },
      { id: 'varus', path: [[8.92, 52.29], [8.55, 52.36], KALKRIESE], from: 16.2, to: 19.4, ink: 'rome' },
    ],
    marks: [
      { id: 'elbe', at: ELBE, text: 'Elbe', glyph: 'dot', from: 13 },
      { id: 'teutoburg', at: KALKRIESE, text: 'Teutoburg', glyph: 'battle', from: 19.4 },
    ],
    lit: [
      { target: { region: 'aegyptus' }, from: 0.6, to: 4.6, ink: 'rome', pulse: true },
      { target: { region: 'galatia' }, from: 4, to: 8.6, ink: 'rome', pulse: true },
      { target: { region: 'raetia' }, from: 8, to: 13, ink: 'rome', pulse: true },
      { target: { region: 'noricum' }, from: 8, to: 13, ink: 'rome', pulse: true },
      { target: { region: 'pannonia' }, from: 8.4, to: 13, ink: 'rome', pulse: true },
      { target: { region: 'moesia' }, from: 8.8, to: 13, ink: 'rome', pulse: true },
      { target: { region: 'germania-magna' }, from: 19.6, ink: 'rival', pulse: true },
    ],
    names: 'story',
    captions: [
      quote(0.6, 6.8, 'I enlarged the frontiers of every province that had as neighbors peoples not subject to our rule.', 'Augustus, Res Gestae 26'),
      say(7.8, 6.6, "His stepsons push Rome's frontier to the Danube. Armies cross the Rhine to turn Germany into a province."),
      say(14.6, 6.6, "In 9 CE Varus, Germany's governor and consul the year of the altar, leads three legions into an ambush."),
    ],
    sources: ['Res Gestae 26-30', 'Cassius Dio 54.20-22, 55.1-2 and 56.18-22', 'Velleius Paterculus 2.95-97 and 2.117-119', 'Strabo 4.6.9 and 7.1.3'],
  }),

  stage('legions', 20, {
    still: 16.7,
    set: tablet(),
    camera: { ...pushIn({ pos: [0.3, 1.5, 5], look: [0.9, 1.8, -8], t1: 20, by: 0.12, fov: 36 }), keep: [8.6, 3.8] },
    cast: [
      fig('augustus-door', [0.2, 0, -14], { h: 5.5 }),
      // the old man at his door, his head against the post
      fig(OLD, [-0.25, 0, -6.6], { face: 1, h: 2.3, turn: [k(0, -2), k(7.2, -2), k(8.2, -8, 'out')] }),
      fig({ kit: 'lampstand', pose: 'burn' }, [-2.8, 0, -7.6]),
      // the three eagles, one for each lost legion, cut away one after another
      fig('eagle-standard', [1.7, 0, -8.4], { h: 3.1, show: keys([0, 1], [13, 1], [14.2, 0, 'in']) }),
      fig('eagle-standard', [2.8, 0, -8.6], { h: 3.1, show: keys([0, 1], [14.4, 1], [15.6, 0, 'in']) }),
      fig('eagle-standard', [3.9, 0, -8.8], { h: 3.1, show: keys([0, 1], [17, 1], [18.2, 0, 'in']) }),
    ],
    fx: [carve('GERMANIAM QVA INCLVDIT OCEANVS A GADIBVS|AD OSTIVM ALBIS FLVMINIS PACAVI', { from: 12.1, time: 4.4 })],
    captions: [
      say(0.8, 6.4, 'Arminius, a German prince in Roman service, wipes them out. Rome never uses those legion numbers again.'),
      quote(7.4, 4.4, 'Quinctilius Varus, give me back my legions!', 'Augustus, beating his head against a door, in Suetonius (Augustus 23)'),
      // it does name him once, dating the return the altar was voted for: "Ti. Nerone P. Quintilio consulibus" (RG 12.2)
      aside(12.1, 7, "In his account Germany is pacified right up to the Elbe's mouth. Varus gets a mention as consul alone."),
    ],
    sources: ['Suetonius, Augustus 23', 'Cassius Dio 56.18-24', 'Velleius Paterculus 2.117-120', 'Res Gestae 26.2', 'Tacitus, Annals 1.60-62'],
  }),
];
