import type { KitArt, Pen } from '../types';
import { P, blob, circle, detail, poly, rng, seg, shade, voids } from '../world/g';

/**
 * drawings made for Caesar's story: the heroic statue (Alexander at Gades, Pompey in the hall where
 * Caesar died), Alesia on its hill, the works he dug round it and the traps in front of them, and
 * the fold of toga he drew over his face on the Ides, held to the view in first person. the kit
 * finds this file by its glob, so no shared file changes.
 */

/* ------------------------------------------------------------------ a heroic statue */

const HOLDS = ['spear', 'globe'] as const;

const STATUE_HERO: KitArt = {
  id: 'statue-hero',
  kind: 'building',
  h: 7,
  aspect: 0.62,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { holds: HOLDS, metal: [true, false] },
  about:
    'a heroic statue on a tall moulded pedestal, bare but for a cloak on one shoulder: with a long spear in the raised hand (Alexander, as Lysippus made him) or the arm held out over the crowd and a globe in the other hand (Pompey in his hall); bronze, or marble with metal false',
  draw(pen, o) {
    const holds = HOLDS.includes(o.v.holds as (typeof HOLDS)[number]) ? (o.v.holds as (typeof HOLDS)[number]) : 'spear';
    const role = o.v.metal === false ? 'marble' : 'metal';
    const tint = o.v.metal === false ? undefined : { pigment: 'bronze' };
    // the pedestal: plinth, base moulding, the die, the cornice. the die's two mouldings are steps
    // in its outline, a fillet under the cornice and one over the base, and its face is left
    // plain: drawn as two thin lines across it, a mosaic broke them into a pair of dark stones
    // over a curved row, and the block smiled
    const ped = P();
    ped.rect(9, 94, 44, 6);
    poly(ped, [10, 94, 12, 90.5, 50, 90.5, 52, 94]);
    ped.rect(13.6, 88.4, 34.8, 2.1);
    ped.rect(15, 68, 32, 22.5);
    ped.rect(13.6, 68, 34.8, 2.1);
    poly(ped, [11, 68, 13, 64.6, 49, 64.6, 51, 68]);
    ped.rect(12.5, 62.5, 37, 2.4);
    pen.part(ped, 'marble');
    shade(pen, ped, [9, 62, 53, 100], 0.08);

    // the figure, weight on the back leg, the front knee forward and relaxed, the head turned up
    // a little: one smooth outline, so it reads as bronze and not as a cut card
    const f = P();
    smoothLoop(f, [
      31, 62.4, 25.5, 62.6, 25.6, 60, 24.6, 53.5, 25.4, 48, 24.2, 42, 23.4, 37.5, // the standing leg
      24.4, 33.5, 24, 30, 22.6, 24, 23.2, 19.4, 25.6, 16.6, 26, 14.8, // back and neck
      25.2, 11.4, 26.8, 7.6, 30.4, 6.6, 32.4, 9, 33.6, 11.2, 32.8, 12.6, 32.2, 14, 30.2, 15.4, // the head
      30.6, 16.8, 33.6, 19.6, 34.8, 23, 33.8, 29, 33.2, 35.4, // chest and belly
      35.6, 40.4, 37.4, 47, 36.2, 53.6, 36.6, 60.4, 39.6, 62.2, 35, 62.4, 33.8, 54.4, 33.6, 48.4, 30.4, 42, // the free leg
      29.6, 48.4, 30, 54, 29.6, 60.2,
    ]);
    // the hair swept up from the brow, as Alexander wore it (and Pompey copied)
    blob(f, [25, 9.8, 25.6, 5.8, 28.6, 3.8, 31.8, 4.6, 32.8, 7.2, 30.4, 7.4, 27.2, 8.6]);
    if (holds === 'spear') {
      // the far arm raised to the spear; the near one hangs a little away from the hip
      smoothLoop(f, [30.6, 18.2, 33.4, 18, 37.6, 12.6, 40, 6.8, 42.2, 7.2, 39.8, 13.8, 34.4, 21.6]);
      circle(f, 41.1, 6.2, 1.7);
      smoothLoop(f, [23, 19.6, 25.4, 20.6, 24.4, 28, 22.6, 35.4, 21.4, 40.2, 19.8, 39.6, 20.6, 34.4, 21.2, 27.4]);
      f.rect(40.3, 0.8, 1.2, 61.8);
      poly(f, [39.8, 1.4, 40.9, -3.4, 42, 1.4]);
    } else {
      // the far arm held out over the crowd; the near hand holds the globe before the waist
      smoothLoop(f, [30.6, 18.4, 36, 17.2, 44.4, 14.8, 46.2, 15.8, 45.2, 17.6, 36.8, 21.2, 32.4, 22.6]);
      smoothLoop(f, [23.2, 19.8, 25.4, 20.4, 26.4, 27, 30, 29.8, 29.6, 32.2, 24.6, 29.6, 22.8, 26]);
      circle(f, 31.6, 30.8, 3.1);
    }
    pen.part(f, role, tint);
    // the cloak pinned at the shoulder and falling behind to the knee, over the near forearm
    const cloak = P();
    smoothLoop(cloak, [24.4, 18.4, 21, 21.6, 19.4, 29.6, 19.6, 39.6, 18.4, 49.4, 21.4, 51, 23, 44, 23.8, 34, 24.6, 26]);
    pen.part(cloak, role, tint);
    const lines = P();
    seg(lines, 26, 27.6, 32.6, 27.2);
    seg(lines, 26.4, 32.4, 32.4, 32.2);
    seg(lines, 20.6, 30, 20.4, 46);
    seg(lines, 22.2, 28, 21.8, 44);
    detail(pen, lines, 2.5, 0.3, 0.6);
  },
};

/** a closed curve through every point (catmull-rom turned into beziers): a body's outline */
function smoothLoop(p: Path2D, pts: readonly number[]): Path2D {
  const n = pts.length / 2;
  const x = (i: number) => pts[((i + n) % n) * 2];
  const y = (i: number) => pts[((i + n) % n) * 2 + 1];
  p.moveTo(x(0), y(0));
  for (let i = 0; i < n; i++) {
    const c1x = x(i) + (x(i + 1) - x(i - 1)) / 6;
    const c1y = y(i) + (y(i + 1) - y(i - 1)) / 6;
    const c2x = x(i + 1) - (x(i + 2) - x(i)) / 6;
    const c2y = y(i + 1) - (y(i + 2) - y(i)) / 6;
    p.bezierCurveTo(c1x, c1y, c2x, c2y, x(i + 1), y(i + 1));
  }
  p.closePath();
  return p;
}

/* ------------------------------------------------------------------ alesia on its hill */

const OPPIDUM: KitArt = {
  id: 'oppidum',
  kind: 'building',
  h: 160,
  aspect: 6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a Gallic hill town on its plateau, as Alesia stood on Mont Auxois: steep wooded scarps easing into the plain, a wall along the brow, the roofs of round houses above it',
  draw(pen, o) {
    const W = 600;
    const r = rng(o.seed, 3);
    const top = 36;
    const edgeL = 150;
    const edgeR = 462;
    // the brow, then a scarp that is steep under the wall and eases out into the plain
    const yAt = (x: number): number => {
      const dl = Math.max(0, edgeL - x) / 138;
      const dr = Math.max(0, x - edgeR) / 132;
      const d = Math.min(1, Math.max(dl, dr));
      const fall = 1 - Math.pow(1 - d, 2.3);
      const wob = Math.sin(x * 0.07 + o.seed) * 1.1 + Math.sin(x * 0.19 + 2) * 0.5;
      return top + (100 - top) * fall + wob * (1 - d * 0.6);
    };
    const hill = P();
    hill.moveTo(0, 100);
    for (let x = 0; x <= W; x += 3) hill.lineTo(x, yAt(x));
    hill.lineTo(W, 100);
    hill.closePath();
    pen.part(hill, 'earth');

    // woods on the scarps, thinning toward the plain
    const trees = P();
    for (let x = 14; x < W - 10; x += 4 + r() * 4) {
      const onSlope = x < edgeL - 4 || x > edgeR + 4;
      if (!onSlope && r() < 0.85) continue;
      const y = yAt(x) + 1 + r() * 2;
      if (y > 97) continue;
      const s = 2.2 + r() * 2.4;
      blob(trees, [x - s, y + 1, x - s * 0.8, y - s, x, y - s * 1.6, x + s * 0.9, y - s * 0.9, x + s, y + 1]);
    }
    pen.part(trees, 'plant');
    shade(pen, trees, [0, top, W, 100], 0.3);

    // houses inside the wall: round houses with tall conical thatch, a few long halls
    const roofs = P();
    for (let x = edgeL + 6; x < edgeR - 6; x += 7 + r() * 9) {
      const y = yAt(x) - 2.6;
      if (r() < 0.72) {
        const w = 3.2 + r() * 2.6;
        const h = 4 + r() * 3.2;
        poly(roofs, [x - w, y, x - w * 0.15, y - h, x + w * 0.15, y - h, x + w, y]);
      } else {
        const w = 7 + r() * 6;
        const h = 3 + r() * 1.5;
        poly(roofs, [x - w / 2, y, x - w / 2 + 1.5, y - h, x + w / 2 - 1.5, y - h, x + w / 2, y]);
      }
    }
    pen.part(roofs, 'wood');
    shade(pen, roofs, [edgeL, top - 12, edgeR, top + 4], 0.2);

    // the wall along the brow: a stone face laced with timber, posts of a breastwork on top
    const wall = P();
    const wallTop = (x: number) => yAt(x) - 3.4;
    wall.moveTo(edgeL - 10, yAt(edgeL - 10) + 1.5);
    for (let x = edgeL - 10; x <= edgeR + 10; x += 2) wall.lineTo(x, wallTop(x));
    for (let x = edgeR + 10; x >= edgeL - 10; x -= 2) wall.lineTo(x, yAt(x) + 1.5);
    wall.closePath();
    pen.part(wall, 'stone');
    const posts = P();
    for (let x = edgeL - 9; x < edgeR + 9; x += 2.4) poly(posts, [x, wallTop(x) + 0.3, x, wallTop(x) - 1.6, x + 0.9, wallTop(x) - 1.6, x + 0.9, wallTop(x) + 0.3]);
    pen.part(posts, 'wood');
    // the gate: a gap with a tower each side, at the west end where the plain comes up
    const gx = edgeL + 22;
    const gate = P();
    gate.rect(gx - 5, wallTop(gx) - 4, 3, 7);
    gate.rect(gx + 2, wallTop(gx) - 4, 3, 7);
    pen.part(gate, 'wood');
    const beams = P();
    for (let x = edgeL - 8; x < edgeR + 8; x += 5) seg(beams, x, wallTop(x) + 1.6, x + 0.01, wallTop(x) + 2.6);
    detail(pen, beams, 5, 0.35, 0.5);
    // a few fields and tracks on the plain below
    const fields = P();
    for (let k = 0; k < 14; k++) {
      const x = r() * W;
      const y = 94 + r() * 5;
      if (y < yAt(x) + 2) continue;
      seg(fields, x - 16, y, x + 16, y + (r() - 0.5) * 1.5);
    }
    detail(pen, fields, 4, 0.4, 0.3);
  },
};

/* ------------------------------------------------------------------ the siege works */

const SIEGE_LINE: KitArt = {
  id: 'siege-line',
  kind: 'building',
  h: 9,
  aspect: 5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "Caesar's lines at Alesia from the side, as he describes them: an earth rampart, a wattle breastwork with battlements, timber towers 80 feet apart. tiles side to side",
  draw(pen) {
    const W = 500;
    // the rampart of earth, its face battered back
    const bank = P();
    poly(bank, [0, 100, 0, 63, W, 63, W, 100]);
    pen.part(bank, 'earth');
    const sod = P();
    for (let y = 69; y < 100; y += 5) seg(sod, 0, y, W, y);
    detail(pen, sod, 5, 0.3, 0.35);
    // the breastwork of hurdles, with its battlements
    const lorica = P();
    poly(lorica, [0, 64, 0, 51, W, 51, W, 64]);
    for (let x = 2; x < W; x += 13) lorica.rect(x, 45.5, 7, 6);
    pen.part(lorica, 'wood');
    const wattle = P();
    for (let x = 1.5; x < W; x += 3.2) seg(wattle, x, 52, x, 63);
    for (let y = 54; y < 63; y += 3) seg(wattle, 0, y, W, y);
    detail(pen, wattle, 3, 0.25, 0.45);
    // timber towers, eighty feet apart: four posts, braces, a fighting deck and its screen
    for (const tx of [125, 375]) {
      const w = 34;
      const x0 = tx - w / 2;
      const frame = P();
      frame.rect(x0, 18, 3, 82);
      frame.rect(x0 + w - 3, 18, 3, 82);
      frame.rect(tx - 1.5, 18, 3, 82);
      // braces: a cross in each storey
      for (const [ya, yb] of [
        [24, 44],
        [44, 64],
      ]) {
        poly(frame, [x0 + 2, ya, x0 + 4.2, ya, tx + 1, yb, tx - 1.2, yb]);
        poly(frame, [x0 + w - 2, ya, x0 + w - 4.2, ya, tx - 1, yb, tx + 1.2, yb]);
        frame.rect(x0, yb - 1.2, w, 2.4);
      }
      // the deck's screen of planks and its roof
      frame.rect(x0 - 2, 10, w + 4, 11);
      poly(frame, [x0 - 4, 11, tx, 2, x0 + w + 4, 11]);
      pen.part(frame, 'wood');
      const planks = P();
      for (let x = x0; x < x0 + w + 2; x += 3) seg(planks, x, 11, x, 20);
      detail(pen, planks, 3, 0.3, 0.5);
      const slit = P();
      slit.rect(x0 + 6, 13.5, w - 12, 2.4);
      voids(pen, slit, 0.85);
    }
  },
};

/* ------------------------------------------------------------------ the traps in front */

const STAKES: KitArt = {
  id: 'stakes',
  kind: 'prop',
  h: 1.4,
  aspect: 6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "the traps in front of Caesar's lines at Alesia: rows of sharpened stakes and branches leaning out at the enemy, what his soldiers called lilies and goads. tiles side to side",
  draw(pen, o) {
    const W = 600;
    const r = rng(o.seed, 17);
    const p = P();
    for (let row = 0; row < 2; row++) {
      for (let x = (row ? 5 : 0) + r() * 3; x < W - 3; x += (row ? 15 : 11) + r() * 6) {
        const h = (row ? 46 : 62) + r() * (row ? 22 : 34);
        const lean = (r() - 0.65) * 0.5;
        const w = 1.6 + r() * 1.4;
        const tx = x + Math.sin(lean) * h;
        const ty = 100 - Math.cos(lean) * h;
        // a shaft sharpened to a point, a stub of branch on some
        poly(p, [x - w, 100, tx - w * 0.5, ty + 5, tx, ty, tx + w * 0.5, ty + 5, x + w, 100]);
        if (r() < 0.35) {
          const k = 0.45 + r() * 0.25;
          const bx = x + (tx - x) * k;
          const by = 100 + (ty - 100) * k;
          poly(p, [bx, by, bx + 7 + r() * 4, by - 9 - r() * 5, bx + 1.2, by - 1.5]);
        }
      }
    }
    pen.part(p, 'wood');
    // the pits' lips at the foot
    const lips = P();
    for (let x = 4; x < W; x += 30 + r() * 10) circle(lips, x, 100, 3 + r() * 2);
    pen.part(lips, 'earth');
  },
};

/* ------------------------------------------------------------------ the toga, in first person */

const TOGA_FOLD: KitArt = {
  id: 'toga-fold',
  kind: 'prop',
  h: 2.4,
  aspect: 1.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "first person: a fold of toga drawn up over the eyes, its hem gathered in a fist. put it on the camera and raise it (at y from about -2.9 to -1.2, 1 m ahead) to cover the view",
  draw(pen, o) {
    const W = 120;
    const r = rng(o.seed, 29);
    // the hem hangs in soft scallops between the points where the wool is gathered, highest at
    // the fist that pulls it up, at the left
    const hem: number[] = [-4, 17, 9, 11.5, 21, 17.5, 34, 4.5, 47, 15.5, 61, 10.5, 77, 19, 94, 12.5, 108, 18.5, 124, 14];
    for (let k = 1; k < hem.length; k += 2) hem[k] += (r() - 0.5) * 1.2;
    const cloth = P();
    cloth.moveTo(-4, 101);
    cloth.lineTo(hem[0], hem[1]);
    smoothOpen(cloth, hem);
    cloth.lineTo(W + 4, 101);
    cloth.closePath();
    pen.part(cloth, 'pale');
    // the folds run down from the grip, fanning out
    const folds = P();
    for (let k = 0; k < 9; k++) {
      const x0 = 30 + k * 2.2 - 8;
      const x1 = -10 + k * 17 + (r() - 0.5) * 6;
      folds.moveTo(x0, 8 + Math.abs(k - 4) * 0.9);
      folds.quadraticCurveTo((x0 + x1) / 2 + (r() - 0.5) * 8, 40, x1, 100);
    }
    pen.line(folds, { w: 0.5, alpha: 0.55 });
    shade(pen, cloth, [0, 0, W, 100], 0.12);
    // the fist that pulls it up, seen from behind, its knuckles over the hem
    drawFist(pen, 34, 9.5);
  },
};

/** an open curve through every point, from the first (catmull-rom turned into beziers) */
function smoothOpen(p: Path2D, pts: readonly number[]): void {
  const n = pts.length / 2;
  const x = (i: number) => pts[Math.min(n - 1, Math.max(0, i)) * 2];
  const y = (i: number) => pts[Math.min(n - 1, Math.max(0, i)) * 2 + 1];
  for (let i = 0; i < n - 1; i++) {
    p.bezierCurveTo(x(i) + (x(i + 1) - x(i - 1)) / 6, y(i) + (y(i + 1) - y(i - 1)) / 6, x(i + 1) - (x(i + 2) - x(i)) / 6, y(i + 1) - (y(i + 2) - y(i)) / 6, x(i + 1), y(i + 1));
  }
}

function drawFist(pen: Pen, x: number, y: number): void {
  const f = P();
  smoothLoop(f, [x - 7.5, y + 8, x - 8.5, y - 0.5, x - 5.5, y - 5, x + 0, y - 6, x + 4.5, y - 5.4, x + 8.4, y - 1.6, x + 8, y + 8]);
  pen.part(f, 'skin');
  const k = P();
  for (let i = 0; i < 3; i++) seg(k, x - 4.5 + i * 3.6, y - 4, x - 4 + i * 3.6, y - 1);
  pen.line(k, { w: 0.4, alpha: 0.6 });
}

export const ARTS: readonly KitArt[] = [STATUE_HERO, OPPIDUM, SIEGE_LINE, STAKES, TOGA_FOLD];
