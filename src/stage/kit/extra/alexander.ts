import { drawElephant, elephantPose, horseLook } from '../figures/animals';
import { drawHorse, horsePose, type BeastPose, type HorseLook } from '../figures/beasts';
import { drawFigure, type Look } from '../figures/body';
import { HOLDS } from '../figures/holds';
import { circle, curve, mix, oval, poly, rng as frng, smooth, strip, type P as Pt } from '../figures/geom';
import { riderLook } from '../figures/people';
import { dims, FOOT_POSES, headPt, posed, solve, type ArmSpec, type Body, type Grip, type Limb, type Pose } from '../figures/puppet';
import type { KitArt, Pen, Role } from '../types';
import { opt } from '../world/g';

/**
 * Alexander's story: the people and things both its writers share, so he is the same man in
 * every scene. Alexander on foot (a boy, a youth, the king in armour or in the Persian dress he
 * took up), Alexander on Bucephalas, the horse alone, Philip with the eye he lost at Methone,
 * Olympias and her snake, Aristotle, Hephaestion a head taller, Diogenes at the mouth of his jar,
 * Darius turning in his chariot as the mosaic has him, Porus on his elephant, and what is held in
 * first person: the horse's bridle, shying and calm, and a helmet of water, level and poured. your
 * own shadow is the stage's: a figure stood just behind the camera, the sun at its back.
 */

type V = Readonly<Record<string, string | number | boolean>>;

/** a limb by its world angles: thigh (or upper arm), shin, foot */
const limb = (a: number, b: number, c: number): Limb => ({ a, b, c });

/** draw in centimetres from the box's anchor, y up negative, for a box h metres tall */
function inCm(pen: Pen, h: number, aspect: number, anchor: readonly [number, number], draw: (px: number) => void): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(anchor[0] * aspect * 100, anchor[1] * 100);
  ctx.scale(1 / h, 1 / h);
  // one canvas pixel in centimetres, so thin things never vanish
  draw(h / pen.u);
  ctx.restore();
}

/** a plain look every person here starts from */
function base(o: Partial<Look>): Look {
  return {
    build: { tall: 1, broad: 1, belly: 0.1, woman: false, child: false },
    nose: 'straight',
    old: false,
    hair: 'short',
    hairRole: 'hair',
    beard: 'none',
    head: 'none',
    headRole: 'gold',
    crest: 'none',
    crestRole: 'pale',
    crown: 'none',
    tilt: 0,
    top: 'tunic',
    topRole: 'cloth',
    hem: 0.6,
    sleeves: 1,
    armour: 'none',
    armourRole: 'pale',
    beltRole: 'leather',
    drape: 'none',
    drapeRole: 'cloth2',
    feet: 'sandal',
    feetRole: 'leather',
    shield: 'none',
    shieldRole: 'gold',
    emblem: 'none',
    kit: { near: 'none', far: 'none' },
    standard: 'eagle',
    extras: [],
    seat: 'none',
    ...o,
  };
}

/** the lock of hair swept up from his brow, the anastole of his portraits, in the head's frame */
function anastole(pen: Pen, b: Body, role: Role = 'hair'): void {
  const H = (x: number, y: number): Pt => headPt(b, x, y);
  const lock = smooth([H(2.6, -19.6), H(5.4, -24.6), H(9.6, -25.2), H(11.6, -22.4), H(10.4, -18.6), H(8.6, -16.4), H(6.8, -17.6), H(4.6, -16.8)]);
  pen.part(lock, role);
  if (pen.paint.mode !== 'line') pen.line(lock, { w: 0.6, alpha: 0.45 });
  else pen.line(lock, { w: 0.7, alpha: 0.9 });
  const strands = new Path2D();
  curve([H(4.4, -20), H(7.2, -23.6), H(10.2, -22.6)], strands);
  curve([H(6, -18.6), H(8.6, -21.4), H(10.4, -20.4)], strands);
  pen.line(strands, { w: 0.5, alpha: 0.5 });
}

/* ------------------------------------------------------------------ people on foot */

interface PersonDef {
  readonly id: string;
  readonly about: string;
  /** box height in metres */
  readonly h: number;
  readonly options?: Readonly<Record<string, readonly (string | number | boolean)[]>>;
  readonly look: (v: V, r: () => number, pose: string) => Look;
  /** a change to the solved pose before it is drawn (a chin lifted, a gaze) */
  readonly tweak?: (p: Pose, v: V) => Pose;
  /** drawn after the body, in its centimetres: a lock of hair, a scar, a snake */
  readonly after?: (pen: Pen, b: Body, v: V, look: Look) => void;
}

function personArt(def: PersonDef): KitArt {
  return {
    id: def.id,
    kind: 'figure',
    h: def.h,
    aspect: 1,
    anchor: [0.5, 1],
    poses: FOOT_POSES,
    options: def.options,
    about: def.about,
    draw(pen, o) {
      const r = frng(o.seed * 7919 + def.id.length * 131 + 41);
      const look = def.look(o.v, r, o.pose);
      const d = dims(look.build);
      const frames = Math.max(1, o.frames);
      let p = posed(o.pose, o.frame % frames, frames, look.kit, (r() - 0.5) * 4);
      if (def.tweak) p = def.tweak(p, o.v);
      const body = solve(p, d);
      inCm(pen, def.h, 1, [0.5, 1], (px) => {
        drawFigure(pen, body, look, px);
        def.after?.(pen, body, o.v, look);
      });
    },
  };
}

const AGES = ['man', 'youth', 'boy'] as const;
const DRESS = ['chlamys', 'armour', 'persian'] as const;
const CARRY = ['none', 'sword', 'spear', 'scroll'] as const;
const pickOf = <T extends string>(v: V, k: string, xs: readonly T[]): T => (xs as readonly string[]).includes(String(v[k])) ? (v[k] as T) : xs[0];

/** Alexander's look on foot and in the saddle: beardless, his hair swept up, the red cloak */
function alexanderLook(v: V, rider: boolean): Look {
  const age = pickOf(v, 'age', AGES);
  const dress = pickOf(v, 'dress', DRESS);
  const helmet = v.helmet === true && dress === 'armour';
  const carry = pickOf(v, 'carry', CARRY);
  const boy = age === 'boy';
  const armour = dress === 'armour';
  const persian = dress === 'persian';
  return base({
    // not a tall man: the queen mother took Hephaestion, the taller, for the king
    build: boy ? { tall: 1.24, broad: 0.94, belly: 0, woman: false, child: true } : { tall: age === 'youth' ? 0.95 : 0.96, broad: age === 'youth' ? 0.97 : 1.01, belly: 0, woman: false, child: false },
    hair: 'long',
    hairRole: 'hair',
    beard: 'none',
    head: helmet ? 'phrygian' : 'none',
    headRole: 'gold',
    // the two white plumes the Persians aimed at (Plutarch, Alexander 16.7)
    crest: helmet ? 'two' : 'none',
    crestRole: 'pale',
    crown: persian ? 'diadem' : 'none',
    top: 'tunic',
    topRole: persian ? 'pale' : armour ? 'cloth' : 'cloth2',
    stripe: persian ? 'accent' : undefined,
    hem: boy ? 0.7 : persian ? 0.95 : 0.55,
    sleeves: persian ? 2 : 1,
    armour: armour ? 'linen' : 'none',
    armourRole: 'pale',
    pteruges: armour ? 'pale' : undefined,
    greaves: armour && !rider ? 'gold' : undefined,
    belt: persian ? 'sash' : armour ? undefined : 'plain',
    beltRole: persian ? 'accent' : 'leather',
    cloak: { kind: 'chlamys', role: 'accent', len: boy ? 44 : 60 },
    feet: armour || rider ? 'boot' : 'sandal',
    feetRole: 'leather',
    kit: { near: rider ? 'none' : carry === 'none' ? 'none' : carry, far: 'none' },
  });
}

const ALEXANDER = personArt({
  id: 'alexander',
  h: 2.3,
  about:
    'Alexander on foot: beardless, his hair swept up from the brow, the red cloak; age boy (about twelve), youth or man; dress chlamys, armour (the linen cuirass; helmet puts on the two white plumes) or persian (the diadem and white tunic he took up after 330); carry a sword, a spear or a scroll',
  options: { age: AGES, dress: DRESS, helmet: [false, true], carry: CARRY },
  look: (v) => alexanderLook(v, false),
  // the upward look of his portraits (Plutarch, Alexander 4.1)
  tweak: (p) => ({ ...p, head: p.head - 5 }),
  after(pen, b, v) {
    if (!(v.helmet === true && v.dress === 'armour')) anastole(pen, b);
  },
});

const PHILIP = personArt({
  id: 'alexander-philip',
  h: 2.3,
  about:
    'Philip II of Macedon: a broad, bearded man in his forties with the diadem, his right eye shut and scarred by the arrow at Methone (354 BCE), the cloak of a king; eye whole gives him both eyes, as before Methone; seat puts a throne under him for sit, carry a sceptre or a sword',
  options: { eye: ['lost', 'whole'], seat: ['none', 'throne'], carry: ['none', 'sceptre', 'sword', 'scroll'] },
  look(v) {
    const carry = pickOf(v, 'carry', ['none', 'sceptre', 'sword', 'scroll'] as const);
    return base({
      build: { tall: 1.01, broad: 1.08, belly: 0.35, woman: false, child: false },
      nose: 'hooked',
      hair: 'curls',
      hairRole: 'hair',
      beard: 'full',
      crown: 'diadem',
      top: 'tunic',
      topRole: 'cloth2',
      hem: 0.8,
      cloak: { kind: 'chlamys', role: 'cloak', len: 62 },
      feet: 'boot',
      seat: v.seat === 'throne' ? 'throne' : 'none',
      kit: { near: carry, far: 'none' },
    });
  },
  after(pen, b, v) {
    // before 354 (Pella, the summer of Alexander's birth) he still has both
    if (v.eye === 'whole') return;
    // the lost right eye, toward us in profile: the lid shut, the arrow's scar across brow and cheek
    const H = (x: number, y: number): Pt => headPt(b, x, y);
    pen.part(circle(...H(8.4, -9.1), 0.95), 'skin');
    const scar = new Path2D();
    curve([H(6.8, -9.3), H(8.3, -8.6), H(9.7, -9.1)], scar);
    curve([H(7.2, -13.2), H(8.2, -10.6), H(8.9, -7.8), H(8.4, -5.6)], scar);
    pen.line(scar, { w: 0.55, alpha: 0.9 });
  },
});

const OLYMPIAS = personArt({
  id: 'alexander-olympias',
  h: 2.2,
  about:
    "Olympias, Alexander's mother: a queen of the Molossians, veiled, with a diadem, and on her arm one of the great tame snakes Plutarch says she kept for the rites of Dionysus (Alexander 2.6); snake false leaves it off",
  options: { snake: [true, false] },
  look() {
    return base({
      build: { tall: 1, broad: 0.95, belly: 0.05, woman: true, child: false },
      hair: 'bun',
      hairRole: 'hair',
      head: 'veil',
      headRole: 'cloth2',
      crown: 'diadem',
      top: 'robe',
      topRole: 'cloth',
      hem: 2,
      sleeves: 1,
      drape: 'palla',
      drapeRole: 'cloak',
      feet: 'shoe',
    });
  },
  after(pen, b, v) {
    if (v.snake === false) return;
    // the snake along her near forearm, its head lifted past her hand
    const a = b.arms[0];
    const e = a.elbow;
    const w = a.wrist;
    const dx = w[0] - e[0];
    const dy = w[1] - e[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const along = (t: number, off: number): Pt => [e[0] + dx * t + nx * off, e[1] + dy * t + ny * off];
    const body = [along(-0.5, 6), along(-0.1, -5), along(0.3, 5), along(0.7, -5), along(1.05, 3), along(1.35, -4)];
    pen.part(strip(body, [2.4, 3.4, 3.6, 3.4, 3, 2.4]), 'plant');
    const head = along(1.55, -7);
    pen.part(oval(head[0], head[1], 3.6, 2.2, (Math.atan2(dy, dx) * 180) / Math.PI - 20), 'plant');
    const scales = new Path2D();
    curve(body, scales);
    pen.line(scales, { w: 0.5, alpha: 0.5 });
  },
});

const ARISTOTLE = personArt({
  id: 'alexander-aristotle',
  h: 2.3,
  about: "Aristotle, Alexander's teacher at Mieza: a man of about forty with a short beard and receding hair, the long chiton and himation, a scroll in his hand; carry none empties the hand",
  options: { carry: ['scroll', 'none'] },
  look(v) {
    return base({
      build: { tall: 0.98, broad: 0.92, belly: 0.1, woman: false, child: false },
      hair: 'short',
      hairRole: 'hair',
      beard: 'short',
      top: 'tunic',
      topRole: 'cloth',
      hem: 1.8,
      // the kit's pallium is a bishop's stole with crosses on it; a palla is the himation
      drape: 'palla',
      drapeRole: 'cloth2',
      feet: 'sandal',
      kit: { near: v.carry === 'none' ? 'none' : 'scroll', far: 'none' },
    });
  },
  after(pen, b) {
    // the high forehead of his portraits: skin over the front of the hairline
    const H = (x: number, y: number): Pt => headPt(b, x, y);
    pen.part(smooth([H(9.4, -14.4), H(8.6, -18.6), H(4, -20.4), H(2.4, -17.2), H(5.6, -14.6)]), 'skin');
  },
});

const HEPHAESTION = personArt({
  id: 'alexander-hephaestion',
  h: 2.4,
  about: "Hephaestion, Alexander's friend from boyhood: a head taller than him, beardless, with short curls and a pale cloak; dress armour for the linen cuirass",
  options: { dress: ['chlamys', 'armour'] },
  look(v) {
    const armour = v.dress === 'armour';
    return base({
      build: { tall: 1.07, broad: 1, belly: 0, woman: false, child: false },
      hair: 'curls',
      hairRole: 'hair',
      beard: 'none',
      top: 'tunic',
      topRole: 'cloth',
      hem: 0.6,
      armour: armour ? 'linen' : 'none',
      armourRole: 'pale',
      pteruges: armour ? 'pale' : undefined,
      cloak: { kind: 'chlamys', role: 'cloth2', len: 62 },
      feet: armour ? 'boot' : 'sandal',
      belt: armour ? undefined : 'plain',
    });
  },
});

/* ------------------------------------------------------------------ Diogenes and his jar */

const DIOG_POSES = { bask: 1, look: 1, wave: 1 } as const;

/** sitting on the jar's lip with his knees up, leaning back on one hand */
function diogenesPose(name: string): Pose {
  const wave = name === 'wave';
  const bask = name === 'bask';
  const near: ArmSpec = wave ? { to: [20, -96], c: 160 } : { to: [30, -30], c: 40 };
  const far: ArmSpec = { to: [-26, 4], c: 100 };
  return {
    lean: bask ? -26 : -14,
    neck: bask ? -8 : -4,
    // the chin up to the sun, or up to whoever stands over him
    head: bask ? -24 : -30,
    legs: [limb(122, 30, 8), limb(112, 22, 4)],
    arms: [near, far],
    grips: [(wave ? 'flat' : 'open') as Grip, 'flat'],
    items: [null, null],
    ground: [0, -22],
    lift: 0,
    flow: 0,
    phase: 0,
  };
}

const DIOGENES: KitArt = {
  id: 'alexander-diogenes',
  kind: 'figure',
  h: 2,
  aspect: 2,
  anchor: [0.5, 1],
  poses: DIOG_POSES,
  about:
    'Diogenes at Corinth, sitting at the mouth of the great jar he slept in (Diogenes Laertius 6.23), knees up, barefoot in his ragged cloak, his staff against the jar: bask turns his face up to the sun, look up at whoever stands over him, wave flaps a hand: out of my sun (Plutarch, Alexander 14)',
  draw(pen, o) {
    const r = frng(o.seed * 6151 + 77);
    inCm(pen, 2, 2, [0.5, 1], (px) => {
      // the jar stands back from him, so that in a silhouette look he and it are two shapes
      const J = -32;
      const at = (q: readonly (readonly [number, number])[]): Pt[] => q.map(([x, y]) => [x + J, y] as Pt);
      // the jar on its side, its mouth to the right where he sits: a wide body, a short neck, a lip
      const jar = smooth(
        at([
          [-10, -94],
          [-34, -112],
          [-80, -116],
          [-128, -104],
          [-158, -78],
          [-164, -46],
          [-150, -16],
          [-118, -2],
          [-70, 2],
          [-32, -4],
          [-12, -18],
          [-6, -30],
          [-4, -74],
        ]),
      );
      pen.part(jar, 'earth');
      if (pen.paint.mode === 'flat' || pen.paint.mode === 'painted') pen.part(jar, 'dark', { alpha: 0.12 });
      pen.line(jar, { w: 1, alpha: 0.6 });
      // the bands a potter pressed round it, and an old mend
      const bands = new Path2D();
      curve(at([[-40, -112], [-48, -60], [-40, -2]]), bands);
      curve(at([[-92, -112], [-100, -58], [-92, 1]]), bands);
      curve(at([[-130, -100], [-136, -60], [-128, -6]]), bands);
      pen.line(bands, { w: 0.9, alpha: 0.5 });
      const mend = new Path2D();
      curve(at([[-70, -96], [-64, -86], [-72, -76], [-66, -66]]), mend);
      pen.line(mend, { w: 0.6, alpha: 0.6 });
      // the dark mouth, and its thick lip, flaring past the neck
      const mx = 4 + J;
      const mouth = oval(mx, -56, 16, 44);
      pen.part(mouth, 'dark');
      const lip = new Path2D();
      lip.moveTo(mx + 22, -56);
      lip.ellipse(mx, -56, 22, 54, 0, 0, Math.PI * 2);
      lip.moveTo(mx + 15, -56);
      lip.ellipse(mx, -56, 15, 43, 0, 0, Math.PI * 2, true);
      pen.part(lip, 'earth');
      pen.line(lip, { w: 0.8, alpha: 0.6 });
      // straw spilling from the mouth, his bed
      const straw = new Path2D();
      for (let i = 0; i < 9; i++) {
        const x = -6 + J + r() * 20;
        curve([[x, -12 - r() * 4], [x + 6 + r() * 6, -6 - r() * 3], [x + 12 + r() * 10, -1]], straw);
      }
      pen.line(straw, { w: 0.7, alpha: 0.7 });
      // his bowl by his feet, and his staff leant on the jar
      pen.part(smooth([[128, -8], [146, -8], [142, 0], [132, 0]]), 'earth');
      pen.part(strip(at([[-150, -2], [-112, -168]]), [2.6, 2.2], undefined, false), 'wood');
      // the heap of straw he sits on, dragged out of the jar into the sun
      pen.part(smooth([[-12, 0], [-4, -10], [14, -17], [40, -18], [62, -11], [74, 0]]), 'earth');
      // the man
      const look = base({
        build: { tall: 0.97, broad: 0.92, belly: 0, woman: false, child: false },
        old: true,
        hair: 'long',
        hairRole: 'pale',
        beard: 'long',
        top: 'tribon',
        topRole: 'earth',
        hem: 1.4,
        sleeves: 0,
        feet: 'bare',
        feetRole: 'skin',
      });
      const d = dims(look.build);
      const p = diogenesPose(o.pose);
      const body = solve({ ...p, ground: [30 / d.s, -18 / d.s] }, d);
      drawFigure(pen, body, look, px);
    });
  },
};

/* ------------------------------------------------------------------ Bucephalas, and Alexander on him */

/**
 * Bucephalas: black, with the white star on his brow (Arrian 5.19.5). on a red-figure pot a black
 * horse would vanish into the glaze, and painters left their horses in the clay with a darker wash:
 * coat 'vase' draws him so, his mane and tail in the thinned glaze, the star in added white
 */
function bucephalasLook(cloth: boolean, coat: 'black' | 'vase'): HorseLook {
  const hide: HorseLook = coat === 'vase' ? { coat: 'beast2', points: 'hair' } : horseLook({ colour: 'black' });
  return { ...hide, star: true, ...(cloth ? { tack: { cloth: 'accent' as Role, saddle: false } } : {}) };
}

const COATS = ['black', 'vase'] as const;

const BUCEPHALAS: KitArt = {
  id: 'alexander-bucephalas',
  kind: 'animal',
  h: 3.1,
  aspect: 1.2,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 8, gallop: 8, rear: 4 },
  options: { coat: COATS, tack: ['cloth', 'none'] },
  about:
    "Bucephalas, Alexander's horse: black, with a white star on his brow; coat vase draws him in the clay with a dark wash, as a red-figure painter would (use it in vase-red, where black is the glaze); tack cloth gives him his bridle and red saddle cloth; rear is the horse no one could mount",
  draw(pen, o) {
    inCm(pen, 3.1, 1.2, [0.5, 1], () => {
      const pose = horsePose(o.pose, o.frame, o.frames);
      const look = bucephalasLook(o.v.tack !== 'none', opt(o, 'coat', COATS));
      drawHorse(pen, pose, look, 'far');
      drawHorse(pen, pose, look, 'body');
      drawHorse(pen, pose, look, 'near');
    });
  },
};

type Hands = 'lance' | 'sword' | 'reins';

/** a seated pose on a horse: hips at the seat, legs down its sides (after riders.ts) */
function ridePose(name: string, frame: number, frames: number, seat: Pt, s: number, pitch: number, hands: Hands, reins: Pt): Pose {
  const ph = frames > 0 ? frame / frames : 0;
  const gallop = name === 'gallop';
  const rear = name === 'rear';
  const lean = rear ? 6 : gallop ? 16 + Math.sin(ph * Math.PI * 2) * 2 : name === 'walk' ? 3 : 1;
  const thigh = 62 + pitch * 0.6;
  let near: ArmSpec = { world: reins, c: 100 };
  let far: ArmSpec = { world: [reins[0] + 4, reins[1] + 2], c: 100 };
  let items: [number | null, number | null] = [null, null];
  if (hands === 'lance') {
    if (gallop || rear) {
      // the lance driven forward and down, as the mosaic has him spitting a Persian on it
      near = { to: [-4, -32], c: 90 };
      far = { to: [38, -40], c: 90 };
      items = [100, null];
    } else {
      near = { to: [16, -24], c: 90 };
      items = [178, null];
    }
  } else if (hands === 'sword') {
    if (rear || gallop) {
      near = { to: [16, -80], c: 175 };
      items = [rear ? 150 : 140, null];
    } else {
      near = { to: [14, -12], c: 40 };
      items = [40, null];
    }
  }
  return {
    lean: lean + (rear ? 0 : pitch * 0.3),
    neck: 0,
    head: gallop ? -12 : -6,
    legs: [limb(thigh, thigh - 76, 24), limb(thigh - 4, thigh - 80, 24)],
    arms: [near, far],
    grips: ['fist', 'fist'],
    items,
    ground: [seat[0] / s, seat[1] / s],
    lift: 0,
    flow: gallop ? 0.85 : rear ? 0.5 : name === 'walk' ? 0.25 : 0.05,
    phase: ph,
  };
}

const RIDER_ARM = ['lance', 'sword', 'reins'] as const;

const RIDER: KitArt = {
  id: 'alexander-rider',
  kind: 'rider',
  h: 3.6,
  aspect: 1.1,
  anchor: [0.48, 1],
  poses: { stand: 1, walk: 8, gallop: 8, rear: 4 },
  options: { helmet: [true, false], arm: RIDER_ARM, coat: COATS },
  about:
    'Alexander on Bucephalas: the linen cuirass and red cloak on the black horse with the white star; helmet puts on the two white plumes (false: bareheaded, his hair flying, as the mosaic shows him at Issus); arm a lance, a raised sword, or the reins alone; coat vase for vase-red, as for the horse alone',
  draw(pen, o) {
    const helmet = o.v.helmet !== false;
    const hands = opt(o, 'arm', RIDER_ARM);
    const look: Look = {
      ...alexanderLook({ dress: 'armour', helmet }, true),
      kit: { near: hands === 'reins' ? 'none' : hands, far: 'none' },
    };
    const horse = bucephalasLook(true, opt(o, 'coat', COATS));
    inCm(pen, 3.6, 1.1, [0.48, 1], (px) => {
      const hp: BeastPose = horsePose(o.pose, o.frame, o.frames);
      const hd = drawHorse(pen, hp, horse, 'far');
      const d = dims(look.build);
      const reins = mix(hd.bit, hd.withers, 0.62);
      const body = solve(ridePose(o.pose, o.frame, o.frames, [hd.seat[0], hd.seat[1] + 4], d.s, hp.pitch, hands, [reins[0] - 6, reins[1] - 4]), d);
      drawFigure(pen, body, look, px, 'far-leg');
      drawHorse(pen, hp, horse, 'body');
      const rp = new Path2D();
      rp.moveTo(...hd.bit);
      rp.quadraticCurveTo((hd.bit[0] + body.arms[0].wrist[0]) / 2, Math.max(hd.bit[1], body.arms[0].wrist[1]) + 6, ...body.arms[1].wrist);
      pen.line(rp, { w: Math.max(1.4, px * 1.1), alpha: 0.95 });
      drawFigure(pen, body, look, px, 'rest');
      if (!helmet) anastole(pen, body);
      drawHorse(pen, hp, horse, 'near');
    });
  },
};

/* ------------------------------------------------------------------ Darius in his chariot */

function wheel(pen: Pen, c: Pt, r: number, turn: number): void {
  const rim = new Path2D();
  rim.moveTo(c[0] + r, c[1]);
  rim.arc(c[0], c[1], r, 0, Math.PI * 2);
  rim.moveTo(c[0] + r - 5, c[1]);
  rim.arc(c[0], c[1], r - 5, 0, Math.PI * 2, true);
  pen.part(rim, 'wood');
  const sp = new Path2D();
  for (let i = 0; i < 8; i++) {
    const a = turn + (i / 8) * Math.PI * 2;
    sp.moveTo(c[0], c[1]);
    sp.lineTo(c[0] + Math.cos(a) * (r - 4), c[1] + Math.sin(a) * (r - 4));
  }
  pen.line(sp, { w: 2.6, alpha: 1 });
  pen.part(circle(c[0], c[1], 7), 'gold');
}

const DARIUS: KitArt = {
  id: 'alexander-darius',
  kind: 'rider',
  h: 3.6,
  aspect: 2.2,
  anchor: [0.5, 1],
  poses: { stand: 1, gallop: 8 },
  options: { turn: [true, false] },
  about:
    "Darius III in his chariot as the Alexander Mosaic shows him: the tall upright crown and the long beard, turned back toward his pursuer with his arm stretched out, while his driver whips the four horses away; gallop is the flight; turn false faces him forward",
  draw(pen, o) {
    const turned = o.v.turn !== false;
    const r = frng(o.seed * 733 + 29);
    inCm(pen, 3.6, 2.2, [0.5, 1], (px) => {
      const pose = o.pose === 'gallop' ? 'gallop' : 'stand';
      const ctx = pen.ctx;
      const carX = -150;
      const hp0 = horsePose(pose, o.frame, o.frames);
      // a team of bays, alternately washed darker, so four read apart in every paint
      const coats: Role[] = ['beast2', 'beast', 'beast2', 'beast'];
      const drawn: { bit: Pt; withers: Pt }[] = [];
      for (let i = 0; i < 4; i++) {
        const hp = pose === 'stand' ? hp0 : horsePose(pose, (o.frame + (i % 2) * 0.35) % Math.max(1, o.frames), o.frames);
        ctx.save();
        // four abreast: in profile each further horse shows a little ahead and above
        const dx = (3 - i) * -16 + 24;
        const dy = (3 - i) * -7;
        ctx.translate(48 + dx, dy);
        const look: HorseLook = { coat: coats[i], points: 'dark', plume: 'accent' };
        drawHorse(pen, hp, look, 'far');
        const hd = drawHorse(pen, hp, look, 'body');
        drawHorse(pen, hp, look, 'near');
        drawn.push({ bit: [hd.bit[0] + 48 + dx, hd.bit[1] + dy], withers: [hd.withers[0] + 48 + dx, hd.withers[1] + dy] });
        ctx.restore();
      }
      // the pole and yoke
      pen.part(strip([[carX + 24, -64], [56, -124], [80, -152]], [6, 5, 5]), 'wood');
      // the car's far rail behind its riders
      pen.part(strip([[carX - 48, -120], [carX - 36, -132], [carX + 30, -128]], [3.4, 3.4, 3.4]), 'gold');
      const ph = o.frames > 0 ? o.frame / o.frames : 0;
      // the driver, crouched forward, the whip raised over the team
      const dd = dims({ tall: 0.98, broad: 1, belly: 0.05, woman: false, child: false });
      const driverLook = riderLook(r, { head: 'hood', headRole: 'cloth2', top: 'robe', topRole: 'cloth', hem: 1.2, sleeves: 2, beard: 'full', belt: 'sash', beltRole: 'gold', kit: { near: 'none', far: 'none' } });
      const lash = Math.sin(ph * Math.PI * 2) * 10;
      const driver = solve(
        {
          lean: 22,
          neck: -6,
          head: -10,
          legs: [limb(12, 4, 0), limb(-10, -12, 0)],
          arms: [{ to: [30, -112 - (pose === 'gallop' ? lash : 0)], c: 150 }, { world: [carX + 92, -150], c: 90 }],
          grips: ['fist', 'fist'],
          items: [null, null],
          ground: [(carX + 22) / dd.s, -170 / dd.s],
          lift: 0,
          flow: pose === 'gallop' ? 0.8 : 0.2,
          phase: ph,
        },
        dd,
      );
      drawFigure(pen, driver, driverLook, px);
      // the whip's lash, curling back
      const whip = new Path2D();
      const hand = driver.arms[0].wrist;
      curve([hand, [hand[0] + 16, hand[1] - 40], [hand[0] - 10 + lash, hand[1] - 66], [hand[0] - 34, hand[1] - 50 + lash]], whip);
      pen.line(whip, { w: Math.max(1.2, px), alpha: 0.95 });
      // the reins from the driver's far hand to the team
      const rt = mix(drawn[3].bit, drawn[3].withers, 0.45);
      const rp = new Path2D();
      rp.moveTo(...driver.arms[1].wrist);
      rp.quadraticCurveTo((driver.arms[1].wrist[0] + rt[0]) / 2, Math.max(driver.arms[1].wrist[1], rt[1]) + 12, ...rt);
      pen.line(rp, { w: Math.max(1.4, px), alpha: 0.9 });
      // Darius, taller, behind the driver: turned back to the pursuer, his right arm reaching out
      const kd = dims({ tall: 1.04, broad: 1.04, belly: 0.15, woman: false, child: false });
      const kingLook = riderLook(r, {
        build: { tall: 1.04, broad: 1.04, belly: 0.15, woman: false, child: false },
        head: 'kidaris',
        headRole: 'gold',
        hair: 'long',
        hairRole: 'dark',
        beard: 'square',
        top: 'robe',
        topRole: 'cloak',
        stripe: 'pale',
        hem: 2,
        sleeves: 2,
        belt: 'sash',
        beltRole: 'gold',
        feet: 'shoe',
        kit: { near: 'none', far: 'bow' },
        tilt: 0,
      });
      const kx = carX - 22;
      const king = solve(
        {
          lean: turned ? -6 : 4,
          neck: -4,
          head: turned ? -12 : -6,
          legs: [limb(6, 3, 0), limb(-6, -8, 0)],
          arms: turned ? [{ to: [58, -70], c: 96 }, { to: [8, -34], c: 70 }] : [{ to: [20, -36], c: 80 }, { to: [12, -30], c: 70 }],
          grips: [turned ? 'open' : 'fist', 'fist'],
          items: [null, turned ? null : 170],
          ground: [0, -176 / kd.s],
          lift: 0,
          flow: pose === 'gallop' ? 0.7 : 0.15,
          phase: ph,
        },
        kd,
      );
      ctx.save();
      ctx.translate(kx, 0);
      if (turned) ctx.scale(-1, 1);
      drawFigure(pen, king, kingLook, px);
      ctx.restore();
      // the car's side over their legs: tall and panelled, a king's
      const car = smooth([[carX - 50, -70], [carX - 54, -126], [carX - 38, -134], [carX + 30, -130], [carX + 44, -104], [carX + 38, -66], [carX - 36, -64]]);
      pen.part(car, 'wood');
      pen.part(car, 'gold', { alpha: 0.35 });
      const orn = new Path2D();
      curve([[carX - 44, -112], [carX - 6, -120], [carX + 30, -112]], orn);
      curve([[carX - 44, -92], [carX - 6, -98], [carX + 32, -92]], orn);
      pen.line(car, { w: 1.2, alpha: 0.7 });
      pen.line(orn, { w: 1, alpha: 0.6 });
      const spin = ph * Math.PI * 2 * (pose === 'gallop' ? 1 : 0);
      wheel(pen, [carX - 6, -56], 56, spin);
    });
  },
};

/* ------------------------------------------------------------------ Porus on his elephant */

const PORUS: KitArt = {
  id: 'alexander-porus',
  kind: 'rider',
  h: 5.8,
  aspect: 1.05,
  anchor: [0.48, 1],
  poses: { stand: 1, walk: 8 },
  options: { wounded: [false, true], coat: ['grey', 'vase'], king: [true, false] },
  about:
    "Porus, the Indian king beyond the Hydaspes, on his war elephant: a huge man (over five cubits, Arrian 5.19.1) in a scale corslet and a turban, a javelin in his hand, his mahout on the neck; wounded shows the arrow in his right shoulder, the one place the corslet left open (Arrian 5.18.5); coat vase leaves the elephant in the clay for vase-red (the five looks with a palette of their own already turn the kit's grey elephant into their colours; the rest keep it grey); king false is one of his other elephants, the mahout alone",
  draw(pen, o) {
    const r = frng(o.seed * 59 + 13);
    inCm(pen, 5.8, 1.05, [0.48, 1], (px) => {
      const pose = elephantPose(o.pose === 'walk' ? 'walk' : 'stand', o.frame, o.frames);
      // an empty pigment is no pigment: the elephant takes the paint's own beast colour
      const ed = drawElephant(pen, pose, 'indian', false, o.v.coat === 'vase' ? '' : undefined);
      const xf = ed.xf;
      // a fringed cloth over the back
      const cloth = smooth([xf([52, -252]), xf([58, -196]), xf([40, -168]), xf([-44, -168]), xf([-62, -196]), xf([-52, -250])]);
      pen.part(cloth, 'cloth2');
      pen.line(cloth, { w: 1.2, alpha: 0.5 });
      const fringe = new Path2D();
      for (let i = 0; i <= 12; i++) {
        const q = mix(xf([40, -168]), xf([-44, -168]), i / 12);
        fringe.moveTo(...q);
        fringe.lineTo(q[0], q[1] + 9);
      }
      pen.line(fringe, { w: 1.4, alpha: 0.85 });
      // the mahout on the neck with his goad
      const m = ed.neck;
      pen.part(strip([[m[0] - 4, m[1] - 4], [m[0] + 10, m[1] + 26], [m[0] + 4, m[1] + 50]], [10, 8, 6]), 'skin');
      const torso = smooth([[m[0] - 12, m[1]], [m[0] - 8, m[1] - 44], [m[0] + 6, m[1] - 48], [m[0] + 12, m[1] - 10], [m[0] + 6, m[1] + 4]]);
      pen.part(torso, 'cloth');
      pen.part(circle(m[0] + 2, m[1] - 58, 10), 'skin');
      pen.part(smooth([[m[0] - 9, m[1] - 60], [m[0] - 4, m[1] - 72], [m[0] + 10, m[1] - 70], [m[0] + 12, m[1] - 62], [m[0], m[1] - 64]]), 'pale');
      pen.part(strip([[m[0] + 4, m[1] - 38], [m[0] + 28, m[1] - 30], [m[0] + 50, m[1] - 40]], [6, 5, 3]), 'skin');
      pen.part(strip([[m[0] + 46, m[1] - 52], [m[0] + 58, m[1] - 20]], [2.4, 2.4], undefined, false), 'wood');
      if (o.v.king === false) return;
      // Porus himself astride the back, huge, upright
      const look = riderLook(r, {
        build: { tall: 1.2, broad: 1.14, belly: 0.2, woman: false, child: false },
        hair: 'short',
        hairRole: 'dark',
        beard: 'full',
        top: 'tunic',
        topRole: 'pale',
        hem: 0.9,
        sleeves: 0,
        armour: 'scale',
        armourRole: 'gold',
        belt: 'sash',
        beltRole: 'accent',
        feet: 'bare',
        kit: { near: 'spear', far: 'none' },
      });
      const d = dims(look.build);
      const seat: Pt = [ed.back[0] - 6, ed.back[1] - 8];
      const body = solve(
        {
          lean: -2,
          neck: 0,
          head: -6,
          legs: [limb(66, -10, 20), limb(60, -16, 20)],
          arms: [{ to: [22, -30], c: 90 }, { to: [16, -10], c: 60 }],
          grips: ['fist', 'fist'],
          items: [168, null],
          ground: [seat[0] / d.s, seat[1] / d.s],
          lift: 0,
          flow: 0.1,
          phase: 0,
        },
        d,
      );
      drawFigure(pen, body, look, px);
      // the turban, wound high, with a jewel at the front
      const H = (x: number, y: number): Pt => headPt(body, x, y);
      const turban = smooth([H(10.6, -15), H(10, -21.6), H(5, -27.4), H(-3, -28.4), H(-10.4, -23.4), H(-11.2, -15.6), H(-6, -12.6), H(2, -14.4)]);
      pen.part(turban, 'pale');
      const wraps = new Path2D();
      curve([H(9.6, -17.2), H(0, -21.4), H(-10, -17.4)], wraps);
      curve([H(8, -22.4), H(-1, -25.4), H(-9, -21.6)], wraps);
      pen.line(turban, { w: 0.6, alpha: 0.6 });
      pen.line(wraps, { w: 0.5, alpha: 0.55 });
      pen.part(circle(...H(9.2, -19.4), 1.6), 'gold');
      if (o.v.wounded === true) {
        // the arrow in his right shoulder, its shaft standing out behind
        const sh = body.arms[0].sh;
        pen.part(strip([[sh[0] + 2, sh[1] + 2], [sh[0] - 30, sh[1] - 26]], [1.8, 1.8], undefined, false), 'wood');
        pen.part(poly([[sh[0] - 30, sh[1] - 26], [sh[0] - 38, sh[1] - 28], [sh[0] - 34, sh[1] - 34]]), 'pale');
      }
    });
  },
};

/* ------------------------------------------------------------------ held, first person */

const W = 178;

/** a hand from below the frame: a fist round a strap, or a flat hand on a neck */
function hand(pen: Pen, c: Pt, s: number, turn: number, flat = false): void {
  const S = (x: number, y: number): Pt => {
    const ca = Math.cos(turn);
    const sa = Math.sin(turn);
    return [c[0] + (x * ca - y * sa) * s, c[1] + (x * sa + y * ca) * s];
  };
  // the forearm from below, in the sleeve of a tunic
  pen.part(strip([S(0, 46), S(0, 4)], [17 * s, 12 * s], undefined, false), 'cloth2');
  const p = flat
    ? smooth([S(-7, 3), S(-9, -8), S(-6, -18), S(0, -21), S(6, -18), S(8.4, -8), S(7, 3), S(0, 5)])
    : smooth([S(-7, 2), S(-8, -6), S(-4, -10), S(4, -10.4), S(8, -6), S(7.6, 2), S(0, 4)]);
  pen.part(p, 'skin');
  const k = new Path2D();
  if (flat) for (let i = 0; i < 3; i++) curve([S(-4 + i * 4, -18), S(-4.4 + i * 4, -10)], k);
  else {
    // four fingers curled over, their joints in a row: short ticks and a curve under them read as
    // a face on a bun
    for (let i = 0; i < 3; i++) curve([S(-4.2 + i * 4.1, -10.2), S(-4 + i * 4, -4.6)], k);
    curve([S(-7.4, -5), S(-3, -6.4), S(2, -6.6), S(7.6, -5)], k);
  }
  pen.line(k, { w: 0.5, alpha: 0.6 });
  if (pen.paint.mode !== 'line') pen.line(p, { w: 0.5, alpha: 0.5 });
  if (!flat) {
    // the thumb laid across the front of the fingers
    const thumb = smooth([S(-7.6, 0.6), S(-6, -3.6), S(-1, -4.6), S(3.6, -3.8), S(4.4, -1.8), S(0, -0.6), S(-5, 1.6)]);
    pen.part(thumb, 'skin');
    pen.line(thumb, { w: 0.5, alpha: 0.6 });
  }
}

/** a hand laid flat on something, seen from behind: the back of it, four fingers a little apart, the thumb */
function palm(pen: Pen, c: Pt, s: number, turn: number): void {
  const S = (x: number, y: number): Pt => {
    const ca = Math.cos(turn);
    const sa = Math.sin(turn);
    return [c[0] + (x * ca - y * sa) * s, c[1] + (x * sa + y * ca) * s];
  };
  pen.part(strip([S(0, 44), S(0, 6)], [16 * s, 12 * s], undefined, false), 'cloth2');
  const fingers = new Path2D();
  for (let i = 0; i < 4; i++) {
    const x = -5.1 + i * 3.4;
    const spread = (i - 1.5) * 0.9;
    const len = i === 0 ? 8.6 : i === 3 ? 7.4 : 10;
    strip([S(x, -7), S(x + spread * 0.5, -7 - len * 0.55), S(x + spread, -7 - len)], [3.1 * s, 2.9 * s, 2.3 * s], fingers);
  }
  strip([S(-6.4, -1), S(-10, -6), S(-12.4, -10)], [3.4 * s, 3 * s, 2.5 * s], fingers);
  pen.part(fingers, 'skin');
  const back = smooth([S(-7, 5), S(-7.8, -3), S(-6.6, -8.6), S(0, -9.4), S(6.6, -8.4), S(7.4, -3), S(6.6, 5), S(0, 7)]);
  pen.part(back, 'skin');
  const k = new Path2D();
  for (let i = 0; i < 4; i++) curve([S(-5.1 + i * 3.4, -6.6), S(-5.1 + i * 3.4, -2.6)], k);
  pen.line(k, { w: 0.45, alpha: 0.45 });
  if (pen.paint.mode !== 'line') {
    pen.line(back, { w: 0.5, alpha: 0.5 });
    pen.line(fingers, { w: 0.45, alpha: 0.45 });
  }
}

/** a horse's head in profile, nose to the left, turned by `rot` degrees about its poll at `at` */
function horseHead(at: Pt, rot: number, s: number): { head: Path2D; xf: (q: Pt) => Pt } {
  const a = (rot * Math.PI) / 180;
  const xf = (q: Pt): Pt => [at[0] + (q[0] * Math.cos(a) - q[1] * Math.sin(a)) * s, at[1] + (q[0] * Math.sin(a) + q[1] * Math.cos(a)) * s];
  // the poll at the origin: forehead and face down to the muzzle, then the jaw back to the throat
  const pts: Pt[] = [
    [0, 0],
    [-8, 1.6],
    [-18, 4],
    [-30, 7.6],
    [-40, 11],
    [-45, 14],
    [-46.4, 18],
    [-44.6, 21.6],
    [-40, 23],
    [-33, 21.6],
    [-24, 23.6],
    [-14, 25.6],
    [-6, 23],
    [2, 17],
    [6, 9],
  ];
  return { head: smooth(pts.map(xf)), xf };
}

const HOLD_BRIDLE: KitArt = {
  id: 'alexander-hold-bridle',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { shy: 1, calm: 1 },
  about:
    "first person at Bucephalas's head, your hands on his bridle: shy, his black head flung up, ears back, the white of his eye showing, the reins held short; calm, turned to face the sun, his head lowered, ears forward, the white star on his brow, your hand flat on his neck. the shadows on the ground are the stage's: stand the boy and the horse just behind the camera with the sun at your back",
  draw(pen, o) {
    const calm = o.pose === 'calm';
    // drawn right of the middle, but not so far that an upright phone (which sees the middle half of
    // the box) loses his head
    pen.ctx.save();
    pen.ctx.translate(-18, 0);
    // the neck rises from the bottom edge, inside the box, to the poll; its crest on the right
    const poll: Pt = calm ? [148, 36] : [140, 15];
    const neck = calm
      ? smooth([[110, 104], [118, 78], [128, 60], [138, 48], [poll[0] - 2, poll[1] + 2], [poll[0] + 8, poll[1] - 3], [160, 40], [168, 58], [172, 84], [173, 104]])
      : smooth([[106, 104], [112, 74], [118, 52], [126, 36], [poll[0] - 4, poll[1] + 4], [poll[0] + 7, poll[1] - 3], [156, 22], [166, 46], [171, 76], [172, 104]]);
    pen.part(neck, 'dark');
    if (pen.paint.mode === 'flat' || pen.paint.mode === 'painted') {
      // the neck in the round: a lighter band along the crest where the light catches it
      const crest = calm
        ? smooth([[poll[0] + 6, poll[1] - 1], [162, 42], [169, 62], [172, 104], [166, 104], [164, 66], [157, 46]])
        : smooth([[poll[0] + 5, poll[1] - 2], [158, 24], [167, 50], [171, 104], [165, 104], [162, 52], [153, 28]]);
      pen.part(crest, 'beast', { alpha: 0.35 });
    }
    // nose up and back when he shies, low and easy once he is calm
    const { head, xf } = horseHead(poll, calm ? -16 : 30, calm ? 1.05 : 1.1);
    pen.part(head, 'dark');
    // the mane along the crest, its locks lifting off the far side
    const mane = new Path2D();
    const along = calm
      ? ([[poll[0] + 4, poll[1] - 2], [158, 39], [165, 52], [170, 68], [172, 86]] as Pt[])
      : ([[poll[0] + 4, poll[1] - 3], [154, 20], [163, 38], [168, 58], [171, 80]] as Pt[]);
    const lift = calm ? 3 : 5;
    for (let i = 0; i < along.length - 1; i++) {
      const p0 = along[i];
      const p1 = along[i + 1];
      mane.moveTo(p0[0] - 1, p0[1] + 1);
      mane.quadraticCurveTo((p0[0] + p1[0]) / 2 + lift + 2, (p0[1] + p1[1]) / 2 - lift, p1[0] + lift * 0.6, p1[1] - 1);
      mane.lineTo(p1[0] - 1, p1[1] + 2);
      mane.closePath();
    }
    pen.part(mane, 'dark');
    // the forelock over the brow
    pen.part(strip([xf([-1, -1]), xf([-7, 4]), xf([-12, 9])], [5, 4, 1.4]), 'dark');
    // the ears: laid back in fear, pricked forward once he is calm
    const ear = calm ? poly([xf([-3, -1]), xf([3, -15]), xf([5, -2])]) : poly([xf([1, -1]), xf([15, -6]), xf([6, 2])]);
    pen.part(ear, 'dark');
    // the eye: the white showing round it when he is afraid
    const eye = xf([-15, 9.6]);
    if (calm) pen.part(oval(eye[0], eye[1], 1.8, 1.1, -16), 'beast');
    else {
      pen.part(oval(eye[0], eye[1], 3.2, 2.2, 30), 'pale');
      pen.part(circle(eye[0] + 0.8, eye[1] - 0.2, 1.3), 'dark');
    }
    // the white star on his brow (Arrian 5.19.5)
    const c0 = xf([-20, 5.6]);
    const st: Pt[] = [];
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const rr = i % 2 ? 1.1 : 3;
      st.push([c0[0] + Math.cos(ang) * rr, c0[1] + Math.sin(ang) * rr]);
    }
    pen.part(poly(st), 'pale');
    // the nostril, flared or soft, and the mouth open on the bit when he fights it
    const nos = xf([-42, 16]);
    pen.part(oval(nos[0], nos[1], calm ? 1.3 : 2.1, calm ? 0.8 : 1.4, calm ? -16 : 30), 'beast');
    if (!calm) pen.part(poly([xf([-44, 21.4]), xf([-36, 22.4]), xf([-42, 25])]), 'beast');
    pen.line(head, { w: 0.6, alpha: 0.5 });
    // the bridle: headstall, browband, noseband, the cheek piece down to the bit
    const br = new Path2D();
    curve([xf([2, 2]), xf([-8, 12]), xf([-16, 20]), xf([-38, 20])], br);
    curve([xf([-6, 2]), xf([-12, 3.4])], br);
    curve([xf([-36, 13]), xf([-37, 22])], br);
    pen.line(br, { w: 1.5, alpha: 0.95 });
    const bit = xf([-38, 20.6]);
    pen.part(circle(bit[0], bit[1], 1.7), 'gold');
    const reins = new Path2D();
    if (calm) {
      // the reins slack from the bit to your hand, your other hand flat on his neck
      curve([bit, [bit[0] - 6, bit[1] + 14], [92, 96]], reins);
      pen.line(reins, { w: 1.3, alpha: 0.95 });
      hand(pen, [92, 96], 1.2, 0.12);
      palm(pen, [154, 86], 1.15, -0.42);
    } else {
      // held short and hard, both hands hauling his head down
      curve([bit, [bit[0] + 2, bit[1] + 26], [100, 74]], reins);
      curve([bit, [bit[0] + 8, bit[1] + 24], [114, 70]], reins);
      pen.line(reins, { w: 1.3, alpha: 0.95 });
      hand(pen, [100, 74], 1.2, 0.3);
      hand(pen, [114, 70], 1.15, 0.1);
    }
    pen.ctx.restore();
  },
};

// bronze in the held paint: cinema's gives the wood role bronze-dark, and its gold is a bright gold
const BRONZE: Role = 'wood';

const HOLD_WATER: KitArt = {
  id: 'alexander-hold-water',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { hold: 1, pour: 1 },
  about:
    'first person in the Gedrosian desert: a bronze helmet held upturned in both hands by its cheek pieces, its neck guard flaring on the far side, a little water shining in it (hold), then tipped, the water falling in a thin stream to the sand (pour), as Arrian tells it (Anabasis 6.26)',
  draw(pen, o) {
    const pour = o.pose === 'pour';
    const ctx = pen.ctx;
    const cx = W / 2;
    // high enough in the frame that an upright phone's captions leave it in sight
    const rimY = 64;
    // tipped to the left and lifted, so the stream falls clear of the hands
    const ang = pour ? -0.5 : 0;
    const lift = pour ? -16 : 0;
    const pivot: Pt = [cx, 84];
    const toScreen = (q: Pt): Pt => {
      const dx = q[0] - pivot[0];
      const dy = q[1] - pivot[1];
      return [pivot[0] + dx * Math.cos(ang) - dy * Math.sin(ang), pivot[1] + lift + dx * Math.sin(ang) + dy * Math.cos(ang)];
    };
    const dull = pen.paint.mode === 'flat' || pen.paint.mode === 'painted';
    ctx.save();
    ctx.translate(0, lift);
    ctx.translate(pivot[0], pivot[1]);
    ctx.rotate(ang);
    ctx.translate(-pivot[0], -pivot[1]);
    // the neck guard flaring up behind the opening, on its far side
    const guard = smooth([[cx - 24, rimY - 5], [cx - 12, rimY - 12], [cx, rimY - 14], [cx + 12, rimY - 12], [cx + 24, rimY - 5], [cx + 12, rimY - 8], [cx, rimY - 9], [cx - 12, rimY - 8]]);
    pen.part(guard, BRONZE);
    if (dull) pen.part(guard, 'dark', { alpha: 0.25 });
    // the crown of the helmet, upturned in your hands: a bowl of beaten bronze
    const bowl = smooth([[cx - 31, rimY], [cx - 30, rimY + 13], [cx - 20, rimY + 25], [cx, rimY + 29], [cx + 20, rimY + 25], [cx + 30, rimY + 13], [cx + 31, rimY]], false);
    bowl.closePath();
    pen.part(bowl, BRONZE);
    if (dull) pen.part(bowl, 'dark', { alpha: 0.12 });
    // the bronze's shine, and the ridge of the crest's seat underneath
    pen.part(smooth([[cx - 22, rimY + 6], [cx - 12, rimY + 4], [cx - 14, rimY + 16], [cx - 21, rimY + 18]]), 'gold', { alpha: 0.45 });
    const ridges = new Path2D();
    curve([[cx - 26, rimY + 9], [cx, rimY + 14], [cx + 26, rimY + 9]], ridges);
    pen.line(ridges, { w: 0.9, alpha: 0.55 });
    pen.line(bowl, { w: 0.8, alpha: 0.6 });
    // the cheek pieces, hanging on their hinges over the rim and down the outside: they are what
    // makes it a helmet and not a bowl (stood up from the rim, they read as a cat's ears)
    for (const s of [-1, 1]) {
      const X = (x: number) => cx + s * x;
      const cheek = smooth([[X(24), rimY - 1], [X(31.5), rimY - 1.5], [X(35.5), rimY + 8], [X(36.5), rimY + 19], [X(33), rimY + 30], [X(29), rimY + 27], [X(27.5), rimY + 15], [X(24.5), rimY + 6]]);
      pen.part(cheek, BRONZE);
      if (dull) pen.part(cheek, 'dark', { alpha: 0.15 });
      pen.line(cheek, { w: 0.8, alpha: 0.6 });
      pen.part(smooth([[X(31), rimY + 4], [X(33.6), rimY + 14], [X(32.4), rimY + 20], [X(30.2), rimY + 11]]), 'gold', { alpha: 0.35 });
    }
    // the opening, and the water in it, pooled at the low side once tipped
    pen.part(oval(cx, rimY, 31, 7), 'dark');
    if (pour) pen.part(oval(cx - 19, rimY + 1.4, 10, 3.6, 8), 'water');
    else {
      pen.part(oval(cx, rimY + 1.2, 24, 4.6), 'water');
      // the sky's light on it
      pen.part(oval(cx - 7, rimY + 0.4, 9, 1.2), 'pale', { alpha: 0.8 });
      pen.part(oval(cx + 11, rimY + 2, 3.4, 0.7), 'pale', { alpha: 0.55 });
    }
    if (pour) {
      // one hand under the bowl, the other at its side, both clear of the lip it pours from
      hand(pen, [cx - 6, rimY + 32], 1.2, 0.05);
      hand(pen, [cx + 38, rimY + 12], 1.25, 0.3);
    } else {
      hand(pen, [cx - 40, rimY + 12], 1.25, -0.25);
      hand(pen, [cx + 40, rimY + 12], 1.25, 0.25);
    }
    ctx.restore();
    if (pour) {
      // the stream off the low rim, falling to the sand
      const lip = toScreen([cx - 31, rimY + 1]);
      const stream = strip([lip, [lip[0] - 2.4, lip[1] + 8], [lip[0] - 3.6, lip[1] + 18], [lip[0] - 4, 101]], [3, 2.1, 1.5, 1.1]);
      pen.part(stream, 'water', { alpha: 0.85 });
      pen.part(strip([[lip[0] - 0.4, lip[1] + 2], [lip[0] - 2.8, lip[1] + 12], [lip[0] - 3.4, 98]], [0.8, 0.6, 0.4]), 'pale', { alpha: 0.7 });
      const drops = new Path2D();
      for (const [x, y, rr] of [[-8, 94, 0.9], [2, 96.4, 0.7], [-11, 98.6, 0.6], [-1, 91, 0.5]] as const) circle(lip[0] + x, y, rr, drops);
      pen.part(drops, 'water', { alpha: 0.8 });
    }
  },
};

// the kit's own reins, in the saddle, with the horse's coat in Bucephalas's black: the story keeps
// one black horse, and in first person he is the one you ride
const SHARED_REINS = HOLDS.find((a) => a.id === 'hold-reins');
const HOLD_REINS_BLACK: KitArt | null = SHARED_REINS
  ? {
      ...SHARED_REINS,
      id: 'alexander-hold-reins',
      about: "first person on Bucephalas: the kit's reins in the saddle (neck, mane, ears, your hands), the horse black; the pose follows the rig (walk, gallop)",
      draw(pen, o) {
        const black: Pen = { ...pen, part: (path, role, opt) => pen.part(path, role === 'beast' ? 'beast2' : role, opt) };
        SHARED_REINS.draw(black, o);
      },
    }
  : null;

export const ARTS: readonly KitArt[] = [ALEXANDER, RIDER, BUCEPHALAS, PHILIP, OLYMPIAS, ARISTOTLE, HEPHAESTION, DIOGENES, DARIUS, PORUS, HOLD_BRIDLE, HOLD_WATER, ...(HOLD_REINS_BLACK ? [HOLD_REINS_BLACK] : [])];
