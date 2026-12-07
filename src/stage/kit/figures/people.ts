import type { Vec2 } from '../../script';
import type { KitArt, Role } from '../types';
import { drawFigure, type Look } from './body';
import { rng } from './geom';
import { dims, FOOT_POSES, posed, solve, type Build, type Kit } from './puppet';

/**
 * the people: each is an outfit on the one puppet, with options a story can set and a seed
 * that varies height, build, stance and how a helmet sits, so a crowd of forty is not cloned.
 */

type V = Readonly<Record<string, string | number | boolean>>;
type Rnd = () => number;

interface PersonDef {
  readonly id: string;
  readonly about: string;
  /** box height in metres */
  readonly h: number;
  readonly aspect?: number;
  readonly anchor?: Vec2;
  readonly poses?: Readonly<Record<string, number>>;
  readonly options?: Readonly<Record<string, readonly (string | number | boolean)[]>>;
  readonly look: (v: V, r: Rnd, pose: string) => Look;
}

const pick = <T>(r: Rnd, xs: readonly T[]): T => xs[Math.floor(r() * xs.length) % xs.length];

function build(r: Rnd, o: Partial<Build> = {}): Build {
  return {
    tall: (o.tall ?? 1) * (0.95 + r() * 0.1),
    broad: (o.broad ?? 1) * (0.94 + r() * 0.13),
    belly: o.belly ?? r() * 0.35,
    woman: o.woman ?? false,
    child: o.child ?? false,
  };
}

/** a plain man in a tunic; every outfit starts here */
function plain(r: Rnd, o: Partial<Look> = {}): Look {
  return {
    build: build(r),
    nose: pick(r, ['straight', 'straight', 'hooked', 'snub'] as const),
    old: false,
    hair: 'short',
    hairRole: 'hair',
    beard: 'none',
    head: 'none',
    headRole: 'metal',
    crest: 'none',
    crestRole: 'accent',
    crown: 'none',
    tilt: (r() - 0.5) * 6,
    top: 'tunic',
    topRole: 'cloth',
    hem: 0.62,
    sleeves: 1,
    armour: 'none',
    armourRole: 'metal',
    beltRole: 'leather',
    drape: 'none',
    drapeRole: 'cloth',
    feet: 'sandal',
    feetRole: 'leather',
    shield: 'none',
    shieldRole: 'accent',
    emblem: 'none',
    kit: { near: 'none', far: 'none' },
    standard: 'eagle',
    extras: [],
    seat: 'stool',
    ...o,
  };
}

const SHIELD_PIGMENTS = ['legion-red', 'woad', 'malachite', 'ochre', 'black-glaze', 'imperial-purple', 'sienna', 'egyptian-blue'] as const;
const FIGHTERS_POSES = FOOT_POSES;
const CIVIL_POSES = FOOT_POSES;

const shieldPig = (v: V): string | undefined => (typeof v.shield === 'string' && v.shield !== 'legion-red' ? v.shield : undefined);

const DEFS: readonly PersonDef[] = [
  {
    id: 'legionary',
    about: 'a Roman legionary: by era, his helmet, armour, shield and pilum; carry a standard or the drawn sword',
    h: 2.9,
    poses: FIGHTERS_POSES,
    options: { era: ['empire', 'republic', 'late'], shield: SHIELD_PIGMENTS, carry: ['pilum', 'gladius', 'eagle', 'signum', 'vexillum', 'draco'], pack: [false, true] },
    look(v, r, pose) {
      const era = v.era === 'republic' || v.era === 'late' ? v.era : 'empire';
      const carry = typeof v.carry === 'string' ? v.carry : 'pilum';
      const std = carry === 'eagle' || carry === 'signum' || carry === 'vexillum' || carry === 'draco';
      const near: Kit['near'] = pose === 'fight' && !std ? (era === 'late' ? 'spear' : 'gladius') : std ? 'standard' : carry === 'gladius' ? 'gladius' : era === 'late' ? 'spear' : 'pilum';
      const kit: Kit = { near, far: 'shield', shieldOut: era === 'late' ? 30 : 28 };
      const base = plain(r, {
        build: build(r, { broad: 1.08 }),
        kit,
        hem: 0.6,
        belt: 'cingulum',
        scabbard: near === 'gladius' ? undefined : 'right',
        standard: std ? (carry as Look['standard']) : 'eagle',
        shieldPig: shieldPig(v),
        extras: v.pack === true ? ['pack'] : [],
        topRole: 'cloak',
      });
      if (era === 'republic')
        return { ...base, head: 'montefortino', headRole: 'gold', crest: 'feathers', crestRole: 'dark', armour: 'mail', shield: 'scutum-oval', emblem: 'none' };
      if (era === 'late')
        return {
          ...base,
          head: 'ridge',
          crest: 'none',
          armour: 'mail',
          shield: 'oval',
          emblem: 'rings',
          sleeves: 2,
          trousers: 'cloth2',
          feet: 'boot',
          belt: 'plain',
          topRole: 'cloth',
          hem: 0.7,
        };
      return { ...base, head: 'gallic', crest: std ? 'none' : 'knob', crestRole: 'accent', armour: 'segmentata', shield: 'scutum', emblem: 'wings' };
    },
  },
  {
    id: 'centurion',
    about: 'a centurion: the transverse crest, mail with his decorations, greaves, the vine stick of his rank; the sword drawn to fight',
    h: 2.5,
    poses: FIGHTERS_POSES,
    options: { shield: [false, true] },
    look(v, r, pose) {
      const fight = pose === 'fight';
      return plain(r, {
        build: build(r, { broad: 1.06, belly: 0.25 }),
        head: 'gallic',
        headRole: 'metal',
        crest: 'transverse',
        crestRole: 'accent',
        armour: 'mail',
        greaves: 'metal',
        belt: 'cingulum',
        scabbard: 'left',
        extras: ['phalerae'],
        cloak: { kind: 'back', role: 'cloak', len: 30 },
        kit: fight ? { near: 'gladius', far: v.shield === true ? 'shield' : 'none' } : { near: 'vine', far: v.shield === true ? 'shield' : 'none' },
        shield: v.shield === true ? 'scutum' : 'none',
        emblem: 'wings',
        topRole: 'cloak',
        beard: pick(r, ['none', 'stubble', 'short'] as const),
      });
    },
  },
  {
    id: 'general',
    about: 'a Roman general: muscled cuirass, the red cloak, a plumed Attic helmet (or bareheaded); points, speaks, draws his sword',
    h: 2.5,
    poses: FIGHTERS_POSES,
    options: { helmet: [true, false], beard: ['none', 'short', 'full'] },
    look(v, r, pose) {
      return plain(r, {
        build: build(r, { broad: 1.05 }),
        head: v.helmet === false ? 'none' : 'attic',
        headRole: 'gold',
        crest: v.helmet === false ? 'none' : 'plume',
        crestRole: 'accent',
        armour: 'muscle',
        armourRole: 'gold',
        pteruges: 'pale',
        cloak: { kind: 'back', role: 'cloak', len: 26 },
        greaves: 'gold',
        scabbard: pose === 'fight' ? undefined : 'left',
        feet: 'boot',
        beard: v.beard === 'short' || v.beard === 'full' ? v.beard : 'none',
        kit: pose === 'fight' ? { near: 'sword', far: 'none' } : { near: 'none', far: 'hip' },
        topRole: 'cloak',
      });
    },
  },
  {
    id: 'emperor',
    about: 'an emperor: in the toga, in armour, in the late robe and cloak, or in the jewelled loros of Byzantium; with a crown of his age',
    h: 2.4,
    poses: { ...CIVIL_POSES },
    options: {
      dress: ['toga', 'cuirass', 'robe', 'loros'],
      crown: ['none', 'laurel', 'diadem', 'radiate', 'crown'],
      beard: ['none', 'short', 'full', 'stubble'],
      age: ['grown', 'young', 'old'],
      seat: ['curule', 'throne', 'none'],
    },
    look(v, r, pose) {
      const dress = typeof v.dress === 'string' ? v.dress : 'toga';
      const crown = (typeof v.crown === 'string' ? v.crown : 'none') as Look['crown'];
      const beard = (v.beard === 'short' || v.beard === 'full' || v.beard === 'stubble' ? v.beard : 'none') as Look['beard'];
      const old = v.age === 'old';
      const seat = (v.seat === 'throne' || v.seat === 'none' ? v.seat : 'curule') as Look['seat'];
      const base = plain(r, { build: build(r, { belly: old ? 0.4 : 0.15 }), crown, beard, old, seat, hair: old ? 'bald' : 'short', nose: 'straight', tilt: 0 });
      if (dress === 'cuirass')
        return {
          ...base,
          armour: 'muscle',
          armourRole: 'gold',
          pteruges: 'pale',
          cloak: { kind: 'back', role: 'accent', len: 24 },
          feet: 'boot',
          topRole: 'cloak',
          kit: pose === 'fight' ? { near: 'sword', far: 'none' } : { near: 'none', far: 'hip' },
        };
      if (dress === 'robe')
        return {
          ...base,
          top: 'robe',
          topRole: 'pale',
          hem: 2,
          sleeves: 2,
          drape: 'chlamys',
          drapeRole: 'accent',
          stripe: 'gold',
          // the long purple cloak of the late emperors, falling behind to the calves
          cloak: { kind: 'back', role: 'accent', len: 26 },
          feet: 'shoe',
          feetRole: 'accent',
          kit: { near: 'sceptre', far: 'none' },
        };
      if (dress === 'loros')
        return {
          ...base,
          top: 'robe',
          topRole: 'accent',
          hem: 2,
          sleeves: 2,
          drape: 'loros',
          feet: 'shoe',
          feetRole: 'accent',
          beard: beard === 'none' ? 'short' : beard,
          crown: crown === 'none' ? 'crown' : crown,
          kit: { near: 'cross', far: 'none' },
        };
      return { ...base, top: 'tunic', topRole: 'pale', hem: 1.2, drape: 'toga', drapeRole: 'pale', stripe: 'accent', feet: 'shoe', feetRole: 'accent', kit: { near: 'none', far: 'toga' } };
    },
  },
  {
    id: 'senator',
    about: 'a senator in his toga with the purple stripe, and the senator\'s shoes',
    h: 2.2,
    poses: CIVIL_POSES,
    options: { age: ['grown', 'old'], seat: ['curule', 'stool', 'none'] },
    look(v, r) {
      const old = v.age === 'old' || r() > 0.7;
      return plain(r, {
        build: build(r, { belly: 0.2 + r() * 0.4 }),
        old,
        hair: old ? pick(r, ['bald', 'short'] as const) : 'short',
        hairRole: old ? 'pale' : 'hair',
        top: 'tunic',
        topRole: 'pale',
        hem: 1.2,
        drape: 'toga',
        drapeRole: 'pale',
        stripe: 'accent',
        feet: 'shoe',
        feetRole: 'dark',
        seat: (v.seat === 'stool' || v.seat === 'none' ? v.seat : 'curule') as Look['seat'],
        kit: { near: 'none', far: 'toga' },
      });
    },
  },
  {
    id: 'lictor',
    about:
      "a lictor, one of the attendants who walked ahead of a magistrate, the fasces on his shoulder (a consul had twelve, a dictator twenty-four): the toga in the city, the red cloak on campaign or in a triumph",
    h: 2.2,
    poses: CIVIL_POSES,
    options: { dress: ['toga', 'cloak'] },
    look(v, r) {
      const cloak = v.dress === 'cloak';
      return plain(r, {
        build: build(r, { broad: 1.04 }),
        top: 'tunic',
        topRole: cloak ? 'cloth' : 'pale',
        hem: cloak ? 0.9 : 1.15,
        belt: cloak ? 'plain' : undefined,
        drape: cloak ? 'none' : 'toga',
        drapeRole: 'pale',
        cloak: cloak ? { kind: 'back', role: 'accent', len: 40 } : undefined,
        hair: pick(r, ['short', 'curls'] as const),
        beard: pick(r, ['none', 'stubble', 'short'] as const),
        feet: cloak ? 'sandal' : 'shoe',
        kit: { near: 'fasces', far: cloak ? 'none' : 'toga' },
      });
    },
  },
  {
    id: 'citizen',
    about: 'a citizen of Rome in a tunic, or a woman in stola and palla; the seed changes cloth, hair and build',
    h: 2.2,
    poses: CIVIL_POSES,
    options: { woman: [false, true] },
    look(v, r) {
      if (v.woman === true) return womanLook(r, 'roman');
      const role = pick(r, ['cloth', 'cloth2', 'pale', 'cloak'] as const);
      return plain(r, {
        topRole: role,
        hem: 0.85,
        belt: 'plain',
        hair: pick(r, ['short', 'curls', 'short'] as const),
        hairRole: pick(r, ['hair', 'hair', 'dark'] as const),
        beard: pick(r, ['none', 'stubble', 'short', 'none'] as const),
        feet: pick(r, ['sandal', 'shoe', 'bare'] as const),
      });
    },
  },
  {
    id: 'woman',
    about:
      "a woman: a Roman matron in stola and palla, a queen of Egypt in her sheath dress and crown (Cleopatra), or an empress in purple and pearls; the empress's crown has no cross unless cross is true (Byzantium), and crown 'diadem' gives her a plain diadem",
    h: 2.4,
    poses: CIVIL_POSES,
    options: { queen: [false, true], empress: [false, true], crown: ['uraeus', 'hathor', 'diadem'], veil: [false, true], seat: ['stool', 'throne', 'none'], cross: [false, true] },
    look(v, r) {
      // as: 'queen' | 'empress' is taken too, for a story that names the look in one word
      const as = v.queen === true || v.as === 'queen' ? 'queen' : v.empress === true || v.as === 'empress' ? 'empress' : 'roman';
      const l0 = womanLook(r, as);
      const l = { ...l0, seat: (v.seat === 'throne' || v.seat === 'none' ? v.seat : 'stool') as Look['seat'] };
      if (as === 'queen') return { ...l, crown: (v.crown === 'hathor' || v.crown === 'diadem' ? v.crown : 'uraeus') as Look['crown'] };
      // the empresses the stories show are Rome's, from Agrippina to Zenobia: no cross on the crown
      const e = as === 'empress' ? { ...l, crown: (v.crown === 'diadem' ? 'diadem' : l.crown) as Look['crown'], crownCross: v.cross === true } : l;
      if (v.veil === true) return { ...e, head: 'veil', headRole: e.drapeRole };
      return e;
    },
  },
  {
    id: 'child',
    about: 'a child in a short tunic; option girl',
    h: 1.6,
    poses: CIVIL_POSES,
    options: { girl: [false, true] },
    look(v, r) {
      const girl = v.girl === true;
      return plain(r, {
        build: build(r, { child: true, woman: false, belly: 0.1 }),
        hair: girl ? 'bun' : 'curls',
        topRole: pick(r, ['cloth', 'cloth2', 'pale'] as const),
        hem: girl ? 1.7 : 0.8,
        sleeves: 1,
        belt: 'plain',
        feet: pick(r, ['bare', 'sandal'] as const),
        nose: 'snub',
      });
    },
  },
  {
    id: 'priest',
    about: 'a Roman priest sacrificing with his toga drawn over his head; option the augur\'s curved staff',
    h: 2.4,
    poses: CIVIL_POSES,
    options: { staff: [false, true] },
    look(v, r) {
      return plain(r, {
        build: build(r, { belly: 0.3 }),
        old: true,
        top: 'tunic',
        topRole: 'pale',
        hem: 1.3,
        drape: 'toga',
        drapeRole: 'pale',
        stripe: 'accent',
        head: 'veil',
        headRole: 'pale',
        feet: 'shoe',
        kit: v.staff === true ? { near: 'staff', far: 'toga' } : { near: 'none', far: 'toga' },
        extras: v.staff === true ? ['lituus'] : [],
      });
    },
  },
  {
    id: 'vestal',
    about: 'a Vestal virgin in white, veiled, the woollen bands of her office at her brow',
    h: 2.2,
    poses: CIVIL_POSES,
    look(_v, r) {
      return {
        ...womanLook(r, 'roman'),
        topRole: 'pale',
        drapeRole: 'pale',
        head: 'veil',
        headRole: 'pale',
        crown: 'infula',
        kit: { near: 'none', far: 'none' },
      };
    },
  },
  {
    id: 'hoplite',
    about: 'a Greek hoplite: Corinthian helmet and crest, bronze cuirass, greaves, the round shield with its device, the spear',
    h: 3,
    poses: FIGHTERS_POSES,
    options: { device: ['gorgon', 'scorpion', 'crescent', 'star', 'none'], shield: ['bronze', 'painted'] },
    look(v, r) {
      const device = (typeof v.device === 'string' ? v.device : pick(r, ['gorgon', 'scorpion', 'crescent', 'star'] as const)) as Look['emblem'];
      return plain(r, {
        build: build(r, { broad: 1.05, belly: 0.1 }),
        head: 'corinthian',
        headRole: 'gold',
        crest: 'tall',
        crestRole: pick(r, ['accent', 'dark', 'pale'] as const),
        armour: r() > 0.4 ? 'muscle' : 'linen',
        armourRole: 'gold',
        pteruges: 'pale',
        greaves: 'gold',
        beard: 'full',
        hair: 'long',
        top: 'tunic',
        topRole: 'accent',
        hem: 0.45,
        sleeves: 0,
        feet: 'bare',
        shield: 'round',
        shieldRole: v.shield === 'painted' ? 'accent' : 'gold',
        emblem: device,
        kit: { near: 'spear', far: 'shield', shieldOut: 27 },
      });
    },
  },
  {
    id: 'phalangite',
    about: 'a Macedonian pikeman: the six-metre sarissa held upright on the march and lowered to fight, the small shield hung at his neck',
    h: 6.8,
    aspect: 1,
    anchor: [0.3, 1],
    poses: FIGHTERS_POSES,
    look(_v, r) {
      return plain(r, {
        build: build(r),
        head: 'phrygian',
        headRole: 'gold',
        crest: 'none',
        armour: 'linen',
        armourRole: 'pale',
        pteruges: 'pale',
        greaves: 'gold',
        top: 'tunic',
        topRole: 'accent',
        hem: 0.45,
        sleeves: 0,
        beard: pick(r, ['none', 'short', 'full'] as const),
        shield: 'pelte',
        shieldRole: 'gold',
        emblem: 'star',
        kit: { near: 'pike', far: 'none' },
        feet: 'boot',
      });
    },
  },
  {
    id: 'persian',
    about: 'a Persian soldier: the soft cap that hides the chin, the long sleeves and trousers, the wicker shield and spear; option immortal, in a robe with bow and quiver',
    h: 2.9,
    poses: FIGHTERS_POSES,
    options: { immortal: [false, true] },
    look(v, r, pose) {
      const imm = v.immortal === true;
      return plain(r, {
        head: imm ? 'none' : 'hood',
        headRole: 'cloth2',
        crown: imm ? 'diadem' : 'none',
        hair: imm ? 'curls' : 'short',
        beard: 'square',
        top: imm ? 'robe' : 'tunic',
        topRole: imm ? 'accent' : 'cloth',
        hem: imm ? 2 : 0.9,
        sleeves: 2,
        trousers: imm ? undefined : 'cloth2',
        belt: 'sash',
        beltRole: 'gold',
        feet: 'shoe',
        shield: imm ? 'none' : 'wicker',
        shieldRole: 'wood',
        extras: ['quiver'],
        kit: imm ? (pose === 'fight' ? { near: 'bow', far: 'bow' } : { near: 'spear', far: 'bow' }) : { near: 'spear', far: 'shield', shieldOut: 28 },
      });
    },
  },
  {
    id: 'persian-king',
    about: 'the Great King of Persia: the tall fluted crown, the long squared beard, robes and sceptre',
    h: 2.6,
    poses: CIVIL_POSES,
    options: { seat: ['throne', 'none'] },
    look(v, r) {
      return plain(r, {
        build: build(r, { tall: 1.04, broad: 1.04 }),
        head: 'kidaris',
        headRole: 'gold',
        hair: 'long',
        beard: 'square',
        top: 'robe',
        topRole: 'accent',
        hem: 2,
        sleeves: 2,
        belt: 'sash',
        beltRole: 'gold',
        feet: 'shoe',
        feetRole: 'gold',
        seat: v.seat === 'none' ? 'none' : 'throne',
        kit: { near: 'sceptre', far: 'none' },
        tilt: 0,
      });
    },
  },
  {
    id: 'gaul',
    about: 'a Gaul: long hair and moustache, the gold torc, checked trousers, a tall flat shield and the long sword',
    h: 2.4,
    poses: FIGHTERS_POSES,
    options: { helmet: [false, true] },
    look(v, r) {
      return plain(r, {
        build: build(r, { tall: 1.03 }),
        hair: 'long',
        hairRole: pick(r, ['hair', 'pale', 'hair'] as const),
        beard: 'moustache',
        head: v.helmet === true ? 'montefortino' : 'none',
        headRole: 'gold',
        crest: v.helmet === true ? 'knob' : 'none',
        crestRole: 'gold',
        top: 'bare',
        trousers: 'cloth2',
        cloak: r() > 0.5 ? { kind: 'cape', role: 'cloak', len: 60 } : undefined,
        feet: 'shoe',
        extras: ['torc'],
        shield: 'flat-oval',
        shieldRole: 'accent',
        emblem: 'spiral',
        kit: { near: 'sword', far: 'shield', shieldOut: 27 },
      });
    },
  },
  {
    id: 'briton',
    about: 'a Briton painted with woad, long-haired, with a small shield and a spear',
    h: 2.9,
    poses: FIGHTERS_POSES,
    look(_v, r) {
      return plain(r, {
        hair: 'long',
        hairRole: pick(r, ['hair', 'pale'] as const),
        beard: 'moustache',
        top: 'bare',
        trousers: 'cloth2',
        feet: 'bare',
        extras: ['woad', 'torc'],
        shield: 'small',
        shieldRole: 'wood',
        kit: { near: 'spear', far: 'shield', shieldOut: 25 },
      });
    },
  },
  {
    id: 'german',
    about: 'a German warrior: hair tied in the Suebian knot, bare chest, a cape, a small shield and the framea spear',
    h: 2.9,
    poses: FIGHTERS_POSES,
    look(_v, r) {
      return plain(r, {
        build: build(r, { tall: 1.04, broad: 1.05 }),
        hair: 'knot',
        hairRole: pick(r, ['hair', 'pale', 'hair'] as const),
        beard: pick(r, ['short', 'full'] as const),
        top: 'bare',
        trousers: 'cloth2',
        cloak: { kind: 'cape', role: 'leather', len: 60 },
        feet: 'shoe',
        shield: 'small',
        shieldRole: 'wood',
        kit: { near: 'spear', far: 'shield', shieldOut: 25 },
      });
    },
  },
  {
    id: 'dacian',
    about: 'a Dacian: the soft cap of the nobles, a long-sleeved tunic and trousers, and the falx, the curved two-handed blade',
    h: 2.5,
    poses: FIGHTERS_POSES,
    look(_v, r) {
      return plain(r, {
        head: 'pileus',
        headRole: 'cloth2',
        hair: 'long',
        beard: 'full',
        top: 'tunic',
        topRole: 'cloth',
        hem: 0.95,
        sleeves: 2,
        trousers: 'cloth2',
        belt: 'plain',
        feet: 'shoe',
        kit: { near: 'falx', far: 'none' },
      });
    },
  },
  {
    id: 'parthian',
    about: 'a Parthian archer in tunic and trousers with bow and quiver; option cataphract, armoured head to foot',
    h: 2.4,
    poses: FIGHTERS_POSES,
    options: { cataphract: [false, true] },
    look(v, r) {
      const cat = v.cataphract === true;
      return plain(r, {
        head: cat ? 'conical' : 'none',
        headRole: 'metal',
        crown: cat ? 'none' : 'diadem',
        hair: 'curls',
        beard: 'full',
        top: 'tunic',
        topRole: 'cloth',
        hem: 1,
        sleeves: 2,
        trousers: cat ? 'metal' : 'cloth2',
        armour: cat ? 'scale' : 'none',
        manica: cat ? 'near' : undefined,
        belt: 'plain',
        feet: 'boot',
        extras: ['quiver'],
        kit: { near: 'bow', far: 'bow' },
      });
    },
  },
  {
    id: 'hun',
    about: 'a Hun: fur cap, a long coat and trousers, boots, the short powerful bow',
    h: 2.3,
    poses: FIGHTERS_POSES,
    look(_v, r) {
      return plain(r, {
        build: build(r, { tall: 0.95, broad: 1.06 }),
        head: 'fur',
        headRole: 'leather',
        hair: 'long',
        beard: 'moustache',
        top: 'coat',
        topRole: 'cloth',
        hem: 1.1,
        sleeves: 2,
        trousers: 'cloth2',
        belt: 'plain',
        feet: 'boot',
        extras: ['quiver'],
        kit: { near: 'bow', far: 'bow' },
      });
    },
  },
  {
    id: 'egyptian',
    about: 'an Egyptian man in a pleated linen kilt and wig, a broad collar at his neck',
    h: 2.2,
    poses: CIVIL_POSES,
    look(_v, r) {
      return plain(r, {
        skinPig: 'skin-dark',
        hair: 'wig',
        hairRole: 'dark',
        top: 'kilt',
        drape: 'collar',
        sleeves: 0,
        feet: 'bare',
      });
    },
  },
  {
    id: 'guard-late',
    about: 'a late Roman guardsman: the gilded ridge helmet, mail, trousers and boots, the great oval shield with the chi-rho, a spear',
    h: 2.9,
    poses: FIGHTERS_POSES,
    options: { shield: SHIELD_PIGMENTS },
    look(v, r) {
      return plain(r, {
        head: 'ridge',
        headRole: 'gold',
        crest: 'knob',
        crestRole: 'accent',
        armour: 'mail',
        sleeves: 2,
        topRole: 'pale',
        hem: 0.75,
        trousers: 'cloth2',
        feet: 'boot',
        belt: 'plain',
        cloak: { kind: 'back', role: 'cloak', len: 40 },
        shield: 'oval',
        shieldRole: 'accent',
        shieldPig: shieldPig(v),
        emblem: 'chi-rho',
        kit: { near: 'spear', far: 'shield', shieldOut: 30 },
      });
    },
  },
  {
    id: 'janissary',
    about: 'an Ottoman janissary: the tall white felt cap that falls down the back, the long coat and sash, the matchlock',
    h: 2.4,
    aspect: 1.4,
    anchor: [0.4, 1],
    poses: FIGHTERS_POSES,
    look(_v, r) {
      return plain(r, {
        head: 'bork',
        headRole: 'pale',
        beard: 'moustache',
        top: 'kaftan',
        topRole: 'accent',
        hem: 1.6,
        sleeves: 2,
        trousers: 'cloth2',
        belt: 'sash',
        beltRole: 'cloth',
        feet: 'boot',
        feetRole: 'accent',
        kit: { near: 'musket', far: 'none' },
      });
    },
  },
  {
    id: 'monk',
    about: 'a monk in a dark hooded habit with a rope belt, carrying a book',
    h: 2.2,
    poses: CIVIL_POSES,
    look(_v, r) {
      return plain(r, {
        head: 'cowl',
        headRole: 'dark',
        beard: 'full',
        top: 'robe',
        topRole: 'dark',
        hem: 2,
        sleeves: 2,
        belt: 'rope',
        beltRole: 'rope',
        feet: 'sandal',
        kit: { near: 'none', far: 'book' },
      });
    },
  },
  {
    id: 'bishop',
    about: 'a bishop of the late empire: long robes, the pallium with its crosses, a staff with a cross (Ambrose at the door); cross false gives him a plain staff, as before the late fourth century',
    h: 2.6,
    poses: CIVIL_POSES,
    // the cross carried on a staff is late: Nicaea's bishops (325) and Constantine's (337) had none
    options: { cross: [true, false] },
    look(v, r) {
      return plain(r, {
        old: true,
        hair: 'short',
        hairRole: 'pale',
        beard: 'full',
        top: 'robe',
        topRole: 'pale',
        hem: 2,
        sleeves: 2,
        drape: 'pallium',
        feet: 'shoe',
        feetRole: 'dark',
        kit: { near: v.cross === false ? 'staff' : 'cross', far: 'none' },
      });
    },
  },
  {
    id: 'gladiator',
    about: 'a gladiator: the murmillo with the fish-crested helmet and big shield, the retiarius with net and trident, the secutor in his smooth helmet',
    h: 2.6,
    aspect: 1.4,
    anchor: [0.42, 1],
    poses: FIGHTERS_POSES,
    options: { type: ['murmillo', 'retiarius', 'secutor'] },
    look(v, r) {
      const t = v.type === 'retiarius' || v.type === 'secutor' ? v.type : 'murmillo';
      const base = plain(r, {
        build: build(r, { broad: 1.1, belly: 0.15 }),
        top: 'kilt',
        sleeves: 0,
        belt: 'plain',
        beltRole: 'gold',
        feet: 'bare',
      });
      if (t === 'retiarius') return { ...base, manica: 'far', kit: { near: 'trident', far: 'net' }, hair: 'curls' };
      return {
        ...base,
        head: t === 'murmillo' ? 'murmillo' : 'secutor',
        headRole: 'gold',
        crest: t === 'murmillo' ? 'fin' : 'none',
        crestRole: 'accent',
        manica: 'near',
        greaves: 'gold',
        shield: 'scutum',
        shieldRole: 'accent',
        emblem: 'none',
        kit: { near: 'gladius', far: 'shield', shieldOut: 27 },
      };
    },
  },
  {
    id: 'worker',
    about: 'a labourer in the one-shouldered tunic, with a pick; work swings it; tool none leaves his hands free (a porter, a litter-bearer)',
    h: 2.2,
    poses: { ...CIVIL_POSES, work: 4 },
    options: { tool: ['pick', 'none'] },
    look(v, r) {
      return plain(r, {
        build: build(r, { broad: 1.08 }),
        top: 'exomis',
        topRole: pick(r, ['cloth2', 'earth', 'cloth'] as const),
        hem: 0.65,
        sleeves: 0,
        belt: 'rope',
        beltRole: 'rope',
        feet: pick(r, ['bare', 'sandal'] as const),
        beard: pick(r, ['stubble', 'short', 'none'] as const),
        kit: { near: v.tool === 'none' ? 'none' : 'pick', far: 'none' },
      });
    },
  },
  {
    id: 'rower',
    about: 'an oarsman on his bench, pulling; row is the stroke',
    h: 2.2,
    poses: { row: 8, sit: 1, stand: 1 },
    look(_v, r) {
      return plain(r, {
        build: build(r, { broad: 1.08 }),
        top: 'exomis',
        topRole: pick(r, ['cloth2', 'cloth'] as const),
        hem: 0.55,
        sleeves: 0,
        feet: 'bare',
        seat: 'stool',
        beard: pick(r, ['stubble', 'short'] as const),
        kit: { near: 'oar', far: 'none' },
      });
    },
  },
  {
    id: 'archer',
    about: 'an archer with bow and quiver; fight nocks, draws and looses',
    h: 2.3,
    poses: FIGHTERS_POSES,
    look(_v, r) {
      return plain(r, {
        head: 'conical',
        headRole: 'metal',
        armour: r() > 0.5 ? 'scale' : 'none',
        topRole: 'cloth2',
        hem: 0.8,
        sleeves: 2,
        trousers: r() > 0.5 ? 'cloth2' : undefined,
        belt: 'plain',
        feet: 'boot',
        beard: pick(r, ['short', 'full'] as const),
        extras: ['quiver'],
        kit: { near: 'bow', far: 'bow' },
      });
    },
  },
  {
    id: 'musician',
    about: 'a citharode in a long robe and laurel, playing the lyre',
    h: 2.3,
    poses: CIVIL_POSES,
    look(_v, r) {
      return plain(r, {
        top: 'robe',
        topRole: 'pale',
        hem: 2,
        sleeves: 1,
        drape: 'palla',
        drapeRole: 'accent',
        crown: 'laurel',
        hair: 'curls',
        kit: { near: 'lyre', far: 'lyre' },
      });
    },
  },
  {
    id: 'scholar',
    about: 'a scholar in tunic and cloak, a scroll in hand',
    h: 2.2,
    poses: CIVIL_POSES,
    look(_v, r) {
      return plain(r, {
        old: r() > 0.5,
        top: 'tunic',
        topRole: 'pale',
        hem: 1.3,
        drape: 'palla',
        drapeRole: 'cloth2',
        beard: pick(r, ['short', 'full'] as const),
        kit: { near: 'scroll', far: 'none' },
      });
    },
  },
  {
    id: 'philosopher',
    about: 'a philosopher in a ragged cloak, barefoot and bearded, with a staff (Diogenes); option his lamp, lit in daylight',
    h: 2.3,
    poses: CIVIL_POSES,
    options: { lamp: [false, true] },
    look(v, r) {
      return plain(r, {
        build: build(r, { broad: 0.92, belly: 0 }),
        old: true,
        hair: 'long',
        hairRole: 'pale',
        beard: 'long',
        top: 'tribon',
        topRole: 'earth',
        hem: 1.4,
        sleeves: 0,
        feet: 'bare',
        kit: v.lamp === true ? { near: 'lamp', far: 'none' } : { near: 'staff', far: 'none' },
      });
    },
  },
  {
    id: 'crowd-person',
    about: 'a face in a crowd: man, woman or child by seed, in varied cloth; drawn plainly so a crowd is cheap',
    h: 2.2,
    poses: { stand: 1, walk: 8, cheer: 4, raise: 1, point: 1, kneel: 1, sit: 1, run: 8, fall: 4, lie: 1 },
    look: (_v, r) => ({ ...crowdLook(r), cheap: true }),
  },
];

/** a face in the crowd: a woman, a child or a man, by seed */
function crowdLook(r: Rnd): Look {
  const k = r();
  if (k < 0.32) return { ...womanLook(r, 'roman'), head: r() > 0.5 ? 'veil' : 'none', headRole: pick(r, ['cloth', 'cloth2', 'pale'] as const) };
  if (k < 0.42)
    return plain(r, {
      build: build(r, { child: true }),
      hair: 'curls',
      topRole: pick(r, ['cloth', 'cloth2', 'pale'] as const),
      hem: 0.8,
      feet: 'bare',
    });
  return plain(r, {
    topRole: pick(r, ['cloth', 'cloth2', 'pale', 'cloak', 'earth'] as const),
    hem: 0.7 + r() * 0.4,
    hair: pick(r, ['short', 'curls', 'bald'] as const),
    hairRole: pick(r, ['hair', 'dark', 'pale'] as const),
    beard: pick(r, ['none', 'stubble', 'short', 'full'] as const),
    old: r() > 0.75,
    belt: r() > 0.5 ? 'plain' : undefined,
    feet: pick(r, ['sandal', 'bare'] as const),
  });
}

function womanLook(r: Rnd, as: 'roman' | 'queen' | 'empress'): Look {
  const base = plain(r, {
    build: build(r, { woman: true, belly: 0.05 }),
    nose: 'straight',
    hair: 'bun',
    hairRole: pick(r, ['hair', 'hair', 'dark'] as const),
    top: 'robe',
    topRole: pick(r, ['cloth', 'cloth2', 'pale'] as const),
    hem: 2,
    sleeves: 1,
    drape: 'palla',
    drapeRole: pick(r, ['cloth2', 'cloak', 'accent'] as const),
    feet: 'shoe',
    tilt: 0,
  });
  if (as === 'queen')
    return {
      ...base,
      skinPig: undefined,
      hair: 'wig',
      hairRole: 'dark',
      top: 'dress',
      topRole: 'pale',
      sleeves: 0,
      drape: 'collar',
      crown: 'uraeus',
      feet: 'sandal',
      feetRole: 'gold',
      belt: 'sash',
      beltRole: 'accent',
    };
  if (as === 'empress') return { ...base, topRole: 'accent', drape: 'palla', drapeRole: 'accent', crown: 'crown', extras: ['pearls'], sleeves: 2, feetRole: 'accent' };
  return base;
}

/** cm in a metre */
const CM = 100;

function personArt(def: PersonDef): KitArt {
  const aspect = def.aspect ?? 1;
  const anchor = def.anchor ?? [0.5, 1];
  return {
    id: def.id,
    kind: 'figure',
    h: def.h,
    aspect,
    anchor,
    poses: def.poses ?? FOOT_POSES,
    options: def.options,
    about: def.about,
    draw(pen, o) {
      const r = rng(o.seed * 7919 + def.id.length * 131 + 17);
      const pose = o.pose === 'work' ? 'fight' : o.pose;
      const look = def.look(o.v, r, pose);
      const d = dims(look.build);
      const stance = (r() - 0.5) * 6;
      const frames = Math.max(1, o.frames);
      const body = solve(posed(pose, o.frame % frames, frames, look.kit, stance), d);
      const ctx = pen.ctx;
      ctx.save();
      ctx.translate(anchor[0] * aspect * 100, anchor[1] * 100);
      // the box is 100 units for h metres: a unit is h centimetres
      const k = 100 / (def.h * CM);
      ctx.scale(k, k);
      drawFigure(pen, body, look, 1 / (pen.u * k));
      ctx.restore();
    },
  };
}

export const PEOPLE: readonly KitArt[] = DEFS.map(personArt);

/** the role of a person's cloth by seed, for the riders */
export function riderLook(r: Rnd, o: Partial<Look>): Look {
  return plain(r, { seat: 'none', ...o });
}

export type { Role };
