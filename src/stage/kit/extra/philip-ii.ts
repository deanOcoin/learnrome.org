import { drawBeast, gaitPose, neckHead, standPose, type BeastDef, type Gait, type LegDef } from '../figures/beasts';
import { circle, oval, smooth, strip, type P, type Q } from '../figures/geom';
import type { KitArt, Pen, Role } from '../types';
import { DEG, detail, P as path, rng, shade } from '../world/g';

/**
 * drawings for Philip II's story that the shared kit doesn't have: the word on his gold coins,
 * the donkey of his saying with its panniers of gold, the façade of the royal tomb under the
 * mound at Vergina, and the gold box with the star that held a king's bones.
 */

/* ------------------------------------------------------------------ the coin's word */

// the legend on his staters, PHILIPPOU, "of Philip", in the capitals of the die: phi, iota,
// lambda, iota, pi, pi, omicron, upsilon. written here by shape, never in Greek letters
type Glyph = 'phi' | 'iota' | 'lambda' | 'pi' | 'omicron' | 'upsilon';
const WORD: readonly Glyph[] = ['phi', 'iota', 'lambda', 'iota', 'pi', 'pi', 'omicron', 'upsilon'];

/** a ring as a thick closed stroke (a strip round a circle) */
function ring(cx: number, cy: number, rx: number, ry: number, w: number, p: Path2D): void {
  const pts: P[] = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  strip(pts, pts.map(() => w), p);
}

/** one capital in a cell `w` wide from x, between top and base; strokes `sw` thick */
function glyph(g: Glyph, x: number, w: number, top: number, base: number, sw: number, p: Path2D): number {
  const mid = x + w / 2;
  const h = base - top;
  switch (g) {
    case 'phi':
      strip([[mid, top], [mid, base]], [sw, sw], p);
      ring(mid, top + h * 0.48, w * 0.42, h * 0.26, sw * 0.9, p);
      return w;
    case 'iota':
      strip([[x + w * 0.2, top], [x + w * 0.2, base]], [sw, sw], p);
      return w * 0.4;
    case 'lambda':
      strip([[x, base], [mid, top], [x + w, base]], [sw, sw, sw], p);
      return w;
    case 'pi':
      // square shoulders, as the die cutter made them
      strip([[x + w * 0.1, base], [x + w * 0.1, top]], [sw, sw], p);
      strip([[x + w * 0.9, base], [x + w * 0.9, top]], [sw, sw], p);
      strip([[x - sw * 0.1, top], [x + w * 1.0 + sw * 0.1, top]], [sw, sw], p, false);
      return w;
    case 'omicron':
      ring(mid, top + h / 2, w * 0.4, h * 0.46, sw * 0.9, p);
      return w;
    case 'upsilon':
      strip([[x, top], [mid, top + h * 0.5], [x + w, top]], [sw, sw, sw], p);
      strip([[mid, top + h * 0.48], [mid, base]], [sw, sw], p);
      return w;
  }
}

const legend: KitArt = {
  id: 'philip-ii-legend',
  kind: 'prop',
  h: 0.5,
  aspect: 5.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "the word on Philip's gold staters, under the chariot: PHILIPPOU, 'of Philip', in the die's capitals, with the ground line over it",
  draw(pen) {
    const p = path();
    // the ground line the chariot runs on
    strip([[6, 10], [554, 10]], [4, 4], p);
    const cell = 52;
    const gap = 14;
    const widths = WORD.map((g) => (g === 'iota' ? cell * 0.4 : cell));
    const total = widths.reduce((a, b) => a + b, 0) + gap * (WORD.length - 1);
    let x = 280 - total / 2;
    for (const g of WORD) x += glyph(g, x, cell, 26, 94, 7.5, p) + gap;
    pen.part(p, 'gold');
    pen.line(p, { w: 0.8, alpha: 0.5 });
  },
};

/* ------------------------------------------------------------------ the donkey laden with gold */

/** the bones of a beast's leg, in centimetres (the kit's beasts are drawn in a box of centimetres) */
function leg(front: boolean, len: number, hipY: number, shY: number, upper: number, lower: number, pastern: number, r: readonly [number, number, number, number]): LegDef {
  return {
    root: [front ? len * 0.36 : -len * 0.36, front ? -shY : -hipY],
    upper,
    lower,
    pastern,
    bend: front ? -1 : 1,
    r,
    foot: 'hoof',
    restX: front ? len * 0.38 : -len * 0.4,
    front,
  };
}

const DONKEY_LEGS = (() => {
  const r = [11, 4.2, 3.2, 4.4] as const;
  const hind = leg(false, 112, 66, 68, 30, 27, 12, r);
  const fore = leg(true, 112, 66, 68, 30, 27, 12, r);
  return [hind, fore, hind, fore] as const;
})();

// a donkey: a barrel body, a thick upright neck, a long heavy head, the long ears and a tufted tail
const DONKEY: BeastDef = {
  body: { centre: [0, -82], legs: DONKEY_LEGS },
  outline: [[50, -110], [18, -104], [-24, -106], [-52, -104], [-62, -88], [-54, -66], [-18, -60], [24, -60], [50, -66], [60, -84], [60, -100]],
  neckPivot: [46, -100],
  neck: [[-12, -10], [6, -28], [22, -40], [34, -34], [30, -10], [16, 10], [-6, 14]],
  poll: [28, -38],
  head: [[-8, -5], [8, -10], [24, 3], [43, 30], [51, 46], [43, 56], [27, 54], [11, 38], [-5, 16]],
  role: 'beast2',
  tail: { root: [-60, -100], len: 46, w: [4.4, 3.2, 2.2], up: -64, tuft: true },
  eye: [12, 8],
};

const AMBLE: Gait = { duty: 0.6, stride: 46, lift: 9, offsets: [0, 0.25, 0.5, 0.75], bob: 1.6, pitch: 0.8 };

/** a pannier of gold slung on the near side: a leather bag on the pack saddle, coins at its mouth */
function pannier(pen: Pen, xf: (p: P) => P, seed: number): void {
  const bag = smooth(([[-34, -112], [24, -114], [28, -96], [22, -70], [-6, -64], [-32, -70], [-38, -92]] as const).map((q) => xf(q)));
  pen.part(bag, 'leather');
  shade(pen, bag, [-40, -116, 30, -62], 0.12);
  // the stitched seam and the strap over the back
  const seam = path();
  const s0 = xf([-30, -100]);
  const s1 = xf([20, -102]);
  seam.moveTo(s0[0], s0[1]);
  seam.lineTo(s1[0], s1[1]);
  pen.line(seam, { w: 1.4, alpha: 0.6 });
  // coins heaped in the bag's mouth and spilling over its lip
  const r = rng(seed, 7);
  const coins = path();
  for (let i = 0; i < 14; i++) {
    const u = r();
    const c = xf([-30 + u * 52, -116 - Math.sin(u * Math.PI) * 8 + r() * 4]);
    circle(c[0], c[1], 3.6 + r() * 1.2, coins);
  }
  pen.part(coins, 'gold');
  pen.line(coins, { w: 0.6, alpha: 0.6 });
}

const donkey: KitArt = {
  id: 'philip-ii-donkey',
  kind: 'animal',
  h: 1.7,
  aspect: 1.25,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 8 },
  about: "a donkey laden with gold, as in Philip's saying: long ears, a tufted tail, a leather pannier on its pack saddle heaped with coins",
  draw(pen, o) {
    const ctx = pen.ctx;
    ctx.save();
    // drawn in centimetres from the feet, as the kit's beasts are
    ctx.translate(0.5 * 1.25 * 100, 100);
    ctx.scale(1 / 1.7, 1 / 1.7);
    const pose = o.pose === 'walk' ? gaitPose(DONKEY.body, AMBLE, o.frames > 0 ? o.frame / o.frames : 0, { flow: 0.2 }) : standPose(DONKEY.body, { neck: 4, head: 2 });
    drawBeast(pen, DONKEY, pose, {
      afterBody: (xf, headXf) => {
        // the ears: long, a little apart, the far one darker
        const ear = (pts: readonly Q[], role: Role, a?: number) => pen.part(smooth(pts.map((q) => headXf(q))), role, a !== undefined ? { alpha: a } : undefined);
        ear([[-4, -2], [-22, -40], [-15, -45], [3, -6]], 'beast2');
        ear([[-4, -2], [-22, -40], [-15, -45], [3, -6]], 'dark', 0.25);
        ear([[1, 0], [-9, -45], [-1, -47], [8, -4]], 'beast2');
        // the short upright mane along the top of the neck, and the pale muzzle
        const { neckXf } = neckHead(DONKEY, pose);
        pen.part(strip([neckXf([-10, -13]), neckXf([6, -31]), neckXf([22, -43]), neckXf([30, -40])], [3, 5, 5, 3]), 'dark', { alpha: 0.75 });
        pen.part(oval(...headXf([42, 46]), 10, 8.6, 30 * DEG), 'pale', { alpha: 0.8 });
        pannier(pen, xf, o.seed);
      },
    });
    ctx.restore();
  },
};

/* ------------------------------------------------------------------ the tomb under the mound */

const tomb: KitArt = {
  id: 'philip-ii-tomb',
  kind: 'building',
  h: 8.6,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { open: [false, true] },
  about: "the façade of the royal tomb under the great mound at Vergina (Tomb II): Doric half-columns, the marble doors, the painted frieze of a royal hunt, the earth of the mound round it; open leaves the doorway empty, to see into the chamber",
  draw(pen, o) {
    const W = 150;
    // the cut in the mound the façade stands in: banks of earth either side, the mound above
    const earth = path();
    earth.moveTo(0, 100);
    earth.lineTo(0, 22);
    earth.quadraticCurveTo(40, 2, 75, 0);
    earth.quadraticCurveTo(110, 2, W, 22);
    earth.lineTo(W, 100);
    earth.closePath();
    pen.part(earth, 'earth');
    const r = rng(o.seed, 3);
    const clods = path();
    for (let i = 0; i < 40; i++) {
      const x = r() * W;
      const y = 10 + r() * 88;
      if (x > 30 && x < 120 && y > 18) continue;
      circle(x, y, 0.8 + r() * 1.4, clods);
    }
    detail(pen, clods, 3, 0.5, 0.6);
    // the façade: 5.6 m wide, 5.3 m to the cornice, on its step
    const x0 = 37;
    const x1 = 113;
    const step = path();
    step.rect(x0 - 3, 96, x1 - x0 + 6, 4);
    pen.part(step, 'stone');
    const face = path();
    face.rect(x0, 30, x1 - x0, 66);
    pen.part(face, 'marble');
    // the two half-columns and the antae at the corners, fluted
    const cols = path();
    const flutes = path();
    for (const cx of [x0 + 3, x0 + 24, x1 - 24, x1 - 3]) {
      const w = cx === x0 + 3 || cx === x1 - 3 ? 6 : 7.4;
      cols.rect(cx - w / 2, 46, w, 50);
      for (let k = -1; k <= 1; k++) {
        flutes.moveTo(cx + k * w * 0.26, 48);
        flutes.lineTo(cx + k * w * 0.26, 95);
      }
      // the capital
      cols.rect(cx - w / 2 - 1.2, 43.5, w + 2.4, 2.6);
    }
    pen.part(cols, 'marble');
    detail(pen, flutes, 1.8, 0.35, 0.6);
    shade(pen, cols, [x0, 43, x1, 96], 0.06);
    // the marble double door, its panels and studs
    const door = path();
    door.rect(64, 58, 22, 38);
    pen.part(door, 'stone');
    shade(pen, door, [64, 58, 86, 96], 0.2);
    const panels = path();
    panels.rect(66, 61, 8.4, 15);
    panels.rect(75.6, 61, 8.4, 15);
    panels.rect(66, 78, 8.4, 16);
    panels.rect(75.6, 78, 8.4, 16);
    panels.moveTo(75, 58);
    panels.lineTo(75, 96);
    pen.line(panels, { w: 0.5, alpha: 0.7 });
    const studs = path();
    for (const sx of [68, 72, 77.6, 81.6]) for (const sy of [63, 69, 74, 80, 86, 92]) circle(sx, sy, 0.55, studs);
    pen.part(studs, 'metal');
    const lintel = path();
    lintel.rect(61, 55.5, 28, 2.8);
    pen.part(lintel, 'marble');
    // architrave, and the Doric frieze of triglyphs over it
    const arch = path();
    arch.rect(x0 - 1, 40, x1 - x0 + 2, 3.6);
    pen.part(arch, 'marble');
    const tri = path();
    const n = 11;
    for (let i = 0; i < n; i++) {
      const tx = x0 + 1 + (i * (x1 - x0 - 6)) / (n - 1);
      tri.rect(tx, 34, 4, 6);
    }
    pen.part(tri, 'stone');
    const triLines = path();
    for (let i = 0; i < n; i++) {
      const tx = x0 + 1 + (i * (x1 - x0 - 6)) / (n - 1);
      triLines.moveTo(tx + 1.3, 34.5);
      triLines.lineTo(tx + 1.3, 39.5);
      triLines.moveTo(tx + 2.7, 34.5);
      triLines.lineTo(tx + 2.7, 39.5);
    }
    detail(pen, triLines, 1.4, 0.3, 0.7);
    // the painted frieze of the hunt over it: riders, men on foot, a lion and a boar among trees
    const band = path();
    band.rect(x0 - 1, 20, x1 - x0 + 2, 12.6);
    pen.part(band, 'cloth2');
    const hunt = path();
    const fr = rng(o.seed, 11);
    for (let i = 0; i < 9; i++) {
      const hx = x0 + 4 + i * 8.2 + fr() * 2;
      const kind = i % 3;
      if (kind === 0) {
        // a rider: the horse's body, its legs, the man on it
        hunt.ellipse(hx, 27.5, 3.2, 1.5, 0, 0, Math.PI * 2);
        hunt.rect(hx - 2.6, 28, 0.7, 3.6);
        hunt.rect(hx + 2, 28, 0.7, 3.6);
        hunt.ellipse(hx + 3.4, 25.8, 1.2, 0.8, -0.6, 0, Math.PI * 2);
        hunt.ellipse(hx - 0.4, 24.4, 0.8, 1.6, 0, 0, Math.PI * 2);
      } else if (kind === 1) {
        // a tree
        hunt.ellipse(hx, 24.6, 2.4, 3, 0, 0, Math.PI * 2);
        hunt.rect(hx - 0.3, 26, 0.6, 5.6);
      } else {
        // a man on foot with his spear
        hunt.ellipse(hx, 26.6, 0.9, 2.4, 0, 0, Math.PI * 2);
        hunt.ellipse(hx, 23.4, 0.7, 0.7, 0, 0, Math.PI * 2);
        hunt.moveTo(hx - 3, 30);
        hunt.lineTo(hx + 3.4, 22.6);
        hunt.lineTo(hx + 3.8, 23);
        hunt.lineTo(hx - 2.6, 30.4);
        hunt.closePath();
      }
    }
    pen.part(hunt, 'dark', { alpha: 0.75 });
    // the cornice
    const corn = path();
    corn.rect(x0 - 3, 17, x1 - x0 + 6, 3.2);
    pen.part(corn, 'marble');
    shade(pen, face, [x0, 30, x1, 96], 0.05);
    if (o.v.open === true) {
      // the doors taken away: the doorway left empty, so what lies in the chamber shows through
      const ctx = pen.ctx;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      const hole = path();
      hole.rect(64.6, 58.6, 20.8, 37.4);
      ctx.fill(hole);
      ctx.restore();
    }
  },
};

/* ------------------------------------------------------------------ the gold box */

/** the star of the Argead kings on the lid: sixteen rays, long and short in turn, round a rosette */
function star(cx: number, cy: number, R: number, sx: number, p: Path2D): void {
  const pts: P[] = [];
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2 - Math.PI / 2;
    const ray = i % 2 === 0;
    const long = i % 4 === 0;
    const r = ray ? (long ? R : R * 0.74) : R * 0.2;
    pts.push([cx + Math.cos(a) * r * sx, cy + Math.sin(a) * r]);
  }
  p.moveTo(pts[0][0], pts[0][1]);
  for (const q of pts.slice(1)) p.lineTo(q[0], q[1]);
  p.closePath();
}

const larnax: KitArt = {
  id: 'philip-ii-larnax',
  kind: 'prop',
  h: 0.34,
  aspect: 1.45,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'the gold larnax from the main chamber of Tomb II at Vergina, seen from above and in front: lion feet, bands of rosettes, the sixteen-rayed star on its lid',
  draw(pen) {
    // the lid seen from above, foreshortened, over the front face
    const lid = path();
    lid.moveTo(18, 30);
    lid.lineTo(127, 30);
    lid.lineTo(139, 12);
    lid.lineTo(6, 12);
    lid.closePath();
    pen.part(lid, 'gold');
    const s = path();
    star(72.5, 21, 8.2, 2.6, s);
    pen.part(s, 'gold');
    pen.line(s, { w: 1, alpha: 0.8 });
    pen.part(oval(72.5, 21, 4.2, 1.7), 'gold');
    pen.line(oval(72.5, 21, 4.2, 1.7), { w: 0.8, alpha: 0.8 });
    // the lid's edge, and the front face with its bands of rosettes and palmettes
    const rim = path();
    rim.rect(15, 30, 115, 6);
    pen.part(rim, 'gold');
    const front = path();
    front.rect(18, 36, 109, 48);
    pen.part(front, 'gold');
    shade(pen, front, [18, 36, 127, 84], 0.1);
    const bands = path();
    bands.rect(22, 40, 101, 9);
    bands.rect(22, 70, 101, 9);
    pen.line(bands, { w: 0.7, alpha: 0.6 });
    const ros = path();
    for (let i = 0; i < 9; i++) {
      for (const y of [44.5, 74.5]) {
        const x = 28 + i * 11.2;
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          ros.ellipse(x + Math.cos(a) * 2, y + Math.sin(a) * 2, 1.4, 0.8, a, 0, Math.PI * 2);
        }
      }
    }
    pen.part(ros, 'gold');
    pen.line(ros, { w: 0.4, alpha: 0.6 });
    // palmettes between the bands, each a fan of leaves on a little stem
    const palm = path();
    for (let i = 0; i < 7; i++) {
      const x = 30 + i * 14.2;
      for (let k = -3; k <= 3; k++) {
        const a = -Math.PI / 2 + k * 0.32;
        palm.ellipse(x + Math.cos(a) * 4.2, 63 + Math.sin(a) * 4.2, 3.4, 1, a, 0, Math.PI * 2);
      }
      palm.rect(x - 0.5, 63, 1, 4);
    }
    pen.part(palm, 'gold');
    pen.line(palm, { w: 0.4, alpha: 0.6 });
    // the lion feet
    const feet = path();
    for (const fx of [24, 121]) {
      feet.moveTo(fx - 6, 84);
      feet.lineTo(fx + 6, 84);
      feet.quadraticCurveTo(fx + 8, 92, fx + 6, 99);
      feet.lineTo(fx - 7, 99);
      feet.quadraticCurveTo(fx - 9, 92, fx - 6, 84);
      feet.closePath();
    }
    pen.part(feet, 'gold');
    const toes = path();
    for (const fx of [24, 121]) for (const dx of [-4, 0, 4]) circle(fx + dx, 97.6, 1.4, toes);
    pen.line(toes, { w: 0.5, alpha: 0.7 });
  },
};

/* ------------------------------------------------------------------ the lion of Chaeronea */

const lion: KitArt = {
  id: 'philip-ii-lion',
  kind: 'building',
  h: 8,
  aspect: 0.66,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'the stone lion over the grave of the Thebans at Chaeronea, as it stands today: a lion sitting up on its haunches, mane heavy, mouth a little open, on a tall plinth',
  draw(pen) {
    // the plinth: its foot, the block, the moulding the lion sits on
    const foot = path();
    foot.rect(6, 95, 54, 5);
    pen.part(foot, 'stone');
    const block = path();
    block.rect(10, 66.5, 46, 28.5);
    pen.part(block, 'stone');
    shade(pen, block, [10, 66.5, 56, 95], 0.16);
    const cap = path();
    cap.rect(8, 62.5, 50, 4.2);
    pen.part(cap, 'stone');
    const joints = path();
    for (const y of [76, 85.5]) {
      joints.moveTo(10.5, y);
      joints.lineTo(55.5, y);
    }
    for (const [x, y0, y1] of [[24, 66.5, 76], [41, 66.5, 76], [17, 76, 85.5], [33, 76, 85.5], [49, 76, 85.5], [26, 85.5, 95], [44, 85.5, 95]] as const) {
      joints.moveTo(x, y0);
      joints.lineTo(x, y1);
    }
    pen.line(joints, { w: 0.5, alpha: 0.55 });
    // the far legs, a shade darker, behind the body
    const far = path();
    strip([[46.5, 40], [47, 52], [47.5, 62]], [5.4, 4.6, 4.4], far);
    strip([[25, 55], [30, 61.5], [36, 62]], [5, 4, 3.6], far);
    pen.part(far, 'marble');
    pen.part(far, 'dark', { alpha: 0.28 });
    // the body: haunch, back rising to the mane, the chest, the near foreleg straight down
    const body = smooth([
      [12, 62.5],
      [8.6, 55],
      [9, 47],
      [13, 41],
      [20, 36],
      [27, 30.5],
      [33, 27],
      [44, 30],
      [48, 36],
      [48.6, 44],
      [48.4, 54],
      [49.4, 59.6],
      [55, 60.4],
      [55.4, 62.6],
      [42, 62.6],
      [41.4, 54],
      [39, 49.6],
      [33, 52],
      [27, 56.5],
      [25.4, 62.5],
    ]);
    pen.part(body, 'marble');
    shade(pen, body, [8, 26, 56, 63], 0.14);
    // the haunch's round, and the line of the near foreleg
    const lines = path();
    lines.moveTo(14, 41.5);
    lines.bezierCurveTo(24, 40, 30, 47, 27.5, 56);
    lines.moveTo(43.4, 41);
    lines.lineTo(42.6, 61.6);
    lines.moveTo(48.6, 61);
    lines.lineTo(48.9, 62.4);
    lines.moveTo(51.6, 60.6);
    lines.lineTo(51.8, 62.4);
    pen.line(lines, { w: 0.7, alpha: 0.6 });
    // the tail, curled round the haunch onto the plinth
    pen.part(strip([[11.6, 59.5], [7.2, 62.2], [14, 63.2], [22, 62.6]], [2.6, 2.2, 2, 1.8], path()), 'marble');
    // the mane: a heavy ruff of locks from the brow round the back of the head and down the
    // chest, its edge in short tufts (angles run from over the brow, back, and round under)
    const tufts: [number, number][] = [];
    const N = 40;
    for (let i = 0; i <= N; i++) {
      const a = (-0.38 - (i / N) * 1.2) * Math.PI;
      const r = i % 2 === 0 ? 1 : 0.9;
      tufts.push([41.6 + Math.cos(a) * 12 * r, 25 + Math.sin(a) * 16.6 * r]);
    }
    const mane = smooth([...tufts, [50.6, 39.6], [51.6, 31], [49, 21]]);
    pen.part(mane, 'marble');
    shade(pen, mane, [28, 8, 54, 43], 0.12);
    // the locks, combed back and down in rows
    const locks = path();
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 9; i++) {
        const a = (-0.45 - (i / 8) * 1.05) * Math.PI;
        const r0 = row === 0 ? 0.5 : 0.75;
        const cx = 41.6 + Math.cos(a) * 12 * r0;
        const cy = 25 + Math.sin(a) * 16.6 * r0;
        locks.moveTo(cx, cy);
        locks.quadraticCurveTo(cx + Math.cos(a) * 2.6 + 0.8, cy + Math.sin(a) * 3.2 + 1.4, cx + Math.cos(a) * 4.4, cy + Math.sin(a) * 5.6 + 1.6);
      }
    }
    pen.line(locks, { w: 0.7, alpha: 0.65 });
    pen.line(mane, { w: 0.6, alpha: 0.5 });
    // the head: the brow, the long straight nose, the blunt muzzle and the jaw a little open
    const head = smooth([
      [42.6, 13.2],
      [47.4, 10.8],
      [53.4, 13.6],
      [58.8, 18.4],
      [59.8, 21.6],
      [58.2, 23.8],
      [53, 24.6],
      [55.8, 26.4],
      [54.8, 29.2],
      [49.2, 30.2],
      [45, 25.4],
      [42.8, 19],
    ]);
    pen.part(head, 'marble');
    shade(pen, head, [41, 10, 60, 31], 0.08);
    pen.line(head, { w: 0.6, alpha: 0.55 });
    // the open mouth's shadow, the nose pad, the deep-set eye under its brow
    pen.part(smooth([[59, 23.4], [53.2, 24.7], [55.2, 25.9]]), 'dark', { alpha: 0.7 });
    pen.part(oval(58.9, 20.3, 1.1, 0.9), 'dark', { alpha: 0.6 });
    pen.part(oval(50.5, 16.4, 1.2, 0.6, 0.15), 'dark', { alpha: 0.8 });
    const face = path();
    face.moveTo(47.6, 15);
    face.quadraticCurveTo(50.4, 13.6, 53.2, 15.2);
    face.moveTo(55.4, 21.2);
    face.quadraticCurveTo(54.6, 22.6, 55, 23.8);
    pen.line(face, { w: 0.75, alpha: 0.7 });
  },
};

/* ------------------------------------------------------------------ the strong place's gate */

// the kit's own gate is stone with dark openings, and a coin's die cuts both at one depth, so its
// arch never shows in gold: this one is cut with the opening as the deepest part of the die
const gate: KitArt = {
  id: 'philip-ii-gate',
  kind: 'building',
  h: 8,
  aspect: 1.4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "a strong place's gate for the saying about the donkey: two square towers and the curtain between, battlemented, the arched gateway open, its doors swung back",
  draw(pen) {
    const merlons = (x0: number, x1: number, y: number, p: Path2D) => {
      for (let x = x0; x + 4 <= x1 + 0.01; x += 7) p.rect(x, y, 4.4, 7.4);
    };
    // the curtain wall and its battlements
    const curtain = path();
    curtain.rect(36, 34, 68, 66);
    merlons(38.6, 100, 27, curtain);
    pen.part(curtain, 'marble');
    shade(pen, curtain, [36, 27, 104, 100], 0.08);
    // the two towers, standing proud of it
    const towers = path();
    for (const x of [4, 102]) {
      towers.rect(x, 15, 34, 85);
      merlons(x + 1.6, x + 34, 7.8, towers);
    }
    pen.part(towers, 'marble');
    shade(pen, towers, [4, 8, 136, 100], 0.1);
    // courses of stone and the arrow slits
    const courses = path();
    for (let y = 24; y < 100; y += 8.5) {
      for (const [a, b] of [[4, 38], [102, 136], [36, 102]] as const) {
        if (y < 34 && a === 36) continue;
        courses.moveTo(a + 0.6, y);
        courses.lineTo(b - 0.6, y);
      }
    }
    pen.line(courses, { w: 0.45, alpha: 0.4 });
    const slits = path();
    for (const x of [21, 119]) for (const y of [30, 52]) slits.rect(x - 1.2, y, 2.4, 9);
    pen.part(slits, 'dark', { alpha: 0.85 });
    // the gateway: square jambs, a round head, and the dark of the way in
    const way = path();
    way.moveTo(55, 100);
    way.lineTo(55, 66);
    way.arc(70, 66, 15, Math.PI, 0);
    way.lineTo(85, 100);
    way.closePath();
    pen.part(way, 'dark');
    // the voussoirs round the arch
    const stones = path();
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      stones.moveTo(70 + Math.cos(a) * 15, 66 + Math.sin(a) * 15);
      stones.lineTo(70 + Math.cos(a) * 20.5, 66 + Math.sin(a) * 20.5);
    }
    stones.arc(70, 66, 20.5, Math.PI, 0);
    pen.line(stones, { w: 0.6, alpha: 0.6 });
    // the doors swung back against the jambs, studded
    const doors = path();
    doors.moveTo(55.6, 100);
    doors.lineTo(55.6, 68);
    doors.lineTo(60.4, 70);
    doors.lineTo(60.4, 100);
    doors.closePath();
    doors.moveTo(84.4, 100);
    doors.lineTo(84.4, 68);
    doors.lineTo(79.6, 70);
    doors.lineTo(79.6, 100);
    doors.closePath();
    pen.part(doors, 'wood');
    const studs = path();
    for (const x of [58, 82]) for (let y = 74; y < 98; y += 5) circle(x, y, 0.55, studs);
    pen.part(studs, 'metal');
  },
};

/* ------------------------------------------------------------------ the fallen of the Sacred Band */

// the kit's hoplite lying down keeps his spear arm raised, which over the dead reads as a wave:
// these lie still, on their backs where they fell, each under his round shield
const fallen: KitArt = {
  id: 'philip-ii-fallen',
  kind: 'figure',
  h: 1,
  aspect: 2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a hoplite of the Sacred Band lying where he fell at Chaeronea: on his back, his round shield over his chest, his crested helmet on, his spear fallen across him',
  draw(pen, o) {
    const r = rng(o.seed, 5);
    // the legs, the far one a little drawn up, the greaves over the shins
    const lean = r() * 7;
    const far = path();
    strip([[86, 90], [52, 82 - lean], [18, 90]], [12, 10, 8], far);
    pen.part(far, 'skin');
    pen.part(far, 'dark', { alpha: 0.25 });
    const near = path();
    strip([[90, 94], [54, 94.4], [16, 95]], [12.4, 10.4, 8.4], near);
    pen.part(near, 'skin');
    const greaves = path();
    strip([[50, 94.4], [20, 95]], [11, 8.8], greaves);
    strip([[48, 83.4 - lean * 0.9], [22, 89]], [10, 8.4], greaves);
    pen.part(greaves, 'metal');
    pen.part(smooth([[12, 99.4], [8, 85], [16, 84], [20, 99]]), 'leather');
    // the tunic and the body under the cuirass
    pen.part(smooth([[82, 99.4], [86, 80], [116, 74], [150, 76], [160, 94], [152, 99.6]]), 'cloth');
    // the round shield lying over him, its rim catching the light
    const shield = path();
    shield.ellipse(118, 78, 40, 22, -0.03, Math.PI, 0);
    shield.lineTo(158, 88);
    shield.ellipse(118, 88, 40, 8, -0.03, 0, Math.PI);
    shield.closePath();
    pen.part(shield, 'gold');
    shade(pen, shield, [78, 56, 158, 96], 0.16);
    const rim = path();
    rim.ellipse(118, 78, 35, 18, -0.03, Math.PI, 0);
    pen.line(rim, { w: 1.1, alpha: 0.6 });
    // the head on its back in the crested helmet, the crest lying along the ground behind
    pen.part(smooth([[166, 99.4], [174, 88], [190, 86], [199, 94], [199, 99.6]]), 'hair');
    const helm = smooth([[156, 97.6], [157, 82], [166, 73], [180, 74], [188, 84], [186, 98], [170, 99.6]]);
    pen.part(helm, 'metal');
    shade(pen, helm, [156, 72, 188, 99], 0.12);
    const face = path();
    face.moveTo(169, 75.6);
    face.lineTo(171, 90);
    face.moveTo(178, 76.6);
    face.lineTo(178.4, 89.6);
    pen.line(face, { w: 1, alpha: 0.6 });
    // his spear fallen across him, the butt on the ground by his feet, the blade past his head:
    // in a coin's relief a long straight line is what says these mounds are men who fought
    const tip: P = [193, 58 + r() * 9];
    const spear = path();
    strip([[3, 98.4], tip], [2.6, 2.2], spear);
    const dx = tip[0] - 3;
    const dy = tip[1] - 98.4;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    // the leaf-shaped blade, a little wider than the shaft
    spear.moveTo(tip[0], tip[1]);
    spear.quadraticCurveTo(tip[0] - ux * 7 - uy * 3.2, tip[1] - uy * 7 + ux * 3.2, tip[0] - ux * 13, tip[1] - uy * 13);
    spear.quadraticCurveTo(tip[0] - ux * 7 + uy * 3.2, tip[1] - uy * 7 - ux * 3.2, tip[0], tip[1]);
    spear.closePath();
    pen.part(spear, 'wood');
    pen.line(spear, { w: 0.6, alpha: 0.5 });
  },
};

export const ARTS: readonly KitArt[] = [legend, donkey, tomb, larnax, lion, gate, fallen];
