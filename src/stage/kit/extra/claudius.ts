import { smooth, strip, type P as Pt } from '../figures/geom';
import type { KitArt } from '../types';
import { P, TAU, circle, detail, ell, poly, rng, seg, shade } from '../world/g';

/**
 * drawings for Claudius's story that the shared kit lacks: his three new letters on a bronze
 * tablet, the litter the soldiers carried him off in, the gourd of Seneca's satire, the dish of
 * mushrooms, and his own hand at his history, in first person.
 */

const still = { still: 1 } as const;

/* ------------------------------------------------------------------ the letters */

/**
 * a stroke of a capital cut in bronze, level or upright, from (x0, y0) to (x1, y1), w units wide,
 * with the square serifs a letter cutter leaves at a free end
 */
function stroke(p: Path2D, x0: number, y0: number, x1: number, y1: number, w: number, serif0 = true, serif1 = true): void {
  const upright = Math.abs(x1 - x0) < Math.abs(y1 - y0);
  const h = w / 2;
  if (upright) p.rect(x0 - h, Math.min(y0, y1), w, Math.abs(y1 - y0));
  else p.rect(Math.min(x0, x1), y0 - h, Math.abs(x1 - x0), w);
  const s = w * 0.62;
  // a thin bar across the stroke's end, a little wider than the stroke
  const serif = (x: number, y: number) => {
    if (upright) p.rect(x - w * 1.05, y - s * 0.5, w * 2.1, s);
    else p.rect(x - s * 0.5, y - w * 1.05, s, w * 2.1);
  };
  if (serif0) serif(x0, y0);
  if (serif1) serif(x1, y1);
}

/** the reversed C: an arc opening to the left, thick on its curve as a cut letter is */
function antisigma(p: Path2D, cx: number, top: number, base: number, w: number): void {
  const r = (base - top) / 2;
  const cy = top + r;
  const a0 = -TAU * 0.36;
  const a1 = TAU * 0.36;
  const n = 28;
  const outer: number[] = [];
  const inner: number[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    // the stroke swells at the middle of the curve and thins toward the ends
    const t = w * (0.55 + 0.45 * Math.cos(a * 1.2));
    outer.push(cx + Math.cos(a) * (r * 0.82 + t / 2), cy + Math.sin(a) * (r + t / 2));
    inner.push(cx + Math.cos(a) * (r * 0.82 - t / 2), cy + Math.sin(a) * (r - t / 2));
  }
  const pts: number[] = [...outer];
  for (let i = inner.length - 2; i >= 0; i -= 2) pts.push(inner[i], inner[i + 1]);
  poly(p, pts);
}

const letters: KitArt = {
  id: 'claudius-letters',
  kind: 'emblem',
  h: 1,
  aspect: 1.7,
  // hung from low in its box, so it rides higher over a card's title than a coin does
  anchor: [0.5, 0.78],
  poses: still,
  about:
    "Claudius's three new letters on a bronze tablet: the turned F for consonant u, the reversed C for ps, the half H for the sound between i and u (Tacitus, Annals 11.13-14; Suetonius, Claudius 41.3)",
  draw(pen) {
    // drawn a little small and high in its box: a card's title sits over the lower part of it
    pen.ctx.save();
    pen.ctx.translate(17, 2);
    pen.ctx.scale(0.8, 0.8);
    // the tablet, with a raised rim and a rivet at each corner
    const plate = P();
    plate.rect(4, 8, 162, 84);
    pen.part(plate, 'gold');
    const rim = P();
    rim.rect(4, 8, 162, 84);
    rim.rect(11, 15, 148, 70);
    pen.part(rim, 'metal', { alpha: 0.55 });
    pen.line(rim, { w: 0.7 });
    const rivets = P();
    for (const [x, y] of [
      [8.5, 12],
      [161.5, 12],
      [8.5, 88],
      [161.5, 88],
    ]) {
      circle(rivets, x, y, 2);
    }
    pen.part(rivets, 'dark', { alpha: 0.8 });
    // the field is worn smooth where hands have touched it
    const sheen = P();
    ell(sheen, 85, 50, 60, 22, -0.08);
    pen.part(sheen, 'pale', { alpha: 0.18 });
    // three letters cut in, each with its shadow on the lower right, as light falls on a cutting
    const top = 25;
    const base = 75;
    const w = 7.2;
    const cut = P();
    // the turned F: its stem on the right, its arms reaching left at the foot and the middle
    stroke(cut, 47, top, 47, base, w, true, false);
    stroke(cut, 47, base - w / 2, 20, base - w / 2, w * 0.85, false, true);
    stroke(cut, 47, (top + base) / 2 + 2, 26, (top + base) / 2 + 2, w * 0.75, false, true);
    // the reversed C
    antisigma(cut, 79, top, base, w);
    // the half H: one stem, and half its crossbar
    stroke(cut, 124, top, 124, base, w);
    stroke(cut, 124, (top + base) / 2, 146, (top + base) / 2, w * 0.8, false, true);
    // the context is already in units: the shadow sits a unit down and to the right
    pen.ctx.save();
    pen.ctx.translate(0.9, 1.1);
    pen.part(cut, 'pale', { alpha: 0.35 });
    pen.ctx.restore();
    pen.part(cut, 'dark');
    pen.line(cut, { w: 0.4, alpha: 0.6 });
    // the scratches of long handling
    const scr = P();
    seg(scr, 30, 84, 58, 81);
    seg(scr, 104, 20, 122, 18.5);
    seg(scr, 136, 82, 152, 79);
    detail(pen, scr, 3, 0.35, 0.5);
    pen.ctx.restore();
  },
};

/* ------------------------------------------------------------------ the litter */

const litter: KitArt = {
  id: 'claudius-litter',
  kind: 'prop',
  h: 1.9,
  aspect: 2.2,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  about:
    'a covered litter, the lectica a Roman of rank was carried in: a couch under a canopy on four posts, curtains drawn, a long carrying pole at each side; hang it at shoulder height between its bearers',
  draw(pen, o) {
    const f = o.pose === 'sway' ? o.frame / Math.max(1, o.frames) : 0;
    const swing = Math.sin(f * TAU) * 1.6;
    // the two poles, the far one a shade back, running out well beyond the box
    const far = P();
    far.rect(0, 70, 220, 4.2);
    pen.part(far, 'wood', { alpha: 0.85 });
    shade(pen, far, [0, 70, 220, 74.2], 0.35);
    // the couch box and its short feet, on which it stands when set down
    const box = P();
    poly(box, [52, 62, 168, 62, 164, 86, 56, 86]);
    pen.part(box, 'wood');
    const feet = P();
    feet.rect(58, 86, 6, 12);
    feet.rect(156, 86, 6, 12);
    pen.part(feet, 'wood');
    // the canopy on its four posts, its roof a shallow curve with a crest
    const posts = P();
    posts.rect(55, 14, 3.4, 50);
    posts.rect(162, 14, 3.4, 50);
    pen.part(posts, 'wood');
    const roof = P();
    roof.moveTo(46, 18);
    roof.quadraticCurveTo(110, -2, 174, 18);
    roof.lineTo(170, 22);
    roof.quadraticCurveTo(110, 6, 50, 22);
    roof.closePath();
    pen.part(roof, 'cloak');
    const crest = P();
    for (let x = 62; x <= 158; x += 12) circle(crest, x, 9 + Math.pow((x - 110) / 52, 2) * 7, 1.6);
    pen.part(crest, 'gold');
    // the curtains, drawn shut, hanging in folds that stir as the bearers walk
    const cur = P();
    cur.moveTo(58, 21);
    cur.quadraticCurveTo(110, 12, 162, 21);
    cur.lineTo(162 + swing * 0.6, 62);
    for (let i = 0; i <= 8; i++) {
      const x = 162 - (104 * i) / 8;
      cur.quadraticCurveTo(x + 6.5 + swing, 66, x + swing * (1 - i / 8), 62);
    }
    cur.closePath();
    pen.part(cur, 'cloth2');
    const folds = P();
    for (let i = 1; i < 8; i++) {
      const x = 58 + (104 * i) / 8;
      folds.moveTo(x, 19 - Math.sin((i / 8) * Math.PI) * 6);
      folds.quadraticCurveTo(x + 1.5, 40, x + swing * 0.8, 61);
    }
    pen.line(folds, { w: 0.5, alpha: 0.7 });
    // a dark gap where the two curtains meet
    const gap = P();
    poly(gap, [104, 26, 108, 26, 109 + swing * 0.5, 60, 103 + swing * 0.5, 60]);
    pen.part(gap, 'dark', { alpha: 0.85 });
    const fringe = P();
    for (let x = 60; x < 160; x += 4) seg(fringe, x + swing * 0.9, 62, x + swing * 0.9, 65.5);
    detail(pen, fringe, 4, 0.5, 0.8);
    // the near pole over everything, with its brass caps
    const near = P();
    near.rect(0, 74, 220, 5.2);
    pen.part(near, 'wood');
    const caps = P();
    caps.rect(0, 73.4, 6, 6.4);
    caps.rect(214, 73.4, 6, 6.4);
    pen.part(caps, 'gold');
  },
};

/* ------------------------------------------------------------------ the gourd */

const gourd: KitArt = {
  id: 'claudius-gourd',
  kind: 'emblem',
  h: 1,
  aspect: 1.25,
  // hung from low in its box, so it rides higher over a card's title than a coin does
  anchor: [0.5, 0.78],
  poses: still,
  about:
    "a gourd, ribbed and squat, with its stalk, a leaf and a curling tendril: the pumpkin of Seneca's satire on Claudius's becoming a god (Apocolocyntosis)",
  draw(pen) {
    // drawn a little small and high in its box: a card's title sits over the lower part of it
    pen.ctx.save();
    pen.ctx.translate(12.5, 0);
    pen.ctx.scale(0.8, 0.8);
    const cx = 62;
    const cy = 60;
    // the leaf behind, on its stalk
    const leaf = P();
    leaf.moveTo(70, 22);
    leaf.bezierCurveTo(84, 4, 112, 4, 118, 16);
    leaf.bezierCurveTo(110, 18, 104, 26, 108, 34);
    leaf.bezierCurveTo(96, 30, 82, 34, 70, 22);
    leaf.closePath();
    pen.part(leaf, 'plant');
    const veins = P();
    seg(veins, 72, 22, 112, 14);
    seg(veins, 86, 18, 90, 8);
    seg(veins, 98, 16, 104, 6);
    seg(veins, 92, 17, 98, 27);
    pen.line(veins, { w: 0.5, alpha: 0.7 });
    // the ribs, back ones first: each a lobe of the body
    const lobes: [number, number, number][] = [
      [-30, 26, 0.75],
      [30, 26, 0.75],
      [-17, 31, 0.9],
      [17, 31, 0.9],
      [0, 33, 1],
    ];
    for (const [dx, rx, k] of lobes) {
      const lobe = P();
      ell(lobe, cx + dx, cy + 4, rx, 33 * k, 0);
      pen.part(lobe, 'accent', { pigment: 'ochre' });
      pen.line(lobe, { w: 0.6, alpha: 0.75 });
      shade(pen, lobe, [cx + dx - rx, cy - 30, cx + dx + rx, cy + 38], dx > 0 ? 0.22 : 0.08);
    }
    // the dimple at the top where the stalk comes out, and the stalk itself, bent
    const stalk = P();
    poly(stalk, [cx - 4, cy - 26, cx - 2, cy - 38, cx + 6, cy - 46, cx + 10, cy - 43, cx + 4, cy - 36, cx + 4, cy - 26]);
    pen.part(stalk, 'plant');
    pen.line(stalk, { w: 0.5, alpha: 0.8 });
    // a tendril curling off to the left
    const tendril = P();
    tendril.moveTo(cx - 2, cy - 34);
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU * 1.6;
      const r = 12 - i * 0.24;
      tendril.lineTo(cx - 22 + Math.cos(a + 0.6) * r, cy - 40 + Math.sin(a + 0.6) * r);
    }
    pen.line(tendril, { w: 0.9, alpha: 0.9 });
    // the light on its shoulder
    const lit = P();
    ell(lit, cx - 14, cy - 10, 7, 13, 0.3);
    pen.part(lit, 'pale', { alpha: 0.35 });
    pen.ctx.restore();
  },
};

/* ------------------------------------------------------------------ his page, in first person */

/**
 * one line of a Greek hand as a pen leaves it: small loops, hooks and strokes, run together,
 * from x0 to x1 along the line at y. seeded, so the same line is always the same words
 */
function script(p: Path2D, x0: number, x1: number, y: number, seed: number, size = 1): void {
  const r = rng(seed);
  let x = x0;
  while (x < x1) {
    const k = r();
    const h = 1.5 * size;
    if (k < 0.3) {
      // a round letter
      p.moveTo(x + 1.1 * size, y - h * 0.5);
      p.ellipse(x + 0.6 * size, y - h * 0.5, 0.6 * size, h * 0.5, 0, 0, TAU);
    } else if (k < 0.55) {
      // an upright with a hook
      p.moveTo(x, y - h);
      p.lineTo(x + 0.15 * size, y);
      p.quadraticCurveTo(x + 0.6 * size, y + 0.2, x + 0.9 * size, y - h * 0.4);
    } else if (k < 0.75) {
      // an open curve
      p.moveTo(x + 1.1 * size, y - h * 0.9);
      p.quadraticCurveTo(x - 0.2 * size, y - h * 0.6, x + 0.3 * size, y);
      p.quadraticCurveTo(x + 0.8 * size, y + 0.2, x + 1.2 * size, y - h * 0.3);
    } else if (k < 0.9) {
      // a tall stroke, rising above the line
      p.moveTo(x + 0.2 * size, y - h * 1.7);
      p.lineTo(x + 0.4 * size, y + 0.1);
    } else {
      // a gap between words
      x += 1.2 * size;
    }
    x += (1.25 + r() * 0.5) * size;
  }
}

const holdHistory: KitArt = {
  id: 'claudius-hold-history',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { write: 8, still: 1 },
  about:
    "first person: Claudius's own hand writing his history in Greek on a sheet of papyrus, two columns already full, the reed pen at the line, the lamp's light from the left (Suetonius, Claudius 41-42)",
  draw(pen, o) {
    const ph = o.pose === 'write' ? o.frame / Math.max(1, o.frames) : 0.5;
    // the board and the sheet on it, seen from his chair, its far edge narrower
    const board = P();
    poly(board, [30, 100, 54, 52, 124, 52, 148, 100]);
    pen.part(board, 'wood');
    shade(pen, board, [30, 52, 148, 100], 0.12);
    const top = 55.5;
    const edgeL = (y: number) => 61 - ((y - top) / 44.5) * 20.5;
    const edgeR = (y: number) => 117 + ((y - top) / 44.5) * 20.5;
    const sheet = P();
    poly(sheet, [edgeL(100), 100, edgeL(top), top, edgeR(top), top, edgeR(100), 100]);
    // the desk the board lies on, its front edge across the bottom of the view
    const desk = P();
    poly(desk, [0, 88, 178, 88, 178, 100, 0, 100]);
    pen.part(desk, 'wood', { alpha: 0.9 });
    pen.part(board, 'wood');
    pen.part(sheet, 'pale');
    pen.line(sheet, { w: 0.4, alpha: 0.7 });
    // the sheet's fibres, laid across it
    const fib = P();
    for (let y = top + 2; y < 100; y += 2.6) seg(fib, edgeL(y) + 0.6, y, edgeR(y) - 0.6, y);
    detail(pen, fib, 2.6, 0.18, 0.18);
    // two columns: each line's ends follow the sheet's slanting sides
    const lineAt = (i: number) => top + 4.4 + i * 3 + i * i * 0.04;
    const words = P();
    // the lower part of the sheet is still blank: that is where the captions run, on a phone over
    // the lower third of the sheet, so the writing stops above it
    const current = 4;
    let nib: Pt = [0, 0];
    for (let i = 0; i < 6; i++) {
      const y = lineAt(i);
      const a = edgeL(y) + 3;
      const b = edgeR(y) - 3;
      const mid = (a + b) / 2;
      const size = 0.62 + (y - top) / 170;
      // the left column is full; the right is written down to the line the pen is on
      script(words, a, mid - 2.5, y, 11 + i, size);
      if (i < current) script(words, mid + 2.5, b, y, 41 + i, size);
      else if (i === current) {
        const end = mid + 2.5 + (b - mid - 2.5) * (0.15 + ph * 0.55);
        script(words, mid + 2.5, end, y, 41 + i, size);
        nib = [end + 0.5, y + 0.2];
      }
    }
    // light and fine: the ink look outlines every dark stroke, and a dark hand turns to blots
    pen.line(words, { w: 0.16, alpha: 0.42 });
    // a heading over the left column
    const head = P();
    script(head, edgeL(top) + 8, edgeL(top) + 22, top + 2.4, 7, 0.8);
    pen.line(head, { w: 0.2, alpha: 0.6 });
    // the inkpot at the board's top right
    const pot = P();
    poly(pot, [125, 58, 126, 50, 136, 50, 137, 58]);
    pen.part(pot, 'metal');
    const potTop = P();
    ell(potTop, 131, 50, 5, 1.3);
    pen.part(potTop, 'dark');
    // the hand, seen from above as it writes: big, close, running off the corner of the view. u
    // runs up the reed from the nib, v across it toward the wrist; S sizes the hand
    const S = 1.75;
    const d: Pt = [0.82, -0.57];
    const q: Pt = [0.57, 0.82];
    const at = (u: number, v: number): Pt => [nib[0] + (d[0] * u + q[0] * v) * S, nib[1] + (d[1] * u + q[1] * v) * S];
    const ring = (pts: readonly (readonly [number, number])[], path: Path2D) => smooth(pts.map(([u, v]) => [...at(u, v)] as [number, number]), true, path);
    // the reed's shadow on the page, thrown away from the lamp
    pen.part(strip([at(-0.2, 0.6), at(14, 6)], [0.3, 1.2]), 'dark', { alpha: 0.16 });
    // the sleeve, then the hand: the back of it, the curled fingers under it
    pen.part(strip([at(4, 26), at(-8, 60)], [30, 40], undefined, false), 'dark');
    const hand = P();
    ring(
      [
        [19, 0.6],
        [22.5, 1.6],
        [24.6, 4.6],
        [25.6, 8.6],
        [25, 12.6],
        [22, 17],
        [17, 21.5],
        [11, 24.5],
        [5, 27],
        [-1.5, 22],
        [-2.6, 16],
        [-1.6, 12],
        [0.8, 8.6],
        [2.2, 5.8],
        [2.6, 3],
        [3.4, 1.2],
        [8, 1.6],
        [14, 1.4],
      ],
      hand,
    );
    pen.part(hand, 'cloak');
    pen.line(hand, { w: 0.5, alpha: 0.85 });
    const knuckles = P();
    for (const [u, v] of [
      [22.6, 3.6],
      [23.6, 7.6],
      [23.2, 11.6],
    ] as const) {
      const c0 = at(u - 1.4, v - 0.6);
      const c1 = at(u, v);
      const c2 = at(u - 1.2, v + 1.4);
      knuckles.moveTo(c0[0], c0[1]);
      knuckles.quadraticCurveTo(c1[0], c1[1], c2[0], c2[1]);
    }
    // where the curled fingers fold under
    const f0 = at(1.2, 9.5);
    const f1 = at(7, 12);
    knuckles.moveTo(f0[0], f0[1]);
    knuckles.quadraticCurveTo((f0[0] + f1[0]) / 2, (f0[1] + f1[1]) / 2 + 1, f1[0], f1[1]);
    const g0 = at(-0.6, 15);
    const g1 = at(5, 17.5);
    knuckles.moveTo(g0[0], g0[1]);
    knuckles.quadraticCurveTo((g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2 + 1, g1[0], g1[1]);
    pen.line(knuckles, { w: 0.4, alpha: 0.7 });
    // the reed, from the nib up past the knuckles
    pen.part(strip([at(0, 0), at(34, -0.6)], [0.35, 1.25]), 'wood');
    // the forefinger along the reed, its two joints and its nail, and the thumb against it
    const fore = P();
    ring(
      [
        [4.2, -0.5],
        [9, -1.2],
        [14.5, -1.1],
        [19.5, -0.5],
        [21, 1],
        [19, 1.7],
        [14, 1.5],
        [9, 1.3],
        [5, 0.8],
        [3.6, 0.2],
      ],
      fore,
    );
    pen.part(fore, 'cloak');
    pen.line(fore, { w: 0.45, alpha: 0.9 });
    const creases = P();
    for (const u of [9.5, 14.8]) {
      const c0 = at(u, -1.1);
      const c1 = at(u + 0.3, 1.4);
      creases.moveTo(c0[0], c0[1]);
      creases.lineTo(c1[0], c1[1]);
    }
    pen.line(creases, { w: 0.35, alpha: 0.7 });
    const nail = P();
    ring(
      [
        [4.6, -0.3],
        [6.6, -0.7],
        [6.8, 0.5],
        [4.8, 0.6],
      ],
      nail,
    );
    pen.part(nail, 'pale', { alpha: 0.75 });
    pen.line(nail, { w: 0.3, alpha: 0.6 });
    const thumb = P();
    ring(
      [
        [7.2, -2.2],
        [11.5, -3.6],
        [16.5, -3.4],
        [20.5, -2],
        [21.5, -0.4],
        [17.5, -0.9],
        [12, -1.3],
        [8.2, -1.1],
      ],
      thumb,
    );
    pen.part(thumb, 'cloak');
    pen.line(thumb, { w: 0.45, alpha: 0.9 });
    // the lamp's light from the left, warm on the sheet
    pen.glow(4, 52, 80, pen.colour('fire'), 0.26);
  },
};

/* ------------------------------------------------------------------ the dish */

/** one mushroom on the dish, cap to the light, at (x, y) its foot, s its size */
function shroom(pen: Parameters<KitArt['draw']>[0], x: number, y: number, s: number, lean: number): void {
  pen.ctx.save();
  pen.ctx.translate(x, y);
  pen.ctx.rotate(lean);
  const st = P();
  poly(st, [-2.2 * s, 0, -1.6 * s, -6 * s, 1.6 * s, -6 * s, 2.2 * s, 0]);
  pen.part(st, 'pale');
  pen.line(st, { w: 0.35, alpha: 0.7 });
  const cap = P();
  cap.moveTo(-7 * s, -5.4 * s);
  cap.quadraticCurveTo(-6.6 * s, -14 * s, 0, -14 * s);
  cap.quadraticCurveTo(6.6 * s, -14 * s, 7 * s, -5.4 * s);
  cap.quadraticCurveTo(0, -4 * s, -7 * s, -5.4 * s);
  cap.closePath();
  pen.part(cap, 'accent', { pigment: 'saffron' });
  pen.line(cap, { w: 0.45, alpha: 0.85 });
  const gills = P();
  for (let i = -5; i <= 5; i += 1.6) seg(gills, i * s, -5.2 * s, i * 0.7 * s, -7 * s);
  detail(pen, gills, 1.6 * s, 0.3, 0.6);
  pen.ctx.restore();
}

const dish: KitArt = {
  id: 'claudius-dish',
  kind: 'prop',
  h: 1.05,
  aspect: 1.15,
  anchor: [0.5, 1],
  poses: still,
  about:
    "a little three-legged dining table with a silver dish heaped with Caesar's mushrooms, Claudius's favourite, and a cup beside: the dinner of October 54 as Tacitus, Suetonius and Dio tell it",
  draw(pen) {
    // three legs curving out to lion feet, the far one fainter
    const legs = P();
    for (const [x0, x1] of [
      [40, 26],
      [75, 89],
    ]) {
      legs.moveTo(x0 - 2.4, 52);
      legs.bezierCurveTo(x0 - 3, 70, x1 + (x1 < 57 ? 4 : -4), 84, x1, 96);
      legs.lineTo(x1 + (x1 < 57 ? 5 : -5), 98);
      legs.bezierCurveTo(x1 + (x1 < 57 ? 9 : -9), 86, x0 + 3, 70, x0 + 2.4, 52);
      legs.closePath();
    }
    const back = P();
    back.rect(56, 52, 4.4, 44);
    pen.part(back, 'wood', { alpha: 0.8 });
    shade(pen, back, [56, 52, 61, 96], 0.4);
    pen.part(legs, 'wood');
    pen.line(legs, { w: 0.5, alpha: 0.7 });
    const paws = P();
    ell(paws, 26, 97, 5, 2.6);
    ell(paws, 89, 97, 5, 2.6);
    pen.part(paws, 'gold');
    // the round top, seen a little from above
    const top = P();
    ell(top, 57.5, 50, 46, 6.5);
    pen.part(top, 'marble');
    pen.line(top, { w: 0.6 });
    const edge = P();
    poly(edge, [11.5, 50, 103.5, 50, 103.5, 54, 11.5, 54]);
    pen.part(edge, 'stone');
    // the dish, and the mushrooms heaped on it
    const plate = P();
    ell(plate, 52, 45, 30, 4.4);
    pen.part(plate, 'metal');
    pen.line(plate, { w: 0.5, alpha: 0.8 });
    const heap: [number, number, number, number][] = [
      [36, 44, 0.95, -0.25],
      [66, 44.5, 0.9, 0.3],
      [44, 42, 1.15, -0.08],
      [58, 42.5, 1.1, 0.14],
      [51, 39, 1.25, 0.02],
    ];
    for (const [x, y, s, lean] of heap) shroom(pen, x, y, s, lean);
    // a cup at the dish's side
    const cup = P();
    poly(cup, [86, 47, 84.5, 36, 96.5, 36, 95, 47]);
    pen.part(cup, 'metal');
    const rim = P();
    ell(rim, 90.5, 36, 6, 1.4);
    pen.part(rim, 'dark', { alpha: 0.7 });
    pen.line(cup, { w: 0.45, alpha: 0.8 });
  },
};

export const ARTS: readonly KitArt[] = [letters, litter, gourd, dish, holdHistory];

