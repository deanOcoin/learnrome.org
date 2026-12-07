import { army, aside, crowd, fig, fx, k, keys, say, stage, title, view } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { draft, onMap, sheet, site } from './look';

/**
 * the state redrawn: the survey's provinces cut in two by the pen and gathered into dioceses,
 * Italy made provinces with the rest; the price edict cut in stone while the caption reads it, its
 * real first entries (an army measure of wheat, a pint of Celtic beer and of Egyptian); and the
 * persecution of 303, told with restraint: the church facing his palace is rubbed off the sheet,
 * nothing of what came after is drawn.
 */

const FOOT: Vec3 = [0, 0.6, -16];
const H = 11;
const MID: Vec3 = [0, FOOT[1] + H / 2, FOOT[2]];
const ITALY = onMap(FOOT, H, 13, 42.6, 0);

// the edict's slab, and the face its lines are cut on
const SLAB: Vec3 = [0, 0, -9];

export const STATE: readonly Scene[] = [
  stage('provinces', 15.6, {
    chapter: 'The empire redrawn',
    into: { kind: 'wipe', dur: 1.2 },
    set: sheet(),
    // the whole survey while the pen cuts it, then in toward Italy as the caption reaches it
    camera: {
      keys: [k(0, view([0, MID[1] - 0.9, 4.4], [0, MID[1] - 0.9, MID[2]], 40)), k(7.6, view([0, MID[1] - 0.9, 4], [0, MID[1] - 0.9, MID[2]], 40), 'inOut'), k(15.6, view([ITALY[0] * 0.6, ITALY[1] - 0.4, -4.4], [ITALY[0] * 0.6, ITALY[1] - 0.2, FOOT[2]], 40), 'inOut')],
      keep: [15, 14],
    },
    // the survey as he found it, put down quickly; then the pen goes over it twice. drawn by the
    // effect throughout: a cut-out would lie over any effect, however near
    fx: [
      draft('diocletian-map', FOOT, { h: H, mode: 'right', dur: 1.2, ghost: 0.3 }),
      draft('diocletian-map', [FOOT[0], FOOT[1], FOOT[2] + 0.03], { h: H, mode: 'right', opts: 'layer=new', dur: 4.4, from: 1.8, ghost: 0 }),
      draft('diocletian-map', [FOOT[0], FOOT[1], FOOT[2] + 0.05], { h: H, mode: 'right', opts: 'layer=dioceses', dur: 4.2, from: 8, ghost: 0 }),
    ],
    captions: [
      say(0.8, 6.8, 'He redraws the map. Some fifty provinces become about a hundred, and governors no longer command troops.'),
      say(7.9, 7, 'The new provinces are grouped in twelve dioceses. Even Italy is cut into provinces and taxed like the rest.'),
    ],
    still: 13,
    sources: ['Lactantius, On the Deaths of the Persecutors 7.4', 'the Verona List (Laterculus Veronensis), about 314', 'A. H. M. Jones, The Later Roman Empire (1964)'],
  }),

  stage('edict', 15.6, {
    into: { kind: 'wipe', dur: 1.2 },
    set: site({ ground: { kind: 'stone' }, far: [{ kind: 'city', z: -380, h: 34, seed: 6 }] }),
    camera: { keys: [k(0, view([-1.6, 2.2, 5.4], [0, 2.4, -9], 40)), k(15.6, view([0.8, 2.6, 3.6], [0.4, 2.7, -9], 40), 'inOut')], keep: [8.6, 5.2] },
    cast: [
      fig('diocletian-slab', SLAB, { h: 5.4, flat: true }),
      // people come to read it, a labourer pointing at a price (his pick, swung at the slab, read
      // as smashing it)
      fig({ kit: 'worker', v: { tool: 'none' }, seed: 9 }, [2.8, 0, -7.6], { face: -1, pose: 'point' }),
      crowd('crowd-person', [-4.6, 0, -8.2], 4, { spread: 1.1, seed: 61 }),
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [-22, 0, -58], { h: 16 }),
      fig('basilica', [26, 0, -66], { h: 15, face: -1 }),
    ],
    fx: [
      // the first entries of the list as the stones give them: an army measure of wheat, 100
      // denarii; Celtic beer by the Italian pint, 4; Egyptian beer, 2 (kastrensem with modium:
      // the stones abbreviate it k. m.)
      fx('res-gestae', [0, 3.45, -8.95], { text: 'FRVMENTI KASTRENSEM MODIVM VNVM|DENARIIS CENTVM|CERVESAE CAMI SEXTARIVM VNVM|DENARIIS QVATTVOR|ZYTHI SEXTARIVM VNVM|DENARIIS DVOBVS', world: true, width: 3.7, time: 9, deepen: 0.6 }, { from: 1.2 }),
    ],
    captions: [
      title(0.6, 3.4, 'The eastern provinces, 301'),
      say(1.2, 6.8, 'He fixes top prices for over a thousand goods and wages, on pain of death, and has the list cut in stone.'),
      say(8.4, 6.6, 'It prices wheat, Gallic beer, a haircut. Goods vanish from sale, Lactantius says, and the law lapses.'),
    ],
    still: 13,
    sources: ['the Edict on Maximum Prices (inscriptions from Aphrodisias, Stratonicea and elsewhere)', 'Lactantius, On the Deaths of the Persecutors 7.6-7'],
  }),

  stage('church', 20.2, {
    chapter: 'The persecution',
    into: { kind: 'wipe', dur: 1.2 },
    set: site({ sky: { preset: 'dawn', sun: { az: 40, el: 4 } }, far: [{ kind: 'hills', z: -420, h: 70, seed: 5 }, { kind: 'sea', z: -900, seed: 2 }] }),
    // the church in the middle, where a phone keeps it; the palace stands behind it to the right.
    // close enough that the guard reads as men, not a row of ticks
    camera: { keys: [k(0, view([-10, 3.6, 12], [-7, 8, -60], 40)), k(20.2, view([-8.4, 4.4, 6], [-6.5, 8.6, -60], 40), 'inOut')], keep: [28, 18] },
    cast: [
      // his palace behind, and across from it the church, in sight of it (Lactantius 12). the
      // church drawing, not the forum's basilica, which the edict scene has just shown. the palace
      // in from the right edge, now that the camera stands closer
      fig('palace', [36, 4, -110], { h: 24, face: -1 }),
      fig('tree-cypress', [-30, 0, -66], { h: 13 }),
      fig('tree-cypress', [14, 0, -70], { h: 12 }),
      // no cross on its gable: a church of 303 carried none
      fig({ kit: 'church', v: { cross: false } }, [-10, 0, -58], { h: 12, to: 6.2 }),
      // the guard marches up at first light and halts before it, inside a phone's view; they are
      // still standing there when it has gone
      {
        ...army({ kit: 'legionary', v: { era: 'late' } }, [0, 0, 0], 10, { kind: 'march', rows: 2, gap: [1.5, 1.3], speed: 1.3, seed: 31 }),
        at: keys<Vec3>([0, [-20, 0, -34]], [6, [-11, 0, -34]]),
        pose: keys<string>([0, 'march'], [6, 'stand']),
      },
    ],
    fx: [draft('church', [-10, 0, -58], { h: 12, mode: 'down', opts: 'cross=false', erase: true, dur: 3.6, from: 6.2, ghost: 0, glow: 1.4, px: 360 })],
    captions: [
      title(0.6, 3.4, 'Nicomedia, 23 February 303'),
      say(1.2, 6.6, 'At dawn soldiers break into the church that faces his palace, burn its scriptures and pull it down.'),
      say(8, 6, 'Edicts follow: churches destroyed, clergy jailed, then in 304 sacrifice or death for all.'),
      // not "the west": Maximian enforced it in Italy and Africa; only Constantius held back (Lactantius 15.7)
      aside(14.2, 6, 'It is barely enforced in Gaul and Britain. In the east thousands die, most after he retires.'),
    ],
    // the still: the church still standing, across from the palace
    still: 4,
    sources: ['Lactantius, On the Deaths of the Persecutors 10-15', 'Eusebius, Church History 8.2-6', 'W. H. C. Frend, Martyrdom and Persecution in the Early Church (1965)'],
  }),
];
