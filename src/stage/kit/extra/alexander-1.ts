import { circle, curve, mix, oval, poly, rng, smooth, strip, type P } from '../figures/geom';
import type { KitArt, Pen } from '../types';

/**
 * drawings only the first two acts of Alexander's story need (the shared cast is in
 * alexander.ts): the spear he threw into the beach of Asia, the line of barley meal that marked
 * out Alexandria, and the blade come down through the knot at Gordion, held in first person.
 */

/* ------------------------------------------------------------------ the spear in the sand */

const SPEAR: KitArt = {
  id: 'alexander-1-spear',
  kind: 'prop',
  h: 3.2,
  aspect: 0.08,
  // the point is the anchor, a little up the box: the head goes into the sand
  anchor: [0.5, 0.97],
  poses: { still: 1 },
  about: 'a Greek spear standing in the sand point down, the bronze butt-spike up: the one he threw into the beach of Asia (Diodorus 17.17.2); turn slants it',
  draw(pen) {
    const cx = 4;
    // the leaf-shaped head, half of it in the sand
    const head = smooth([
      [cx, 100],
      [cx - 1.7, 95],
      [cx - 1.5, 90.5],
      [cx - 0.6, 88],
      [cx + 0.6, 88],
      [cx + 1.5, 90.5],
      [cx + 1.7, 95],
    ]);
    pen.part(head, 'metal');
    pen.line(curve([[cx, 98.6], [cx, 89]]), { w: 0.25, alpha: 0.6 });
    // the ash shaft, a touch thicker at the grip
    const shaft = new Path2D();
    poly(
      [
        [cx - 0.55, 88.5],
        [cx - 0.7, 52],
        [cx - 0.55, 9],
        [cx + 0.55, 9],
        [cx + 0.7, 52],
        [cx + 0.55, 88.5],
      ],
      true,
      shaft,
    );
    pen.part(shaft, 'wood');
    // the leather grip at the balance
    pen.part(poly([[cx - 0.85, 50], [cx - 0.85, 56], [cx + 0.85, 56], [cx + 0.85, 50]]), 'leather');
    const wraps = new Path2D();
    for (let y = 50.8; y < 56; y += 1.3) curve([[cx - 0.85, y], [cx + 0.85, y + 0.5]], wraps);
    pen.line(wraps, { w: 0.18, alpha: 0.6 });
    // the butt-spike, the sauroter, up in the air
    pen.part(poly([[cx - 0.75, 10], [cx - 0.6, 3], [cx, 0], [cx + 0.6, 3], [cx + 0.75, 10]]), 'metal');
    pen.line(curve([[cx - 0.8, 9.8], [cx + 0.8, 9.8]]), { w: 0.25, alpha: 0.7 });
  },
};

/* ------------------------------------------------------------------ the barley meal */

const MEAL: KitArt = {
  id: 'alexander-1-meal',
  kind: 'prop',
  h: 0.2,
  aspect: 40,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'the line of a city wall marked out on the ground in barley meal, a dotted trail with little heaps where it was poured (Alexandria, Plutarch, Alexander 26)',
  draw(pen, o) {
    const r = rng(o.seed * 31 + 26);
    const W = 4000;
    const meal = new Path2D();
    // grains along the line, thicker where a heap was poured, thinning to gaps a vase painter would dot
    for (let x = 30; x < W - 30; x += 9 + r() * 14) {
      const heap = Math.max(0, Math.sin(x * 0.0042 + 1.3)) ** 6;
      const rr = 6 + r() * 7 + heap * 16;
      oval(x, 100 - rr * 0.62, rr * 1.25, rr * 0.62, 0, meal);
    }
    // three heaps where the workers stand
    for (const x of [1180, 2050, 2950]) smooth([[x - 70, 100], [x - 40, 76], [x, 58], [x + 44, 74], [x + 74, 100]], true, meal);
    pen.part(meal, 'pale');
  },
};

/* ------------------------------------------------------------------ the birds on the meal */

/** one bird in profile facing right, its feet at f: flying with its wings up, or down pecking at the ground */
function bird(pen: Pen, f: P, s: number, peck: boolean, lines: Path2D, up = false): void {
  const B = (x: number, y: number): P => [f[0] + x * s, f[1] + y * s];
  if (up) {
    // on the ground with its head up, between mouthfuls: a flock all bent over reads as loaves
    pen.part(smooth([B(-9, -8), B(-2, -12), B(6, -11.4), B(9, -8.6), B(6, -4.8), B(-2, -4.2), B(-7, -5)]), 'cloth');
    const hd = B(9.4, -13.6);
    pen.part(circle(hd[0], hd[1], 2.6 * s), 'cloth');
    pen.part(poly([B(11.6, -14.4), B(15.6, -13.4), B(11.6, -12.4)]), 'cloth');
    pen.part(poly([B(-8, -7.6), B(-15.4, -11.6), B(-14.6, -7.4), B(-7, -5.2)]), 'cloth');
    curve([B(-0.6, -4.4), B(-1.2, 0)], lines);
    curve([B(2.4, -4.4), B(3, 0)], lines);
    curve([B(-6, -8.8), B(0, -10.2), B(5, -7.6)], lines);
    pen.part(circle(hd[0] + 0.8 * s, hd[1] - 0.4 * s, 0.6 * s), 'dark');
    return;
  }
  const body = peck
    ? smooth([B(-9, -9), B(-3, -12), B(4, -10), B(8, -5), B(10, -1.4), B(6, -2.6), B(0, -4), B(-6, -5)])
    : smooth([B(-10, -14), B(-3, -16.5), B(5, -15.5), B(10, -14), B(5, -11.5), B(-3, -11), B(-8, -12)]);
  pen.part(body, 'cloth');
  // the head, the beak, the tail
  const head = peck ? B(10.4, -0.6) : B(11.4, -15.2);
  pen.part(circle(head[0], head[1], 2.4 * s), 'cloth');
  const beak = peck ? poly([B(11.6, 0.6), B(15, 3.2), B(12.6, -0.8)]) : poly([B(13.4, -15.8), B(17.6, -15), B(13.4, -14.2)]);
  pen.part(beak, 'cloth');
  const tail = peck ? poly([B(-8, -7), B(-15, -12), B(-14, -8), B(-7, -4.6)]) : poly([B(-9, -13.5), B(-16, -16), B(-15, -12), B(-8, -12)]);
  pen.part(tail, 'cloth');
  if (peck) {
    curve([B(-1, -3.6), B(-1.6, 0)], lines);
    curve([B(2, -3.4), B(2.6, 0)], lines);
    curve([B(-6, -8.4), B(1, -9.6), B(6, -6.4)], lines);
  } else {
    // the wings raised, the far one behind the near
    pen.part(poly([B(-4, -15.5), B(-9, -27), B(-1, -21), B(3, -15.5)]), 'cloth');
    pen.part(poly([B(-2, -15.2), B(4, -29), B(7, -21), B(5, -15)]), 'cloth');
    curve([B(-3, -15.6), B(1, -24)], lines);
  }
  pen.part(circle(head[0] + 0.8 * s, head[1] - 0.4 * s, 0.55 * s), 'dark');
}

const BIRDS: KitArt = {
  id: 'alexander-1-birds',
  kind: 'animal',
  h: 1,
  aspect: 3.2,
  anchor: [0.5, 1],
  poses: { fly: 1, peck: 1 },
  about: 'a flock of small birds drawn in the clay as a vase painter draws them: coming down with their wings up (fly), or along the ground pecking at the barley meal (peck), Plutarch, Alexander 26.5',
  draw(pen, o) {
    const r = rng(o.seed * 17 + 5);
    const peck = o.pose === 'peck';
    const lines = new Path2D();
    for (let i = 0; i < 7; i++) {
      const x = 22 + i * 40 + (r() - 0.5) * 14;
      const y = peck ? 99 : 40 + r() * 52;
      bird(pen, [x, y], 1.7 + r() * 0.5, peck, lines, peck && i % 2 === 1);
    }
    pen.line(lines, { w: 0.5, alpha: 0.8 });
  },
};

/* ------------------------------------------------------------------ the Persian lances */

const LANCES: KitArt = {
  id: 'alexander-1-lances',
  kind: 'prop',
  h: 6,
  aspect: 1.1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the thicket of Persian lances against the sky behind Darius in the Alexander Mosaic, held up by men out of sight and leaning toward the enemy; thick enough to stay lines when a mosaic's stones lay them",
  draw(pen, o) {
    const r = rng(o.seed * 29 + 3);
    const shafts = new Path2D();
    const heads = new Path2D();
    for (let i = 0; i < 9; i++) {
      // from the foot of the box, leaning up and to the left, the near ones longer
      const x0 = 30 + i * 9 + (r() - 0.5) * 5;
      const lean = 0.16 + r() * 0.3;
      const top = 6 + r() * 16;
      const x1 = x0 - (100 - top) * lean;
      const w = 1.25 + r() * 0.35;
      strip([[x0, 100], [x1, top + 5]], [w, w * 0.9], shafts, false);
      // the leaf-shaped head, along the shaft
      const dx = (x1 - x0) / (100 - top);
      const tip: [number, number] = [x1 - dx * 6, top - 1];
      smooth([[x1 + 1.6, top + 6], [x1 + 1.8, top + 2], tip, [x1 - 1.8, top + 2], [x1 - 1.6, top + 6]], true, heads);
    }
    pen.part(shafts, 'wood');
    pen.part(heads, 'metal');
  },
};

/* ------------------------------------------------------------------ the mosaic's bare tree */

/**
 * the dead tree at the upper left of the Alexander Mosaic, the only thing on that floor not man or
 * horse or weapon: a bare trunk and a few broken limbs, thick enough for a mosaic's stones to lay
 */
const BARE_TREE: KitArt = {
  id: 'alexander-1-bare-tree',
  kind: 'prop',
  h: 5,
  aspect: 1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "the bare, dead tree of the Alexander Mosaic (Naples, inv. 10020), leaning over the battle: a trunk and a few broken limbs, no leaves",
  draw(pen, o) {
    const r = rng(o.seed * 41 + 9);
    const wood = new Path2D();
    const limb = (from: P, a: number, len: number, w: number, depth: number): void => {
      const bend = (r() - 0.5) * 0.4;
      const mid: P = [from[0] + Math.sin(a + bend) * len * 0.5, from[1] - Math.cos(a + bend) * len * 0.5];
      const to: P = [mid[0] + Math.sin(a - bend) * len * 0.5, mid[1] - Math.cos(a - bend) * len * 0.5];
      strip([from, mid, to], [w, w * 0.82, w * 0.62], wood, false);
      if (depth <= 0) return;
      const n = depth > 1 ? 2 : 2 + Math.round(r());
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? 1 : -1;
        // a broken stump now and then, as on the floor
        const keep = r() > 0.18 || depth > 1 ? 1 : 0.35;
        limb(to, a + side * (0.38 + r() * 0.34), len * (0.62 + r() * 0.12) * keep, w * 0.64, keep < 1 ? 0 : depth - 1);
      }
    };
    // the trunk leaning a little toward the battle, forking a third of the way up
    limb([48, 100], 0.1, 40, 7.4, 3);
    // a low limb off the trunk, broken short
    strip([[51, 78], [62, 70], [68, 69]], [3.4, 2.6, 2], wood, false);
    pen.part(wood, 'wood');
  },
};

/* ------------------------------------------------------------------ the knot */

type Run = { pts: P[]; side: number };

/** a rope loop round the knot's heart: points along a tilted ellipse */
function loop(c: P, rx: number, ry: number, tilt: number, a0: number, span: number): P[] {
  const out: P[] = [];
  const n = Math.max(6, Math.round(span * 9));
  for (let i = 0; i <= n; i++) {
    const a = a0 + (span * i) / n;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    out.push([c[0] + x * Math.cos(tilt) - y * Math.sin(tilt), c[1] + x * Math.sin(tilt) + y * Math.cos(tilt)]);
  }
  return out;
}

/** split a strand where it crosses the line of the stroke: each run keeps to one side */
function split(pts: readonly P[], c: P, nx: number, ny: number): Run[] {
  const runs: Run[] = [];
  let cur: Run | null = null;
  for (const q of pts) {
    const side = (q[0] - c[0]) * nx + (q[1] - c[1]) * ny > 0 ? 1 : -1;
    if (!cur || cur.side !== side) {
      cur = { pts: [], side };
      runs.push(cur);
    }
    cur.pts.push(q);
  }
  return runs.filter((r) => r.pts.length > 1);
}

const KNOT: KitArt = {
  id: 'alexander-1-knot',
  kind: 'prop',
  h: 1.5,
  aspect: 1.7,
  // the heart of the knot, on the pole's axis
  anchor: [0.5, 0.55],
  poses: { still: 1, cut: 1 },
  about:
    "the Gordian knot as Alexander found it: a great ball of cornel-bark rope binding the yoke to the end of the wagon's pole, no end showing (Arrian 2.3.7); cut shows it cloven, the right half fallen and the yoke loose",
  draw(pen, o) {
    const cut = o.pose === 'cut';
    const r = rng(o.seed * 53 + 11);
    const c: P = [85, 55];
    // the stroke's line, from the upper right down to the lower left as the blade came; its normal
    // picks the side, and the lower right half is the one that falls
    const nx = Math.cos(0.5);
    const ny = Math.sin(0.5);
    const fall = (q: P): P => {
      // the right half drops away from the cut and turns as it goes
      const a = 0.32;
      const dx = q[0] - (c[0] + 8);
      const dy = q[1] - (c[1] + 6);
      return [c[0] + 8 + dx * Math.cos(a) - dy * Math.sin(a) + 9, c[1] + 6 + dx * Math.sin(a) + dy * Math.cos(a) + 13];
    };
    const moved = (q: P, side: number): P => (cut && side > 0 ? fall(q) : q);

    // the pole, from the wagon at the left, through the knot to its pegged end
    const pole = poly([[0, 50.5], [0, 60.5], [110, 59], [112, 57], [110, 52], [0, 50.5]]);
    pen.part(pole, 'wood');
    pen.line(curve([[2, 52.6], [104, 53.4]]), { w: 0.35, alpha: 0.4 });
    // the yoke across it, a neck bow at its top; loose and dropped when the knot is cut
    const yokeAt = (q: P): P => (cut ? fall([q[0] + 6, q[1] + 4]) : q);
    const yoke = strip([yokeAt([58, 97]), yokeAt([78, 64]), yokeAt([96, 36]), yokeAt([114, 12])], [7, 8, 8, 6.5]);
    pen.part(yoke, 'wood');
    const bow = strip([yokeAt([114, 12]), yokeAt([124, 7]), yokeAt([131, 13]), yokeAt([129, 24])], [3.4, 3.2, 3, 2.6]);
    pen.part(bow, 'wood');

    // the heart of it, solid: a ball of rope, cloven along the stroke when cut
    const core: P[] = loop(c, 22, 18.5, 0, 0, Math.PI * 2);
    const halves: { pts: P[]; side: number }[] = [];
    if (!cut) halves.push({ pts: core, side: -1 });
    else {
      for (const side of [-1, 1]) {
        const pts: P[] = [];
        for (let i = 0; i < core.length - 1; i++) {
          const p0 = core[i];
          const p1 = core[i + 1];
          const d0 = ((p0[0] - c[0]) * nx + (p0[1] - c[1]) * ny) * side;
          const d1 = ((p1[0] - c[0]) * nx + (p1[1] - c[1]) * ny) * side;
          if (d0 >= 0) pts.push(p0);
          // where the edge crosses the stroke, a corner of the half
          if ((d0 >= 0) !== (d1 >= 0)) pts.push(mix(p0, p1, d0 / (d0 - d1)));
        }
        halves.push({ pts: pts.map((q) => moved(q, side)), side });
      }
    }
    for (const h of halves) pen.part(poly(h.pts), 'rope');

    // the rope: loop over loop, wound every way, the ends tucked out of sight
    const strands: P[][] = [];
    for (let i = 0; i < 38; i++) {
      const off: P = [c[0] + (r() - 0.5) * 8, c[1] + (r() - 0.5) * 7];
      const rx = 17 + r() * 15;
      const ry = 13 + r() * 13;
      strands.push(loop(off, rx, ry, r() * Math.PI, r() * Math.PI * 2, Math.PI * (1.1 + r() * 0.8)));
    }
    // loops standing proud of the mass, open enough for the light to show through: against the
    // brazier a silhouette look makes the whole ball black, and only these say it is rope
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * Math.PI * 2 + r() * 0.3;
      const at: P = [c[0] + Math.cos(a) * 29, c[1] + Math.sin(a) * 24];
      strands.push(loop(at, 8 + r() * 4, 6 + r() * 3, a, a - 2.4, Math.PI * 1.75));
    }
    const rope = new Path2D();
    const seams = new Path2D();
    for (const st of strands) {
      const runs = cut ? split(st, c, nx, ny) : [{ pts: st, side: -1 }];
      for (const run of runs) {
        const pts = run.pts.map((q) => moved(q, run.side));
        // a cut run ends square, where the blade went through
        strip(pts, [4.2], rope, !cut);
        curve(pts, seams);
      }
    }
    pen.part(rope, 'rope');
    pen.line(seams, { w: 0.45, alpha: 0.5 });

    if (cut) {
      // cut ends springing loose from both halves
      const ends = new Path2D();
      for (let i = 0; i < 7; i++) {
        const t = (i / 6 - 0.5) * 44;
        const base: P = [c[0] + -ny * t, c[1] + nx * t];
        const side = i % 2 ? 1 : -1;
        const b = moved([base[0] + nx * side * 3, base[1] + ny * side * 3], side);
        const tip: P = [b[0] + nx * side * (6 + r() * 6), b[1] + ny * side * (6 + r() * 6) + 7 + r() * 9];
        strip([b, mix(b, tip, 0.5), tip], [3.6, 3.2, 2.8], ends, false);
      }
      pen.part(ends, 'rope');
    }
  },
};

/* ------------------------------------------------------------------ the blade, raised and come down */

const W = 178;

/** your right fist round the grip, the forearm from below the frame at the right: the four fingers
 * stacked along the grip, the thumb over them */
function fist(pen: Pen, c: P, a: number, elbow: P): void {
  const u: P = [Math.cos(a), Math.sin(a)];
  const n: P = [-u[1], u[0]];
  const at = (t: number, w: number): P => [c[0] + u[0] * t + n[0] * w, c[1] + u[1] * t + n[1] * w];
  // the forearm in its sleeve, and the wrist
  pen.part(strip([elbow, at(-11, 3)], [24, 15], undefined, false), 'cloth2');
  pen.part(strip([at(-12, 3.4), at(-6, 2.6)], [13.5, 13]), 'skin');
  // the back of the hand, toward the outside of the grip
  const back = smooth([at(-8, 7.6), at(-1, 9.4), at(6.4, 9), at(8.6, 5), at(7.4, -1), at(-7, -1.4), at(-9.6, 3)]);
  pen.part(back, 'skin');
  // the fingers round the grip, each its own knuckle on the near side
  const fingers = new Path2D();
  for (let i = 0; i < 4; i++) {
    const t = -5.4 + i * 3.9;
    strip([at(t, 5.4), at(t + 0.4, -3.4), at(t + 0.2, -7.2)], [3.9, 3.7, 3.2], fingers);
  }
  pen.part(fingers, 'skin');
  // the thumb round the far side, its tip over the first finger
  const thumb = strip([at(-9.4, -1.2), at(-6.6, -6.8), at(-2.6, -8.6)], [4.6, 4, 3.4]);
  pen.part(thumb, 'skin');
  const k = new Path2D();
  for (let i = 0; i < 3; i++) curve([at(-3.4 + i * 3.9, 3.8), at(-3.2 + i * 3.9, -5.8)], k);
  curve([at(-8.2, 6.4), at(-1, 8), at(6, 7.4)], k);
  pen.line(k, { w: 0.5, alpha: 0.55 });
  if (pen.paint.mode !== 'line') {
    pen.line(back, { w: 0.5, alpha: 0.45 });
    pen.line(thumb, { w: 0.45, alpha: 0.5 });
  }
}

/** a xiphos: the leaf-shaped blade, widest toward the point, the short guard, the round pommel */
function xiphos(pen: Pen, c: P, a: number, len: number, gleam: number): void {
  const u: P = [Math.cos(a), Math.sin(a)];
  const n: P = [-u[1], u[0]];
  const at = (t: number, w: number): P => [c[0] + u[0] * t + n[0] * w, c[1] + u[1] * t + n[1] * w];
  const L = len;
  const blade = smooth([at(9, 2.5), at(L * 0.45, 2.2), at(L * 0.72, 3.5), at(L * 0.88, 2.2), at(L, 0), at(L * 0.88, -2.2), at(L * 0.72, -3.5), at(L * 0.45, -2.2), at(9, -2.5)]);
  pen.part(blade, 'metal');
  pen.line(curve([at(11, 0), at(L * 0.93, 0)]), { w: 0.5, alpha: 0.55 });
  pen.part(strip([at(8.2, 6.8), at(8.2, -6.8)], [3.4, 3.4]), 'gold');
  pen.part(strip([at(8, 0), at(-9, 0)], [5.2, 5.2]), 'leather');
  pen.part(circle(...at(-10.5, 0), 3.6), 'gold');
  if (gleam > 0) {
    const g = at(L * 0.62, -1.4);
    pen.glow(g[0], g[1], 24, pen.colour('pale'), gleam);
  }
}

const HOLD_BLADE: KitArt = {
  id: 'alexander-1-hold-blade',
  kind: 'hold',
  h: 1,
  aspect: W / 100,
  anchor: [0.5, 1],
  poses: { raised: 1, struck: 1 },
  about:
    'first person at Gordion: your right hand on a leaf-bladed Greek sword, raised before you (raised), or just come down through the knot and swept out level to the left (struck); one frame each, so a scene holds one and the cut between two scenes is the stroke',
  draw(pen, o) {
    const elbow: P = [190, 132];
    if (o.pose === 'struck') {
      const hand: P = [116, 87];
      const a = Math.PI + 0.12;
      xiphos(pen, hand, a, 94, 0.22);
      fist(pen, hand, a, elbow);
    } else {
      // near the middle, so a phone's narrow view still has it
      const hand: P = [124, 97];
      const a = -1.55;
      xiphos(pen, hand, a, 88, 0);
      fist(pen, hand, a, elbow);
    }
  },
};

export const ARTS: readonly KitArt[] = [SPEAR, MEAL, BIRDS, LANCES, BARE_TREE, KNOT, HOLD_BLADE];
