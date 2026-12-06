import type { KitArt, Pen } from '../types';
import { P, TAU, blob, boxed, circle, detail, loop, opt, poly, profile, rng, seg, shade } from './g';

/**
 * trees, rocks, water and weather: the Mediterranean's own silhouettes, the cypress and the
 * umbrella pine first among them. seeded, so two copies of one tree differ.
 */

/** a lumpy canopy of overlapping lobes round a centre, seeded */
function canopy(p: Path2D, cx: number, cy: number, rx: number, ry: number, n: number, r: () => number, flatBase = false): void {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + r() * 0.5;
    const d = 0.55 + r() * 0.35;
    let lx = cx + Math.cos(a) * rx * d * 0.7;
    let ly = cy + Math.sin(a) * ry * d * 0.6;
    if (flatBase) ly = Math.min(ly, cy + ry * 0.25);
    const lr = (rx + ry) * 0.5 * (0.32 + r() * 0.22);
    lx = Math.max(lx, cx - rx + lr * 0.8);
    lx = Math.min(lx, cx + rx - lr * 0.8);
    circle(p, lx, ly, lr);
  }
  p.moveTo(cx + rx * 0.62, cy);
  p.ellipse(cx, cy, rx * 0.62, ry * 0.62, 0, 0, TAU);
}

function sway(o: { pose: string; frame: number; frames: number }, k: number): number {
  return o.pose === 'sway' ? Math.sin((o.frame / Math.max(1, o.frames)) * TAU) * k : 0;
}

function trunkShade(pen: Pen, p: Path2D, x0: number, x1: number, y0: number, y1: number): void {
  shade(pen, p, [x0, y0, x1, y1], 0.25);
}

const cypress: KitArt = {
  id: 'tree-cypress',
  kind: 'nature',
  h: 16,
  aspect: 0.26,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  about: 'an Italian cypress: a dark flame of a tree, narrow and tall',
  draw(pen, o) {
    const r = rng(o.seed, 21);
    const cx = 13;
    const s = sway(o, 1.4);
    const p = P();
    const pts: number[] = [];
    const n = 14;
    // up the left side, down the right, wavering a little
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const w = 9.5 * Math.sin(Math.PI * Math.pow(1 - t, 0.75)) * (1 - t * 0.2);
      pts.push(cx - w - r() * 0.9 + s * t * t, 94 - t * 92);
    }
    for (let i = n; i >= 0; i--) {
      const t = i / n;
      const w = 9.5 * Math.sin(Math.PI * Math.pow(1 - t, 0.75)) * (1 - t * 0.2);
      pts.push(cx + w + r() * 0.9 + s * t * t, 94 - t * 92);
    }
    blob(p, pts);
    p.rect(cx - 1.1, 92, 2.2, 8);
    pen.part(p, 'plant');
    shade(pen, p, [0, 0, 26, 100], 0.22);
    const d = P();
    for (let k = 0; k < 9; k++) {
      const y = 20 + k * 8 + r() * 3;
      const x = cx - 4 + r() * 8;
      seg(d, x, y, x + (r() - 0.5) * 3, y + 5);
    }
    detail(pen, d, 4, 0.35, 0.6);
  },
};

const pine: KitArt = {
  id: 'tree-pine',
  kind: 'nature',
  h: 16,
  aspect: 0.95,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  about: 'an umbrella pine, the stone pine of the Roman campagna: a tall bare trunk and a flat dark crown',
  draw(pen, o) {
    const r = rng(o.seed, 22);
    const cx = 47.5 + (r() - 0.5) * 4;
    const s = sway(o, 1.6);
    const t = P();
    const lean = (r() - 0.5) * 6;
    t.moveTo(cx - 2.2, 100);
    t.quadraticCurveTo(cx - 2 + lean * 0.3, 60, cx - 1.2 + lean + s, 34);
    t.lineTo(cx + 1.2 + lean + s, 34);
    t.quadraticCurveTo(cx + 2 + lean * 0.3, 60, cx + 2.2, 100);
    t.closePath();
    // the branches fork up into the crown
    poly(t, [cx - 1 + lean * 0.8, 44, cx - 16 + lean + s, 26, cx - 14 + lean + s, 25, cx + lean * 0.8, 42]);
    poly(t, [cx + lean * 0.9, 42, cx + 18 + lean + s, 24, cx + 19.5 + lean + s, 25.5, cx + 1.4 + lean * 0.9, 44]);
    pen.part(t, 'wood');
    trunkShade(pen, t, cx - 20, cx + 20, 20, 100);
    const c = P();
    const ccx = cx + lean + s;
    const pts: number[] = [];
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (i / (n - 1)) * Math.PI;
      const rr = 1 + (r() - 0.5) * 0.14;
      pts.push(ccx + Math.cos(a) * 41 * rr, 28 + Math.sin(a) * 18 * rr);
    }
    // a flat, ragged underside
    for (let i = 0; i < 7; i++) pts.push(ccx + 38 - i * 12.6, 30 + r() * 4);
    blob(c, pts);
    pen.part(c, 'plant');
    const u = P();
    u.rect(ccx - 46, 24, 92, 12);
    pen.ctx.save();
    pen.ctx.clip(c);
    shade(pen, u, [ccx - 46, 24, ccx + 46, 36], 0.3);
    pen.ctx.restore();
    const d = P();
    for (let k = 0; k < 14; k++) {
      const x = ccx - 36 + r() * 72;
      const y = 14 + r() * 12;
      d.moveTo(x - 3, y);
      d.quadraticCurveTo(x, y - 2, x + 3, y);
    }
    detail(pen, d, 3, 0.35, 0.6);
  },
};

const palm: KitArt = {
  id: 'tree-palm',
  kind: 'nature',
  h: 14,
  aspect: 0.7,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  about: 'a date palm: a ringed trunk curving up to a crown of long fronds and hanging dates',
  draw(pen, o) {
    const r = rng(o.seed, 23);
    const s = sway(o, 2);
    const bend = (r() - 0.3) * 12;
    const top = [35 + bend + s, 22] as const;
    const t = P();
    t.moveTo(31, 100);
    t.quadraticCurveTo(33 + bend * 0.2, 60, top[0] - 1.8, top[1]);
    t.lineTo(top[0] + 1.8, top[1]);
    t.quadraticCurveTo(37 + bend * 0.2, 60, 39, 100);
    t.closePath();
    pen.part(t, 'wood');
    trunkShade(pen, t, 28, 42, 22, 100);
    const rings = P();
    for (let k = 0; k < 24; k++) {
      const u = k / 24;
      const x = 35 + (bend * 0.2 - 0) * 2 * u * (1 - u) + (top[0] - 35) * u * u;
      const y = 100 - (100 - top[1]) * u;
      seg(rings, x - 3.4 + u, y, x + 3.4 - u, y - 0.8);
    }
    detail(pen, rings, 3, 0.3, 0.6);
    const f = P();
    const n = 11;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI + (i / (n - 1)) * Math.PI + (r() - 0.5) * 0.2;
      const len = 24 + r() * 8;
      const dx = Math.cos(a) * len;
      const droop = Math.abs(Math.cos(a)) * 14 + 2;
      const ex = top[0] + dx;
      const ey = top[1] + Math.sin(a) * len * 0.45 + droop;
      const mx = top[0] + dx * 0.55;
      const my = top[1] + Math.sin(a) * len * 0.6 - 3;
      f.moveTo(top[0], top[1] - 1);
      f.quadraticCurveTo(mx, my - 2.2, ex, ey);
      f.quadraticCurveTo(mx, my + 2.2, top[0], top[1] + 1.2);
      f.closePath();
    }
    pen.part(f, 'plant');
    const fl = P();
    for (let i = 0; i < n; i++) {
      const a = -Math.PI + (i / (n - 1)) * Math.PI;
      seg(fl, top[0], top[1], top[0] + Math.cos(a) * 18, top[1] + Math.sin(a) * 8 + Math.abs(Math.cos(a)) * 6);
    }
    detail(pen, fl, 3, 0.3, 0.5);
    const dates = P();
    for (const sx of [-1, 1]) {
      blob(dates, [top[0] + sx * 2, top[1] + 2, top[0] + sx * 5, top[1] + 3, top[0] + sx * 5.5, top[1] + 8, top[0] + sx * 3, top[1] + 9]);
    }
    pen.part(dates, 'earth');
  },
};

const oak: KitArt = {
  id: 'tree-oak',
  kind: 'nature',
  h: 14,
  aspect: 1.0,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  about: 'an oak: a short thick trunk and a broad, rounded crown of many lobes (the German forests, the sacred groves)',
  draw(pen, o) {
    const r = rng(o.seed, 24);
    const s = sway(o, 1.2);
    const t = P();
    poly(t, [44, 100, 46, 70, 38 + s, 52, 41 + s, 51, 48, 64, 52, 50 + s, 56, 51 + s, 54, 70, 56, 100]);
    pen.part(t, 'wood');
    trunkShade(pen, t, 38, 58, 50, 100);
    const c = P();
    canopy(c, 50 + s, 38, 46, 32, 13, r);
    pen.part(c, 'plant');
    const sh = P();
    sh.rect(0, 44, 100, 30);
    pen.ctx.save();
    pen.ctx.clip(c);
    shade(pen, sh, [0, 44, 100, 74], 0.25);
    pen.ctx.restore();
    const d = P();
    for (let k = 0; k < 16; k++) {
      const x = 14 + r() * 72 + s;
      const y = 14 + r() * 40;
      d.moveTo(x - 3, y);
      d.quadraticCurveTo(x, y - 2.4, x + 3, y);
    }
    detail(pen, d, 3, 0.35, 0.55);
  },
};

const olive: KitArt = {
  id: 'tree-olive',
  kind: 'nature',
  h: 6,
  aspect: 1.15,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  about: 'an olive tree: a gnarled, twisted trunk and an airy grey-green crown in clumps',
  draw(pen, o) {
    const r = rng(o.seed, 25);
    const s = sway(o, 1);
    const t = P();
    t.moveTo(48, 100);
    t.bezierCurveTo(40, 86, 56, 76, 44, 58);
    t.lineTo(30 + s, 44);
    t.lineTo(33 + s, 43);
    t.lineTo(48, 56);
    t.bezierCurveTo(54, 50, 58, 50, 66 + s, 40);
    t.lineTo(69 + s, 42);
    t.bezierCurveTo(62, 54, 58, 60, 60, 72);
    t.bezierCurveTo(62, 84, 70, 92, 68, 100);
    t.closePath();
    pen.part(t, 'wood');
    trunkShade(pen, t, 30, 70, 40, 100);
    const tl = P();
    tl.moveTo(52, 98);
    tl.bezierCurveTo(48, 86, 58, 78, 52, 64);
    detail(pen, tl, 3, 0.4, 0.7);
    const c = P();
    for (const [x, y, rx, ry] of [
      [30, 36, 22, 14],
      [62, 28, 24, 16],
      [86, 40, 20, 12],
      [48, 16, 18, 11],
    ]) {
      const pts: number[] = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        const k = 0.75 + r() * 0.4;
        pts.push(x + s + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
      }
      blob(c, pts);
    }
    pen.part(c, 'plant', { alpha: 0.95 });
    shade(pen, c, [0, 0, 115, 60], 0.1);
    const d = P();
    for (let k = 0; k < 30; k++) {
      const x = 12 + r() * 90 + s;
      const y = 8 + r() * 40;
      seg(d, x, y, x + 1.6, y - 0.6);
    }
    detail(pen, d, 2, 0.4, 0.6);
  },
};

const forest: KitArt = {
  id: 'forest',
  kind: 'nature',
  h: 20,
  aspect: 2.0,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  about: 'a clump of forest: oaks and firs packed together, dark under the canopy',
  draw(pen, o) {
    const r = rng(o.seed, 26);
    const s = sway(o, 1);
    const back = P();
    // firs: tiers of spiky triangles
    for (let i = 0; i < 9; i++) {
      const x = 22 + i * 20 + r() * 6;
      const h = 60 + r() * 34;
      const w = 10 + r() * 6;
      const top = 100 - h;
      back.moveTo(x + s, top);
      for (let k = 0; k < 5; k++) {
        const y = top + ((k + 1) * h * 0.85) / 5;
        back.lineTo(x + w * ((k + 1) / 5) + 3, y);
        back.lineTo(x + w * ((k + 1) / 5) * 0.55, y - 2);
      }
      back.lineTo(x + 2, 100);
      back.lineTo(x - 2, 100);
      for (let k = 4; k >= 0; k--) {
        const y = top + ((k + 1) * h * 0.85) / 5;
        back.lineTo(x - w * ((k + 1) / 5) * 0.55, y - 2);
        back.lineTo(x - w * ((k + 1) / 5) - 3, y);
      }
      back.closePath();
    }
    pen.part(back, 'plant');
    shade(pen, back, [0, 0, 200, 100], 0.3);
    const front = P();
    for (let i = 0; i < 6; i++) {
      const x = 20 + i * 32 + r() * 10;
      const y = 62 + r() * 10;
      canopy(front, x + s, y, 22 + r() * 6, 20 + r() * 6, 9, r, true);
      front.rect(x - 2, y + 10, 4, 100 - y - 10);
    }
    front.rect(0, 84, 200, 16);
    pen.part(front, 'plant');
    const under = P();
    under.rect(0, 80, 200, 20);
    pen.ctx.save();
    pen.ctx.clip(front);
    shade(pen, under, [0, 80, 200, 100], 0.4);
    pen.ctx.restore();
  },
};

const bush: KitArt = {
  id: 'bush',
  kind: 'nature',
  h: 1.5,
  aspect: 1.6,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  about: 'a bush, a low mound of leaves',
  draw(pen, o) {
    const r = rng(o.seed, 27);
    const s = sway(o, 2);
    const p = P();
    const pts: number[] = [4, 100];
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      pts.push(80 + Math.cos(a) * 74 + s * Math.sin(a) * -1, 92 + Math.sin(a) * (70 + r() * 20));
    }
    pts.push(156, 100);
    blob(p, pts);
    p.rect(8, 90, 144, 10);
    pen.part(p, 'plant');
    shade(pen, p, [0, 10, 160, 100], 0.2);
    const d = P();
    for (let k = 0; k < 16; k++) {
      const x = 24 + r() * 110;
      const y = 30 + r() * 50;
      d.moveTo(x - 5, y);
      d.quadraticCurveTo(x, y - 4, x + 5, y);
    }
    detail(pen, d, 4, 0.5, 0.5);
  },
};

const reeds: KitArt = {
  id: 'reeds',
  kind: 'nature',
  h: 2.6,
  aspect: 1.4,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  about: 'reeds at the water: tall blades and feathery heads, swaying (the Nile, the Tiber marsh, the Rubicon)',
  draw(pen, o) {
    const r = rng(o.seed, 28);
    const ph = (o.frame / Math.max(1, o.frames)) * TAU;
    const p = P();
    const heads = P();
    for (let i = 0; i < 26; i++) {
      const x = 14 + r() * 112;
      const h = 50 + r() * 46;
      const bend = (r() - 0.4) * 16 + (o.pose === 'sway' ? Math.sin(ph + x * 0.05) * 6 : 0);
      p.moveTo(x - 0.8, 100);
      p.quadraticCurveTo(x, 100 - h * 0.6, x + bend, 100 - h);
      p.quadraticCurveTo(x + 0.4, 100 - h * 0.6, x + 0.8, 100);
      p.closePath();
      if (r() < 0.5) {
        const hx = x + bend;
        const hy = 100 - h;
        heads.moveTo(hx, hy + 1);
        heads.quadraticCurveTo(hx - 2.4 + bend * 0.1, hy - 4, hx + bend * 0.2, hy - 10);
        heads.quadraticCurveTo(hx + 2.4 + bend * 0.1, hy - 4, hx, hy + 1);
        heads.closePath();
      }
    }
    pen.part(p, 'plant');
    pen.part(heads, 'earth');
  },
};

const rock: KitArt = {
  id: 'rock',
  kind: 'nature',
  h: 2,
  aspect: 1.4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a boulder, faceted, its shaded side away from the light',
  draw(pen, o) {
    const r = rng(o.seed, 29);
    const pts: number[] = [4, 100];
    const n = 7;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI + (i / n) * Math.PI;
      pts.push(70 + Math.cos(a) * (60 + r() * 8), 100 + Math.sin(a) * (66 + r() * 28));
    }
    pts.push(136, 100);
    const p = poly(P(), pts);
    pen.part(p, 'stone');
    const f = P();
    const px = 70 + (r() - 0.5) * 20;
    seg(f, px, 100, px + (r() - 0.5) * 16, 20 + r() * 20);
    seg(f, 30, 60 + r() * 10, px, 52);
    detail(pen, f, 4, 0.6, 0.6);
    const s = P();
    if (o.light > 0) poly(s, [4, 100, 10, 40, px, 30, px, 100]);
    else poly(s, [136, 100, 130, 40, px, 30, px, 100]);
    pen.ctx.save();
    pen.ctx.clip(p);
    shade(pen, s, [0, 0, 140, 100], 0.3);
    pen.ctx.restore();
  },
};

const cliff: KitArt = {
  id: 'cliff',
  kind: 'nature',
  h: 40,
  aspect: 1.0,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "a cliff: a sheer, layered rock face on the right with scrub on its top (Capri, the Tarpeian rock, the crags of the north)",
  draw(pen, o) {
    const r = rng(o.seed, 30);
    const top = 14 + r() * 6;
    const pts: number[] = [0, 100, 0, top + 18];
    for (let x = 6; x <= 70; x += 8) pts.push(x, top + 8 - (x / 70) * 8 + (r() - 0.5) * 4);
    // the face: down in steps and overhangs
    let y = top;
    let x = 72;
    while (y < 100) {
      const dy = 8 + r() * 10;
      x += (r() - 0.45) * 8;
      pts.push(Math.min(98, Math.max(60, x)), Math.min(100, y + dy));
      y += dy;
    }
    pts.push(100, 100);
    const p = poly(P(), pts);
    pen.part(p, 'stone');
    const strata = P();
    for (let k = 0; k < 9; k++) {
      const yy = top + 10 + k * 9 + r() * 3;
      seg(strata, 2, yy + 3, 92, yy - 2 + r() * 3);
    }
    for (let k = 0; k < 7; k++) {
      const xx = 60 + r() * 34;
      const yy = top + 10 + r() * 70;
      seg(strata, xx, yy, xx + (r() - 0.5) * 3, yy + 6 + r() * 8);
    }
    pen.ctx.save();
    pen.ctx.clip(p);
    detail(pen, strata, 6, 0.5, 0.6);
    const s = P();
    s.rect(60, 0, 40, 100);
    shade(pen, s, [60, 0, 100, 100], o.light > 0 ? 0.08 : 0.3);
    pen.ctx.restore();
    const scrub = P();
    for (let k = 0; k < 8; k++) {
      const sx = 4 + k * 9 + r() * 4;
      const sy = top + 9 - (sx / 70) * 8;
      circle(scrub, sx, sy, 3 + r() * 2.4);
    }
    pen.part(scrub, 'plant');
  },
};

const CLOUDS = ['puff', 'long', 'storm'] as const;

const cloud: KitArt = {
  id: 'cloud',
  kind: 'nature',
  h: 300,
  aspect: 2.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { shape: CLOUDS },
  about: 'a cloud: a heaped cumulus (puff), a long low bank (long) or a towering storm head with its anvil (storm)',
  draw(pen, o) {
    const shape = opt(o, 'shape', CLOUDS);
    const r = rng(o.seed, 31);
    const p = P();
    if (shape === 'long') {
      for (let i = 0; i < 12; i++) {
        const x = 14 + i * 17 + r() * 6;
        circle(p, x, 82 - r() * 10, 10 + r() * 10);
      }
      p.rect(8, 82, 204, 18);
    } else if (shape === 'storm') {
      // the anvil spreads at the top
      p.moveTo(30, 22);
      p.quadraticCurveTo(110, 2, 200, 18);
      p.quadraticCurveTo(160, 28, 140, 34);
      p.lineTo(80, 34);
      p.quadraticCurveTo(50, 30, 30, 22);
      p.closePath();
      for (let i = 0; i < 9; i++) circle(p, 70 + r() * 70, 40 + i * 7 + r() * 4, 16 + r() * 10);
      p.rect(46, 84, 128, 16);
    } else {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + (i / 8) * Math.PI;
        circle(p, 110 + Math.cos(a) * 66, 80 + Math.sin(a) * 42 * (0.7 + r() * 0.4), 18 + r() * 14);
      }
      circle(p, 110, 50, 30);
      p.rect(34, 80, 152, 20);
    }
    pen.part(p, 'pale');
    const b = P();
    b.rect(0, shape === 'storm' ? 60 : 80, 220, 40);
    pen.ctx.save();
    pen.ctx.clip(p);
    shade(pen, b, [0, 60, 220, 100], shape === 'storm' ? 0.4 : 0.15);
    pen.ctx.restore();
  },
};

const wave: KitArt = {
  id: 'wave',
  kind: 'nature',
  h: 1.6,
  aspect: 6,
  anchor: [0.5, 1],
  poses: { still: 1, roll: 4 },
  about: 'a row of sea waves with curling crests and foam; roll moves them along a quarter of a wave a frame. tiles side to side',
  draw(pen, o) {
    const W = 600;
    const n = 8;
    const wl = W / n;
    const shift = o.pose === 'roll' ? (o.frame / o.frames) * wl : 0;
    const p = P();
    p.moveTo(0, 100);
    for (let x = 0; x <= W; x += 4) {
      const u = (((x - shift) % wl) + wl) % wl / wl;
      // a steep front and a long back: the crest leans forward
      const y = 52 + 34 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 2) * -1 + 34;
      p.lineTo(x, y);
    }
    p.lineTo(W, 100);
    p.closePath();
    pen.part(p, 'water');
    const foam = P();
    for (let k = -1; k <= n; k++) {
      const cx = k * wl + shift + wl * 0.6;
      foam.moveTo(cx - 14, 64);
      foam.quadraticCurveTo(cx - 6, 50, cx + 4, 52);
      foam.quadraticCurveTo(cx + 10, 54, cx + 7, 60);
      foam.quadraticCurveTo(cx + 4, 56, cx, 58);
      foam.quadraticCurveTo(cx - 6, 60, cx - 14, 64);
      foam.closePath();
    }
    pen.ctx.save();
    const clip = P();
    clip.rect(0, 0, W, 100);
    pen.ctx.clip(clip);
    pen.part(foam, 'pale');
    const lines = P();
    for (let k = -1; k <= n; k++) {
      const cx = k * wl + shift;
      lines.moveTo(cx + 10, 82);
      lines.quadraticCurveTo(cx + 30, 76, cx + 50, 80);
    }
    detail(pen, lines, 8, 0.6, 0.6);
    pen.ctx.restore();
  },
};

const riverBank: KitArt = {
  id: 'river-bank',
  kind: 'nature',
  h: 2.5,
  aspect: 5,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  about: 'a river bank seen from the water: the earth edge, tufts of grass, stones and reeds. tiles side to side',
  draw(pen, o) {
    const W = 500;
    const f = loop(o.seed, 32, 5, 1.4);
    const ys = profile(W, 5, (x) => 52 + f(x) * 12);
    const p = P();
    p.moveTo(0, 100);
    ys.forEach((y, i) => p.lineTo((i / (ys.length - 1)) * W, y));
    p.lineTo(W, 100);
    p.closePath();
    // everything stays inside the strip, so two copies side by side meet cleanly
    const box = P();
    box.rect(0, 0, W, 100);
    pen.ctx.save();
    pen.ctx.clip(box);
    pen.part(p, 'earth');
    const r = rng(o.seed, 33);
    const ph = (o.frame / Math.max(1, o.frames)) * TAU;
    const g = P();
    ys.forEach((y, i) => {
      if (i % 2) return;
      const x = (i / (ys.length - 1)) * W;
      for (let k = 0; k < 3; k++) {
        const h = 8 + r() * 14;
        const lean = (r() - 0.5) * 8 + (o.pose === 'sway' ? Math.sin(ph + x * 0.03) * 3 : 0);
        g.moveTo(x + k * 2 - 1, y + 1);
        g.quadraticCurveTo(x + k * 2, y - h * 0.5, x + k * 2 + lean, y - h);
        g.lineTo(x + k * 2 + 1, y + 1);
        g.closePath();
      }
    });
    pen.part(g, 'plant');
    const st = P();
    for (let k = 0; k < 9; k++) {
      const x = 20 + r() * 460;
      const i = Math.round((x / W) * (ys.length - 1));
      st.ellipse(x, Math.min(96, ys[i] + 18 + r() * 20), 6 + r() * 6, 3.5 + r() * 2, 0, 0, TAU);
    }
    pen.part(st, 'stone');
    const strata = P();
    for (let k = 0; k < 4; k++) {
      strata.moveTo(0, 68 + k * 8);
      for (let x = 0; x <= W; x += 20) strata.lineTo(x, 68 + k * 8 + Math.sin(x * 0.05 + k) * 1.4);
    }
    pen.ctx.save();
    pen.ctx.clip(p);
    detail(pen, strata, 8, 0.4, 0.4);
    const w = P();
    w.rect(0, 90, W, 10);
    shade(pen, w, [0, 90, W, 100], 0.3);
    pen.ctx.restore();
    pen.ctx.restore();
  },
};

export const NATURE: readonly KitArt[] = [cypress, pine, palm, oak, olive, boxed(forest), bush, boxed(reeds), rock, cliff, boxed(cloud), boxed(wave), riverBank];
export { canopy };
