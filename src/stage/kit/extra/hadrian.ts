import { smooth, strip, type P } from '../figures/geom';
import type { KitArt, Pen } from '../types';

/**
 * drawings for Hadrian's story, which is told on an architect's sheets: the Pantheon in section
 * with the sphere it is built round, the ribbed dome Apollodorus called a pumpkin, the temple of
 * Venus and Rome with a goddess too tall to stand up in it, the Wall's plan held in your hands on
 * the crags, and his tomb as the castle it became. every one is drawn as a sheet is drawn: cut
 * walls hatched, hidden or imagined lines dashed, the sizes ruled off with ticks. self-contained
 * but for the kit's curve helpers, so the shared kit can change under it.
 */

const still = { still: 1 } as const;
const TAU = Math.PI * 2;
const RAD = Math.PI / 180;

type Pt = readonly [number, number];

function poly(pts: readonly Pt[], close = true, p = new Path2D()): Path2D {
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  if (close) p.closePath();
  return p;
}

function circle(x: number, y: number, r: number, p = new Path2D()): Path2D {
  p.moveTo(x + r, y);
  p.arc(x, y, r, 0, TAU);
  p.closePath();
  return p;
}

function seg(p: Path2D, x0: number, y0: number, x1: number, y1: number): Path2D {
  p.moveTo(x0, y0);
  p.lineTo(x1, y1);
  return p;
}

/** a limb or a rod: a polyline thickened to w units, as one filled shape */
function band(pts: readonly Pt[], w: number): Path2D {
  const left: Pt[] = [];
  const right: Pt[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = (-dy / l) * (w / 2);
    const ny = (dx / l) * (w / 2);
    left.push([p[0] + nx, p[1] + ny]);
    right.push([p[0] - nx, p[1] - ny]);
  });
  return poly([...left, ...right.reverse()]);
}

/** a polyline cut into dashes, as a draughtsman draws what is hidden or only imagined */
function dashed(pts: readonly Pt[], dash: number, gap: number, p = new Path2D()): Path2D {
  let on = true;
  let left = dash;
  for (let i = 1; i < pts.length; i++) {
    let [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    let len = Math.hypot(x1 - x0, y1 - y0);
    const ux = (x1 - x0) / (len || 1);
    const uy = (y1 - y0) / (len || 1);
    while (len > 0) {
      const step = Math.min(left, len);
      const nx = x0 + ux * step;
      const ny = y0 + uy * step;
      if (on) {
        p.moveTo(x0, y0);
        p.lineTo(nx, ny);
      }
      x0 = nx;
      y0 = ny;
      len -= step;
      left -= step;
      if (left <= 1e-6) {
        on = !on;
        left = on ? dash : gap;
      }
    }
  }
  return p;
}

/** points round an arc, angles in radians (0 to the right, y down so positive is clockwise) */
function arcPts(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 48): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as const;
  });
}

/** the cut face of a wall: filled, then hatched at 45 degrees inside its outline */
function cut(pen: Pen, path: Path2D, gap = 1.6, box: readonly [number, number, number, number] = [0, 0, 200, 100]): void {
  pen.part(path, 'stone');
  const h = new Path2D();
  const [x0, y0, x1, y1] = box;
  for (let x = x0 - (y1 - y0); x < x1; x += gap) seg(h, x, y1, x + (y1 - y0), y0);
  pen.ctx.save();
  pen.ctx.clip(path);
  pen.line(h, { w: 0.28, alpha: 0.75 });
  pen.ctx.restore();
}

/** a dimension: the measured line with extension stubs and the slashed ticks of an architect's hand */
function dim(pen: Pen, a: Pt, b: Pt, off: Pt = [0, 0]): void {
  const p = new Path2D();
  seg(p, a[0], a[1], b[0], b[1]);
  for (const q of [a, b]) {
    seg(p, q[0] - 1.1, q[1] + 1.1, q[0] + 1.1, q[1] - 1.1);
    if (off[0] || off[1]) seg(p, q[0] - off[0], q[1] - off[1], q[0] + off[0] * 0.25, q[1] + off[1] * 0.25);
  }
  pen.line(p, { w: 0.3, alpha: 0.85 });
}

/** a centre mark: a small cross with a gap at its heart */
function centre(pen: Pen, x: number, y: number, s = 2.4): void {
  const p = new Path2D();
  seg(p, x - s, y, x - 0.5, y);
  seg(p, x + 0.5, y, x + s, y);
  seg(p, x, y - s, x, y - 0.5);
  seg(p, x, y + 0.5, x, y + s);
  pen.line(p, { w: 0.3, alpha: 0.9 });
}

/* ------------------------------------------------------------------ the Pantheon in section */

const PX = 92; // the rotunda's axis
const PY = 63; // the springing of the dome, and the centre of the sphere
const PR = 33; // the inside radius: 150 Roman feet across, as high as it is wide

const section: KitArt = {
  id: 'hadrian-section',
  kind: 'building',
  h: 66,
  aspect: 1.5,
  anchor: [0.5, 0.96],
  poses: still,
  about:
    "the Pantheon drawn in section on an architect's sheet: the porch at the left, the cut walls hatched, the far half of the rotunda in elevation with its niches and five rings of coffers rising to the open eye, the sphere it is built round dashed in, its height and width ruled off as equal",
  draw(pen) {
    const G = 96;
    const oc = 6.8; // half the oculus
    const inTop = PY - Math.sqrt(PR * PR - oc * oc);
    // the ground, with the earth hatched under it
    const ground = new Path2D();
    seg(ground, 2, G, 148, G);
    pen.line(ground, { w: 0.7 });
    const earth = new Path2D();
    for (let x = 4; x < 148; x += 3) seg(earth, x, G + 0.6, x - 2.2, G + 2.8);
    pen.line(earth, { w: 0.25, alpha: 0.6 });

    // the porch, seen from the side: three of its columns deep, the roof over them
    const roof = poly([[5, 67.5], [45, 67.5], [45, 57], [8, 57]]);
    pen.part(roof, 'stone');
    const tiles = new Path2D();
    for (let x = 10; x < 45; x += 2.2) seg(tiles, x, 57.4, x, 67);
    pen.line(tiles, { w: 0.22, alpha: 0.6 });
    pen.part(poly([[5, 72.6], [45, 72.6], [45, 67.5], [5, 67.5]]), 'stone');
    const ent = new Path2D();
    seg(ent, 5, 70.8, 45, 70.8);
    seg(ent, 5, 69.4, 45, 69.4);
    pen.line(ent, { w: 0.25, alpha: 0.8 });
    for (const x of [9.5, 21.5, 33.5]) {
      pen.part(poly([[x - 2.6, 96], [x + 2.6, 96], [x + 2.2, 94.4], [x - 2.2, 94.4]]), 'marble');
      pen.part(poly([[x - 1.7, 94.4], [x + 1.7, 94.4], [x + 1.45, 75.2], [x - 1.45, 75.2]]), 'marble');
      pen.part(poly([[x - 1.6, 75.2], [x + 1.6, 75.2], [x + 2.7, 72.6], [x - 2.7, 72.6]]), 'marble');
    }
    // the block between porch and rotunda, carrying the second pediment
    pen.part(poly([[44, 96], [51, 96], [51, 51], [44, 53]]), 'stone');

    // the cut: walls six metres thick, a niche hollowed in each, the dome thinning to the eye
    const outer = (side: 1 | -1): Pt[] => {
      const X = (dx: number) => PX + side * dx;
      const steps: Pt[] = [
        [X(42), G],
        [X(42), 50],
        [X(38.5), 50],
        [X(38.5), 46.4],
        [X(35), 46.4],
        [X(35), 43.2],
        [X(31.5), 43.2],
        [X(31.5), 40.4],
        [X(28), 40.4],
      ];
      // then the lead-covered shell, curving up to the rim of the eye: steep at first, then flat
      const curve: Pt[] = Array.from({ length: 16 }, (_, i) => {
        const t = (i + 1) / 16;
        return [X(28 + (oc - 28) * t), 40.4 - 12 * (2 * t - t * t)] as const;
      });
      return [...steps, ...curve];
    };
    for (const side of [-1, 1] as const) {
      const X = (dx: number) => PX + side * dx;
      const inner = arcPts(PX, PY, PR, PR, side > 0 ? -Math.asin((PY - inTop) / PR) : Math.PI + Math.asin((PY - inTop) / PR), side > 0 ? 0 : Math.PI, 30);
      const pts: Pt[] = [
        ...outer(side),
        [X(oc), inTop],
        ...inner.slice(1),
        [X(PR), 74],
        [X(PR + 5), 74],
        [X(PR + 5), G],
      ];
      cut(pen, poly(pts), 1.5, [0, 20, 150, 100]);
      // the niche's half-dome, a curve inside the cut
      const nic = new Path2D();
      seg(nic, X(PR), 79, X(PR + 5), 79);
      pen.line(nic, { w: 0.3, alpha: 0.8 });
    }

    // the far half of the drum, in elevation: the cornice, the attic's blind windows, the niches
    const band = new Path2D();
    seg(band, PX - PR, 74, PX + PR, 74);
    seg(band, PX - PR, 72.2, PX + PR, 72.2);
    seg(band, PX - PR, 64.4, PX + PR, 64.4);
    pen.line(band, { w: 0.35, alpha: 0.9 });
    for (let j = -7; j <= 7; j++) {
      const phi = (j * 180) / 16;
      const c = Math.cos(phi * RAD);
      const x = PX + PR * Math.sin(phi * RAD);
      if (c < 0.2) continue;
      const w = 2.2 * c;
      pen.part(poly([[x - w, 70.6], [x + w, 70.6], [x + w, 66], [x - w, 66]]), 'stone');
    }
    // the great apse opposite the door, and the exedrae either side with their two columns
    const apse = new Path2D();
    apse.moveTo(PX - 6.5, G);
    apse.lineTo(PX - 6.5, 76.5);
    apse.arc(PX, 76.5, 6.5, Math.PI, TAU);
    apse.lineTo(PX + 6.5, G);
    pen.part(apse, 'stone');
    pen.line(poly(arcPts(PX, 76.5, 4.6, 4.6, Math.PI, TAU, 16), false), { w: 0.25, alpha: 0.7 });
    for (const phi of [-48, 48, -22, 22]) {
      const c = Math.cos(phi * RAD);
      const x = PX + PR * Math.sin(phi * RAD);
      if (Math.abs(phi) > 30) {
        // an exedra screened by two columns
        const w = 6.5 * c;
        pen.part(poly([[x - w, G], [x + w, G], [x + w, 74], [x - w, 74]]), 'stone');
        for (const k of [-0.5, 0.5]) {
          const cx = x + k * w;
          pen.part(poly([[cx - 0.9 * c, G], [cx + 0.9 * c, G], [cx + 0.75 * c, 75.6], [cx - 0.75 * c, 75.6]]), 'marble');
          pen.part(poly([[cx - 1.1 * c, 75.6], [cx + 1.1 * c, 75.6], [cx + 1.4 * c, 74], [cx - 1.4 * c, 74]]), 'marble');
        }
      } else {
        // an aedicula: a little shrine on a base, its pediment
        const w = 3.6 * c;
        pen.part(poly([[x - w, G], [x + w, G], [x + w, 91], [x - w, 91]]), 'stone');
        pen.part(poly([[x - w * 0.8, 91], [x + w * 0.8, 91], [x + w * 0.8, 84], [x - w * 0.8, 84]]), 'stone');
        pen.part(poly([[x - w, 84], [x + w, 84], [x, 81.4]]), 'stone');
      }
    }

    // the coffers of the far half: five rings, 28 to a ring, each sunk in steps
    const rings = [4, 15, 25.5, 35, 43.5, 51.5];
    const cof = new Path2D();
    const at = (th: number, ph: number): Pt => [PX + PR * Math.cos(th * RAD) * Math.sin(ph * RAD), PY - PR * Math.sin(th * RAD)];
    for (let r = 0; r < 5; r++) {
      const t0 = rings[r] + 1;
      const t1 = rings[r + 1] - 1;
      for (let j = 0; j < 14; j++) {
        const p0 = -90 + (360 / 28) * j + 1.6;
        const p1 = -90 + (360 / 28) * (j + 1) - 1.6;
        if (Math.cos(((p0 + p1) / 2) * RAD) < 0.12) continue;
        poly([at(t0, p0), at(t0, p1), at(t1, p1), at(t1, p0)], true, cof);
        const m = (t1 - t0) * 0.28;
        const n = (p1 - p0) * 0.24;
        poly([at(t0 + m, p0 + n), at(t0 + m, p1 - n), at(t1 - m * 0.6, p1 - n), at(t1 - m * 0.6, p0 + n)], true, cof);
      }
    }
    pen.line(cof, { w: 0.24, alpha: 0.85 });
    // the plain upper dome, ringed at the top of the coffers
    const plain = new Path2D();
    poly(arcPts(PX, PY, PR * Math.cos(52.5 * RAD), 0.01, Math.PI, TAU, 2), false, plain);
    pen.line(plain, { w: 0.2, alpha: 0.4 });

    // the sphere the building is made round: as high as it is wide
    const sphere = dashed(arcPts(PX, PY, PR, PR, 0, TAU, 120), 1.6, 1.1);
    pen.line(sphere, { w: 0.42, alpha: 0.95 });
    const axes = new Path2D();
    dashed([[PX - PR - 2, PY], [PX + PR + 2, PY]], 3.5, 1.2, axes);
    dashed([[PX, 18], [PX, G + 2]], 3.5, 1.2, axes);
    pen.line(axes, { w: 0.25, alpha: 0.8 });
    centre(pen, PX, PY, 2.8);
    // the eye's open light, a faint cone to the floor
    const beam = new Path2D();
    dashed([[PX - oc, inTop], [PX - oc - 4, G]], 1, 1.5, beam);
    dashed([[PX + oc, inTop], [PX + oc + 4, G]], 1, 1.5, beam);
    pen.line(beam, { w: 0.2, alpha: 0.5 });

    // ruled off: the width across the floor, the height to the eye
    dim(pen, [PX - PR, 98.6], [PX + PR, 98.6], [0, 1.6]);
    dim(pen, [143, G], [143, inTop], [2.5, 0]);
    const ext = new Path2D();
    seg(ext, PX + oc + 1, inTop, 145, inTop);
    pen.line(ext, { w: 0.2, alpha: 0.7 });
    // the scale bar, top left: thirty metres in tens
    const bar = new Path2D();
    for (let i = 0; i < 3; i++) poly([[6 + i * 15.2, 10], [6 + (i + 1) * 15.2, 10], [6 + (i + 1) * 15.2, 11.6], [6 + i * 15.2, 11.6]], true, bar);
    pen.line(bar, { w: 0.3 });
    const fill = new Path2D();
    for (let y = 10.3; y < 11.6; y += 0.4) seg(fill, 6, y, 21.2, y), seg(fill, 36.4, y, 51.6, y);
    pen.line(fill, { w: 0.2, alpha: 0.7 });
  },
};

/* ------------------------------------------------------------------ the pumpkin */

const pumpkin: KitArt = {
  id: 'hadrian-pumpkin',
  kind: 'building',
  h: 26,
  aspect: 1.3,
  anchor: [0.5, 0.96],
  poses: still,
  options: { sheet: [true, false] },
  about:
    "a ribbed 'pumpkin' dome over its drum, the kind Apollodorus mocked (Dio 69.4) and Hadrian built at Tibur: gores bulging between their ribs, a scalloped foot, a lantern; sheet adds the plan from above, ruled sizes and the centre lines of a drawing (false: the building alone)",
  draw(pen, o) {
    const sheet = o.v.sheet !== false;
    const G = 96;
    const cx = 65;
    const sy = 58; // the springing
    const rx = 36;
    const ry = 38;
    // the drum: an octagon's three near faces, a door, a cornice
    pen.part(poly([[cx - rx - 2, G], [cx + rx + 2, G], [cx + rx + 2, sy + 2], [cx - rx - 2, sy + 2]]), 'stone');
    const faces = new Path2D();
    seg(faces, cx - 15, G, cx - 15, sy + 2);
    seg(faces, cx + 15, G, cx + 15, sy + 2);
    seg(faces, cx - rx - 3, sy + 5, cx + rx + 3, sy + 5);
    pen.line(faces, { w: 0.35, alpha: 0.9 });
    const door = new Path2D();
    door.moveTo(cx - 6, G);
    door.lineTo(cx - 6, 80);
    door.arc(cx, 80, 6, Math.PI, TAU);
    door.lineTo(cx + 6, G);
    pen.part(door, 'stone');
    for (const x of [cx - 26, cx + 26]) {
      const w = new Path2D();
      w.moveTo(x - 3, 84);
      w.lineTo(x - 3, 74);
      w.arc(x, 74, 3, Math.PI, TAU);
      w.lineTo(x + 3, 84);
      w.closePath();
      pen.part(w, 'stone');
    }
    // the dome: gores between ribs, each bulging, the foot scalloped between rib feet
    const n = 8;
    const ribs: Pt[][] = [];
    for (let i = 0; i <= n; i++) {
      const ph = -90 + (180 * i) / n;
      ribs.push(Array.from({ length: 25 }, (_, k) => {
        const th = (90 * k) / 24;
        return [cx + rx * Math.cos(th * RAD) * Math.sin(ph * RAD), sy - ry * Math.sin(th * RAD)] as const;
      }));
    }
    const shell: Pt[] = [];
    for (let i = 0; i < n; i++) {
      const a = ribs[i][0];
      const b = ribs[i + 1][0];
      const mid = (a[0] + b[0]) / 2;
      const w = Math.abs(b[0] - a[0]);
      // the lobe's foot sags a little between ribs
      for (let k = 0; k <= 6; k++) {
        const t = k / 6;
        shell.push([a[0] + (b[0] - a[0]) * t, sy + Math.sin(t * Math.PI) * Math.min(3.2, w * 0.35)]);
      }
      void mid;
    }
    const outline = [...shell, ...arcPts(cx, sy, rx, ry, 0, -Math.PI, 40)];
    pen.part(poly(outline), 'stone');
    const ribLines = new Path2D();
    for (let i = 1; i < n; i++) poly(ribs[i], false, ribLines);
    pen.line(ribLines, { w: 0.45, alpha: 0.95 });
    // the swell of each gore, drawn as a line within it
    const swell = new Path2D();
    for (let i = 0; i < n; i++) {
      const ph = -90 + (180 * (i + 0.5)) / n;
      const c = Math.cos(ph * RAD);
      if (c < 0.25) continue;
      const pts = Array.from({ length: 18 }, (_, k) => {
        const th = 6 + (70 * k) / 17;
        const bulge = Math.sin((th / 76) * Math.PI) * 1.6 * Math.sign(ph || 1);
        return [cx + rx * Math.cos(th * RAD) * Math.sin(ph * RAD) + bulge, sy - ry * Math.sin(th * RAD)] as const;
      });
      poly(pts, false, swell);
    }
    pen.line(swell, { w: 0.2, alpha: 0.55 });
    // the lantern on the crown
    pen.part(poly([[cx - 4, sy - ry + 1.5], [cx + 4, sy - ry + 1.5], [cx + 3.4, sy - ry - 5], [cx - 3.4, sy - ry - 5]]), 'stone');
    pen.part(poly([[cx - 4.6, sy - ry - 5], [cx + 4.6, sy - ry - 5], [cx, sy - ry - 9]]), 'stone');
    if (!sheet) return;
    // the plan from above, a flower of gores, top left
    const pc: Pt = [17, 19];
    const plan = new Path2D();
    const lobes = 16;
    const rim: Pt[] = [];
    for (let k = 0; k <= lobes * 8; k++) {
      const a = (k / (lobes * 8)) * TAU;
      const r = 12 + 1.1 * Math.abs(Math.sin((a * lobes) / 2));
      rim.push([pc[0] + Math.cos(a) * r, pc[1] + Math.sin(a) * r]);
    }
    poly(rim, true, plan);
    for (let k = 0; k < lobes; k++) {
      const a = (k / lobes) * TAU;
      seg(plan, pc[0] + Math.cos(a) * 2.6, pc[1] + Math.sin(a) * 2.6, pc[0] + Math.cos(a) * 12, pc[1] + Math.sin(a) * 12);
    }
    circle(pc[0], pc[1], 2.6, plan);
    pen.line(plan, { w: 0.35, alpha: 0.95 });
    centre(pen, pc[0], pc[1], 15);
    // the centre line and the sizes
    const ax = new Path2D();
    dashed([[cx, 8], [cx, G + 2]], 3.5, 1.2, ax);
    pen.line(ax, { w: 0.25, alpha: 0.8 });
    dim(pen, [cx - rx, 98.8], [cx + rx, 98.8], [0, 1.6]);
    dim(pen, [cx + rx + 9, sy], [cx + rx + 9, sy - ry], [2.5, 0]);
    centre(pen, cx, sy, 3);
  },
};

/* ------------------------------------------------------------------ the goddess too tall */

/** a goddess on her throne seen face on, as a cult statue sits in its apse */
function seated(pen: Pen, x: number, foot: number, s: number): void {
  const S = (dx: number, dy: number): Pt => [x + dx * s, foot - dy * s];
  const curve = (pts: readonly Pt[], p = new Path2D()) => {
    p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i + 2 < pts.length + 1; i += 3) p.bezierCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i + 2][0], pts[i + 2][1]);
    return p;
  };
  // the throne's high back, rounded at the top, and its arms
  const back = new Path2D();
  back.moveTo(...S(-14, 9));
  back.lineTo(...S(-14, 33));
  back.bezierCurveTo(...S(-14, 41), ...S(14, 41), ...S(14, 33));
  back.lineTo(...S(14, 9));
  back.closePath();
  pen.part(back, 'marble');
  for (const k of [-1, 1]) {
    pen.part(poly([S(k * 12.5, 17.5), S(k * 19, 17.5), S(k * 19, 0), S(k * 12.5, 0)]), 'marble');
    pen.part(poly([S(k * 12, 19), S(k * 19.6, 19), S(k * 19.6, 17.5), S(k * 12, 17.5)]), 'marble');
  }
  // a footstool, and her feet on it
  pen.part(poly([S(-12, 1.6), S(12, 1.6), S(12, -0.6), S(-12, -0.6)]), 'marble');
  // the robe from the knees to the feet, its hem curving
  pen.part(curve([S(-11, 18), S(-12.5, 10), S(-13.4, 5), S(-13, 1.4), S(-4, 2.6), S(4, 2.6), S(13, 1.4), S(13.4, 5), S(12.5, 10), S(11, 18)]), 'marble');
  for (const k of [-1, 1]) pen.part(circle(S(k * 4.6, 1.6)[0], S(k * 4.6, 1.6)[1], 1.6 * s), 'marble');
  // the lap, the mantle drawn across it
  pen.part(curve([S(-12, 21.5), S(-12.5, 17), S(-11, 15.5), S(0, 16.4), S(8, 16.8), S(11.5, 15.5), S(12, 18.5), S(12.4, 21), S(6, 22.5), S(0, 22)]), 'marble');
  // the body under the chiton, the shoulders sloping
  pen.part(curve([S(-8.4, 21.5), S(-9.6, 27), S(-10, 32), S(-9.4, 35), S(-4, 36.6), S(4, 36.6), S(9.4, 35), S(10, 32), S(9.6, 27), S(8.4, 21.5)]), 'marble');
  // the mantle over her left shoulder, falling across to her right hip
  pen.part(curve([S(-10, 34.5), S(-6, 30), S(2, 24), S(9.4, 21.8), S(10.6, 24), S(4, 28), S(-2, 33.6), S(-6.4, 36.4), S(-9, 36.2), S(-10, 34.5)]), 'marble');
  // the neck, the face, the hair falling to the shoulders, the diadem
  pen.part(poly([S(-1.7, 36), S(1.7, 36), S(1.6, 38.6), S(-1.6, 38.6)]), 'marble');
  for (const k of [-1, 1]) pen.part(curve([S(k * 3.2, 43), S(k * 4.6, 40), S(k * 4.4, 37), S(k * 5.6, 35.4), S(k * 4, 35.8), S(k * 3, 38), S(k * 2.6, 41)]), 'hair');
  pen.part(circle(x, foot - 41.6 * s, 3.5 * s), 'marble');
  const hair = new Path2D();
  hair.moveTo(...S(-3.5, 42.4));
  hair.bezierCurveTo(...S(-3.4, 46.6), ...S(3.4, 46.6), ...S(3.5, 42.4));
  hair.bezierCurveTo(...S(2, 44), ...S(0.4, 44.2), ...S(0, 43.4));
  hair.bezierCurveTo(...S(-0.4, 44.2), ...S(-2, 44), ...S(-3.5, 42.4));
  pen.part(hair, 'hair');
  const crown = new Path2D();
  crown.moveTo(...S(-4.2, 44.6));
  crown.bezierCurveTo(...S(-2.6, 49.6), ...S(2.6, 49.6), ...S(4.2, 44.6));
  crown.bezierCurveTo(...S(2.4, 46.8), ...S(-2.4, 46.8), ...S(-4.2, 44.6));
  pen.part(crown, 'gold');
  // her right arm raised to the sceptre; the left resting in her lap
  pen.part(band([S(9.4, 34), S(13.6, 28.4), S(15.6, 32.6)], 2.6 * s), 'marble');
  pen.part(band([S(-9.4, 33.6), S(-11.6, 26), S(-6, 20.6)], 2.6 * s), 'marble');
  const st = new Path2D();
  seg(st, ...S(16, 50), ...S(16, 0));
  pen.line(st, { w: 0.9 });
  pen.part(circle(S(16, 51.2)[0], S(16, 51.2)[1], 1.4 * s), 'gold');
  pen.part(circle(S(15.8, 32.4)[0], S(15.8, 32.4)[1], 1.5 * s), 'marble');
  // folds: the robe's long ones, the mantle's curves, the chiton at the breast
  const folds = new Path2D();
  for (const k of [-8, -4.5, -1, 2.5, 6, 9]) curve([S(k, 16.5), S(k * 1.04, 11), S(k * 1.1, 7), S(k * 1.12, 3)], folds);
  for (const k of [0, 1, 2]) curve([S(-8 + k * 1.6, 33 - k * 0.4), S(-3 + k * 2, 28 - k * 1.2), S(2 + k * 2, 25 - k), S(7 + k * 0.8, 23 - k * 0.4)], folds);
  curve([S(-5, 34), S(-2, 31.6), S(2, 31.6), S(5, 34)], folds);
  for (const k of [-8, -3, 3, 8]) curve([S(k, 20.5), S(k * 0.9, 19), S(k * 0.95, 18), S(k, 16.8)], folds);
  pen.line(folds, { w: 0.24, alpha: 0.7 });
}

/** the same goddess standing, as dashes: what she would need to get up and go out */
function standing(x: number, foot: number, s: number, p: Path2D): void {
  const S = (dx: number, dy: number): Pt => [x + dx * s, foot - dy * s];
  const body: Pt[] = [S(-12, 0), S(-9, 30), S(-10, 52), S(-8, 60), S(-2.2, 62), S(-1.8, 64.5), S(1.8, 64.5), S(2.2, 62), S(8, 60), S(10, 52), S(9, 30), S(12, 0)];
  dashed([...body, S(-12, 0)], 1.4, 1.0, p);
  dashed(arcPts(x, foot - 69 * s, 4 * s, 4.4 * s, 0, TAU, 24), 1.2, 0.9, p);
  dashed([S(-4.2, 72.6), S(4.2, 72.6), S(3, 75.8), S(-3, 75.8), S(-4.2, 72.6)], 1, 0.8, p);
  dashed([S(10, 58), S(15.5, 50), S(16.5, 51.5), S(11.4, 60)], 1, 0.8, p);
  dashed([S(16, 76), S(16, 0)], 1.6, 1.1, p);
}

const temple: KitArt = {
  id: 'hadrian-temple',
  kind: 'building',
  h: 30,
  aspect: 1.25,
  anchor: [0.5, 0.95],
  poses: still,
  options: { ghost: [true, false] },
  about:
    "the temple of Venus and Rome drawn in section across a cella (Dio 69.4): the cut walls hatched, the vault and the roof, the apse at the back and in it the goddess on her throne, filling it; ghost dashes her in standing, her head through the roof, with the overshoot ruled off",
  draw(pen, o) {
    const G = 95;
    const L = 22;
    const R = 103;
    const cx = (L + R) / 2;
    // the podium and its steps
    pen.part(poly([[4, G + 4], [121, G + 4], [121, G], [4, G]]), 'stone');
    const steps = new Path2D();
    for (let i = 1; i < 3; i++) seg(steps, 4, G + i * 1.3, 121, G + i * 1.3);
    pen.line(steps, { w: 0.25, alpha: 0.7 });
    // the apse at the back, in elevation: its half-dome coffered, its curve
    const sp = 66;
    const ar = 23;
    const apse = new Path2D();
    apse.moveTo(cx - ar, G);
    apse.lineTo(cx - ar, sp);
    apse.arc(cx, sp, ar, Math.PI, TAU);
    apse.lineTo(cx + ar, G);
    pen.part(apse, 'stone');
    const coffers = new Path2D();
    for (const r of [ar * 0.78, ar * 0.56]) poly(arcPts(cx, sp, r, r, Math.PI, TAU, 24), false, coffers);
    for (let k = 1; k < 8; k++) {
      const a = Math.PI + (k / 8) * Math.PI;
      seg(coffers, cx + Math.cos(a) * ar * 0.56, sp + Math.sin(a) * ar * 0.56, cx + Math.cos(a) * ar, sp + Math.sin(a) * ar);
    }
    pen.line(coffers, { w: 0.25, alpha: 0.75 });
    // the cut walls and the vault over the cella, hatched; the roof above
    const vaultTop = 38;
    const wallTop = 52;
    const thick = 6;
    const sag = (x: number) => {
      // a segmental vault: a circle through both wall heads and the crown
      const half = (R - L) / 2;
      const rise = wallTop - vaultTop;
      const rad = (half * half + rise * rise) / (2 * rise);
      const yc = vaultTop + rad;
      return yc - Math.sqrt(Math.max(0, rad * rad - (x - cx) * (x - cx)));
    };
    const inner: Pt[] = Array.from({ length: 41 }, (_, i) => {
      const x = L + ((R - L) * i) / 40;
      return [x, sag(x)] as const;
    });
    const wallsVault: Pt[] = [[L - thick, G], [L - thick, wallTop - 4], [cx, vaultTop - 6.5], [R + thick, wallTop - 4], [R + thick, G], [R, G], ...[...inner].reverse(), [L, G]];
    cut(pen, poly(wallsVault), 1.5, [0, 20, 125, 100]);
    // the timber roof over the vault: rafters to the ridge, tiles along it
    const roof = poly([[L - thick - 4, wallTop - 4], [cx, 22], [R + thick + 4, wallTop - 4], [R + thick + 4, wallTop - 6.4], [cx, 24.4], [L - thick - 4, wallTop - 6.4]]);
    pen.part(roof, 'wood');
    const truss = new Path2D();
    seg(truss, L - thick, wallTop - 6.4, R + thick, wallTop - 6.4);
    seg(truss, cx, 24.4, cx, vaultTop - 6.5);
    for (const k of [-1, 1]) seg(truss, cx + k * 22, 37.2, cx + k * 4, 26.4);
    pen.line(truss, { w: 0.35, alpha: 0.85 });
    // the goddess, seated, her head just under the apse's crown
    const foot = G - 6;
    pen.part(poly([[cx - 21, G], [cx + 21, G], [cx + 21, foot], [cx - 21, foot]]), 'marble');
    seated(pen, cx, foot, 0.98);
    if (o.v.ghost === false) return;
    // standing, she goes through the vault and the roof
    const g = new Path2D();
    standing(cx, foot, 0.98, g);
    pen.line(g, { w: 0.5, alpha: 1 });
    // the overshoot ruled off, from the vault's crown to the top of her head
    const head = foot - 75.8 * 0.98;
    dim(pen, [cx + 26, vaultTop], [cx + 26, head], [3, 0]);
    const ext = new Path2D();
    seg(ext, cx + 4, head, cx + 29, head);
    seg(ext, cx + 8, vaultTop, cx + 29, vaultTop);
    pen.line(ext, { w: 0.2, alpha: 0.7 });
  },
};

/* ------------------------------------------------------------------ the Wall's plan, in your hands */

/**
 * a hand holding the sheet's lower corner: the sleeve from below the frame, the back of the hand
 * over the edge, the thumb laid along the paper
 */
function fist(pen: Pen, x: number, y: number, s: number, side: 1 | -1): void {
  const S = (dx: number, dy: number): Pt => [x + dx * s * side, y + dy * s];
  const sleeve = new Path2D();
  sleeve.moveTo(...S(-13, 22));
  sleeve.bezierCurveTo(...S(-12, 12), ...S(-9, 6), ...S(-6, 3));
  sleeve.lineTo(...S(4, 6));
  sleeve.bezierCurveTo(...S(3, 12), ...S(4, 18), ...S(8, 22));
  sleeve.closePath();
  pen.part(sleeve, 'cloth2');
  const cuff = new Path2D();
  cuff.moveTo(...S(-7.4, 5.6));
  cuff.bezierCurveTo(...S(-4, 7.4), ...S(0, 8.4), ...S(3.6, 8.4));
  pen.line(cuff, { w: 0.4, alpha: 0.8 });
  // the back of the hand, the knuckles turned toward the paper
  const back = new Path2D();
  back.moveTo(...S(-6, 3.4));
  back.bezierCurveTo(...S(-8, -2), ...S(-5, -8), ...S(0, -9));
  back.bezierCurveTo(...S(4.4, -9.6), ...S(7.6, -7), ...S(7.4, -3));
  back.bezierCurveTo(...S(7.2, 1), ...S(5.4, 4.4), ...S(3.6, 6));
  back.closePath();
  pen.part(back, 'skin');
  // the thumb along the sheet, its nail
  const thumb = band([S(3.4, -6), S(8, -8.6), S(12.4, -9.6)], 3.4 * s);
  pen.part(thumb, 'skin');
  const nail = new Path2D();
  nail.moveTo(...S(10.4, -10.4));
  nail.bezierCurveTo(...S(11.6, -10.9), ...S(12.8, -10.6), ...S(13.2, -9.8));
  const k = new Path2D();
  for (let i = 0; i < 3; i++) {
    k.moveTo(...S(-4 + i * 3.2, -7.6 + i * 0.4));
    k.bezierCurveTo(...S(-3.4 + i * 3.2, -6.2 + i * 0.4), ...S(-3.2 + i * 3.2, -5.4), ...S(-3.6 + i * 3.2, -4.4));
  }
  pen.line(nail, { w: 0.35, alpha: 0.8 });
  pen.line(k, { w: 0.35, alpha: 0.6 });
}

const holdPlan: KitArt = {
  id: 'hadrian-hold-plan',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: still,
  about:
    "first person on the crags: the Wall's plan held open in both hands below the view, the line of the Wall along the contours with a milecastle every mile and two turrets between, the ditch in front of it and the vallum behind, a north point",
  draw(pen) {
    const W = 178;
    // the sheet, tipped away from you
    const tl: Pt = [32, 60];
    const tr: Pt = [W - 32, 60];
    const br: Pt = [W - 10, 106];
    const bl: Pt = [10, 106];
    const sheet = poly([tl, tr, br, bl]);
    pen.part(sheet, 'pale');
    // a point on the sheet: u across 0 to 1, v down 0 to 1, in its perspective
    const on = (u: number, v: number): Pt => {
      const top: Pt = [tl[0] + (tr[0] - tl[0]) * u, tl[1]];
      const bot: Pt = [bl[0] + (br[0] - bl[0]) * u, bl[1]];
      const vv = v * v * 0.35 + v * 0.65;
      return [top[0] + (bot[0] - top[0]) * vv, top[1] + (bot[1] - top[1]) * vv];
    };
    const line = (v0: number, amp: number, f: number): Pt[] => Array.from({ length: 61 }, (_, i) => on(0.04 + (0.92 * i) / 60, v0 + amp * Math.sin(i * f + 0.8) + amp * 0.5 * Math.sin(i * f * 2.3)));
    pen.ctx.save();
    pen.ctx.clip(sheet);
    // the contours of the crags
    const contours = new Path2D();
    for (const [v, a, f] of [[0.12, 0.03, 0.21], [0.2, 0.04, 0.17], [0.58, 0.03, 0.15], [0.68, 0.025, 0.19]] as const) poly(line(v, a, f), false, contours);
    pen.line(contours, { w: 0.25, alpha: 0.5 });
    // the ditch in front, dashed
    pen.line(dashed(line(0.3, 0.035, 0.14), 1.8, 1.2), { w: 0.4, alpha: 0.9 });
    // the Wall itself, a double line, and the vallum behind it
    const wall = line(0.4, 0.035, 0.14);
    pen.line(poly(wall, false), { w: 0.9 });
    pen.line(poly(line(0.415, 0.035, 0.14), false), { w: 0.4, alpha: 0.9 });
    const vallum = new Path2D();
    poly(line(0.52, 0.025, 0.12), false, vallum);
    poly(line(0.545, 0.025, 0.12), false, vallum);
    pen.line(vallum, { w: 0.35, alpha: 0.75 });
    // a milecastle every mile, two turrets between
    for (let i = 3; i < 60; i += 9) {
      const [x, y] = wall[i];
      const s = 1.2 + (y - 60) * 0.03;
      pen.part(poly([[x - 1.8 * s, y], [x + 1.8 * s, y], [x + 1.8 * s, y + 2.6 * s], [x - 1.8 * s, y + 2.6 * s]]), 'stone');
      for (const k of [3, 6]) {
        const t = wall[Math.min(60, i + k)];
        pen.part(circle(t[0], t[1] + 0.5, 0.55 * s), 'stone');
      }
    }
    // a north point in the corner
    const [nx, ny] = on(0.9, 0.2);
    const north = new Path2D();
    poly([[nx, ny - 5], [nx + 1.6, ny + 1], [nx, ny - 0.4], [nx - 1.6, ny + 1]], true, north);
    pen.part(north, 'pale');
    pen.line(north, { w: 0.4 });
    pen.ctx.restore();
    pen.line(sheet, { w: 0.6 });
    fist(pen, 22, 86, 1.3, 1);
    fist(pen, W - 22, 86, 1.3, -1);
  },
};

/* ------------------------------------------------------------------ the tomb that became a castle */

const castle: KitArt = {
  id: 'hadrian-castle',
  kind: 'building',
  h: 52,
  aspect: 1.4,
  anchor: [0.5, 0.97],
  poses: still,
  about:
    "Castel Sant'Angelo, Hadrian's tomb as the popes made it: the square base wrapped in angled bastions, the great drum crenellated, the papal rooms with their loggia on top and the bronze angel sheathing his sword over all",
  draw(pen) {
    const G = 97;
    const cx = 70;
    // the bastions at the corners and the walls between, battlemented
    const merlons = (x0: number, x1: number, y: number, p: Path2D) => {
      for (let x = x0; x < x1 - 1.6; x += 3.2) p.rect(x, y - 2, 1.8, 2);
    };
    const base = new Path2D();
    base.rect(14, 80, 112, G - 80);
    merlons(14, 126, 80, base);
    pen.part(base, 'stone');
    for (const side of [-1, 1]) {
      const x = cx + side * 58;
      const b = new Path2D();
      b.moveTo(x - 12, G);
      b.lineTo(x + 12, G);
      b.lineTo(x + 10, 84);
      b.lineTo(x + 10, 76);
      b.lineTo(x - 10, 76);
      b.lineTo(x - 10, 84);
      b.closePath();
      merlons(x - 10, x + 10, 76, b);
      pen.part(b, 'stone');
      const sc = new Path2D();
      seg(sc, x - 10, 84, x + 10, 84);
      pen.line(sc, { w: 0.3, alpha: 0.8 });
    }
    const courses = new Path2D();
    for (let y = 84; y < G; y += 3) seg(courses, 22, y, 118, y);
    pen.line(courses, { w: 0.2, alpha: 0.5 });
    // the great drum: its courses curve with it, and the shading thickens toward its edges
    const drum = new Path2D();
    drum.rect(cx - 38, 46, 76, 34);
    merlons(cx - 38, cx + 38, 46, drum);
    pen.part(drum, 'stone');
    const d = new Path2D();
    for (let y = 50; y < 80; y += 3) {
      d.moveTo(cx - 38, y);
      d.quadraticCurveTo(cx, y + 2.2, cx + 38, y);
    }
    for (const k of [-0.62, -0.25, 0.25, 0.62]) d.rect(cx + k * 38 - 0.9, 58, 1.8, 5);
    pen.line(d, { w: 0.22, alpha: 0.6 });
    const round = new Path2D();
    for (const k of [0.66, 0.8, 0.9, 0.96]) for (const side of [-1, 1]) seg(round, cx + side * k * 38, 46.5, cx + side * k * 38, 79.5);
    pen.line(round, { w: 0.25, alpha: 0.55 });
    // the papal rooms on top, a loggia of arches
    pen.part(poly([[cx - 20, 46], [cx + 20, 46], [cx + 20, 29], [cx - 20, 29]]), 'stone');
    pen.part(poly([[cx - 22, 29], [cx + 22, 29], [cx + 18, 25], [cx - 18, 25]]), 'stone');
    const loggia = new Path2D();
    for (let i = 0; i < 5; i++) {
      const x = cx - 15 + i * 7.5;
      loggia.moveTo(x - 2.4, 44);
      loggia.lineTo(x - 2.4, 37);
      loggia.arc(x, 37, 2.4, Math.PI, TAU);
      loggia.lineTo(x + 2.4, 44);
    }
    pen.line(loggia, { w: 0.35, alpha: 0.9 });
    // the angel on his pedestal, wings raised, sheathing his sword
    pen.part(poly([[cx - 3.4, 25], [cx + 3.4, 25], [cx + 2.8, 21.5], [cx - 2.8, 21.5]]), 'stone');
    for (const side of [-1, 1]) {
      const w = new Path2D();
      w.moveTo(cx + side * 1.4, 13.6);
      w.bezierCurveTo(cx + side * 4, 8, cx + side * 6, 3.4, cx + side * 9.6, 1.2);
      w.bezierCurveTo(cx + side * 9.4, 5, cx + side * 8.6, 8.6, cx + side * 6.6, 11.4);
      w.bezierCurveTo(cx + side * 5.6, 13.4, cx + side * 3.8, 15.2, cx + side * 1.8, 16.4);
      w.closePath();
      pen.part(w, 'metal');
      const f = new Path2D();
      for (let i = 1; i < 4; i++) seg(f, cx + side * (2 + i * 1.6), 13.6 - i * 1.6, cx + side * (3.6 + i * 1.9), 6.6 - i * 1.6);
      pen.line(f, { w: 0.25, alpha: 0.7 });
    }
    const robe = new Path2D();
    robe.moveTo(cx - 1.8, 12.6);
    robe.bezierCurveTo(cx - 2.6, 16, cx - 3.4, 19, cx - 3.6, 21.5);
    robe.lineTo(cx + 3.6, 21.5);
    robe.bezierCurveTo(cx + 3.4, 19, cx + 2.6, 16, cx + 1.8, 12.6);
    robe.closePath();
    pen.part(robe, 'metal');
    pen.part(circle(cx, 10.8, 1.5), 'metal');
    const sword = new Path2D();
    seg(sword, cx + 1.6, 14.4, cx + 5.8, 19.6);
    seg(sword, cx + 1.2, 15.6, cx + 2.6, 14);
    pen.line(sword, { w: 0.55 });
  },
};

/* ------------------------------------------------------------------ the new star */

const star: KitArt = {
  id: 'hadrian-star',
  kind: 'emblem',
  h: 1,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: still,
  about:
    "the new star Hadrian saw after Antinous drowned and was glad to be told was the young man's soul (Dio 69.11.4), set out as a draughtsman would: eight rays, four long and four short, round a small disc, inside a dashed circle with its centre lines",
  draw(pen) {
    const c = 50;
    const rays: Pt[] = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU - Math.PI / 2;
      const r = i % 2 === 1 ? 7 : i % 4 === 0 ? 44 : 24;
      rays.push([c + Math.cos(a) * r, c + Math.sin(a) * r]);
    }
    pen.part(poly(rays), 'pale');
    const spokes = new Path2D();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU - Math.PI / 2;
      seg(spokes, c, c, c + Math.cos(a) * (i % 2 ? 22 : 42), c + Math.sin(a) * (i % 2 ? 22 : 42));
    }
    pen.line(spokes, { w: 0.5, alpha: 0.8 });
    pen.part(circle(c, c, 4.5), 'pale');
    pen.line(dashed(arcPts(c, c, 30, 30, 0, TAU, 64), 2.6, 1.8), { w: 0.45, alpha: 0.75 });
    pen.glow(c, c, 18, pen.colour('fire'), 0.35);
  },
};

/* ------------------------------------------------------------------ the Canopus */

const canopus: KitArt = {
  id: 'hadrian-canopus',
  kind: 'building',
  h: 9,
  aspect: 2.6,
  anchor: [0.5, 0.96],
  poses: still,
  about:
    "the Canopus at Hadrian's villa, named for a canal town of the Nile delta (Historia Augusta, Hadrian 26.5): its long pool, and at the end the colonnade whose entablature runs flat over one bay and springs into an arch over the next, statues between the columns and a stone crocodile at the water's edge",
  draw(pen) {
    const G = 96;
    const top = 47;
    const n = 9;
    const x0 = 22;
    const x1 = 238;
    const step = (x1 - x0) / (n - 1);
    // the pool, its rim and a few ripples
    pen.part(poly([[4, G], [256, G], [256, 88], [4, 88]]), 'water');
    const rip = new Path2D();
    for (const [y, a] of [[91, 0], [93.6, 1]] as const) for (let x = 10 + a * 8; x < 250; x += 16) seg(rip, x, y, x + 7, y);
    pen.line(rip, { w: 0.3, alpha: 0.6 });
    // the colonnade: columns on the rim, the entablature flat and arched by turns
    const ent = new Path2D();
    for (let i = 0; i < n - 1; i++) {
      const a = x0 + i * step;
      const b = a + step;
      if (i % 2 === 1) {
        const r = step / 2;
        ent.moveTo(a, top);
        ent.arc(a + r, top, r, Math.PI, TAU);
        ent.lineTo(b, top - 5);
        ent.arc(a + r, top - 5, r + 5, TAU, Math.PI, true);
        ent.closePath();
      } else {
        ent.rect(a, top - 5, step, 5);
      }
    }
    pen.part(ent, 'marble');
    const mould = new Path2D();
    for (let i = 0; i < n - 1; i++) {
      const a = x0 + i * step;
      if (i % 2 === 1) poly(arcPts(a + step / 2, top, step / 2 + 2.5, step / 2 + 2.5, Math.PI, TAU, 16), false, mould);
      else seg(mould, a, top - 2.5, a + step, top - 2.5);
    }
    pen.line(mould, { w: 0.25, alpha: 0.7 });
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step;
      pen.part(poly([[x - 1.6, 88], [x + 1.6, 88], [x + 1.3, top + 4], [x - 1.3, top + 4]]), 'marble');
      pen.part(poly([[x - 2.6, top + 4], [x + 2.6, top + 4], [x + 2.6, top], [x - 2.6, top]]), 'marble');
      pen.part(poly([[x - 2.4, 88], [x + 2.4, 88], [x + 2.4, 86.4], [x - 2.4, 86.4]]), 'marble');
    }
    // statues between the columns on their little bases, as copies stand there now
    for (let i = 0; i < n - 1; i++) {
      if (i % 2 === 1) continue;
      const x = x0 + (i + 0.5) * step;
      pen.part(poly([[x - 3, 88], [x + 3, 88], [x + 3, 84], [x - 3, 84]]), 'stone');
      const body = new Path2D();
      body.moveTo(x - 3.2, 84);
      body.bezierCurveTo(x - 3, 74, x - 3.4, 66, x - 2.4, 62);
      body.lineTo(x + 2.4, 62);
      body.bezierCurveTo(x + 3.4, 66, x + 3, 74, x + 3.2, 84);
      body.closePath();
      pen.part(body, 'marble');
      pen.part(circle(x, 59.4, 2.4), 'marble');
      const f = new Path2D();
      for (const k of [-1.4, 0, 1.4]) seg(f, x + k, 66, x + k * 1.3, 83);
      pen.line(f, { w: 0.22, alpha: 0.6 });
    }
    // the crocodile, for the Nile, basking at the pool's near end
    const croc = new Path2D();
    croc.moveTo(30, 90.4);
    croc.bezierCurveTo(36, 88.6, 46, 88.2, 56, 88.8);
    croc.bezierCurveTo(62, 89.2, 68, 89.6, 74, 90.6);
    croc.bezierCurveTo(66, 91.4, 58, 91.6, 50, 91.4);
    croc.bezierCurveTo(42, 91.6, 36, 91.6, 30, 90.4);
    croc.closePath();
    pen.part(croc, 'stone');
    const legs = new Path2D();
    for (const x of [40, 52]) {
      seg(legs, x, 91.2, x - 2.2, 93.4);
      seg(legs, x + 1.6, 91.2, x + 3.2, 93.2);
    }
    for (let x = 36; x < 62; x += 3) seg(legs, x, 88.9, x + 1.2, 88.1);
    pen.line(legs, { w: 0.35, alpha: 0.85 });
  },
};

/* ------------------------------------------------------------------ the compass */

const compass: KitArt = {
  id: 'hadrian-compass',
  kind: 'prop',
  h: 12.4,
  aspect: 1,
  // the needle's point: turned about it, the pen's point draws a circle four fifths of the box across
  anchor: [0.1, 0.96],
  poses: still,
  about:
    "an architect's bronze compass laid flat on the sheet, its needle at the anchor and its pen leg's point four fifths of the box away to the right: turn it about the needle and the pen draws a circle (the Pantheon's sphere)",
  draw(pen) {
    const needle: Pt = [10, 96];
    const nib: Pt = [90, 96];
    const hinge: Pt = [50, 14];
    // the two legs from the hinge, tapering to their points
    const leg = (a: Pt, b: Pt, wTop: number, wEnd: number): Path2D => {
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l;
      const ny = dx / l;
      return poly([
        [a[0] + nx * wTop, a[1] + ny * wTop],
        [b[0] + nx * wEnd, b[1] + ny * wEnd],
        [b[0] - nx * wEnd, b[1] - ny * wEnd],
        [a[0] - nx * wTop, a[1] - ny * wTop],
      ]);
    };
    pen.part(leg(hinge, [needle[0] + 3, needle[1] - 10], 3.2, 1.6), 'metal');
    pen.part(leg([needle[0] + 3, needle[1] - 10], needle, 0.9, 0.15), 'metal');
    pen.part(leg(hinge, [nib[0] - 4, nib[1] - 12], 3.2, 1.8), 'metal');
    // the pen leg's holder and nib
    pen.part(leg([nib[0] - 4, nib[1] - 12], [nib[0] - 1, nib[1] - 3], 2.2, 1.4), 'metal');
    pen.part(poly([[nib[0] - 2.4, nib[1] - 3.4], [nib[0] + 0.4, nib[1] - 2.6], nib]), 'dark');
    // the hinge, its screw and the handle above it
    pen.part(circle(hinge[0], hinge[1], 5.4), 'metal');
    pen.part(circle(hinge[0], hinge[1], 1.6), 'dark');
    pen.part(poly([[hinge[0] - 1.6, hinge[1] - 5], [hinge[0] + 1.6, hinge[1] - 5], [hinge[0] + 1.2, hinge[1] - 13], [hinge[0] - 1.2, hinge[1] - 13]]), 'metal');
    pen.part(circle(hinge[0], hinge[1] - 13.6, 2), 'metal');
    // the cross bar that sets the spread
    const bar = new Path2D();
    seg(bar, 31, 54, 69, 52);
    pen.line(bar, { w: 0.7 });
  },
};

/* ------------------------------------------------------------------ the last sheet, by lamplight */

// the kit's hold-pen, redrawn for a line look: its lamp is a filled shape under a wide glow, which
// blueprint shows as a pale blot. here the lamp is drawn in outline, and the sheet carries five
// short lines, as the poem has
const holdPen: KitArt = {
  id: 'hadrian-hold-pen',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { write: 8, still: 1 },
  about: 'first person at night: your hand writing five short lines on a sheet, a small oil lamp beside it drawn in outline, its flame trembling',
  draw(pen, o) {
    const ph = o.frames > 0 ? o.frame / o.frames : 0;
    const writing = o.pose === 'write';
    // the sheet in perspective
    const sheet = poly([[24, 100], [44, 46], [140, 46], [164, 100]]);
    pen.part(sheet, 'pale');
    pen.line(sheet, { w: 0.6, alpha: 0.6 });
    // five short lines: four written, the fifth under the pen
    const left = (y: number) => 46 - (y - 46) * 0.37 + 8;
    const ends = [0.62, 0.55, 0.6, 0.66, 0.5];
    const rowY = (i: number) => 53 + i * 6.6;
    const width = (y: number) => 138 + (y - 46) * 0.44 - 6 - left(y);
    const writ = new Path2D();
    const done = 4;
    for (let i = 0; i <= done; i++) {
      const y = rowY(i);
      const x0 = left(y);
      const x1 = x0 + width(y) * (i < done ? ends[i] : ends[i] * (writing ? 0.3 + ph * 0.7 : 0.7));
      // words as runs of short strokes, a gap between words
      let x = x0;
      let n = 0;
      while (x < x1 - 2) {
        const len = 2.4 + ((i * 7 + n * 5) % 4) * 0.8;
        seg(writ, x, y, Math.min(x1, x + len), y - 0.5);
        x += len + (n % 3 === 2 ? 3.2 : 1.4);
        n++;
      }
    }
    pen.line(writ, { w: 0.75, alpha: 0.85 });
    // the lamp at the left, in outline: its round body, the nozzle and the handle ring
    const lamp = new Path2D();
    lamp.moveTo(9, 66);
    lamp.bezierCurveTo(7, 60, 14, 56.5, 21, 57);
    lamp.bezierCurveTo(26, 57.4, 30, 58.4, 33, 59);
    lamp.bezierCurveTo(35.4, 59.4, 35.4, 61.6, 33, 62);
    lamp.bezierCurveTo(29, 62.8, 27, 64.6, 24, 67);
    lamp.bezierCurveTo(19, 69.4, 11, 69, 9, 66);
    lamp.closePath();
    pen.part(lamp, 'stone');
    pen.line(lamp, { w: 0.5, alpha: 0.9 });
    const top = new Path2D();
    top.moveTo(13, 59.6);
    top.bezierCurveTo(17, 58.6, 22, 58.6, 25, 59.8);
    circle(19, 59.3, 1.3, top);
    pen.line(top, { w: 0.35, alpha: 0.75 });
    const ring = new Path2D();
    ring.moveTo(9.4, 61.6);
    ring.bezierCurveTo(5, 60.6, 4.6, 66, 9.2, 65.4);
    pen.line(ring, { w: 0.45, alpha: 0.85 });
    // the flame at the nozzle, trembling, with only a small glow so the sheet stays clear
    const sway = Math.sin(ph * Math.PI * 6) * 0.9;
    const flame = new Path2D();
    flame.moveTo(31.4, 59.2);
    flame.bezierCurveTo(29.6, 56.4, 31.6 + sway * 0.5, 53.8, 32.6 + sway, 50.6);
    flame.bezierCurveTo(33.8 + sway * 0.5, 53.8, 35, 56.6, 33.2, 59.2);
    flame.closePath();
    pen.part(flame, 'fire');
    pen.line(flame, { w: 0.35, alpha: 0.9 });
    pen.glow(32.4, 55, 11, pen.colour('fire'), 0.18);
    // the reed pen on the fifth line
    const y = rowY(done);
    const nibX = left(y) + width(y) * ends[done] * (writing ? 0.3 + ph * 0.7 : 0.7);
    const nib: P = [nibX, y - 1 + (writing ? Math.sin(ph * Math.PI * 16) * 0.8 : 0)];
    const penTop: P = [nib[0] + 20, nib[1] - 30];
    pen.part(strip([nib, penTop], [1.2, 2]), 'wood');
    // the hand from the right, as the kit's pen draws it: wrist and sleeve, the fingers pinched
    // round the pen, the thumb
    const H = (x: number, yy: number): P => [nib[0] + x, nib[1] + yy];
    pen.part(strip([H(24, 14), H(46, 104 - nib[1])], [16, 22], undefined, false), 'cloth2');
    const palm = smooth([H(8, -6), H(14, -12), H(22, -10), H(30, 0), H(31, 12), H(24, 20), H(14, 16), H(9, 8)]);
    pen.part(palm, 'skin');
    const fingers = new Path2D();
    strip([H(12, -9), H(6, -5), H(3, -2)], [4, 3.4, 2.8], fingers);
    strip([H(15, -5), H(9, -1), H(6, 1.6)], [3.8, 3.2, 2.6], fingers);
    strip([H(17, -1), H(12, 3), H(10, 5)], [3.4, 3, 2.4], fingers);
    pen.part(fingers, 'skin');
    pen.part(strip([H(14, -12), H(9, -12), H(5, -8)], [4, 3.4, 2.8]), 'skin');
  },
};

export const ARTS: readonly KitArt[] = [section, pumpkin, temple, holdPlan, castle, star, canopus, compass, holdPen];
