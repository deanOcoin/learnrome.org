import { circle, curve, oval, poly, smooth, strip, type P as Pt } from '../figures/geom';
import type { KitArt, Pen, Role } from '../types';

/**
 * drawings made for Constantine's story: the sign as Eusebius tells it (a cross of light, and the
 * words that came with it, in Latin capitals: no Greek letters anywhere in the source), the
 * porphyry column of his forum with his statue crowned in the sun god's rays, and for the coda the
 * mosaic over the south-west door of Hagia Sophia: the Virgin enthroned with the Child, and the
 * walled city he holds out to her. the kit finds this file by its glob.
 */

/* ------------------------------------------------------------------ the cross of light */

const CROSS: KitArt = {
  id: 'constantine-i-cross',
  kind: 'emblem',
  h: 1,
  aspect: 0.72,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  about:
    "the cross of light Eusebius says Constantine and his army saw above the sun at midday (Life of Constantine 1.28): a tall cross whose arms flare a little at their ends; give it to the sign effect as its art",
  draw(pen) {
    const cx = 36;
    // one outline, so no seam shows where the arms cross: the upright, a little wider at its ends
    // as light spreads where it stops, and the crossbar a third of the way down
    const p = new Path2D();
    poly(
      [
        [cx - 4.8, 6], [cx - 7, 3], [cx + 7, 3], [cx + 4.8, 6], [cx + 4.4, 25.6],
        [66, 25.6], [69, 23.4], [69, 36.6], [66, 34.4], [cx + 4.4, 34.4],
        [cx + 4.4, 92], [cx + 7.2, 97], [cx - 7.2, 97], [cx - 4.4, 92], [cx - 4.4, 34.4],
        [6, 34.4], [3, 36.6], [3, 23.4], [6, 25.6], [cx - 4.4, 25.6],
      ],
      true,
      p,
    );
    pen.part(p, 'fire');
  },
};

/* ------------------------------------------------------------------ the words */

// roman capitals on a grid 4 wide and 6 tall (y down), each a list of strokes
type Glyph = { readonly w: number; readonly s: readonly (readonly Pt[])[] };

const ROUND: Pt[] = Array.from({ length: 25 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  return [2.1 + Math.sin(a) * 2.1, 3 - Math.cos(a) * 3] as Pt;
});
// the C opens to the right: from its upper tip over the top, round the left and back to its lower tip
const C_ARC: Pt[] = Array.from({ length: 19 }, (_, i) => {
  const a = -0.78 - (i / 18) * (Math.PI * 2 - 1.56);
  return [2.1 + Math.cos(a) * 2.1, 3 + Math.sin(a) * 3] as Pt;
});

const GLYPHS: Readonly<Record<string, Glyph>> = {
  I: { w: 0.6, s: [[[0.3, 0], [0.3, 6]]] },
  N: { w: 3.8, s: [[[0, 6], [0, 0], [3.8, 6], [3.8, 0]]] },
  H: { w: 3.7, s: [[[0, 0], [0, 6]], [[3.7, 0], [3.7, 6]], [[0, 3], [3.7, 3]]] },
  O: { w: 4.2, s: [ROUND] },
  C: { w: 3.9, s: [C_ARC] },
  G: { w: 4, s: [[...C_ARC.slice(0, -2), [3.9, 4.6], [3.9, 3.4], [2.4, 3.4]]] },
  S: {
    w: 3.5,
    s: [[[3.4, 0.9], [2.6, 0.1], [1.5, 0], [0.5, 0.4], [0.2, 1.4], [0.7, 2.4], [1.9, 3], [3, 3.6], [3.5, 4.6], [3.2, 5.6], [2.2, 6], [1, 6], [0.05, 5.2]]],
  },
  V: { w: 4, s: [[[0, 0], [2, 6], [4, 0]]] },
  E: { w: 3.3, s: [[[3.3, 0], [0, 0], [0, 6], [3.3, 6]], [[0, 3], [2.7, 3]]] },
};

const GAP = 1.5;
const SPACE = 3;

function lineWidth(text: string): number {
  let w = 0;
  for (const ch of text) w += ch === ' ' ? SPACE : (GLYPHS[ch]?.w ?? 3) + GAP;
  return Math.max(0, w - GAP);
}

/** a stroke as filled pieces: a disc at each point and a quad along each step, all wound one way */
function stroke(p: Path2D, pts: readonly Pt[], r: number): void {
  pts.forEach(([x, y], i) => {
    p.moveTo(x + r, y);
    p.arc(x, y, r, 0, Math.PI * 2);
    p.closePath();
    if (i === 0) return;
    const [ax, ay] = pts[i - 1];
    const len = Math.hypot(x - ax, y - ay) || 1;
    const nx = (-(y - ay) / len) * r;
    const ny = ((x - ax) / len) * r;
    // the same turn as the arcs (clockwise on the canvas), so overlaps add and never cut
    const q: Pt[] = [
      [ax - nx, ay - ny],
      [x - nx, y - ny],
      [x + nx, y + ny],
      [ax + nx, ay + ny],
    ];
    const area = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]);
    poly(area >= 0 ? q : [...q].reverse(), true, p);
  });
}

/** a line of capitals, centred on cx, its top at y, each glyph unit s box units */
function capitals(p: Path2D, text: string, cx: number, y: number, s: number, weight: number): void {
  let x = cx - (lineWidth(text) * s) / 2;
  for (const ch of text) {
    if (ch === ' ') {
      x += SPACE * s;
      continue;
    }
    const g = GLYPHS[ch];
    if (!g) continue;
    for (const line of g.s) stroke(p, line.map(([gx, gy]) => [x + gx * s, y + gy * s] as Pt), weight);
    x += (g.w + GAP) * s;
  }
}

const WORDS: KitArt = {
  id: 'constantine-i-words',
  kind: 'emblem',
  h: 1,
  aspect: 2.3,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  about:
    "the words Eusebius says were joined to the sign, written in light: IN HOC SIGNO / VINCES, the Latin of 'in this sign, conquer' (his Greek says 'by this, conquer'); give it to the sign effect as its art",
  draw(pen) {
    const p = new Path2D();
    capitals(p, 'IN HOC SIGNO', 115, 13, 4.2, 2.3);
    capitals(p, 'VINCES', 115, 58, 4.2, 2.3);
    pen.part(p, 'fire');
  },
};

/* ------------------------------------------------------------------ the porphyry column */

const COLUMN: KitArt = {
  id: 'constantine-i-column',
  kind: 'building',
  h: 50,
  aspect: 0.26,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the porphyry column in Constantine's forum at Constantinople: a stepped base, a shaft of purple drums bound with laurel at the joints, and on top his statue crowned with the sun god's rays, a spear in one hand and an orb in the other (the column still stands in Istanbul; the statue fell in 1106)",
  draw(pen) {
    const cx = 13;
    const base = new Path2D();
    // the steps and the tall pedestal
    poly([[1, 100], [1, 97.4], [3, 97.4], [3, 95], [5, 95], [5, 81], [4.2, 79.8], [21.8, 79.8], [21, 81], [21, 95], [23, 95], [23, 97.4], [25, 97.4], [25, 100]], true, base);
    pen.part(base, 'marble');
    const mould = new Path2D();
    poly([[5, 84], [21, 84]], false, mould);
    poly([[5, 92.4], [21, 92.4]], false, mould);
    pen.line(mould, { w: 0.25, alpha: 0.6 });

    // the shaft: seven drums of porphyry, a wreath of laurel round each joint
    const top = 25.5;
    const bottom = 79.8;
    const shaft = new Path2D();
    poly([[cx - 3.7, bottom], [cx - 3.1, top], [cx + 3.1, top], [cx + 3.7, bottom]], true, shaft);
    pen.part(shaft, 'stone', { pigment: 'imperial-purple' });
    const wreaths = new Path2D();
    for (let i = 1; i < 7; i++) {
      const y = bottom - ((bottom - top) * i) / 7;
      const w = 3.7 - (0.6 * i) / 7 + 0.55;
      poly([[cx - w, y - 0.8], [cx + w, y - 0.8], [cx + w, y + 0.8], [cx - w, y + 0.8]], true, wreaths);
    }
    pen.part(wreaths, 'plant');

    // the capital and its abacus
    const cap = new Path2D();
    poly([[cx - 3.2, top + 0.2], [cx - 4.6, top - 2.4], [cx - 5, top - 3.4], [cx + 5, top - 3.4], [cx + 4.6, top - 2.4], [cx + 3.2, top + 0.2]], true, cap);
    pen.part(cap, 'marble');

    // the statue, facing right: the weight on the back leg, the cloak behind, the arm up on the spear
    const st = top - 3.4;
    const fig = new Path2D();
    smooth(
      [
        [cx - 2.2, st], [cx - 1.8, st - 3.6], [cx - 1.9, st - 6.4], [cx - 2.4, st - 9.6], [cx - 2.1, st - 12.2],
        [cx - 1.4, st - 13.2], [cx - 1, st - 14.2], [cx - 1.1, st - 15.2], [cx - 0.2, st - 16.1], [cx + 0.9, st - 15.8],
        [cx + 1.3, st - 14.8], [cx + 1.6, st - 14.2], [cx + 1.1, st - 13.5], [cx + 1.6, st - 12.8], [cx + 2, st - 10.2],
        [cx + 1.6, st - 7], [cx + 2.2, st - 3.6], [cx + 2.5, st], [cx + 0.8, st], [cx + 0.3, st - 4.4], [cx - 0.5, st - 4.4], [cx - 0.6, st],
      ],
      true,
      fig,
    );
    // the cloak from the shoulders down the back
    smooth([[cx - 1.2, st - 12.6], [cx - 3.4, st - 10.2], [cx - 3.8, st - 6], [cx - 3.1, st - 4.4], [cx - 2.2, st - 6.6], [cx - 1.6, st - 10.4]], true, fig);
    // the arm up to the spear, and the spear standing taller than he does
    strip([[cx + 1.2, st - 12.4], [cx + 3.2, st - 13.6], [cx + 4.2, st - 16.4]], [1.1, 0.9, 0.8], fig);
    poly([[cx + 4.05, st + 0.2], [cx + 4.15, st - 22.4], [cx + 4.45, st - 22.4], [cx + 4.55, st + 0.2]], true, fig);
    poly([[cx + 3.9, st - 22.2], [cx + 4.3, st - 24.6], [cx + 4.7, st - 22.2]], true, fig);
    // the other arm forward, the orb in the hand
    strip([[cx - 0.4, st - 12.2], [cx + 0.6, st - 9.2], [cx + 2.6, st - 8.8]], [1, 0.9, 0.8], fig);
    circle(cx + 3.4, st - 9.6, 1.05, fig);
    pen.part(fig, 'metal', { pigment: 'bronze' });
    // the crown of rays, seven of them, long enough to read against the sky
    const rays = new Path2D();
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.33;
      const r0 = 1.1;
      const r1 = 3.2 + (i === 3 ? 0.4 : 0);
      const hx = cx + 0.3;
      const hy = st - 15.4;
      const nx = Math.cos(a + Math.PI / 2) * 0.32;
      const ny = Math.sin(a + Math.PI / 2) * 0.32;
      poly([[hx + Math.cos(a) * r0 + nx, hy + Math.sin(a) * r0 + ny], [hx + Math.cos(a) * r1, hy + Math.sin(a) * r1], [hx + Math.cos(a) * r0 - nx, hy + Math.sin(a) * r0 - ny]], true, rays);
    }
    pen.part(rays, 'gold');
  },
};

/* ------------------------------------------------------------------ the mosaic over the door */

/** a ring of small stones on a band: the jewels of a throne, the pearls of a hem */
function beads(pen: Pen, pts: readonly Pt[], r: number, role: Role): void {
  const p = new Path2D();
  for (const [x, y] of pts) circle(x, y, r, p);
  pen.part(p, role);
}

const CITY: KitArt = {
  id: 'constantine-i-city',
  kind: 'prop',
  h: 0.62,
  aspect: 1.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the walled city Constantine holds out in the Hagia Sophia mosaic: a ring of wall with towers and a gate, roofs and a dome behind, as small as a gift",
  draw(pen) {
    // the far wall and its towers, then the city inside, then the near wall with its gate
    const far = new Path2D();
    poly([[14, 52], [14, 40], [106, 40], [106, 52]], true, far);
    for (const x of [16, 44, 76, 104]) poly([[x - 5, 52], [x - 5, 30], [x - 6.5, 30], [x - 6.5, 26], [x + 6.5, 26], [x + 6.5, 30], [x + 5, 30], [x + 5, 52]], true, far);
    pen.part(far, 'stone');
    const inside = new Path2D();
    // a dome on its drum, roofs either side
    poly([[44, 52], [44, 30], [76, 30], [76, 52]], true, inside);
    inside.moveTo(42, 31);
    inside.arc(60, 31, 18, Math.PI, 0);
    inside.closePath();
    poly([[20, 52], [22, 36], [38, 30], [42, 36], [42, 52]], true, inside);
    poly([[78, 52], [80, 34], [94, 28], [100, 36], [100, 52]], true, inside);
    pen.part(inside, 'gold');
    const dl = new Path2D();
    for (let i = 0; i < 6; i++) poly([[47 + i * 5.2, 31], [47 + i * 5.2, 23 - Math.sin((i / 5) * Math.PI) * 9]], false, dl);
    pen.line(dl, { w: 0.6, alpha: 0.6 });
    // the near wall, its battlements, two big towers and the gate between them
    const near = new Path2D();
    poly([[4, 98], [4, 62], [116, 62], [116, 98]], true, near);
    for (let x = 6; x < 114; x += 7) poly([[x, 62], [x, 57], [x + 4, 57], [x + 4, 62]], true, near);
    for (const x of [26, 94]) poly([[x - 9, 98], [x - 9, 50], [x - 11, 50], [x - 11, 44], [x + 11, 44], [x + 11, 50], [x + 9, 50], [x + 9, 98]], true, near);
    pen.part(near, 'stone');
    const gate = new Path2D();
    gate.moveTo(50, 98);
    gate.lineTo(50, 78);
    gate.arc(60, 78, 10, Math.PI, 0);
    gate.lineTo(70, 98);
    gate.closePath();
    pen.part(gate, 'dark');
    const courses = new Path2D();
    for (const y of [72, 84]) poly([[4, y], [116, y]], false, courses);
    pen.line(courses, { w: 0.6, alpha: 0.45 });
    beads(pen, [[26, 47], [94, 47], [60, 66]], 1.6, 'accent');
  },
};

const THEOTOKOS: KitArt = {
  id: 'constantine-i-theotokos',
  kind: 'figure',
  h: 2.7,
  aspect: 0.82,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the Virgin enthroned with the Child on her lap, face on, as in the mosaic over the south-west door of Hagia Sophia: the dark blue mantle with a star on the brow and shoulders, a backless jewelled throne with a red cushion, a footstool, both haloed; the Child raises a hand in blessing",
  draw(pen) {
    const cx = 41;
    // the haloes first, behind everything
    const halo = new Path2D();
    circle(cx, 18, 12.5, halo);
    pen.part(halo, 'gold', { pigment: 'smalt-gold-light' });
    const hl = new Path2D();
    circle(cx, 18, 12.5, hl);
    circle(cx, 18, 11.2, hl);
    pen.line(hl, { w: 0.6, alpha: 0.8 });

    // the throne: a broad backless seat with a jewelled front, as in the mosaic
    const seat = new Path2D();
    poly([[10, 90], [10, 66], [72, 66], [72, 90]], true, seat);
    pen.part(seat, 'gold', { pigment: 'smalt-gold-dark' });
    beads(pen, [[18, 78], [30, 78], [52, 78], [64, 78]], 1.8, 'accent');
    beads(pen, [[24, 78], [41, 78], [58, 78]], 1.3, 'pale');
    const cushion = new Path2D();
    oval(cx, 64, 31, 3.6, 0, cushion);
    pen.part(cushion, 'accent');
    const stool = new Path2D();
    poly([[24, 100], [24, 92.5], [58, 92.5], [58, 100]], true, stool);
    pen.part(stool, 'gold', { pigment: 'smalt-gold-dark' });
    beads(pen, [[30, 96.3], [41, 96.3], [52, 96.3]], 1.2, 'pale');

    // her blue tunic below the knees, the red shoes on the stool
    const tunic = new Path2D();
    poly([[31, 66], [29, 91], [53, 91], [51, 66]], true, tunic);
    pen.part(tunic, 'cloth2', { pigment: 'smalt-blue-light' });
    const shoes = new Path2D();
    oval(35, 91.6, 3.6, 1.6, 0, shoes);
    oval(47, 91.6, 3.6, 1.6, 0, shoes);
    pen.part(shoes, 'accent');
    // the mantle over her head, falling past the shoulders to the knees
    const mantle = new Path2D();
    smooth(
      [
        [cx, 9.4], [cx + 6.4, 11], [cx + 8.6, 17], [cx + 9.4, 24], [cx + 15, 28], [cx + 18.6, 36], [cx + 20, 52], [cx + 19, 70], [cx + 13, 76],
        [cx + 4, 74], [cx, 72], [cx - 4, 74], [cx - 13, 76], [cx - 19, 70], [cx - 20, 52], [cx - 18.6, 36], [cx - 15, 28], [cx - 9.4, 24], [cx - 8.6, 17], [cx - 6.4, 11],
      ],
      true,
      mantle,
    );
    pen.part(mantle, 'cloak', { pigment: 'smalt-blue' });
    const folds = new Path2D();
    curve([[cx - 15, 34], [cx - 13, 50], [cx - 15, 68]], folds);
    curve([[cx + 15, 34], [cx + 13, 50], [cx + 15, 68]], folds);
    curve([[cx - 9, 70], [cx - 4, 66], [cx, 70]], folds);
    curve([[cx + 9, 70], [cx + 4, 66], [cx, 70]], folds);
    pen.line(folds, { w: 0.7, alpha: 0.5 });
    // the stars on the brow and the shoulders
    const stars = new Path2D();
    for (const [x, y, r] of [
      [cx, 11.6, 1.5],
      [cx - 13.4, 31, 1.7],
      [cx + 13.4, 31, 1.7],
    ] as const) {
      poly([[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], true, stars);
    }
    pen.part(stars, 'gold', { pigment: 'smalt-gold-light' });
    // her face in the opening of the mantle
    const face = new Path2D();
    oval(cx, 18.6, 4.9, 6.2, 0, face);
    pen.part(face, 'skin');
    const feat = new Path2D();
    curve([[cx - 3, 16.4], [cx - 1.8, 15.8], [cx - 0.8, 16.4]], feat);
    curve([[cx + 0.8, 16.4], [cx + 1.8, 15.8], [cx + 3, 16.4]], feat);
    curve([[cx, 17], [cx - 0.5, 20.4], [cx + 0.6, 20.8]], feat);
    curve([[cx - 1.4, 22.6], [cx, 23], [cx + 1.4, 22.6]], feat);
    pen.line(feat, { w: 0.55, alpha: 0.8 });
    const eyes = new Path2D();
    circle(cx - 1.9, 17.3, 0.7, eyes);
    circle(cx + 1.9, 17.3, 0.7, eyes);
    pen.part(eyes, 'dark');

    // the Child on her lap, haloed, in gold, his right hand raised in blessing
    const ch = new Path2D();
    circle(cx, 36.4, 6.8, ch);
    pen.part(ch, 'gold', { pigment: 'smalt-gold-light' });
    const chl = new Path2D();
    circle(cx, 36.4, 6.8, chl);
    pen.line(chl, { w: 0.5, alpha: 0.8 });
    const body = new Path2D();
    smooth([[cx - 5, 42], [cx + 5, 42], [cx + 7, 52], [cx + 9, 60], [cx, 61.5], [cx - 9, 60], [cx - 7, 52]], true, body);
    pen.part(body, 'gold', { pigment: 'smalt-gold-dark' });
    const blessing = new Path2D();
    strip([[cx - 4.6, 45], [cx - 8, 44], [cx - 9.2, 39.6]], [2.2, 2, 1.8], blessing);
    pen.part(blessing, 'gold', { pigment: 'smalt-gold-dark' });
    const skin = new Path2D();
    oval(cx, 37.2, 3.3, 3.9, 0, skin);
    circle(cx - 9.3, 38.8, 1.3, skin);
    pen.part(skin, 'skin');
    const cf = new Path2D();
    circle(cx - 1.2, 36.8, 0.45, cf);
    circle(cx + 1.2, 36.8, 0.45, cf);
    pen.part(cf, 'dark');
    // her hands holding him, one at his shoulder and one at his knee
    const hands = new Path2D();
    oval(cx + 8.6, 46, 2.2, 2.8, 20, hands);
    oval(cx - 7.2, 58, 2.4, 2, 0, hands);
    pen.part(hands, 'skin');
  },
};

export const ARTS: readonly KitArt[] = [CROSS, WORDS, COLUMN, CITY, THEOTOKOS];
