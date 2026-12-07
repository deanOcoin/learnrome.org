import type { KitArt, Pen } from '../types';

/**
 * drawings for Trajan's story that the kit lacks: the Danube's river god rising from his water
 * (the first figure on the Column), the Victory who writes on a shield between the two wars, and
 * the trophies either side of her. each is drawn by role, as the kit's own are, so the paint of
 * any look (the relief's marble first of all) decides its colours.
 */

const TAU = Math.PI * 2;
const P = () => new Path2D();

function ellipse(p: Path2D, x: number, y: number, rx: number, ry: number, rot = 0): Path2D {
  p.moveTo(x + Math.cos(rot) * rx, y + Math.sin(rot) * rx);
  p.ellipse(x, y, rx, ry, rot, 0, TAU);
  return p;
}

function poly(p: Path2D, pts: readonly number[], close = true): Path2D {
  p.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length - 1; i += 2) p.lineTo(pts[i], pts[i + 1]);
  if (close) p.closePath();
  return p;
}

// a limb as a tapering band from one point to another
function limb(p: Path2D, x0: number, y0: number, x1: number, y1: number, w0: number, w1: number): Path2D {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  p.moveTo(x0 + nx * w0, y0 + ny * w0);
  p.lineTo(x1 + nx * w1, y1 + ny * w1);
  // round ends: each cap swept round the far side, through the limb's own direction
  p.arc(x1, y1, w1, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI, true);
  p.lineTo(x0 - nx * w0, y0 - ny * w0);
  p.arc(x0, y0, w0, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI, true);
  p.closePath();
  return p;
}

// water in carved ripples, from y down to the foot of the box
function water(pen: Pen, x0: number, x1: number, y: number, frame: number): void {
  const w = P();
  w.moveTo(x0, 100);
  w.lineTo(x0, y);
  for (let x = x0; x <= x1; x += 4) w.lineTo(x, y + Math.sin(x * 0.35 + frame) * 1.2);
  w.lineTo(x1, 100);
  w.closePath();
  pen.part(w, 'water');
  const r = P();
  for (let k = 0; k < 4; k++) {
    const yy = y + 5 + k * 5;
    r.moveTo(x0 + 3 + k * 3, yy);
    for (let x = x0 + 3 + k * 3; x <= x1 - 3; x += 3) r.lineTo(x, yy + Math.sin(x * 0.5 + k * 1.7 + frame) * 0.9);
  }
  pen.line(r, { w: 0.7, alpha: 0.7 });
}

const riverGod: KitArt = {
  id: 'river-god',
  kind: 'figure',
  h: 2.8,
  aspect: 0.95,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "the Danube's river god, as the Column's first scene shows him: an old bearded giant rising waist-deep from his water under the arch of his grotto, his cloak blown over his head, one arm held out to let the army cross",
  draw(pen) {
    // the grotto's arch behind him
    const arch = P();
    arch.moveTo(6, 84);
    arch.lineTo(6, 46);
    arch.arc(48, 46, 42, Math.PI, TAU);
    arch.lineTo(90, 84);
    arch.lineTo(82, 84);
    arch.lineTo(82, 46);
    arch.arc(48, 46, 34, TAU, Math.PI, true);
    arch.lineTo(14, 84);
    arch.closePath();
    pen.part(arch, 'stone');
    const joints = P();
    for (let i = 1; i < 8; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      joints.moveTo(48 + Math.cos(a) * 34, 46 + Math.sin(a) * 34);
      joints.lineTo(48 + Math.cos(a) * 42, 46 + Math.sin(a) * 42);
    }
    pen.line(joints, { w: 0.8, alpha: 0.7 });

    // the cloak, blown up over his head like a sail
    const cloak = P();
    cloak.moveTo(30, 62);
    cloak.bezierCurveTo(14, 40, 18, 12, 44, 9);
    cloak.bezierCurveTo(62, 7, 74, 16, 76, 30);
    cloak.bezierCurveTo(68, 22, 56, 18, 46, 21);
    cloak.bezierCurveTo(32, 26, 30, 44, 38, 62);
    cloak.closePath();
    pen.part(cloak, 'cloak');
    const folds = P();
    folds.moveTo(26, 50);
    folds.bezierCurveTo(22, 34, 28, 18, 44, 13);
    folds.moveTo(31, 48);
    folds.bezierCurveTo(28, 36, 33, 24, 48, 16);
    folds.moveTo(52, 12);
    folds.bezierCurveTo(62, 13, 70, 19, 73, 26);
    pen.line(folds, { w: 0.7, alpha: 0.8 });

    // the body: a broad old chest, turned toward the army on the right
    const body = P();
    body.moveTo(32, 86);
    body.bezierCurveTo(30, 66, 32, 50, 40, 42);
    body.bezierCurveTo(46, 37, 58, 37, 63, 42);
    body.bezierCurveTo(68, 50, 66, 70, 62, 86);
    body.closePath();
    pen.part(body, 'skin');
    // the far arm, bent, holding the cloak's edge
    pen.part(limb(P(), 40, 46, 33, 60, 4.2, 3.4), 'skin');
    pen.part(limb(P(), 33, 60, 36, 66, 3.4, 3), 'skin');
    // the near arm held out over the water
    pen.part(limb(P(), 60, 45, 74, 52, 4.6, 3.6), 'skin');
    pen.part(limb(P(), 74, 52, 88, 50, 3.6, 3), 'skin');
    const hand = P();
    hand.moveTo(86, 47);
    hand.bezierCurveTo(92, 46, 95, 49, 94, 51);
    hand.bezierCurveTo(92, 53, 88, 53, 86, 53);
    hand.closePath();
    pen.part(hand, 'skin');
    const muscle = P();
    muscle.moveTo(44, 50);
    muscle.quadraticCurveTo(50, 54, 58, 50);
    muscle.moveTo(46, 60);
    muscle.quadraticCurveTo(51, 62, 57, 60);
    muscle.moveTo(47, 68);
    muscle.quadraticCurveTo(51, 70, 56, 68);
    muscle.moveTo(51, 55);
    muscle.lineTo(51, 76);
    pen.line(muscle, { w: 0.7, alpha: 0.7 });

    // the head: long wet hair, a great beard, looking out across the river
    const head = P();
    ellipse(head, 52, 30, 7.5, 8.5);
    pen.part(head, 'skin');
    const hair = P();
    hair.moveTo(44, 31);
    hair.bezierCurveTo(42, 20, 50, 18, 57, 21);
    hair.bezierCurveTo(60, 23, 60, 26, 58, 27);
    hair.bezierCurveTo(54, 24, 50, 25, 49, 30);
    hair.bezierCurveTo(48, 36, 46, 40, 43, 42);
    hair.closePath();
    pen.part(hair, 'hair');
    const beard = P();
    beard.moveTo(52, 34);
    beard.bezierCurveTo(56, 35, 59, 34, 60, 32);
    beard.bezierCurveTo(62, 38, 60, 46, 54, 50);
    beard.bezierCurveTo(50, 48, 48, 42, 49, 37);
    beard.closePath();
    pen.part(beard, 'hair');
    const strands = P();
    for (let i = 0; i < 4; i++) {
      strands.moveTo(51 + i * 2, 37);
      strands.quadraticCurveTo(52 + i * 2, 43, 51 + i * 1.5, 48);
    }
    strands.moveTo(46, 24);
    strands.quadraticCurveTo(45, 32, 44, 39);
    pen.line(strands, { w: 0.6, alpha: 0.8 });
    const face = P();
    face.moveTo(57.5, 28);
    face.lineTo(60.5, 31);
    face.lineTo(58, 31.5);
    face.moveTo(55, 26.5);
    face.lineTo(57.5, 27);
    pen.line(face, { w: 0.7 });

    water(pen, 2, 98, 80, 0);
  },
};

const victory: KitArt = {
  id: 'victory',
  kind: 'figure',
  h: 2.7,
  aspect: 0.9,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a winged Victory writing on a shield set on a pillar, her foot on a helmet: the figure the Column puts between the two Dacian wars',
  draw(pen) {
    // the pillar and the shield she writes on
    const pillar = P();
    pillar.rect(68, 62, 15, 36);
    pillar.rect(65, 58, 21, 5);
    pillar.rect(65, 96, 21, 4);
    pen.part(pillar, 'stone');
    const shield = P();
    ellipse(shield, 75, 42, 12, 16, -0.12);
    pen.part(shield, 'metal');
    const rim = P();
    ellipse(rim, 75, 42, 9.5, 13.2, -0.12);
    rim.moveTo(70, 36);
    rim.lineTo(79, 35);
    rim.moveTo(70, 40);
    rim.lineTo(80, 39);
    rim.moveTo(70.5, 44);
    rim.lineTo(78, 43);
    pen.line(rim, { w: 0.7, alpha: 0.85 });

    // the wings, raised behind her
    const wing = P();
    wing.moveTo(40, 34);
    wing.bezierCurveTo(30, 20, 18, 6, 4, 2);
    wing.bezierCurveTo(8, 12, 10, 22, 14, 30);
    wing.bezierCurveTo(10, 34, 12, 40, 18, 44);
    wing.bezierCurveTo(16, 50, 22, 56, 30, 54);
    wing.bezierCurveTo(36, 52, 40, 46, 42, 40);
    wing.closePath();
    pen.part(wing, 'pale');
    const feathers = P();
    for (let i = 0; i < 6; i++) {
      const t = i / 6;
      feathers.moveTo(38 - t * 4, 38 + t * 2);
      feathers.quadraticCurveTo(24 - t * 6, 24 + t * 20, 8 + t * 10, 6 + t * 44);
    }
    pen.line(feathers, { w: 0.6, alpha: 0.75 });

    // the gown, long and blown back, one foot raised onto a helmet
    const helmet = P();
    helmet.moveTo(48, 98);
    helmet.bezierCurveTo(48, 90, 60, 89, 61, 98);
    helmet.closePath();
    pen.part(helmet, 'metal');
    const gown = P();
    gown.moveTo(42, 30);
    gown.bezierCurveTo(50, 30, 54, 34, 52, 46);
    gown.bezierCurveTo(54, 60, 58, 80, 60, 90);
    gown.lineTo(54, 92);
    gown.bezierCurveTo(50, 96, 44, 99, 36, 100);
    gown.bezierCurveTo(30, 100, 26, 98, 24, 96);
    gown.bezierCurveTo(30, 80, 34, 58, 36, 44);
    gown.bezierCurveTo(36, 36, 38, 31, 42, 30);
    gown.closePath();
    pen.part(gown, 'cloth');
    const folds = P();
    folds.moveTo(40, 46);
    folds.bezierCurveTo(38, 64, 34, 80, 30, 96);
    folds.moveTo(45, 48);
    folds.bezierCurveTo(44, 66, 42, 82, 40, 98);
    folds.moveTo(49, 50);
    folds.bezierCurveTo(50, 66, 52, 80, 55, 90);
    folds.moveTo(37, 41);
    folds.lineTo(51, 41);
    pen.line(folds, { w: 0.7, alpha: 0.8 });

    // the arms: one steadies the shield, the other writes on it
    pen.part(limb(P(), 48, 35, 60, 44, 2.6, 2.1), 'skin');
    pen.part(limb(P(), 60, 44, 68, 47, 2.1, 1.8), 'skin');
    pen.part(limb(P(), 47, 34, 58, 30, 2.6, 2.1), 'skin');
    pen.part(limb(P(), 58, 30, 70, 36, 2.1, 1.8), 'skin');
    const stylus = P();
    stylus.moveTo(69, 37);
    stylus.lineTo(73, 40);
    pen.line(stylus, { w: 1 });

    // the head, hair gathered up
    const head = P();
    ellipse(head, 45, 22, 5.2, 6.2);
    pen.part(head, 'skin');
    const hair = P();
    hair.moveTo(40, 23);
    hair.bezierCurveTo(39, 15, 46, 13, 50, 17);
    hair.bezierCurveTo(47, 18, 45, 20, 44, 24);
    hair.closePath();
    ellipse(hair, 39.5, 18, 3, 2.6);
    pen.part(hair, 'hair');
    const face = P();
    face.moveTo(50, 21);
    face.lineTo(51.5, 23.5);
    face.lineTo(49.8, 24);
    pen.line(face, { w: 0.6 });
  },
};

const trophy: KitArt = {
  id: 'trophy',
  kind: 'prop',
  h: 2.9,
  aspect: 0.72,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "a trophy: a trunk dressed in a beaten enemy's armour, helmet on top, shields hung from its arms, the curved Dacian swords heaped at its foot",
  draw(pen) {
    const cx = 36;
    // spears crossed behind
    const spears = P();
    spears.moveTo(cx - 26, 92);
    spears.lineTo(cx + 22, 8);
    spears.moveTo(cx + 26, 92);
    spears.lineTo(cx - 22, 8);
    pen.line(spears, { w: 1.6 });
    // the trunk and its arms
    const trunk = P();
    poly(trunk, [cx - 3.2, 100, cx - 2.6, 20, cx + 2.6, 20, cx + 3.2, 100]);
    poly(trunk, [cx - 24, 33, cx + 24, 33, cx + 24, 37, cx - 24, 37]);
    pen.part(trunk, 'wood');
    // the cuirass, with its strips below
    const cuirass = P();
    cuirass.moveTo(cx - 13, 30);
    cuirass.bezierCurveTo(cx - 15, 42, cx - 13, 54, cx - 11, 60);
    cuirass.lineTo(cx + 11, 60);
    cuirass.bezierCurveTo(cx + 13, 54, cx + 15, 42, cx + 13, 30);
    cuirass.bezierCurveTo(cx + 6, 27, cx - 6, 27, cx - 13, 30);
    cuirass.closePath();
    pen.part(cuirass, 'metal');
    const strips = P();
    for (let i = 0; i < 6; i++) strips.rect(cx - 11 + i * 3.8, 60, 3.2, 10);
    pen.part(strips, 'leather');
    const chest = P();
    chest.moveTo(cx - 8, 38);
    chest.quadraticCurveTo(cx, 44, cx + 8, 38);
    chest.moveTo(cx - 9, 50);
    chest.lineTo(cx + 9, 50);
    chest.moveTo(cx, 44);
    chest.lineTo(cx, 58);
    pen.line(chest, { w: 0.7, alpha: 0.8 });
    // the helmet on top, crested
    const helm = P();
    helm.moveTo(cx - 9, 22);
    helm.bezierCurveTo(cx - 9, 10, cx + 9, 10, cx + 9, 22);
    helm.lineTo(cx + 11, 24);
    helm.lineTo(cx - 11, 24);
    helm.closePath();
    pen.part(helm, 'metal');
    const crest = P();
    crest.moveTo(cx - 8, 15);
    crest.bezierCurveTo(cx - 6, 6, cx + 8, 5, cx + 10, 12);
    crest.bezierCurveTo(cx + 4, 10, cx - 2, 11, cx - 8, 15);
    crest.closePath();
    pen.part(crest, 'cloth');
    // the oval shields hung at the ends of the arms
    const shields = P();
    ellipse(shields, cx - 21, 46, 7.5, 11);
    ellipse(shields, cx + 21, 46, 7.5, 11);
    pen.part(shields, 'metal');
    const bosses = P();
    ellipse(bosses, cx - 21, 46, 2.2, 2.2);
    ellipse(bosses, cx + 21, 46, 2.2, 2.2);
    pen.part(bosses, 'stone');
    const decor = P();
    ellipse(decor, cx - 21, 46, 5.5, 8.5);
    ellipse(decor, cx + 21, 46, 5.5, 8.5);
    pen.line(decor, { w: 0.6, alpha: 0.7 });
    // the heap at its foot: shields and curved swords
    const heap = P();
    heap.moveTo(cx - 30, 100);
    heap.bezierCurveTo(cx - 28, 90, cx - 14, 84, cx, 86);
    heap.bezierCurveTo(cx + 14, 84, cx + 28, 90, cx + 30, 100);
    heap.closePath();
    pen.part(heap, 'metal');
    const falx = P();
    falx.moveTo(cx - 24, 92);
    falx.quadraticCurveTo(cx - 12, 80, cx - 2, 90);
    falx.moveTo(cx + 4, 94);
    falx.quadraticCurveTo(cx + 16, 82, cx + 26, 92);
    falx.moveTo(cx - 10, 97);
    falx.quadraticCurveTo(cx, 91, cx + 10, 97);
    pen.line(falx, { w: 1.1 });
  },
};

// one Dacian without his blade: kneeling to ask for peace, standing with his hands held out, or
// walking away, as the Column shows the submission of 102 and the people led off at its top
interface Body {
  hip: readonly [number, number];
  shoulder: readonly [number, number];
  head: readonly [number, number];
  legs: readonly (readonly [number, number, number, number, number, number])[];
  arms: readonly (readonly [number, number, number, number, number, number])[];
  hem: number;
}

const BODIES: Readonly<Record<string, readonly Body[]>> = {
  kneel: [
    {
      hip: [30, 72],
      shoulder: [35, 44],
      head: [38.5, 35],
      // far leg kneeling (knee down, shin back), near leg with its knee up
      legs: [
        [30, 72, 29, 96, 15, 98],
        [31, 73, 44, 75, 45, 97],
      ],
      arms: [
        [36, 48, 46, 50, 55, 45],
        [37, 47, 47, 48, 57, 42],
      ],
      hem: 80,
    },
  ],
  plead: [
    {
      hip: [31, 60],
      shoulder: [33, 26],
      head: [35.5, 16],
      legs: [
        [30, 60, 28.5, 78, 27, 96],
        [32, 60, 35.5, 78, 37, 96],
      ],
      arms: [
        [34, 30, 43, 35, 51, 31],
        [35, 29, 44, 33, 53, 27],
      ],
      hem: 70,
    },
  ],
  walk: [
    {
      hip: [31, 60],
      shoulder: [33.5, 26],
      head: [36, 16],
      legs: [
        [30, 60, 25, 78, 21, 96],
        [32, 60, 37, 78, 41, 96],
      ],
      arms: [
        [33, 30, 30, 42, 29, 52],
        [34, 30, 39, 40, 41, 50],
      ],
      hem: 70,
    },
    {
      hip: [31, 60],
      shoulder: [33.5, 26],
      head: [36, 16.5],
      legs: [
        [30, 60, 31, 78, 30, 96],
        [32, 60, 34, 78, 34, 96],
      ],
      arms: [
        [33, 30, 34, 42, 35, 52],
        [34, 30, 35, 41, 36, 51],
      ],
      hem: 70,
    },
  ],
};

const dacianUnarmed: KitArt = {
  id: 'dacian-unarmed',
  kind: 'figure',
  h: 2.1,
  aspect: 0.62,
  anchor: [0.5, 1],
  poses: { kneel: 1, plead: 1, walk: 2 },
  about: 'a Dacian with no weapon: the soft cap, long hair and beard, tunic, trousers and cloak; kneeling to ask for peace, standing with his hands held out, or walking away',
  draw(pen, o) {
    const list = BODIES[o.pose] ?? BODIES.kneel;
    const b = list[o.frame % list.length];
    const [hx, hy] = b.hip;
    const [sx, sy] = b.shoulder;
    const [cx, cy] = b.head;
    // the cloak, hanging behind
    const cloak = P();
    cloak.moveTo(sx - 2, sy - 1);
    cloak.bezierCurveTo(sx - 10, sy + 8, hx - 12, b.hem - 8, hx - 9, b.hem + 2);
    cloak.lineTo(hx - 2, b.hem);
    cloak.bezierCurveTo(hx - 4, hy - 10, sx - 2, sy + 10, sx + 2, sy);
    cloak.closePath();
    pen.part(cloak, 'cloak');
    // the far arm and leg first, then the near ones over the tunic
    const leg = (l: readonly number[], near: boolean) => {
      pen.part(limb(P(), l[0], l[1], l[2], l[3], 3.3, 2.7), 'cloth2');
      pen.part(limb(P(), l[2], l[3], l[4], l[5], 2.7, 2.1), 'cloth2');
      const shoe = P();
      ellipse(shoe, l[4] + 2.2, l[5] + 1.4, 3.6, 1.8);
      pen.part(shoe, 'leather');
      if (near) {
        const crease = P();
        crease.moveTo(l[2] - 1.5, l[3] - 3);
        crease.lineTo(l[2] + 1.5, l[3] + 1);
        pen.line(crease, { w: 0.5, alpha: 0.6 });
      }
    };
    const arm = (a: readonly number[]) => {
      pen.part(limb(P(), a[0], a[1], a[2], a[3], 2.4, 2), 'cloth');
      pen.part(limb(P(), a[2], a[3], a[4], a[5], 2, 1.6), 'cloth');
      const hand = P();
      ellipse(hand, a[4] + (a[4] - a[2]) * 0.18, a[5] + (a[5] - a[3]) * 0.18, 2, 1.5);
      pen.part(hand, 'skin');
    };
    leg(b.legs[0], false);
    arm(b.arms[0]);
    // the tunic, belted, to the knee
    const tunic = P();
    tunic.moveTo(sx - 5, sy);
    tunic.bezierCurveTo(sx + 4, sy - 2, sx + 6, sy + 4, sx + 4.5, sy + 10);
    tunic.lineTo(hx + 7, b.hem);
    tunic.bezierCurveTo(hx + 2, b.hem + 2, hx - 4, b.hem + 2, hx - 8, b.hem);
    tunic.lineTo(sx - 6, sy + 10);
    tunic.closePath();
    pen.part(tunic, 'cloth');
    leg(b.legs[1], true);
    const belt = P();
    const by = sy + (hy - sy) * 0.62;
    belt.moveTo(sx - 6 + (hx - sx) * 0.62, by);
    belt.lineTo(sx + 5 + (hx - sx) * 0.62, by - 0.5);
    pen.line(belt, { w: 1.2 });
    const folds = P();
    folds.moveTo(hx - 2, by + 3);
    folds.lineTo(hx - 4, b.hem - 1);
    folds.moveTo(hx + 2, by + 3);
    folds.lineTo(hx + 3, b.hem - 1);
    pen.line(folds, { w: 0.5, alpha: 0.7 });
    arm(b.arms[1]);
    // the head: long hair, a full beard, the soft cap bent forward
    const head = P();
    ellipse(head, cx, cy, 4.6, 5.6);
    pen.part(head, 'skin');
    const hair = P();
    hair.moveTo(cx - 4.5, cy - 2);
    hair.bezierCurveTo(cx - 7, cy + 4, cx - 6, cy + 9, cx - 3, cy + 10);
    hair.lineTo(cx - 1, cy + 3);
    hair.closePath();
    pen.part(hair, 'hair');
    const beard = P();
    beard.moveTo(cx - 1, cy + 2);
    beard.bezierCurveTo(cx + 3, cy + 3, cx + 5, cy + 2, cx + 4.6, cy + 1);
    beard.bezierCurveTo(cx + 5, cy + 7, cx + 2, cy + 10, cx - 1, cy + 9);
    beard.closePath();
    pen.part(beard, 'hair');
    const cap = P();
    cap.moveTo(cx - 5, cy - 1.5);
    cap.bezierCurveTo(cx - 5, cy - 9, cx + 1, cy - 12, cx + 6, cy - 9);
    cap.bezierCurveTo(cx + 4, cy - 8, cx + 4, cy - 5, cx + 4.8, cy - 2.5);
    cap.closePath();
    pen.part(cap, 'cloth2');
    const face = P();
    face.moveTo(cx + 4.4, cy - 1);
    face.lineTo(cx + 5.8, cy + 0.6);
    face.lineTo(cx + 4.4, cy + 0.9);
    pen.line(face, { w: 0.5 });
  },
};

// the libraries either side of the Column had galleries from which its upper windings could be
// read: the edge of one, a fluted column with its capital, frames the camera as it climbs
const galleryColumn: KitArt = {
  id: 'gallery-column',
  kind: 'building',
  h: 9,
  aspect: 0.12,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "a tall fluted column with its capital and base, the edge of the gallery from which the Column's upper windings were seen; fixed close to the camera, it frames the climb on any screen",
  draw(pen) {
    // drawn to the box's width (12 units): the capital and base keep their shape, the shaft takes the rest
    const W = 12;
    const k = W / 34;
    const cx = W / 2;
    const capH = 15 * k;
    const baseH = 8 * k;
    const shaft = P();
    poly(shaft, [cx - 10 * k, 100 - baseH, cx - 9 * k, capH, cx + 9 * k, capH, cx + 10 * k, 100 - baseH]);
    pen.part(shaft, 'marble');
    const flutes = P();
    for (const f of [-7, -3.5, 0, 3.5, 7]) {
      flutes.moveTo(cx + f * 1.05 * k, 100 - baseH - 1);
      flutes.lineTo(cx + f * 0.95 * k, capH + 1);
    }
    pen.line(flutes, { w: 0.35, alpha: 0.85 });
    const base = P();
    base.rect(cx - 15 * k, 100 - 5 * k, 30 * k, 5 * k);
    ellipse(base, cx, 100 - 7 * k, 13 * k, 2.6 * k);
    pen.part(base, 'stone');
    const cap = P();
    cap.moveTo(cx - 9 * k, capH);
    cap.bezierCurveTo(cx - 12 * k, 11 * k, cx - 14 * k, 8 * k, cx - 16 * k, 5 * k);
    cap.lineTo(cx + 16 * k, 5 * k);
    cap.bezierCurveTo(cx + 14 * k, 8 * k, cx + 12 * k, 11 * k, cx + 9 * k, capH);
    cap.closePath();
    pen.part(cap, 'marble');
    const leaves = P();
    for (const lx of [-6, 0, 6]) {
      leaves.moveTo(cx + (lx - 3) * k, capH);
      leaves.quadraticCurveTo(cx + lx * k, 9 * k, cx + (lx + 3) * k, capH);
    }
    for (const sx of [-1, 1]) {
      const vx = cx + sx * 13 * k;
      leaves.moveTo(vx + 2 * k, 7 * k);
      leaves.arc(vx, 7 * k, 2 * k, 0, TAU);
    }
    pen.line(leaves, { w: 0.3, alpha: 0.9 });
    const abacus = P();
    abacus.rect(cx - 17 * k, 0, 34 * k, 5 * k);
    pen.part(abacus, 'stone');
  },
};

export const ARTS: readonly KitArt[] = [riverGod, victory, trophy, dacianUnarmed, galleryColumn];
