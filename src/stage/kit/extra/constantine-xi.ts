import type { KitArt, Pen } from '../types';
import { P, arch, boxed, circle, detail, ell, flame, glow, lightThrough, opt, poly, rng, seg, shade, voids } from '../world/g';

/**
 * drawings made for Constantine XI's story, 1453: the battlements of the land walls held in the
 * foreground, the wall's top as a man walking it sees it, the breach patched with barrels and earth, Mehmed's fortress on the Bosporus, the
 * boom across the Golden Horn, the hill the ships were hauled over, Hagia Sophia from inside (its
 * east end and dome, its two storeys of columns, its hanging lamps, the dome seen from below), the
 * Golden Gate, and the marble emperor of the legend asleep under it. the kit finds this file by
 * its glob, so no shared file changes.
 */

/* ------------------------------------------------------------------ the walls */

/** stone courses with the red brick bands of the Theodosian walls */
function bands(pen: Pen, x0: number, x1: number, y0: number, y1: number, every: number): void {
  const b = P();
  for (let y = y0 + every; y < y1 - 1; y += every) b.rect(x0, y, x1 - x0, every * 0.26);
  pen.part(b, 'earth', { alpha: 0.9 });
}

const PARAPET: KitArt = boxed({
  id: 'constantine-xi-parapet',
  kind: 'building',
  h: 2.4,
  aspect: 6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'the battlements of the inner land wall as a defender sees them from the wall walk: square merlons and crenels of about the same width (a crenel is centred 73 units of 600 right of each 90-unit step from 6), stone with bands of brick, worn and patched; tiles side to side. stand it a metre or two in front of a first-person camera',
  draw(pen, o) {
    const W = 600;
    const r = rng(o.seed, 3);
    const p = P();
    // the breastwork, then merlons with crenels as wide as they are between (90 units a pair)
    p.rect(0, 52, W, 48);
    const mw = 44;
    for (let x = 6; x < W; x += 90) {
      const top = 4 + r() * 5;
      const w = Math.min(mw, W - x);
      // a chipped top edge: nothing here is new
      poly(p, [x, 53, x, top + 2 + r() * 2, x + w * 0.3, top + r() * 2, x + w * 0.7, top + r() * 2.5, x + w, top + 2 + r() * 2, x + w, 53]);
    }
    pen.part(p, 'stone');
    const clip = P();
    clip.addPath(p);
    pen.ctx.save();
    pen.ctx.clip(clip);
    bands(pen, 0, W, 0, 100, 16);
    pen.ctx.restore();
    const L = P();
    for (let y = 60; y < 100; y += 8) seg(L, 0, y, W, y);
    for (let i = 0; i < 40; i++) {
      const x = r() * W;
      const y = 56 + r() * 40;
      seg(L, x, y, x, y + 8);
    }
    detail(pen, L, 8, 0.5, 0.45);
    shade(pen, p, [0, 0, W, 100], 0.12);
  },
});

const OUTER: KitArt = boxed({
  id: 'constantine-xi-outer',
  kind: 'building',
  h: 15,
  aspect: 4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the outer of Constantinople's two land walls, as the defenders on the inner wall look down on it: a curtain about nine metres high with battlements, one tower to a stretch, square or round by seed, stone banded with brick; tiles side to side",
  draw(pen, o) {
    const W = 400;
    const r = rng(o.seed, 7);
    const m = P();
    m.rect(0, 42, W, 58);
    for (let x = 3; x < W; x += 9) m.rect(x, 37 + r() * 1.2, 5, 5.4);
    const round = o.seed % 2 === 1;
    const tx = 200;
    if (round) {
      m.moveTo(tx - 22, 100);
      m.lineTo(tx - 22, 12);
      m.arc(tx, 12, 22, Math.PI, 0);
      m.lineTo(tx + 22, 100);
      m.closePath();
    } else m.rect(tx - 22, 8, 44, 92);
    for (let x = tx - 22; x < tx + 20; x += 7.5) m.rect(x, round ? -10 : 2, 4.2, 6.2);
    pen.part(m, 'stone');
    const c = P();
    c.addPath(m);
    pen.ctx.save();
    pen.ctx.clip(c);
    bands(pen, 0, W, 0, 100, 12);
    pen.ctx.restore();
    const v = P();
    for (const y of [30, 56]) arch(v, tx - 3, 6, y, y + 9);
    voids(pen, v, 0.9);
    const sh = P();
    sh.rect(o.light > 0 ? tx - 22 : tx + 8, 8, 14, 92);
    shade(pen, sh, [0, 0, W, 100], 0.2);
  },
});

/* ------------------------------------------------------------------ the wall's top, from its walk */

/**
 * where the picture of the wall's top is seen from, and so how it must be staged: the eye 2.3 m
 * above the walk (a step up, so the plain shows over the merlons, which stand 1.7 m) and 3.4 m in
 * from the battlements, looking 32 degrees outward of the wall's own line, at a card 12 m away.
 * along a wall the gaps between merlons close up to the eye within ten metres or so, as they do in
 * life: the near ones are open, the rest a line. the picture is 16 m tall, its horizon 28 units down from
 * its top (11.52 m above its foot), and 36 m wide: 21 m to the left of the eye, where the wall
 * runs away and a wide screen sees farthest, and 15 m to its right (`centre`, which is also the
 * drawing's anchor). a camera standing on that spot sees a true perspective however it turns its
 * head; one that walks off it does not
 */
export const WALK_VIEW = { h: 16, aspect: 2.25, centre: 21 / 36, horizon: 28, eye: 2.3, off: 12, yaw: (32 * Math.PI) / 180 } as const;
/** the battlements' inner face and outer face, metres outward of the eye; the walk's inner edge */
const WV_IN = 3.4;
const WV_OUT = 3.8;
const WV_EDGE = -1.4;
const WV_SIN = Math.sin(WALK_VIEW.yaw);
const WV_COS = Math.cos(WALK_VIEW.yaw);

/** a point of the wall on the card, in units: s metres along the wall, r metres outward of the eye, y metres above the walk */
function onCard(s: number, r: number, y: number): [number, number] {
  const depth = Math.max(0.5, s * WV_COS + r * WV_SIN);
  const k = (WALK_VIEW.off / depth) * (100 / WALK_VIEW.h);
  return [WALK_VIEW.aspect * 100 * WALK_VIEW.centre + (r * WV_COS - s * WV_SIN) * k, WALK_VIEW.horizon - (y - WALK_VIEW.eye) * k];
}

/** the outline of points seen together, always wound the same way so shapes in one path add up */
function hull(pts: [number, number][]): number[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: [number, number], a: [number, number], b: [number, number]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: [number, number][] = [];
  for (const q of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: [number, number][] = [];
  for (const q of [...p].reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)].flat();
}

/** a block of the wall (a merlon, a tower, a stretch of curtain) as the eye on the walk sees it */
function block(p: Path2D, s0: number, s1: number, r0: number, r1: number, y0: number, y1: number): void {
  const pts: [number, number][] = [];
  for (const s of [s0, s1]) for (const r of [r0, r1]) for (const y of [y0, y1]) pts.push(onCard(s, r, y));
  poly(p, hull(pts));
}

/** a tower standing out from a wall, its top ringed with merlons */
function towerBlock(p: Path2D, s0: number, len: number, r0: number, r1: number, foot: number, top: number, tooth: number): void {
  block(p, s0, s0 + len, r0, r1, foot, top);
  const step = tooth * 1.9;
  for (let r = r0; r + tooth <= r1 + 0.01; r += step) {
    block(p, s0, s0 + tooth * 0.6, r, r + tooth, top, top + tooth);
    block(p, s0 + len - tooth * 0.6, s0 + len, r, r + tooth, top, top + tooth);
  }
  for (let s = s0; s + tooth <= s0 + len + 0.01; s += step) {
    block(p, s, s + tooth, r0, r0 + tooth * 0.6, top, top + tooth);
    block(p, s, s + tooth, r1 - tooth * 0.6, r1, top, top + tooth);
  }
}

const WALK: KitArt = boxed({
  id: 'constantine-xi-walk',
  kind: 'building',
  h: WALK_VIEW.h,
  aspect: WALK_VIEW.aspect,
  anchor: [WALK_VIEW.centre, 1],
  poses: { still: 1 },
  about:
    "the top of Constantinople's inner land wall as a man standing on its walk sees it, in perspective: the paved walk under him, the battlements at his right hand, the near merlons apart and the plain seen over them and between them, running away to a point on the horizon; the great towers standing out of the wall, each smaller than the last; and on his left, inside the wall, the roofs and domes of the city. everything right of the battlements and above them is left clear for the plain and the sky. a flat card, true only from one spot: stand the camera as WALK_VIEW says (the card 12 m ahead, its anchor straight in front of the eye, its horizon 11.52 m above its foot)",
  draw(pen, o) {
    const W = WALK_VIEW.aspect * 100;
    const rnd = rng(o.seed, 5);
    const [vx, vy] = onCard(1e7, 0, WALK_VIEW.eye);

    // the towers, the nearest 40 m along, running away to the vanishing point; a far one lets a
    // little of the night through, as a far wall stands paler than a near one
    for (let i = 5; i >= 0; i--) {
      const t = P();
      towerBlock(t, 40 + i * 58, 10.5, WV_IN - 0.4, WV_IN + 9, -12, 7.6, 1.2);
      pen.part(t, 'stone');
      if (i > 0) lightThrough(pen, t, Math.min(0.3, i * 0.08));
    }

    // inside the wall: the city's roofs and domes against the sky, dark down to the walk's edge
    const city = P();
    city.moveTo(-60, 130);
    city.lineTo(-5, vy - 3.6);
    let x = -5;
    while (x < vx - 4) {
      const w = 2.4 + rnd() * 4.4;
      const top = vy - 3.6 - rnd() * 2.4 * (1 - (0.5 * Math.max(0, x)) / vx);
      const kind = rnd();
      city.lineTo(x, top);
      if (kind < 0.5) city.lineTo(x + w / 2, top - w * 0.2);
      else if (kind > 0.82) city.arc(x + w / 2, top, w / 2, Math.PI, 0);
      city.lineTo(x + w, top);
      x += w;
    }
    city.lineTo(vx - 1.5, vy - 2.2);
    city.lineTo(vx, vy + 0.4);
    city.lineTo(...onCard(5, WV_EDGE, 0));
    city.closePath();
    pen.part(city, 'earth');

    // the walk itself, from under his feet to the vanishing point
    const walk = P();
    poly(walk, [...onCard(2, WV_EDGE, 0), ...onCard(-0.6, WV_IN, 0), ...onCard(1e5, WV_IN, 0), ...onCard(1e5, WV_EDGE, 0)]);
    pen.part(walk, 'stone');

    // the battlements along the walk's field side: the breastwork, then merlon after merlon
    const para = P();
    block(para, -0.6, 900, WV_IN, WV_OUT, -0.3, 0.9);
    for (let s = 0.6; s < 200; s += 2.4) block(para, s, s + 1.2, WV_IN, WV_OUT, 0.85, 1.7 - rnd() * 0.08);
    block(para, 200, 900, WV_IN, WV_OUT, 0.85, 1.4);
    pen.part(para, 'stone');

    // the paving: joints along the walk and across it, closing up with distance
    const L = P();
    for (const r of [-0.2, 1, 2.2]) seg(L, ...onCard(2.4, r, 0), vx, vy);
    let gap = 1.2;
    for (let s = 3; s < 90; s += gap) {
      seg(L, ...onCard(s, WV_EDGE, 0), ...onCard(s, WV_IN, 0));
      gap *= 1.16;
    }
    detail(pen, L, 5, 0.4, 0.9);
    // the walk a shade paler than the stone that stands on it
    lightThrough(pen, walk, 0.1);
    shade(pen, city, [0, 0, W, 100], 0.2);
  },
});

const SULTAN: KitArt = {
  id: 'constantine-xi-sultan',
  kind: 'figure',
  h: 2.5,
  aspect: 0.6,
  anchor: [0.5, 1],
  poses: { stand: 1, point: 1 },
  about:
    'Mehmed II in 1453, twenty-one, in profile: the great round turban, a short beard, a long kaftan under an open robe with hanging sleeves, a sash and boots; point holds his right arm out',
  draw(pen, o) {
    const point = o.pose === 'point';
    // the open outer robe, falling behind him to the ankles, its hanging sleeve
    const robe = P();
    poly(robe, [22, 27, 34, 27, 40, 60, 42, 94, 10, 96, 12, 60]);
    poly(robe, [16, 30, 12, 34, 8, 70, 13, 72, 18, 40]);
    pen.part(robe, 'cloak');
    // the kaftan in front, and the sash
    const kaftan = P();
    poly(kaftan, [27, 28, 37, 29, 41, 62, 44, 95, 26, 95, 26, 60]);
    pen.part(kaftan, 'cloth');
    const sash = P();
    poly(sash, [26, 50, 40, 50, 40.6, 55, 26, 55]);
    pen.part(sash, 'accent');
    // boots
    const boots = P();
    poly(boots, [27, 94, 36, 94, 42, 97, 43, 100, 26, 100]);
    pen.part(boots, 'leather');
    // the arm: at his side, or held out toward what he shows
    const arm = P();
    if (point) poly(arm, [33, 30, 38, 29, 52, 34, 53, 37, 50, 38, 37, 36]);
    else poly(arm, [31, 29, 37, 30, 39, 52, 35, 53]);
    pen.part(arm, 'cloth');
    const hand = P();
    if (point) circle(hand, 52.5, 36, 1.8);
    else circle(hand, 37.4, 53.4, 1.8);
    pen.part(hand, 'skin');
    // head, short beard and the great turban
    const head = P();
    poly(head, [27, 16, 33, 14, 35.5, 19, 37, 21, 35.6, 22, 35.8, 25, 32, 27, 27, 26]);
    pen.part(head, 'skin');
    const beard = P();
    poly(beard, [30, 23, 35.6, 24, 34.8, 28.4, 31, 29, 28.6, 26]);
    pen.part(beard, 'hair');
    const turban = P();
    ell(turban, 29.5, 10.5, 9.6, 7.2);
    pen.part(turban, 'pale');
    const cap = P();
    ell(cap, 30, 3.6, 3, 2.6);
    pen.part(cap, 'accent');
    const folds = P();
    for (let i = 0; i < 4; i++) seg(folds, 21 + i * 2, 15 - i * 3, 37, 6 + i * 3);
    detail(pen, folds, 2, 0.35, 0.6);
  },
};

const STOCKADE: KitArt = {
  id: 'constantine-xi-stockade',
  kind: 'prop',
  h: 3.2,
  aspect: 3.4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the night's repair to a breach in the outer wall, as Barbaro and Leonard of Chios describe it: barrels packed with earth, timber stakes, brushwood and rubble heaped into the gap",
  draw(pen, o) {
    const W = 340;
    const r = rng(o.seed, 9);
    // the rubble and earth bank
    const bank = P();
    const pts: number[] = [0, 100];
    for (let x = 0; x <= W; x += 20) pts.push(x, 70 + Math.sin(x * 0.03 + o.seed) * 6 + r() * 6 - (x > 60 && x < W - 60 ? 10 : 0));
    pts.push(W, 100);
    poly(bank, pts);
    pen.part(bank, 'earth');
    // barrels, two rows
    const bar = P();
    const hoops = P();
    for (let i = 0; i < 9; i++) {
      const x = 24 + i * 35 + r() * 6;
      const y = 62 - (i % 2) * 2 - (i > 1 && i < 7 ? 6 : 0);
      bar.rect(x - 12, y - 30, 24, 32);
      ell(bar, x, y - 30, 12, 3);
      seg(hoops, x - 12, y - 22, x + 12, y - 22);
      seg(hoops, x - 12, y - 8, x + 12, y - 8);
    }
    pen.part(bar, 'wood');
    detail(pen, hoops, 6, 0.9, 0.7);
    // stakes driven between them, leaning, and brushwood on top
    const st = P();
    for (let i = 0; i < 16; i++) {
      const x = 10 + i * 21 + r() * 8;
      const lean = (r() - 0.5) * 16;
      poly(st, [x - 2.2, 75, x + 2.2, 75, x + 1.4 + lean, 8 + r() * 14, x - 1 + lean, 6 + r() * 14]);
    }
    pen.part(st, 'wood');
    const brush = P();
    for (let i = 0; i < 30; i++) {
      const x = r() * W;
      const y = 30 + r() * 12;
      seg(brush, x, y, x + (r() - 0.5) * 30, y - 6 - r() * 10);
    }
    detail(pen, brush, 3, 1.1, 0.8);
  },
};

/* ------------------------------------------------------------------ the fortress on the Bosporus */

const FORTRESS: KitArt = {
  id: 'constantine-xi-fortress',
  kind: 'building',
  h: 70,
  aspect: 2.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'Rumeli Hisari, the fortress Mehmed II built on the European shore of the Bosporus in 1452, seen from the water: two great towers at the shore, a third at the top of the slope, walls with smaller towers climbing the hill between them, conical roofs; beyond the top tower the hill falls away to the shore',
  draw(pen, o) {
    const W = 260;
    const r = rng(o.seed, 21);
    // the hillside it climbs, rising to the right
    const hill = P();
    // the slope rises to a rounded crest behind the top tower and falls away beyond it, down to the
    // water, so the drawing's end is never a cut edge against the sky
    poly(hill, [0, 100, 0, 90, 40, 84, 80, 72, 120, 60, 150, 53, 170, 50, 186, 51, 198, 56, 212, 65, 228, 78, 244, 90, W, 97, W, 100]);
    pen.part(hill, 'plant');
    // the curtain walls, stepping up the slope with their battlements
    const wall = P();
    const run = [
      [22, 84, 70, 74],
      [70, 74, 112, 62],
      [112, 62, 150, 52],
      [150, 52, 168, 52],
    ];
    for (const [x0, y0, x1, y1] of run) {
      poly(wall, [x0, y0 + 6, x0, y0 - 9, x1, y1 - 9, x1, y1 + 6]);
      // merlons along the sloping top
      const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 4.6);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.25) / n;
        const x = x0 + (x1 - x0) * t;
        const y = y0 + (y1 - y0) * t - 9;
        wall.rect(x, y - 2.2, 2.2, 2.4);
      }
    }
    // the shore wall along the water
    wall.rect(0, 84, 120, 16);
    pen.part(wall, 'stone');
    // the towers: a great round one at the water on each side, the third up the hill, and smaller ones on the walls
    const towers: [number, number, number, number][] = [
      // x, foot, half-width, height
      [22, 100, 11, 52],
      [112, 100, 10, 54],
      [168, 54, 10.5, 30],
      [70, 78, 4.2, 18],
      [92, 70, 3.8, 16],
      [136, 58, 3.8, 14],
    ];
    const tw = P();
    const roofs = P();
    const lines = P();
    for (const [x, foot, hw, h] of towers) {
      const top = foot - h;
      tw.rect(x - hw, top, hw * 2, foot - top);
      // a gallery of battlements, a little wider
      tw.rect(x - hw - 1, top - 1.5, hw * 2 + 2, 3);
      for (let mx = x - hw - 1; mx < x + hw; mx += 3.2) tw.rect(mx, top - 4, 1.8, 3);
      // the conical lead roof
      poly(roofs, [x - hw - 1.5, top - 3.6, x, top - 3.6 - hw * 1.55, x + hw + 1.5, top - 3.6]);
      // slits and the string courses
      for (let y = top + 8; y < foot - 6; y += 9) {
        seg(lines, x - hw, y, x + hw, y);
        seg(lines, x + (r() - 0.5) * hw, y + 2, x + (r() - 0.5) * hw * 0.2, y + 5);
      }
    }
    pen.part(tw, 'stone');
    pen.part(roofs, 'metal');
    detail(pen, lines, 4, 0.4, 0.6);
    // the dark of the arrow slits and gates
    const v = P();
    for (const [x, foot, hw, h] of towers.slice(0, 3)) {
      for (let y = foot - h + 10; y < foot - 10; y += 13) v.rect(x - 0.7, y, 1.4, 4.2);
      void hw;
    }
    arch(v, 52, 6, 92, 100);
    voids(pen, v, 0.85);
    // light on the sunward side of each great tower
    const sh = P();
    for (const [x, foot, hw, h] of towers) sh.rect(o.light > 0 ? x - hw : x + hw * 0.4, foot - h, hw * 0.6, h);
    shade(pen, sh, [0, 0, W, 100], 0.2);
  },
};

/* ------------------------------------------------------------------ the Golden Horn */

const BOOM: KitArt = boxed({
  id: 'constantine-xi-boom',
  kind: 'prop',
  h: 1.4,
  aspect: 8,
  anchor: [0.5, 0.62],
  poses: { still: 1 },
  about:
    "the boom across the mouth of the Golden Horn, 1453: thick logs floating end to end, joined by a great iron chain that runs over them; tiles side to side. its anchor is at the waterline",
  draw(pen, o) {
    const W = 800;
    const r = rng(o.seed, 5);
    const logs = P();
    const ends = P();
    const L = 100;
    for (let x = 0; x < W; x += L) {
      const y = 62 + (r() - 0.5) * 3;
      ell(logs, x + L / 2, y, L / 2 + 1, 13);
      ell(ends, x + 3, y, 2.5, 11);
    }
    pen.part(logs, 'wood');
    detail(pen, ends, 6, 0.6, 0.7);
    // the chain: links lying along the tops of the logs, big enough to read as iron
    const links = P();
    for (let x = 4; x < W; x += 15) {
      const y = 46 + Math.sin(x * 0.06) * 1.2;
      if ((x / 15) % 2 < 1) ell(links, x + 7, y, 8.5, 5.2);
      else ell(links, x + 7, y, 6.5, 2.4);
      ell(links, x + 7, y, (x / 15) % 2 < 1 ? 5.2 : 3.6, (x / 15) % 2 < 1 ? 2.2 : 0.8);
    }
    pen.ctx.save();
    pen.part(links, 'metal');
    pen.ctx.restore();
  },
});

const GALATA: KitArt = {
  id: 'constantine-xi-galata-tower',
  kind: 'building',
  h: 60,
  aspect: 0.36,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the Genoese tower over Galata, the Tower of Christ of 1348: a tall round tower of stone, its windows in rows, a gallery near the top and a conical roof",
  draw(pen, o) {
    const W = 36;
    const cx = W / 2;
    const t = P();
    // the shaft, a little wider at its foot, the gallery jutting out near the top, and the cone
    poly(t, [cx - 9.5, 100, cx - 8, 26, cx + 8, 26, cx + 9.5, 100]);
    t.rect(cx - 10.5, 21, 21, 5.4);
    pen.part(t, 'stone');
    const roof = P();
    poly(roof, [cx - 9.6, 21.4, cx, 1.5, cx + 9.6, 21.4]);
    pen.part(roof, 'metal');
    const win = P();
    for (let y = 34; y < 92; y += 11) arch(win, cx - 1.1, 2.2, y, y + 4.4);
    for (let i = 0; i < 4; i++) arch(win, cx - 7 + i * 4.2, 1.8, 22.6, 25.4);
    voids(pen, win, 0.85);
    const L = P();
    for (let y = 30; y < 100; y += 6) seg(L, cx - 8.6, y, cx + 8.6, y);
    detail(pen, L, 3, 0.3, 0.45);
    const sh = P();
    sh.rect(o.light > 0 ? cx - 9.5 : cx + 3, 26, 6.5, 74);
    shade(pen, sh, [0, 0, W, 100], 0.2);
  },
};

/** the hill above Galata, with the timber way the ships were hauled up and over on 22 April */
export function ridgeY(u: number): number {
  // u from 0 (left foot) to 1 (right foot): height as a share of the drawing, 1 at the crest
  const x = (u - 0.52) / 0.3;
  return Math.exp(-x * x) * 0.86 + 0.06;
}

const HILL: KitArt = {
  id: 'constantine-xi-hill',
  kind: 'nature',
  h: 60,
  aspect: 5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { way: [true, false] },
  about:
    'the hill behind Galata that Mehmed had his ships hauled over into the Golden Horn on 22 April 1453: a long rounded ridge with a few cypresses, and the greased timber way running up one side and down the other (way false: a plain hill, for Mistra). ridgeY(u) gives its height, so ships can ride it',
  draw(pen, o) {
    const W = 500;
    const r = rng(o.seed, 13);
    const way = opt(o, 'way', [true, false] as const);
    // the last 2.5% at either end runs down to the water, so a hill's end is never a cut edge (ships
    // ride ridgeY between, where this is 1)
    const foot = (u: number): number => {
      const t = Math.min(1, u / 0.025, (1 - u) / 0.025);
      return t * t * (3 - 2 * t);
    };
    const hill = P();
    const pts: number[] = [0, 100];
    for (let x = 0; x <= W; x += 5) pts.push(x, 100 - ridgeY(x / W) * foot(x / W) * 100 + Math.sin(x * 0.09 + o.seed) * 0.6 * foot(x / W));
    pts.push(W, 100);
    poly(hill, pts);
    pen.part(hill, 'plant');
    // cypresses and a few walls on the slopes
    const trees = P();
    for (let i = 0; i < 14; i++) {
      const u = 0.08 + r() * 0.84;
      if (Math.abs(u - 0.52) < 0.05) continue;
      const x = u * W;
      const y = 100 - ridgeY(u) * 100 + 4 + r() * 18;
      const h = 9 + r() * 7;
      ell(trees, x, y - h / 2, 1.9, h / 2);
    }
    pen.part(trees, 'plant');
    if (!way) return;
    // the timber way: planks laid across a track that follows the ground
    const planks = P();
    for (let x = 6; x <= W - 6; x += 7) {
      const y = 100 - ridgeY(x / W) * foot(x / W) * 100;
      planks.rect(x - 0.8, y - 1.2, 1.6, 2.6);
    }
    pen.part(planks, 'wood');
    const rails = P();
    for (let x = 0; x < W; x += 4) {
      const y0 = 100 - ridgeY(x / W) * foot(x / W) * 100 - 1.2;
      const y1 = 100 - ridgeY((x + 4) / W) * foot((x + 4) / W) * 100 - 1.2;
      seg(rails, x, y0, x + 4, y1);
    }
    detail(pen, rails, 2, 0.6, 0.8);
  },
};

/* ------------------------------------------------------------------ Hagia Sophia, inside */

const APSE: KitArt = {
  id: 'constantine-xi-apse',
  kind: 'building',
  h: 56,
  aspect: 1.8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { light: ['day', 'night'] },
  about:
    "Hagia Sophia from inside, looking east: the two great piers, the great arch and above it the dome on its ring of forty windows, the half-dome and its five windows, the apse and the exedrae below with their columns. day lets the windows' light through; night darkens them",
  draw(pen, o) {
    const W = 180;
    const cx = W / 2;
    const night = opt(o, 'light', ['day', 'night'] as const) === 'night';
    const body = P();
    body.rect(0, 0, W, 100);
    // the dome: its crown at the top of the box, its base on the great arch
    const domeR = 30;
    const domeBase = 27;
    // what is cut out of the mass: the dome's shell is drawn on top, so here only the space under it
    pen.part(body, 'stone');
    const dome = P();
    dome.moveTo(cx - domeR, domeBase);
    dome.arc(cx, domeBase, domeR, Math.PI, 0);
    dome.closePath();
    pen.part(dome, 'gold');
    // ribs from the crown to the windows, and the medallion at the top
    const ribs = P();
    for (let i = 1; i < 20; i++) {
      const a = Math.PI + (i / 20) * Math.PI;
      seg(ribs, cx + Math.cos(a) * domeR * 0.22, domeBase + Math.sin(a) * domeR * 0.22, cx + Math.cos(a) * domeR, domeBase + Math.sin(a) * domeR);
    }
    detail(pen, ribs, 2.2, 0.35, 0.6);
    const med = P();
    ell(med, cx, domeBase - domeR * 0.86, 5, 2.2);
    pen.part(med, 'dark', { alpha: 0.5 });
    // the ring of windows at the dome's foot
    const win = P();
    const n = 20;
    for (let i = 0; i < n; i++) {
      const a = Math.PI + ((i + 0.5) / n) * Math.PI;
      const x = cx + Math.cos(a) * domeR * 0.97;
      const y = domeBase + Math.sin(a) * domeR * 0.97;
      const s = 0.4 + 0.6 * Math.abs(Math.sin(a));
      arch(win, x - 1.2 * s, 2.4 * s, y - 2.6 * s, y + 1.2);
    }
    // the great arch under the dome, and the half-dome inside it
    const springing = 60;
    const span = 52;
    const half = P();
    half.moveTo(cx - span / 2, springing);
    half.arc(cx, springing, span / 2, Math.PI, 0);
    half.closePath();
    pen.part(half, 'gold');
    const band = P();
    band.moveTo(cx - span / 2 - 4, springing);
    band.arc(cx, springing, span / 2 + 4, Math.PI, 0);
    band.lineTo(cx + span / 2, springing);
    band.arc(cx, springing, span / 2, 0, Math.PI, true);
    band.closePath();
    pen.part(band, 'marble');
    // the half-dome's five windows, and the windows of the tympana at the sides
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + ((i + 1) / 6) * Math.PI;
      const x = cx + Math.cos(a) * span * 0.42;
      const y = springing + Math.sin(a) * span * 0.42;
      arch(win, x - 1.6, 3.2, y - 2, y + 3.4);
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) arch(win, cx + side * (span / 2 + 14 + i * 7) - 1.8, 3.6, 36, 44);
      for (let i = 0; i < 4; i++) arch(win, cx + side * (span / 2 + 12 + i * 6) - 1.4, 2.8, 50, 55);
    }
    // the apse below the half-dome, with its own windows in two rows
    const apse = P();
    arch(apse, cx - 11, 22, 72, 100);
    for (let i = 0; i < 3; i++) arch(win, cx - 7 + i * 6 - 1.3, 2.6, 76, 82);
    for (let i = 0; i < 5; i++) arch(win, cx - 9 + i * 4.5 - 1, 2, 85, 90);
    // the exedrae either side: arcades on columns, two storeys
    const arcs = P();
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) arch(arcs, cx + side * (16 + i * 6.4) - 2.2 - (side < 0 ? 0 : 0), 4.4, 84, 100);
      for (let i = 0; i < 4; i++) arch(arcs, cx + side * (15 + i * 5) - 1.6, 3.2, 70, 78);
    }
    // the aisles beyond the piers, seen through the side arches
    for (const side of [-1, 1]) {
      const x = side < 0 ? 4 : W - 22;
      for (let i = 0; i < 3; i++) arch(arcs, x + i * 6, 4.6, 80, 100);
      for (let i = 0; i < 4; i++) arch(arcs, x + i * 4.6, 3.4, 60, 70);
    }
    // the exedrae and the apse open into the lit spaces beyond: cut through, so whatever light
    // stands behind the drawing shows (the lamps of the sanctuary at night, the day's windows)
    voids(pen, arcs, night ? 0.6 : 0.8);
    voids(pen, apse, night ? 0.5 : 0.55);
    lightThrough(pen, arcs, night ? 0.85 : 0.5);
    lightThrough(pen, apse, night ? 0.8 : 0.4);
    // the windows: the sky's light through them by day, dark glass at night
    if (night) pen.part(win, 'dark', { alpha: 0.85 });
    else {
      lightThrough(pen, win, 1);
      if (pen.paint.mode !== 'silhouette') pen.part(win, 'pale');
    }
    // the piers' cornices and the gallery's string course
    const L = P();
    seg(L, 0, 58, W, 58);
    seg(L, 0, 80, W, 80);
    seg(L, 0, 27, cx - domeR, 27);
    seg(L, cx + domeR, 27, W, 27);
    detail(pen, L, 3, 0.5, 0.7);
    // the piers in shade on the side away from the light
    const sh = P();
    sh.rect(o.light > 0 ? 0 : W - 14, 27, 14, 73);
    shade(pen, sh, [0, 0, W, 100], 0.25);
  },
};

const ARCADE: KitArt = boxed({
  id: 'constantine-xi-arcade',
  kind: 'building',
  h: 26,
  aspect: 2.4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "a side of Hagia Sophia's nave: columns carrying arches on the floor, the gallery's smaller columns and arches above, a cornice between; tiles side to side. stand copies down either side of the nave",
  draw(pen, o) {
    const W = 240;
    const mass = P();
    mass.rect(0, 0, W, 100);
    // five big arches below, seven smaller above
    const holes = P();
    const n1 = 5;
    for (let i = 0; i < n1; i++) arch(holes, i * (W / n1) + 6, W / n1 - 12, 66, 100, true);
    const n2 = 7;
    for (let i = 0; i < n2; i++) arch(holes, i * (W / n2) + 5, W / n2 - 10, 22, 50, true);
    mass.addPath(holes);
    pen.part(mass, 'marble');
    // the cornice and the capitals
    const L = P();
    seg(L, 0, 54, W, 54);
    seg(L, 0, 56, W, 56);
    for (let i = 0; i <= n1; i++) {
      const x = i * (W / n1);
      seg(L, x - 6, 66, x + 6, 66);
      seg(L, x - 5, 69, x + 5, 69);
    }
    detail(pen, L, 2, 0.6, 0.8);
    // gold in the soffits and spandrels, as the mosaics were
    const sp = P();
    for (let i = 0; i < n1; i++) {
      const x = i * (W / n1) + W / n1 / 2;
      ell(sp, x, 60, 5, 2.4);
    }
    pen.part(sp, 'gold', { alpha: 0.85 });
    void o;
  },
});

const LAMP: KitArt = {
  id: 'constantine-xi-lamp',
  kind: 'prop',
  h: 30,
  aspect: 0.14,
  anchor: [0.5, 1],
  poses: { still: 1, burn: 6 },
  options: { lit: [true, false] },
  about:
    "a polykandelon, the hanging lamp of a great church: a ring of glass oil lamps on a bronze hoop about three metres across, hung on a long chain from the vault (stand it at the floor and set its height to how far up its chain is fixed); lit, its flames move in burn",
  draw(pen, o) {
    const W = 14;
    const cx = W / 2;
    const lit = opt(o, 'lit', [true, false] as const);
    const f = o.frames > 1 ? o.frame / o.frames : 0;
    // the long chain from the vault, and the short ones out to the hoop
    const ch = P();
    seg(ch, cx, 0, cx, 86);
    seg(ch, cx, 86, cx - 5.6, 91);
    seg(ch, cx, 86, cx + 5.6, 91);
    seg(ch, cx, 86, cx - 2, 91);
    seg(ch, cx, 86, cx + 2, 91);
    pen.line(ch, { w: 0.22, alpha: 0.9 });
    const hoop = P();
    ell(hoop, cx, 91.5, 6.4, 0.9);
    pen.part(hoop, 'metal');
    // the glass cups hanging from the hoop
    const cups = P();
    for (let i = 0; i < 7; i++) {
      const x = cx - 5.4 + i * 1.8;
      poly(cups, [x - 0.6, 91.6, x + 0.6, 91.6, x + 0.3, 94, x - 0.3, 94]);
    }
    pen.part(cups, 'pale', { alpha: 0.8 });
    if (lit) {
      // small oil flames, one to a cup; the glow hugs them (in a silhouette a wide glow's disc
      // reads as a dark bubble against the lit apse behind)
      for (let i = 0; i < 7; i++) flame(pen, cx - 5.4 + i * 1.8, 91.2, 0.7, 1.5, (f + i * 0.17) % 1, i);
      glow(pen, cx, 90.6, 3.2, 0.4);
    }
  },
};

const DOME: KitArt = {
  id: 'constantine-xi-dome',
  kind: 'building',
  h: 32,
  aspect: 1.25,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  about:
    "Hagia Sophia's dome seen from straight below, all its vault in gold: forty ribs running in from the ring of forty windows to the medallion at the crown, the four great arches round it, and the four pendentives with their six-winged seraphim in the corners. anchored at its centre; hang it overhead and look up",
  draw(pen, o) {
    const W = 125;
    const cx = W / 2;
    const cy = 50;
    const R = 44;
    // the vaults round the dome: gold, as the whole church's vaults were
    const vault = P();
    vault.rect(0, 0, W, 100);
    pen.part(vault, 'gold');
    // the four great arches, as broad bands that frame the dome on its square
    const arches = P();
    arches.rect(0, 0, W, 5);
    arches.rect(0, 95, W, 5);
    arches.rect(0, 0, 9, 100);
    arches.rect(W - 9, 0, 9, 100);
    pen.part(arches, 'marble');
    // the seraphim in the four pendentives: a face in six wings
    const wings = P();
    const faces = P();
    for (const [sx, sy] of [
      [cx - R * 1.02, cy - R * 0.84],
      [cx + R * 1.02, cy - R * 0.84],
      [cx - R * 1.02, cy + R * 0.84],
      [cx + R * 1.02, cy + R * 0.84],
    ]) {
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
        ell(wings, sx + Math.cos(a) * 4.2, sy + Math.sin(a) * 4.2, 5.2, 1.8, a);
      }
      circle(faces, sx, sy, 2.1);
    }
    pen.part(wings, 'accent');
    pen.part(faces, 'skin');
    // the cornice under the dome, then the dome's own gold
    const rim = P();
    circle(rim, cx, cy, R + 2.4);
    pen.part(rim, 'dark', { alpha: 0.7 });
    const d = P();
    circle(d, cx, cy, R);
    pen.part(d, 'gold');
    // the forty ribs, and the forty windows between them at the foot of the dome
    const ribs = P();
    const win = P();
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      seg(ribs, cx + Math.cos(a) * R * 0.2, cy + Math.sin(a) * R * 0.2, cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      const b = a + Math.PI / 40;
      const wx = cx + Math.cos(b) * R * 0.92;
      const wy = cy + Math.sin(b) * R * 0.92;
      ell(win, wx, wy, 3.1, 1.5, b);
    }
    pen.line(ribs, { w: 0.6, alpha: 0.6 });
    pen.part(win, 'pale');
    lightThrough(pen, win, 1);
    // the medallion at the crown
    const med = P();
    circle(med, cx, cy, R * 0.2);
    pen.part(med, 'dark', { alpha: 0.6 });
    const med2 = P();
    circle(med2, cx, cy, R * 0.15);
    pen.part(med2, 'gold');
    void o;
  },
};

/* ------------------------------------------------------------------ the Golden Gate and the legend */

const GOLDEN_GATE: KitArt = {
  id: 'constantine-xi-golden-gate',
  kind: 'building',
  h: 24,
  aspect: 2.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'the Golden Gate of Constantinople, the triumphal entry at the south end of the land walls: two great square towers of marble blocks either side of a triple arch, the middle one tallest, walled up long before 1453, with the wall running off either side',
  draw(pen, o) {
    const W = 260;
    const cx = W / 2;
    const m = P();
    // the walls running off either side
    m.rect(0, 46, W, 54);
    for (let x = 2; x < W; x += 7) m.rect(x, 42, 4, 4.2);
    // the two towers
    for (const side of [-1, 1]) {
      const x = cx + side * 46;
      m.rect(x - 22, 8, 44, 92);
      for (let mx = x - 22; mx < x + 20; mx += 6.2) m.rect(mx, 3.6, 3.6, 4.6);
    }
    // the gate block between them
    m.rect(cx - 26, 26, 52, 74);
    pen.part(m, 'marble');
    // the triple arch, walled up: the arches show as recesses with masonry inside
    const rec = P();
    arch(rec, cx - 10, 20, 52, 100);
    arch(rec, cx - 22, 8, 70, 100);
    arch(rec, cx + 14, 8, 70, 100);
    shade(pen, rec, [cx - 26, 40, cx + 26, 100], 0.35);
    const L = P();
    // the big marble courses of the towers
    for (const side of [-1, 1]) {
      const x = cx + side * 46;
      for (let y = 14; y < 100; y += 6.5) seg(L, x - 22, y, x + 22, y);
    }
    for (let y = 30; y < 100; y += 5) seg(L, cx - 26, y, cx + 26, y);
    detail(pen, L, 5, 0.4, 0.55);
    pen.line(rec, { w: 0.6, alpha: 0.7 });
    const sh = P();
    for (const side of [-1, 1]) sh.rect(cx + side * 46 + (o.light > 0 ? -22 : 10), 8, 12, 92);
    shade(pen, sh, [0, 0, W, 100], 0.18);
  },
};

const CAVE: KitArt = {
  id: 'constantine-xi-cave',
  kind: 'nature',
  h: 6,
  aspect: 2.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'the mouth of a cave in the rock, its opening a low rough arch: stand it in front of something to be found inside, and move the camera through',
  draw(pen, o) {
    const W = 220;
    const r = rng(o.seed, 17);
    const rock = P();
    // the outer outline of the rock: a low rounded mound, lumpy
    const outer: number[] = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      const x = t * W;
      const y = 100 - Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.5) * 2, 2))) * 94 + (r() - 0.5) * 5;
      outer.push(x, y);
    }
    poly(rock, [0, 100, ...outer, W, 100]);
    // the opening, cut as a hole: a low rough arch
    const hole = P();
    const pts: number[] = [];
    const n = 18;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI - (i / n) * Math.PI;
      pts.push(W / 2 + Math.cos(a) * 62 + (r() - 0.5) * 5, 100 - Math.sin(a) * 66 + (r() - 0.5) * 4);
    }
    // wound the other way, so it cuts through the rock
    const rev: number[] = [];
    for (let i = pts.length - 2; i >= 0; i -= 2) rev.push(pts[i], pts[i + 1]);
    poly(hole, rev);
    rock.addPath(hole);
    pen.part(rock, 'stone');
    const L = P();
    for (let i = 0; i < 14; i++) {
      const x = r() * W;
      const y = 20 + r() * 70;
      if (Math.abs(x - W / 2) < 66 && y > 34) continue;
      seg(L, x, y, x + (r() - 0.5) * 12, y + 6 + r() * 8);
    }
    detail(pen, L, 4, 0.6, 0.6);
  },
};

const MARBLE: KitArt = {
  id: 'constantine-xi-marble',
  kind: 'prop',
  h: 1.3,
  aspect: 2.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'the marble emperor of the legend: the last emperor lying asleep on a stone bier, turned to marble, crowned, his hands crossed on the hilt of his sword, waiting to wake. drawn so his profile reads against light behind him: crown, face, beard, the cross of the hilt, the feet',
  draw(pen, o) {
    const W = 260;
    // the bier
    const slab = P();
    slab.rect(12, 72, W - 24, 28);
    slab.rect(5, 67, W - 10, 6);
    pen.part(slab, 'stone');
    // the figure lying on it, head to the left on a cushion, face up
    const fig = P();
    poly(fig, [20, 68, 22, 57, 52, 55, 58, 68]);
    // the head, the nose and the beard against the light
    circle(fig, 40, 47, 11);
    poly(fig, [37, 37, 40.5, 31.5, 44, 37]);
    poly(fig, [45, 42, 56, 43, 54, 52, 46, 55]);
    // the crown, its points toward the top of his head
    poly(fig, [31, 38, 22, 36, 26, 41, 19, 44, 26, 47, 19, 50, 26, 53, 22, 58, 31, 56]);
    // the body under its long robe, the feet raised at the far end
    poly(fig, [50, 67, 52, 49, 62, 43, 96, 40, 126, 42, 158, 46, 190, 49, 197, 49, 199, 40, 202, 33, 205, 34, 205, 41, 207, 36, 211, 37, 212, 67]);
    // the hands crossed on the chest, and the hilt in them: the cross of the guard stands up
    ell(fig, 103, 39, 9, 5);
    fig.rect(112, 29, 3.2, 12);
    fig.rect(92, 36.6, 20, 2.6);
    circle(fig, 91, 37.9, 2.4);
    pen.part(fig, 'marble');
    // the folds of the robe and the line of the blade along the body
    const L = P();
    seg(L, 115, 41.5, 186, 47.5);
    for (let x = 78; x < 190; x += 13) seg(L, x, 49, x + 7, 65);
    seg(L, 54, 50, 196, 52);
    detail(pen, L, 3, 0.6, 0.8);
    shade(pen, slab, [0, 67, W, 100], 0.2);
    void o;
  },
};

export const ARTS: readonly KitArt[] = [PARAPET, OUTER, WALK, STOCKADE, FORTRESS, BOOM, GALATA, HILL, APSE, ARCADE, LAMP, DOME, GOLDEN_GATE, CAVE, MARBLE, SULTAN];
