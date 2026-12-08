import { drawFigure, type Look } from '../figures/body';
import { circle, curve, poly, rng as frng, smooth, strip } from '../figures/geom';
import { dims, FOOT_POSES, posed, solve } from '../figures/puppet';
import type { KitArt, Pen } from '../types';
import { opt } from '../world/g';

/**
 * drawings for Caracalla's story, which the shared kit doesn't have: the long hooded Gallic cloak
 * he wore and handed out (Dio 79.3.3; Aurelius Victor 21.1), the great cold hall of his baths,
 * a stone coffin for Alexander's tomb, and what he holds in first person there, his purple cloak
 * (Herodian 4.8.9).
 */

/** draw in centimetres from the box's anchor (feet at [0, 0], y down), for a box h metres tall */
function inCm(pen: Pen, h: number, aspect: number, draw: (px: number) => void, anchorX = 0.5): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(anchorX * aspect * 100, 100);
  ctx.scale(1 / h, 1 / h);
  draw(h / pen.u);
  ctx.restore();
}

/* ------------------------------------------------------------------ the cloak */

const HOOD = ['down', 'up'] as const;
const WHO = ['emperor', 'man'] as const;

function cloaked(hood: (typeof HOOD)[number], who: (typeof WHO)[number], r: () => number): Look {
  const emperor = who === 'emperor';
  return {
    // Herodian has the Alexandrians laugh at how small he was beside his heroes
    build: emperor ? { tall: 0.96, broad: 1.1, belly: 0, woman: false, child: false } : { tall: 0.96 + r() * 0.08, broad: 0.98 + r() * 0.12, belly: r() * 0.1, woman: false, child: false },
    nose: emperor ? 'straight' : r() < 0.5 ? 'straight' : 'hooked',
    old: !emperor && r() < 0.2,
    hair: 'curls',
    hairRole: 'hair',
    beard: emperor ? 'stubble' : r() < 0.5 ? 'short' : 'none',
    head: hood === 'up' ? 'hood' : 'none',
    headRole: 'cloak',
    crest: 'none',
    crestRole: 'accent',
    crown: 'none',
    tilt: 0,
    // the caracalla: a long, sleeved, hooded cloak of the Gauls, down to the heels
    top: 'robe',
    topRole: 'cloak',
    hem: 1.95,
    sleeves: 2,
    armour: 'none',
    armourRole: 'metal',
    belt: 'plain',
    beltRole: emperor ? 'gold' : 'leather',
    cloak: { kind: 'cape', role: 'cloak', len: 30 },
    drape: 'none',
    drapeRole: 'cloak',
    feet: 'boot',
    feetRole: 'leather',
    shield: 'none',
    shieldRole: 'accent',
    emblem: 'none',
    kit: { near: 'none', far: 'none' },
    standard: 'eagle',
    extras: [],
    seat: 'none',
  };
}

/**
 * a cloak folded over the hand that gives it: two lengths hanging from the wrist, the hood at the
 * near end. centimetres, like the figure that holds it
 */
function givenCloak(pen: Pen, w: readonly [number, number]): void {
  const [x, y] = w;
  const drape = smooth([
    [x - 10, y - 5],
    [x + 10, y - 6],
    [x + 13, y + 3],
    [x + 12, y + 50],
    [x + 4, y + 54],
    [x + 1, y + 34],
    [x - 3, y + 48],
    [x - 11, y + 44],
    [x - 13, y + 3],
  ]);
  pen.part(drape, 'cloak');
  pen.line(drape, { w: 1.1, alpha: 0.9 });
  const folds = new Path2D();
  curve([[x - 6, y + 1], [x - 7, y + 22], [x - 8, y + 40]], folds);
  curve([[x + 6, y], [x + 7, y + 26], [x + 8, y + 48]], folds);
  curve([[x - 11, y + 2], [x, y + 5], [x + 12, y + 1]], folds);
  pen.line(folds, { w: 0.8, alpha: 0.7 });
  const hood = smooth([[x + 7, y - 8], [x + 19, y - 5], [x + 22, y + 9], [x + 14, y + 16], [x + 8, y + 7]]);
  pen.part(hood, 'cloak');
  pen.line(hood, { w: 1, alpha: 0.9 });
}

const CLOAKED: KitArt = {
  id: 'caracalla-cloaked',
  kind: 'figure',
  h: 2.4,
  aspect: 1,
  anchor: [0.5, 1],
  poses: FOOT_POSES,
  options: { hood: HOOD, who: WHO, giving: [false, true] },
  about:
    'a man in the caracalla, the long hooded Gallic cloak to the heels that gave the emperor his nickname (Dio 79.3.3; Aurelius Victor, On the Caesars 21.1): who emperor is Caracalla himself, short, broad, with his close beard and curls; man is one of the people he handed them out to. hood down or up; giving puts a folded cloak over his near hand, held out when he points',
  draw(pen, o) {
    const hood = opt(o, 'hood', HOOD);
    const who = opt(o, 'who', WHO);
    const r = frng(o.seed * 7919 + 2121);
    const L = cloaked(hood, who, r);
    const d = dims(L.build);
    const frames = Math.max(1, o.frames);
    const p = posed(o.pose, o.frame % frames, frames, L.kit, (r() - 0.5) * 3);
    const body = solve(p, d);
    inCm(pen, 2.4, 1, (px) => {
      drawFigure(pen, body, L, px);
      if (o.v.giving === true) givenCloak(pen, body.arms[0].wrist);
    });
  },
};

/* ------------------------------------------------------------------ the baths */

/**
 * the cold hall of the Baths of Caracalla, the frigidarium, as a backdrop 66 m wide: three bays
 * under cross vaults on giant granite columns, a great half-round window high in each bay
 * (the kind still called a thermal window), statues in niches, and the cold pool in front
 */
const BATHS: KitArt = {
  id: 'caracalla-baths',
  kind: 'building',
  h: 30,
  aspect: 2.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { pool: [true, false] },
  about:
    'the cold hall (frigidarium) of the Baths of Caracalla, opened 216, as a backdrop 66 m wide and 30 m high: three bays of cross vaults springing from giant columns, a half-round window of three lights high in each, statues in niches, marble panelling, the cold pool along the front (pool false leaves it out)',
  draw(pen, o) {
    const pool = opt(o, 'pool', [true, false] as const);
    inCm(pen, 30, 2.2, () => {
      const W = 6600;
      const L = -W / 2;
      const R = W / 2;
      const spring = -1820;
      const bays = [-2200, 0, 2200];
      const cols = [-3150, -1100, 1100, 3150];
      // the back wall, up into the vaults
      pen.part(poly([[L, 0], [R, 0], [R, -3000], [L, -3000]]), 'stone');
      // the vaults: the barrel of each bay behind its arch, darker as it rises into shadow
      for (const x of bays) {
        const v = new Path2D();
        v.moveTo(x - 1100, spring);
        v.arc(x, spring, 1100, Math.PI, 0);
        v.closePath();
        pen.part(v, 'dark', { alpha: 0.18 });
        // the groins of the cross vault, curving up from the piers to the crown
        const gr = new Path2D();
        curve([[x - 1040, spring - 40], [x - 620, spring - 760], [x, spring - 1040]], gr);
        curve([[x + 1040, spring - 40], [x + 620, spring - 760], [x, spring - 1040]], gr);
        pen.line(gr, { w: 0.5, alpha: 0.55 });
        // the window: a half-round of three lights, its mullions and sill
        const rr = 820;
        const win = new Path2D();
        win.moveTo(x - rr, spring - 60);
        win.arc(x, spring - 60, rr, Math.PI, 0);
        win.closePath();
        pen.part(win, 'dark', { alpha: 0.55 });
        const mull = new Path2D();
        for (const dx of [-rr / 3, rr / 3]) poly([[x + dx - 34, spring - 60], [x + dx + 34, spring - 60], [x + dx + 30, spring - 60 - Math.sqrt(rr * rr - dx * dx) + 10], [x + dx - 30, spring - 60 - Math.sqrt(rr * rr - dx * dx) + 10]], true, mull);
        pen.part(mull, 'stone');
        const ring = new Path2D();
        ring.moveTo(x - rr - 70, spring - 60);
        ring.arc(x, spring - 60, rr + 70, Math.PI, 0);
        ring.lineTo(x + rr, spring - 60);
        ring.arc(x, spring - 60, rr, 0, Math.PI, true);
        ring.closePath();
        pen.part(ring, 'marble');
        pen.line(ring, { w: 0.4, alpha: 0.6 });
        // the arch in front of each bay: a deep ring of stone from impost to impost
        const arch = new Path2D();
        arch.moveTo(x - 1100, spring);
        arch.arc(x, spring, 1100, Math.PI, 0);
        arch.lineTo(x + 980, spring);
        arch.arc(x, spring, 980, 0, Math.PI, true);
        arch.closePath();
        pen.part(arch, 'marble');
        const vous = new Path2D();
        for (let i = 1; i < 14; i++) {
          const a = Math.PI + (i / 14) * Math.PI;
          vous.moveTo(x + Math.cos(a) * 980, spring + Math.sin(a) * 980);
          vous.lineTo(x + Math.cos(a) * 1100, spring + Math.sin(a) * 1100);
        }
        pen.line(arch, { w: 0.5, alpha: 0.7 });
        pen.line(vous, { w: 0.35, alpha: 0.5 });
      }
      // the cornice the vaults spring from, across the whole hall
      pen.part(poly([[L, spring], [R, spring], [R, spring + 90], [L, spring + 90]]), 'marble');
      pen.part(poly([[L, spring + 90], [R, spring + 90], [R, spring + 130], [L, spring + 130]]), 'dark', { alpha: 0.35 });
      // the lower walls: marble panels, a niche with a statue each side of a great doorway
      for (const x of bays) {
        const panels = new Path2D();
        for (const dx of [-860, -560, 560, 860]) poly([[x + dx - 120, -1500], [x + dx + 120, -1500], [x + dx + 120, -260], [x + dx - 120, -260]], true, panels);
        pen.part(panels, 'marble', { alpha: 0.55 });
        pen.line(panels, { w: 0.35, alpha: 0.5 });
        const door = new Path2D();
        door.moveTo(x - 300, -120);
        door.lineTo(x - 300, -1050);
        door.arc(x, -1050, 300, Math.PI, 0);
        door.lineTo(x + 300, -120);
        door.closePath();
        pen.part(door, 'dark', { alpha: 0.42 });
        for (const side of [-1, 1]) {
          const nx = x + side * 710;
          const niche = new Path2D();
          niche.moveTo(nx - 130, -380);
          niche.lineTo(nx - 130, -1180);
          niche.arc(nx, -1180, 130, Math.PI, 0);
          niche.lineTo(nx + 130, -380);
          niche.closePath();
          pen.part(niche, 'dark', { alpha: 0.3 });
          // a statue on its base: a standing figure, one hip out, an arm raised to a spear
          const sx = nx;
          pen.part(poly([[sx - 80, -380], [sx + 80, -380], [sx + 80, -460], [sx - 80, -460]]), 'marble');
          const fig = smooth([
            [sx - 36, -460],
            [sx - 44, -640],
            [sx - 58, -800],
            [sx - 50, -960],
            [sx - 30, -1010],
            [sx - 24, -1060],
            [sx, -1090],
            [sx + 24, -1060],
            [sx + 30, -1010],
            [sx + 56, -960],
            [sx + 62, -800],
            [sx + 44, -640],
            [sx + 38, -460],
          ]);
          pen.part(fig, 'marble');
          pen.part(strip([[sx + side * 70, -470], [sx + side * 76, -1180]], [12, 10]), 'marble');
          pen.line(fig, { w: 0.4, alpha: 0.5 });
        }
      }
      // the giant columns before the piers: base, shaft, a leafy capital and an impost block over it
      for (const x of cols) {
        const shaft = poly([[x - 95, -150], [x + 95, -150], [x + 80, -1560], [x - 80, -1560]]);
        pen.part(shaft, 'stone');
        pen.part(shaft, 'dark', { alpha: 0.1 });
        pen.part(poly([[x - 140, 0], [x + 140, 0], [x + 120, -80], [x + 105, -150], [x - 105, -150], [x - 120, -80]]), 'marble');
        const cap = poly([[x - 85, -1560], [x + 85, -1560], [x + 150, -1700], [x - 150, -1700]]);
        pen.part(cap, 'marble');
        const leaves = new Path2D();
        for (let i = -2; i <= 2; i++) curve([[x + i * 34, -1565], [x + i * 44, -1640], [x + i * 60, -1690]], leaves);
        pen.line(leaves, { w: 0.4, alpha: 0.6 });
        pen.part(poly([[x - 170, -1700], [x + 170, -1700], [x + 170, spring + 130], [x - 170, spring + 130]]), 'marble');
        const fl = new Path2D();
        for (let i = -2; i <= 2; i++) {
          fl.moveTo(x + i * 32, -170);
          fl.lineTo(x + i * 27, -1540);
        }
        pen.line(fl, { w: 0.3, alpha: 0.35 });
        pen.line(shaft, { w: 0.5, alpha: 0.6 });
      }
      // the floor, and the cold pool along the front with its marble kerb and a step down
      pen.part(poly([[L, -120], [R, -120], [R, 0], [L, 0]]), 'marble');
      if (pool) {
        pen.part(poly([[L + 200, -96], [R - 200, -96], [R - 200, -10], [L + 200, -10]]), 'water');
        const rip = new Path2D();
        for (let i = 0; i < 14; i++) curve([[L + 400 + i * 440, -52 + (i % 2) * 14], [L + 520 + i * 440, -60 + (i % 2) * 14], [L + 640 + i * 440, -52 + (i % 2) * 14]], rip);
        pen.line(rip, { w: 0.6, alpha: 0.5 });
      }
    });
  },
};

/* ------------------------------------------------------------------ the tomb */

/**
 * a stone coffin under its gabled lid, as Alexander's lay in his tomb at Alexandria: Severus had
 * the tomb shut (Dio 76.13.2), so what Caracalla saw and laid his things on is the closed coffin
 */
const SARCOPHAGUS: KitArt = {
  id: 'caracalla-sarcophagus',
  kind: 'prop',
  h: 1.7,
  aspect: 1.7,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "a great stone coffin on a stepped base under a gabled lid with corner ornaments, garlands on its side and a round shield in the middle: Alexander's in his tomb at Alexandria, which Severus had closed (Dio 76.13.2)",
  draw(pen) {
    inCm(pen, 1.7, 1.7, () => {
      const w = 135;
      // the stepped base
      pen.part(poly([[-w, 0], [w, 0], [w, -14], [-w, -14]]), 'stone');
      pen.part(poly([[-w + 8, -14], [w - 8, -14], [w - 8, -24], [-w + 8, -24]]), 'marble');
      // the chest
      const chest = poly([[-w + 12, -24], [w - 12, -24], [w - 12, -112], [-w + 12, -112]]);
      pen.part(chest, 'marble');
      pen.part(poly([[-w + 12, -104], [w - 12, -104], [w - 12, -112], [-w + 12, -112]]), 'dark', { alpha: 0.2 });
      // garlands swung between bulls' heads, and a round shield in the middle
      const gar = new Path2D();
      for (const x0 of [-w + 20, -36, 36]) {
        const x1 = x0 === -w + 20 ? -36 : x0 === -36 ? 36 : w - 20;
        if (x0 === -36) continue;
        curve([[x0, -92], [(x0 + x1) / 2, -52], [x1, -92]], gar);
      }
      pen.line(gar, { w: 2.4, alpha: 0.8 });
      const sh = circle(0, -68, 26);
      pen.part(sh, 'gold');
      pen.line(circle(0, -68, 18), { w: 0.6, alpha: 0.7 });
      // a sunburst on the shield, the Macedonian kings' star
      const star = new Path2D();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        star.moveTo(Math.cos(a) * 4, -68 + Math.sin(a) * 4);
        star.lineTo(Math.cos(a) * 16, -68 + Math.sin(a) * 16);
      }
      pen.line(star, { w: 0.7, alpha: 0.8 });
      // the lid: a low gable with corner ornaments
      pen.part(poly([[-w + 4, -112], [w - 4, -112], [w - 4, -122], [-w + 4, -122]]), 'marble');
      const lid = poly([[-w + 4, -122], [w - 4, -122], [w - 22, -150], [-w + 22, -150]]);
      pen.part(lid, 'stone');
      pen.part(poly([[-36, -150], [36, -150], [0, -164]]), 'stone');
      for (const x of [-w + 10, w - 10]) pen.part(poly([[x - 12, -122], [x + 12, -122], [x + 8, -146], [x, -152], [x - 8, -146]]), 'marble');
      pen.line(chest, { w: 0.5, alpha: 0.6 });
      pen.line(lid, { w: 0.5, alpha: 0.6 });
    });
  },
};

/* ------------------------------------------------------------------ in his hands */

/**
 * first person at the tomb: his own hands from his sleeves, holding out the purple cloak he has
 * unpinned, folded over his forearms, a ringed finger showing. drawn in the frame's 178 by 100
 */
const HOLD_CLOAK: KitArt = {
  id: 'caracalla-hold-cloak',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { still: 1, lower: 4 },
  about:
    "first person at Alexander's tomb (Herodian 4.8.9): his two fists holding up the purple cloak he has unpinned, draped over his forearms, its middle sagging between them and its ends falling either side, the brooch on it and a ring on his finger; lower lets it down a little each frame, to lay it on the coffin",
  draw(pen, o) {
    const drop = o.pose === 'lower' ? (o.frame / Math.max(1, o.frames - 1)) * 7 : 0;
    const y = 62 + drop;
    const cx = 89;
    // the forearms in their sleeves, up from below the frame to the fists
    for (const side of [-1, 1]) pen.part(strip([[cx + side * 70, 112], [cx + side * 52, y + 30], [cx + side * 38, y + 2]], [24, 19, 14], undefined, false), 'cloth2');
    // the cloak over them: a swag between the fists and an end falling outside each
    const cloak = smooth([
      [cx - 56, y + 48],
      [cx - 47, y - 2],
      [cx - 38, y - 11],
      [cx - 27, y - 8],
      [cx - 14, y + 1],
      [cx, y + 5],
      [cx + 14, y + 1],
      [cx + 27, y - 8],
      [cx + 38, y - 11],
      [cx + 47, y - 2],
      [cx + 56, y + 48],
      [cx + 41, y + 50],
      [cx + 33, y + 22],
      [cx + 26, y + 9],
      [cx + 14, y + 19],
      [cx, y + 23],
      [cx - 14, y + 19],
      [cx - 26, y + 9],
      [cx - 33, y + 22],
      [cx - 41, y + 50],
    ]);
    pen.part(cloak, 'cloak');
    const folds = new Path2D();
    curve([[cx - 31, y - 4], [cx, y + 11], [cx + 31, y - 4]], folds);
    curve([[cx - 28, y + 3], [cx, y + 17], [cx + 28, y + 3]], folds);
    for (const side of [-1, 1]) {
      curve([[cx + side * 45, y + 4], [cx + side * 47.5, y + 25], [cx + side * 49, y + 46]], folds);
      curve([[cx + side * 39, y + 6], [cx + side * 40, y + 27], [cx + side * 38, y + 48]], folds);
    }
    pen.line(folds, { w: 0.8, alpha: 0.7 });
    if (pen.paint.mode !== 'line') pen.line(cloak, { w: 0.6, alpha: 0.6 });
    // the gold brooch he has unpinned, caught in the fold
    pen.part(circle(cx + 4, y + 9, 3.4), 'gold');
    pen.line(circle(cx + 4, y + 9, 2), { w: 0.4, alpha: 0.6 });
    // the fists gripping the cloth where it goes over: seen from behind, four fingers curled over
    // the top, the thumb along the near side, a ring on the right hand's middle finger
    for (const side of [-1, 1]) {
      const fx = cx + side * 38;
      const fy = y - 8;
      const f = smooth([
        [fx - 9, fy + 5],
        [fx - 10, fy - 2],
        [fx - 8, fy - 7],
        [fx + 8, fy - 7],
        [fx + 10, fy - 2],
        [fx + 9, fy + 5],
      ]);
      pen.part(f, 'skin');
      const k = new Path2D();
      for (let i = 1; i < 4; i++) {
        k.moveTo(fx - 10 + i * 5, fy - 7);
        k.lineTo(fx - 10 + i * 5, fy - 2.6);
      }
      pen.line(k, { w: 0.5, alpha: 0.6 });
      const thumb = strip([[fx - side * 8, fy + 4], [fx - side * 3, fy - 1]], [4, 3.2]);
      pen.part(thumb, 'skin');
      if (pen.paint.mode !== 'line') {
        pen.line(f, { w: 0.5, alpha: 0.55 });
        pen.line(thumb, { w: 0.4, alpha: 0.5 });
      }
      if (side === 1) pen.part(poly([[fx - 2.6, fy - 4.6], [fx + 2.6, fy - 4.6], [fx + 2.6, fy - 3], [fx - 2.6, fy - 3]]), 'gold');
    }
  },
};

/* ------------------------------------------------------------------ the two faces */

/**
 * one of the portraits Herodian laughs at (4.8.2): a single head whose face is half Alexander and
 * half Caracalla, here as a bust on a pillar, face on. on the left Alexander: smooth cheek, the
 * lock of hair swept up from the brow and falling long, the eye turned up to the sky as his
 * portraits have it; on the right Caracalla: tight curls, the close beard, the brow knotted in
 * his famous scowl. a seam runs down the middle where the two were joined
 */
const TWO_FACES: KitArt = {
  id: 'caracalla-two-faces',
  kind: 'prop',
  h: 3.4,
  aspect: 0.7,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "a portrait bust on a pillar, face on, with a single face half Alexander (left: the upswept lock, long hair, smooth cheek, the eye raised) and half Caracalla (right: tight curls, the close beard, the scowl), joined down the middle, as Herodian describes his portraits (4.8.2); stand it flat",
  draw(pen) {
    const c = 35;
    // the pillar and its moulding
    pen.part(poly([[20, 100], [50, 100], [50, 63], [20, 63]]), 'stone');
    pen.part(poly([[17, 63], [53, 63], [53, 59], [17, 59]]), 'marble');
    pen.line(poly([[20, 100], [50, 100], [50, 63], [20, 63]]), { w: 0.5, alpha: 0.6 });
    // the bust: shoulders, a cloak pinned on the right shoulder, the neck
    const bust = smooth([[8, 59], [10, 52], [18, 47], [28, 45], [42, 45], [52, 47], [60, 52], [62, 59]]);
    pen.part(bust, 'marble');
    pen.line(curve([[14, 52], [26, 56], [40, 52], [56, 50]]), { w: 0.5, alpha: 0.55 });
    pen.part(circle(50, 49.5, 2), 'marble');
    pen.line(circle(50, 49.5, 2), { w: 0.4, alpha: 0.6 });
    pen.part(poly([[29.5, 47], [40.5, 47], [40, 38], [30, 38]]), 'marble');
    pen.line(bust, { w: 0.5, alpha: 0.6 });
    // the face
    const face = smooth([[c, 10.5], [c + 10.5, 14], [c + 13, 26], [c + 11, 37], [c + 5.5, 44], [c, 45.5], [c - 5.5, 44], [c - 11, 37], [c - 13, 26], [c - 10.5, 14]]);
    pen.part(face, 'marble');
    // Alexander's hair: the lock rising from the brow, the mane falling long down the left side
    const mane = smooth([
      [c, 13.5],
      [c - 1.5, 7],
      [c - 6, 5.6],
      [c - 12, 8.6],
      [c - 15.4, 16],
      [c - 16, 28],
      [c - 14.6, 40],
      [c - 11.6, 47],
      [c - 10, 41],
      [c - 11.6, 30],
      [c - 11, 19],
      [c - 6.4, 13],
    ]);
    pen.part(mane, 'hair');
    const waves = new Path2D();
    curve([[c - 2, 8.6], [c - 7, 9], [c - 12.6, 15]], waves);
    curve([[c - 13.6, 20], [c - 14.4, 29], [c - 12.4, 40]], waves);
    curve([[c - 1, 12], [c - 3.6, 10], [c - 4.6, 14]], waves);
    pen.line(waves, { w: 0.45, alpha: 0.6 });
    // Caracalla's: a close cap of curls on the right, the beard along the jaw and lip
    const cap = smooth([[c, 13.5], [c + 1, 9], [c + 6, 8], [c + 10.6, 10.6], [c + 12.8, 15], [c + 12.6, 19.6], [c + 11, 18], [c + 9.6, 15.4], [c + 5, 13.2]]);
    pen.part(cap, 'hair');
    const curls = new Path2D();
    for (const [x, yy] of [
      [3, 10.4],
      [6.4, 10],
      [9.6, 12.4],
      [11.6, 16.6],
      [4.6, 12.6],
      [8, 14.4],
    ] as const)
      circle(c + x, yy, 1.1, curls);
    pen.line(curls, { w: 0.4, alpha: 0.65 });
    const ear = smooth([[c + 12.2, 22], [c + 14.2, 23], [c + 14.4, 27], [c + 12.6, 29]]);
    pen.part(ear, 'marble');
    pen.line(ear, { w: 0.4, alpha: 0.6 });
    const beard = smooth([[c + 12.2, 30], [c + 11.4, 37], [c + 6.4, 43.4], [c, 45.4], [c, 43], [c + 5.4, 41], [c + 9.4, 36], [c + 10.2, 30.4]]);
    pen.part(beard, 'hair');
    pen.part(smooth([[c, 36.9], [c + 3.4, 36.2], [c + 5.4, 37.4], [c + 3, 37.7]]), 'hair');
    const stubble = new Path2D();
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const x = c + 9.4 - t * 7;
      const yy = 31 + t * 9;
      stubble.moveTo(x, yy);
      stubble.lineTo(x - 0.8, yy + 1.6);
    }
    pen.line(stubble, { w: 0.35, alpha: 0.55 });
    // the eyes: Alexander's turned up, Caracalla's under a knotted brow
    const eyes = new Path2D();
    curve([[c - 9, 25.6], [c - 6, 23.8], [c - 2.6, 25.6]], eyes);
    curve([[c - 9, 25.6], [c - 6, 27.2], [c - 2.6, 25.6]], eyes);
    curve([[c + 2.6, 26.4], [c + 6, 24.8], [c + 9, 26.4]], eyes);
    curve([[c + 2.6, 26.4], [c + 6, 27.8], [c + 9, 26.4]], eyes);
    pen.line(eyes, { w: 0.5, alpha: 0.75 });
    pen.part(circle(c - 5.7, 24.4, 1.05), 'dark');
    pen.part(circle(c + 6, 26.4, 1.05), 'dark');
    const brows = new Path2D();
    curve([[c - 10, 22.6], [c - 6, 20.4], [c - 2.4, 21.6]], brows);
    // the scowl: the brow drawn down hard toward the nose, the furrows above it
    brows.moveTo(c + 1.6, 23.6);
    brows.lineTo(c + 10, 21.4);
    brows.moveTo(c + 2.2, 20.4);
    brows.lineTo(c + 3.2, 22.6);
    brows.moveTo(c + 4.8, 19.6);
    brows.lineTo(c + 5.4, 21.8);
    pen.line(brows, { w: 0.6, alpha: 0.8 });
    // the nose and the mouth: calm on the left, set hard on the right
    const feats = new Path2D();
    curve([[c - 0.4, 25], [c + 0.6, 31], [c + 1.6, 33.4], [c - 1.4, 34]], feats);
    curve([[c - 5, 38.4], [c - 2.4, 38.8], [c, 38.6]], feats);
    curve([[c, 38.6], [c + 2.6, 38.8], [c + 5, 39.8]], feats);
    pen.line(feats, { w: 0.5, alpha: 0.7 });
    // the seam where the two were joined, straight down the middle
    pen.line(curve([[c, 5.6], [c, 26], [c, 46]]), { w: 0.4, alpha: 0.5 });
    pen.line(face, { w: 0.5, alpha: 0.6 });
  },
};

/* ------------------------------------------------------------------ the cloaks to give away */

/** a pile of the long cloaks folded ready to hand out, as on the back of a cart */
const CLOAKS: KitArt = {
  id: 'caracalla-cloaks',
  kind: 'prop',
  h: 0.7,
  aspect: 2.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a pile of the long hooded Gallic cloaks, folded ready to give away, for the back of a cart',
  draw(pen, o) {
    const r = frng(o.seed * 17 + 3);
    const out = new Path2D();
    for (let i = 0; i < 5; i++) {
      const y0 = 100 - i * 19;
      const x0 = 14 + r() * 14 + (i % 2) * 6;
      const x1 = 206 - r() * 14 - ((i + 1) % 2) * 6;
      const fold = smooth([
        [x0, y0],
        [x0 - 3, y0 - 9],
        [x0 + 4, y0 - 18],
        [x1 - 4, y0 - 18],
        [x1 + 3, y0 - 9],
        [x1, y0],
      ]);
      pen.part(fold, i % 2 ? 'cloak' : 'cloth');
      pen.line(fold, { w: 1, alpha: 0.6 });
      // the hood of each cloak tucked in at one end
      const hx = i % 2 ? x1 - 22 : x0 + 22;
      out.moveTo(hx - 10, y0 - 15);
      out.quadraticCurveTo(hx, y0 - 4, hx + 10, y0 - 15);
    }
    pen.line(out, { w: 0.9, alpha: 0.6 });
  },
};

/* ------------------------------------------------------------------ the pool */

/**
 * the cold pool of the baths seen from its edge, as a strip 12.8 m wide: the marble kerb, the
 * water with its ripples, and bathers in it, heads and shoulders, one standing waist deep
 */
const POOL: KitArt = {
  id: 'caracalla-pool',
  kind: 'prop',
  h: 1.6,
  aspect: 8,
  anchor: [0.5, 1],
  poses: { still: 1, swim: 4 },
  about:
    'the cold pool (natatio) of the Baths of Caracalla from its near edge, a strip 12.8 m wide: the marble kerb, the water and its ripples, bathers in it to the shoulders, one standing waist deep with his arms out; swim rocks them a little',
  draw(pen, o) {
    const ph = o.pose === 'swim' ? (o.frame / Math.max(1, o.frames)) * Math.PI * 2 : 0;
    const W = 800;
    // the far kerb, the water, the near kerb's top and its face
    pen.part(poly([[0, 14], [W, 14], [W, 22], [0, 22]]), 'marble');
    const water = poly([[0, 22], [W, 22], [W, 68], [0, 68]]);
    pen.part(water, 'water');
    // the water a shade deeper than the stone round it, so the bathers stand out of it
    pen.part(water, 'dark', { alpha: 0.4 });
    const rip = new Path2D();
    for (let i = 0; i < 26; i++) {
      const x = 18 + i * 30 + (i % 3) * 7;
      const yy = 30 + ((i * 37) % 34);
      curve([[x, yy], [x + 8, yy - 1.6], [x + 16, yy]], rip);
    }
    pen.line(rip, { w: 1.2, alpha: 0.6 });
    // the bathers: heads and shoulders above the water, ripples round each
    const r = frng(o.seed * 131 + 7);
    const swimmers = [70, 170, 250, 390, 470, 560, 690];
    for (let i = 0; i < swimmers.length; i++) {
      const x = swimmers[i] + (r() - 0.5) * 20;
      const wy = 40 + r() * 18 + Math.sin(ph + i) * 1.2;
      const sh = smooth([[x - 12, wy + 2], [x - 10, wy - 6], [x - 4, wy - 9], [x + 4, wy - 9], [x + 10, wy - 6], [x + 12, wy + 2]]);
      pen.part(sh, 'skin');
      pen.part(circle(x, wy - 15, 6.4), 'skin');
      pen.part(smooth([[x - 6.6, wy - 15], [x - 6, wy - 20], [x, wy - 22.4], [x + 6, wy - 20], [x + 6.6, wy - 15], [x + 2, wy - 18], [x - 3, wy - 18]]), 'hair');
      const ring = new Path2D();
      curve([[x - 18, wy + 3], [x, wy + 6], [x + 18, wy + 3]], ring);
      pen.line(ring, { w: 1.2, alpha: 0.65 });
      if (pen.paint.mode !== 'line') pen.line(sh, { w: 1, alpha: 0.6 });
    }
    // one standing waist deep, arms out to the water
    const sx = 320;
    const body = smooth([[sx - 11, 52], [sx - 13, 34], [sx - 8, 24], [sx + 8, 24], [sx + 13, 34], [sx + 11, 52]]);
    pen.part(body, 'skin');
    pen.part(circle(sx, 16, 6.6), 'skin');
    pen.part(smooth([[sx - 6.8, 16], [sx - 6, 11], [sx, 8.6], [sx + 6, 11], [sx + 6.8, 16], [sx + 2, 13], [sx - 3, 13]]), 'hair');
    for (const side of [-1, 1]) pen.part(strip([[sx + side * 10, 28], [sx + side * 24, 40 + Math.sin(ph) * 2], [sx + side * 32, 50]], [4.4, 3.8, 3.2]), 'skin');
    if (pen.paint.mode !== 'line') pen.line(body, { w: 1, alpha: 0.6 });
    // the near kerb over it all, with a moulded lip
    pen.part(poly([[0, 66], [W, 66], [W, 74], [0, 74]]), 'pale');
    pen.part(poly([[0, 74], [W, 74], [W, 100], [0, 100]]), 'marble');
    const kerb = new Path2D();
    for (let x = 0; x <= W; x += 100) {
      kerb.moveTo(x, 74);
      kerb.lineTo(x, 100);
    }
    kerb.moveTo(0, 74);
    kerb.lineTo(W, 74);
    pen.line(kerb, { w: 1, alpha: 0.6 });
  },
};

export const ARTS: readonly KitArt[] = [CLOAKED, BATHS, SARCOPHAGUS, HOLD_CLOAK, TWO_FACES, CLOAKS, POOL];
