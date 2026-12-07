import { circle, curve, oval, smooth, strip, type P as Pt, type Q } from '../figures/geom';
import type { KitArt, Pen, Role } from '../types';
import { detail, loop, opt, P, rng, TAU } from '../world/g';

/** fill each shape on its own: two shapes overlapping in one path can cut a hole where they cross */
const each = (pen: Pen, role: Role, shapes: readonly Path2D[]) => {
  for (const s of shapes) pen.part(s, role);
};

/**
 * drawings for the story of Romulus, told as a shadow play: the lower edge of the screen the
 * puppets stand on, the basket on the flood, a woodpecker and a vulture, the plough and the new
 * wall, the hills of Rome, the huts the Palatine really shows, and the listeners in front of the
 * screen. every one is a cut-out first: big readable outlines, with the detail lines cut through
 * the leather so the lamp shows in them.
 */

/* ------------------------------------------------------------------ the screen's lower edge */

/**
 * the dark ground the puppets stand on, wide and deep so it fills the bottom of any screen. the
 * ground line is at the anchor; the strip tiles side to side (its edge loops)
 */
const GROUND: KitArt = {
  id: 'romulus-ground',
  kind: 'nature',
  h: 9,
  aspect: 3.4,
  anchor: [0.5, 0.07],
  poses: { still: 1 },
  options: { edge: ['grass', 'bank', 'rock', 'water'], thin: [false, true] },
  about: 'the ground of a shadow play: a dark strip whose top edge is grass, a reedy river bank, rock or still water; it tiles, and reaches well below the ground line, or with thin is a ledge half a metre deep with the lit screen under it',
  draw(pen, o) {
    const W = 340;
    const edge = opt(o, 'edge', ['grass', 'bank', 'rock', 'water'] as const);
    const r = rng(o.seed, 3);
    const f = loop(o.seed, 5, 6, 1.2, edge === 'rock');
    // the ground line sits at y = 7 (the anchor); a unit is 9 cm
    const amp = edge === 'rock' ? 1.8 : 0.9;
    const top = (x: number) => 7 + f(x / W) * amp;
    // a thin ledge stops a little over half a metre down, its underside ragged as cut leather
    const thin = o.v.thin === true;
    const under = (x: number) => 13.5 + f((x / W + 0.37) % 1) * 1.2;
    const p = P();
    p.moveTo(0, thin ? under(0) : 100);
    for (let x = 0; x <= W; x += 4) p.lineTo(x, top(x));
    if (thin) for (let x = W; x >= 0; x -= 4) p.lineTo(x, under(x));
    else p.lineTo(W, 100);
    p.closePath();
    pen.part(p, 'earth');
    // what stands up from the edge: tufts and stones, or reeds, kept clear of the ends so it tiles
    const tufts = P();
    const n = edge === 'bank' ? 26 : edge === 'grass' ? 40 : edge === 'rock' ? 12 : 0;
    for (let i = 0; i < n; i++) {
      const x = 8 + r() * (W - 16);
      const y = top(x) + 0.6;
      if (edge === 'bank') {
        // a clump of reeds with a feathery head or two
        const blades = 4 + Math.floor(r() * 4);
        for (let b = 0; b < blades; b++) {
          const lean = (r() - 0.5) * 3.2;
          const hgt = 4 + r() * 6;
          const bx = x + (r() - 0.5) * 3;
          strip([[bx, y], [bx + lean * 0.5, y - hgt * 0.6], [bx + lean, y - hgt]], [0.55, 0.4, 0.12], tufts);
          if (r() < 0.3) oval(bx + lean, y - hgt - 1, 0.55, 1.5, lean * 8, tufts);
        }
      } else if (edge === 'grass') {
        const blades = 3 + Math.floor(r() * 4);
        for (let b = 0; b < blades; b++) {
          const lean = (r() - 0.5) * 2.4;
          const hgt = 0.9 + r() * 2.2;
          const bx = x + (r() - 0.5) * 2.2;
          strip([[bx, y], [bx + lean, y - hgt]], [0.45, 0.08], tufts);
        }
        if (r() < 0.25) oval(x + 2, y - 0.2, 1.3 + r(), 0.9, 0, tufts);
      } else {
        // rock: a stone sitting on the edge
        const w = 2 + r() * 4;
        smooth([[x - w, y + 0.5], [x - w * 0.7, y - w * 0.5], [x + w * 0.2, y - w * 0.7], [x + w, y - w * 0.2], [x + w * 1.1, y + 0.5]], true, tufts);
      }
    }
    pen.part(tufts, edge === 'bank' ? 'plant' : 'earth');
  },
};

/* ------------------------------------------------------------------ the basket */

/** a woven trough on the flood, two babies in it (Livy 1.4: the twins exposed in a basket) */
const BASKET: KitArt = {
  id: 'romulus-basket',
  kind: 'prop',
  h: 0.8,
  aspect: 2,
  anchor: [0.5, 0.86],
  poses: { still: 1, cry: 4 },
  about: 'the basket the twins were set adrift in on the flooding Tiber: a woven trough, two babies reaching up out of it',
  draw(pen, o) {
    const ph = o.frames > 1 ? (o.frame / o.frames) * TAU : 0;
    // the babies first, so the rim lies over them
    const kick = o.pose === 'cry' ? Math.sin(ph) : 0;
    each(pen, 'skin', [
      circle(80, 42 - kick * 1.5, 11),
      circle(121, 44 + kick * 1.2, 11.5),
      // the swaddling heaped between them
      smooth([[62, 60], [70, 48], [92, 50], [104, 47], [134, 50], [142, 60]], true),
      // little arms up, one reaching, one waving a fist
      strip([[74, 52], [66, 38 - kick * 4], [62, 27 - kick * 6]], [6.5, 5.2, 5]),
      strip([[128, 52], [136, 40 + kick * 4], [134, 31 + kick * 5]], [6.5, 5.2, 5.4]),
      circle(61.5, 25 - kick * 6, 3.4),
      circle(134, 29.5 + kick * 5, 3.6),
    ]);
    // the trough: a long shallow basket with rolled ends
    const trough = smooth([[14, 54, 1], [26, 56], [100, 58], [174, 56], [186, 54, 1], [182, 66], [170, 84], [150, 92], [50, 92], [30, 84], [18, 66]]);
    pen.part(trough, 'wood');
    // the weave, cut so the lamp shows through it
    const weave = P();
    for (let x = 30; x < 172; x += 9) curve([[x, 60], [x + 2, 75], [x + 1, 90]], weave);
    for (let y = 66; y < 90; y += 7) curve([[24 + (y - 66) * 0.5, y], [100, y + 2], [176 - (y - 66) * 0.5, y]], weave);
    detail(pen, weave, 3.5, 0.5, 0.8);
    // the rim, a rolled edge
    pen.part(strip([[14, 55], [60, 58], [100, 58.5], [140, 58], [186, 55]], [5, 5.5, 5.5, 5.5, 5]), 'wood');
  },
};

/* ------------------------------------------------------------------ the birds */

/** the woodpecker that fed the twins (Plutarch, Romulus 4.2): Mars's bird, a morsel in its beak */
const WOODPECKER: KitArt = {
  id: 'romulus-woodpecker',
  kind: 'animal',
  h: 0.5,
  aspect: 1.6,
  anchor: [0.5, 0.6],
  poses: { fly: 4, perch: 1 },
  about: 'a woodpecker, the bird of Mars that brought the twins food as the story goes: flying with a morsel in its beak, or perched',
  draw(pen, o) {
    const fly = o.pose !== 'perch';
    const ph = o.frames > 1 ? (o.frame / o.frames) * TAU : 0;
    // each part filled on its own, so where two overlap no hole is cut
    // the stiff tail it props itself on
    pen.part(smooth([[52, 54], [22, 64, 1], [18, 70, 1], [28, 70], [54, 62]], true), 'beast');
    // body
    pen.part(smooth([[44, 58], [62, 47], [88, 42], [106, 40], [112, 50], [98, 58], [74, 63], [54, 64]], true), 'beast');
    // head, with the crest of its red cap standing up at the back
    pen.part(circle(112, 38, 10), 'beast');
    pen.part(smooth([[102, 34], [106, 24], [114, 22], [118, 28]], true), 'beast');
    // the chisel beak
    pen.part(smooth([[118, 34, 1], [144, 38, 1], [119, 43, 1]], true), 'beast');
    if (fly) {
      // the near wing beating: raised, level, lowered
      const up = Math.sin(ph);
      const tipX = 66 - up * 6;
      const tipY = 46 - up * 34;
      pen.part(smooth([[62, 50], [80, 46], [94, 50], [tipX + 10, tipY + 4], [tipX, tipY], [tipX - 8, tipY + 8], [60, 56]], true), 'beast');
      // the morsel it brings
      pen.part(circle(147, 39, 3.6), 'plant');
    } else {
      pen.part(smooth([[60, 50], [96, 46], [88, 56], [58, 60]], true), 'beast');
      pen.part(strip([[86, 60], [84, 70]], [3, 2.5]), 'beast');
      pen.part(strip([[14, 72], [150, 74]], [3.2, 2.6]), 'wood');
    }
    // the barred back and the eye, cut through
    const bars = P();
    for (let i = 0; i < 5; i++) curve([[58 + i * 8, 52 - i * 0.8], [62 + i * 8, 59 - i]], bars);
    detail(pen, bars, 2.5, 0.6, 0.7);
    pen.part(circle(114, 36, 1.8), 'pale');
  },
};

/**
 * a griffon vulture soaring, as you see one from below: long broad wings held level, the fingers
 * splayed at their tips, a short tail and a small bare head on its ruff
 */
const VULTURE: KitArt = {
  id: 'romulus-vulture',
  kind: 'animal',
  h: 1.2,
  aspect: 2.4,
  anchor: [0.5, 0.5],
  poses: { glide: 4, still: 1 },
  about: 'a vulture soaring, seen from below as the twins saw them (six to Remus, twelve to Romulus): broad wings with fingered tips, short tail, small bare head',
  draw(pen, o) {
    const ph = o.frames > 1 ? (o.frame / o.frames) * TAU : 0;
    const flex = o.pose === 'glide' ? Math.sin(ph) * 3 : 0;
    const cx = 120;
    const wing = (dir: 1 | -1) => {
      const pts: Q[] = [[cx + dir * 6, 40]];
      // the leading edge, rising a little to the wrist
      pts.push([cx + dir * 40, 36], [cx + dir * 80, 34 - flex], [cx + dir * 96, 34 - flex * 1.4]);
      // seven primaries splayed like fingers round the tip
      for (let i = 0; i < 7; i++) {
        const a = i / 6;
        const bx = cx + dir * (98 - a * 14);
        const by = 34 - flex * 1.4 + a * 30;
        pts.push([bx + dir * (16 - a * 6), by + 1 - flex * (1 - a), 1], [bx + dir * 1, by + 4, 1]);
      }
      // the trailing edge, a little ragged with the secondaries
      pts.push([cx + dir * 74, 68], [cx + dir * 56, 66], [cx + dir * 38, 69], [cx + dir * 20, 66], [cx + dir * 8, 62]);
      return smooth(pts, true);
    };
    pen.part(wing(-1), 'beast');
    pen.part(wing(1), 'beast');
    // the body, the short broad tail, the ruff and the head
    pen.part(oval(cx, 54, 11, 20), 'beast');
    pen.part(smooth([[cx - 9, 66], [cx - 12, 84, 1], [cx + 12, 84, 1], [cx + 9, 66]], true), 'beast');
    pen.part(oval(cx, 36, 9, 6), 'beast');
    pen.part(strip([[cx, 34], [cx, 24], [cx + 1, 19]], [5, 3.4, 3.6]), 'beast');
    pen.part(smooth([[cx - 3.4, 20], [cx, 12, 1], [cx + 3.4, 20]], true), 'beast');
    // the pale band under each wing, cut through
    const band = P();
    curve([[cx - 12, 50], [cx - 50, 47], [cx - 84, 44]], band);
    curve([[cx + 12, 50], [cx + 50, 47], [cx + 84, 44]], band);
    detail(pen, band, 3, 0.9, 0.5);
  },
};

/* ------------------------------------------------------------------ the plough and the wall */

/**
 * the plough that marked the city's line (Plutarch, Romulus 11): a wooden ard with a bronze share
 * cutting the furrow, the handle behind, the beam running forward to the yoke
 */
const PLOUGH: KitArt = {
  id: 'romulus-plough',
  kind: 'prop',
  h: 1.5,
  aspect: 2.6,
  anchor: [0.5, 1],
  poses: { still: 1, cut: 4 },
  about: 'the plough Romulus marked the city out with: a wooden ard, its bronze share in the furrow, the handle behind and the long beam to the yoke',
  draw(pen, o) {
    const ph = o.frames > 1 ? (o.frame / o.frames) * TAU : 0;
    const j = o.pose === 'cut' ? Math.sin(ph) * 0.8 : 0;
    each(pen, 'wood', [
      // the stilt, the handle the ploughman leans on
      strip([[64, 94 + j], [40, 52], [22, 26]], [5, 4.4, 4]),
      strip([[16, 30], [30, 22]], [3.6, 3.6]),
      // the sole along the furrow
      strip([[50, 95 + j], [96, 96 + j]], [6, 4]),
      // the beam: up from the sole and forward to the yoke
      strip([[70, 92 + j], [110, 66], [170, 46], [254, 34]], [5.5, 5, 4.6, 4]),
    ]);
    // the yoke at the end of the beam
    pen.part(smooth([[240, 30], [258, 22], [262, 30], [256, 38], [244, 40]], true), 'wood');
    // the bronze share, and the clods it turns
    pen.part(smooth([[92, 92 + j], [118, 98 + j, 1], [94, 101 + j], [84, 100 + j]], true), 'metal');
    const clods = P();
    for (let i = 0; i < 5; i++) oval(40 - i * 9, 99 - (i % 2) * 1.5, 3.4 - i * 0.3, 2, 0, clods);
    pen.part(clods, 'earth');
    const grain = P();
    curve([[74, 90], [112, 67], [168, 49], [240, 37]], grain);
    detail(pen, grain, 3, 0.4, 0.6);
  },
};

/**
 * the new wall on the furrow, of rough stones laid dry. a stretch of it tiles side to side; or,
 * with section, the wall end-on as a shadow play shows a wall a man jumps: a block of stones a
 * little over a metre thick and a man's chest high, with the furrow's turned earth before it
 */
const WALL: KitArt = {
  id: 'romulus-wall',
  kind: 'building',
  h: 2,
  aspect: 3,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { section: [false, true] },
  about: 'the new wall on the furrow: rough stones laid dry, its top uneven, tiling side to side; section shows it end-on, a block a man could jump, the furrow before it',
  draw(pen, o) {
    const W = 300;
    const r = rng(o.seed, 11);
    if (o.v.section === true) {
      // the block, about 1.7 m thick and 1.3 m high, battered toward an uneven top of rough stones
      const top: Q[] = [[104, 100, 1], [108, 44, 1]];
      for (let x = 112; x <= 192; x += 8) top.push([x, 37 + (r() - 0.5) * 5, 1]);
      top.push([197, 44, 1], [200, 100, 1]);
      const block = smooth(top, true);
      pen.part(block, 'stone');
      const joints = P();
      for (let y = 48; y < 98; y += 9 + r() * 2) {
        const inset = (100 - y) * 0.06;
        joints.moveTo(106 + inset, y);
        joints.lineTo(198 - inset, y + (r() - 0.5) * 2);
        for (let x = 112 + r() * 10; x < 194; x += 13 + r() * 9) {
          joints.moveTo(x, y);
          joints.lineTo(x + (r() - 0.5) * 2, y + 8.5);
        }
      }
      detail(pen, joints, 3, 0.7, 0.9);
      pen.part(smooth([[52, 100, 1], [66, 93], [82, 90], [98, 93], [108, 100, 1]], true), 'earth');
      return;
    }
    const f = loop(o.seed, 9, 5, 1.1);
    const top = (x: number) => 26 + f(x / W) * 4;
    const p = P();
    p.moveTo(0, 100);
    for (let x = 0; x <= W; x += 6) p.lineTo(x, top(x));
    p.lineTo(W, 100);
    p.closePath();
    pen.part(p, 'stone');
    // the stones, cut through so the lamp glints in the joints
    const joints = P();
    for (let y = 34; y < 98; y += 11 + r() * 3) {
      joints.moveTo(0, y);
      joints.lineTo(W, y + (r() - 0.5) * 2);
      for (let x = r() * 20; x < W; x += 18 + r() * 22) {
        joints.moveTo(x, y);
        joints.lineTo(x + (r() - 0.5) * 3, y + 10);
      }
    }
    detail(pen, joints, 3, 0.7, 0.9);
    // stones standing proud on the top, each cut on its own
    for (let x = 4; x < W - 10; x += 14 + r() * 10) pen.part(smooth([[x, top(x) + 2], [x + 2, top(x) - 3 - r() * 3], [x + 9, top(x) - 4 - r() * 2], [x + 12, top(x) + 2]], true), 'stone');
  },
};

/* ------------------------------------------------------------------ the hills and the huts */

/** a hill of Rome as a cut-out: steep sides, a rounded top with trees and rocks, one top or two */
const HILL: KitArt = {
  id: 'romulus-hill',
  kind: 'nature',
  h: 12,
  aspect: 2.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { tops: [1, 2], mist: [false, true] },
  about: 'one of the hills of Rome as a shadow-play cut-out: steep sides, a rounded top with trees; tops 2 for the Capitoline and its two summits (the top stands 8 m up, at the middle, or at a third and two thirds); mist fades its foot away, for a hill far off',
  draw(pen, o) {
    const two = opt(o, 'tops', [1, 2] as const) === 2;
    const r = rng(o.seed, 21);
    // the summit(s) stand at y = 33, 8 m up a 12 m box
    const pts: Q[] = two
      ? [[0, 100], [10, 92], [30, 74], [52, 46], [74, 34], [87, 33], [100, 36], [118, 46], [130, 48], [142, 46], [160, 36], [173, 33], [186, 34], [208, 46], [230, 74], [250, 92], [260, 100]]
      : [[0, 100], [14, 92], [38, 76], [62, 52], [84, 38], [108, 33], [152, 33], [176, 38], [198, 52], [222, 76], [246, 92], [260, 100]];
    const hill = smooth(pts, true);
    if (o.v.mist !== true) {
      pen.part(hill, 'earth');
    } else {
    // the foot fades into the lamp's light, a mist along the valley, so no hard line shows where
    // the cut-out ends: the hill solid down to y = 62, then bands thinning to nothing at the foot
    const ctx = pen.ctx;
    ctx.save();
    ctx.clip(hill);
    const W = 260;
    const solid = new Path2D();
    solid.rect(-2, -2, W + 4, 64);
    pen.part(solid, 'earth');
    // the fade as sheets laid one over another, all from the same top and each reaching a little
    // lower: bands that only met edge to edge left a faint light seam at every edge they shared.
    // each sheet's alpha is set so that the sheets over any depth add up to (1 - t)^1.5
    const n = 24;
    const fade = (j: number) => (j >= n ? 0 : Math.pow(1 - (j + 0.5) / n, 1.5));
    for (let i = 0; i < n; i++) {
      const sheet = new Path2D();
      sheet.rect(-2, 60, W + 4, 2 + (i + 1) * (38 / n));
      pen.part(sheet, 'earth', { alpha: 1 - (1 - fade(i)) / (1 - fade(i + 1)) });
    }
    ctx.restore();
    }
    // trees on the slopes and tops: rounded oaks and a few dark cypresses
    const trees: Path2D[] = [];
    const spots = two ? [[40, 66], [64, 40], [113, 44], [148, 44], [196, 40], [218, 64], [124, 48]] : [[30, 80], [56, 58], [92, 37], [168, 37], [204, 58], [232, 82]];
    for (const [x, y] of spots) {
      const cyp = r() < 0.35;
      // no tree stands in the mist
      if (o.v.mist === true && y > 58) continue;
      const hgt = cyp ? 22 + r() * 8 : 14 + r() * 7;
      trees.push(strip([[x, y + 2], [x, y - hgt * 0.35]], [2.6, 2]));
      if (cyp) trees.push(smooth([[x - 4, y - hgt * 0.3], [x - 3.4, y - hgt * 0.75], [x, y - hgt], [x + 3.4, y - hgt * 0.75], [x + 4, y - hgt * 0.3]], true));
      else for (let k = 0; k < 4; k++) trees.push(circle(x + (k - 1.5) * hgt * 0.22 + (r() - 0.5) * 2, y - hgt * (0.62 + (k % 2) * 0.12), hgt * (0.26 + r() * 0.06)));
    }
    each(pen, 'plant', trees);
  },
};

/**
 * a hut of the Iron Age villages on the Palatine, as the post-holes and the hut-shaped urns show
 * it: low walls of wattle and daub, a steep thatch, the ridge poles crossed over the gable, a
 * porch, and the hearth's light in the door
 */
const HUT: KitArt = {
  id: 'romulus-hut',
  kind: 'building',
  h: 5,
  aspect: 1.4,
  anchor: [0.5, 1],
  poses: { still: 1, burn: 4 },
  about: 'an Iron Age hut of the Palatine villages: wattle walls, a steep thatched roof with crossed ridge poles, a porch, firelight in the door (as the post-holes and hut urns show them)',
  draw(pen, o) {
    const ph = o.frames > 1 ? (o.frame / o.frames) * TAU : 0;
    const r = rng(o.seed, 31);
    const lean = (r() - 0.5) * 2;
    each(pen, 'wood', [
      // the walls, rounded at the corners as the oval huts were
      smooth([[24, 100, 1], [22, 70], [28, 62], [112, 62], [118, 70], [116, 100, 1]], true),
      // the thatch: steep, its eaves hanging low
      smooth([[12, 68, 1], [44, 30], [66 + lean, 10], [74 + lean, 10], [96, 30], [128, 68, 1], [70, 64]], true),
      // the ridge poles crossed over the gable
      strip([[58 + lean, 18], [76 + lean, -2]], [2.4, 1.8]),
      strip([[82 + lean, 18], [64 + lean, -2]], [2.4, 1.8]),
      // the porch posts
      strip([[40, 100], [40, 66]], [3, 3]),
      strip([[100, 100], [100, 66]], [3, 3]),
    ]);
    // the door, and the hearth behind it
    const door = smooth([[60, 100, 1], [60, 76], [70, 72], [80, 76], [80, 100, 1]], true);
    pen.part(door, 'fire');
    const flick = o.pose === 'burn' ? 0.75 + 0.25 * Math.sin(ph * 2 + r() * 6) : 0.85;
    pen.glow(70, 92, 16, pen.colour('fire'), 0.55 * flick);
    // the straw, cut through in long strokes, and the wattle's weave
    const straw = P();
    for (let i = 0; i < 12; i++) {
      const x = 22 + i * 8.5;
      curve([[70 + (x - 70) * 0.14, 16], [70 + (x - 70) * 0.6, 40], [x, 64]], straw);
    }
    detail(pen, straw, 2.4, 0.45, 0.65);
    const wattle = P();
    for (let y = 74; y < 98; y += 6) {
      wattle.moveTo(26, y);
      wattle.lineTo(56, y + 0.5);
      wattle.moveTo(84, y + 0.5);
      wattle.lineTo(114, y);
    }
    detail(pen, wattle, 2.4, 0.4, 0.5);
    // the smoke hole under the ridge, lit from the fire below
    pen.part(oval(70 + lean, 22, 2.6, 1.8), 'fire', { alpha: 0.7 * flick });
  },
};

/* ------------------------------------------------------------------ the listeners */

/**
 * one listener, from behind: what shape the head and shoulders make against the screen. drawn in
 * units of a 1.6 m box (a head about 25 units tall) and shrunk by K into the audience's taller
 * box, whose lower part is all shoulders and backs, so no screen shows under them on a tall phone
 */
const K = 1.6 / 2.6;
function listener(out: Path2D[], x: number, s: number, kind: number, r: () => number): void {
  const T = (dx: number, dy: number): Pt => [x + dx * s * K, (100 - (100 - dy) * s) * K];
  const at = (dx: number, dy: number, rx: number, ry: number) => out.push(oval(...T(dx, dy), rx * s * K, ry * s * K));
  // shoulders and back, down out of the box, and the neck
  out.push(smooth([T(-26, 172), T(-27, 86), T(-20, 70), T(-8, 64), T(8, 64), T(20, 70), T(27, 86), T(26, 172)], true));
  out.push(smooth([T(-6, 68), T(-5, 52), T(5, 52), T(6, 68)], true));
  if (kind === 0) {
    // an old woman, her mantle drawn over her head
    out.push(smooth([T(-16, 72), T(-15, 44), T(-9, 30), T(0, 27), T(9, 30), T(15, 44), T(16, 72)], true));
  } else if (kind === 1) {
    // a man, cropped hair, his ears
    at(0, 42, 11, 13);
    at(-11, 44, 2.6, 4.2);
    at(11, 44, 2.6, 4.2);
  } else if (kind === 2) {
    // a girl, her hair up in a knot at the back, her head a little turned so the knot shows at
    // its side (sat on top, head and knot read as a snowman)
    at(0, 44, 10, 12);
    at(-8.5, 35, 5.2, 4.8);
    out.push(strip([T(-6, 33), T(-10, 30), T(-12, 27)], [1.6 * s * K, 1.2 * s * K, 0.8 * s * K]));
  } else {
    // a herdsman in a felt cap
    at(0, 44, 11, 12.5);
    out.push(smooth([T(-12, 40), T(-9, 24), [...T(2, 14), 1] as Q, T(8, 22), T(12, 40)], true));
  }
  // a stray lock or two
  if (r() < 0.5) out.push(strip([T(-8, 36), T(-12, 46)], [2 * s * K, 1 * s * K]));
}

const AUDIENCE: KitArt = {
  id: 'romulus-audience',
  kind: 'prop',
  h: 2.6,
  aspect: 2.1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'the listeners in front of the shadow screen, seen from behind: six heads in a row (a hood, a knot of hair, a felt cap, a child on a lap), shoulders and backs filling the lower part of the box',
  draw(pen, o) {
    const r = rng(o.seed, 41);
    const shapes: Path2D[] = [];
    const order = [0, 1, 2, 3, 1, 0].map((k, i) => (k + o.seed + i) % 4);
    const xs = [28, 86, 146, 204, 262, 316].map((x) => x * K);
    xs.forEach((x, i) => listener(shapes, x, 0.92 + r() * 0.18, order[i], r));
    // a child on a lap, smaller, between two of them
    const cx = xs[2] + 30 * K;
    shapes.push(oval(cx, 70 * K, 8 * K, 9 * K), smooth([[cx - 14 * K, 104 * K], [cx - 12 * K, 84 * K], [cx, 78 * K], [cx + 12 * K, 84 * K], [cx + 14 * K, 104 * K]], true));
    each(pen, 'cloak', shapes);
  },
};

/* ------------------------------------------------------------------ the puppeteer's rod */

/**
 * the rod a shadow puppet is worked by, hanging from the pin where it is fixed to the puppet down
 * out of the picture: a thin horn stick, a little thicker toward the hand. its anchor is the pin
 */
const ROD: KitArt = {
  id: 'romulus-rod',
  kind: 'prop',
  h: 5,
  aspect: 0.04,
  anchor: [0.5, 0.01],
  poses: { still: 1 },
  about: "a shadow puppeteer's rod: a thin stick from the pin on the puppet (the anchor, at its top) down out of the picture; set turn to slant it",
  draw(pen) {
    pen.part(strip([[2, 1], [2, 60], [2, 100]], [0.5, 0.6, 0.75], undefined, false), 'wood');
    pen.part(circle(2, 1, 0.75), 'wood');
  },
};

export const ARTS: readonly KitArt[] = [GROUND, BASKET, WOODPECKER, VULTURE, PLOUGH, WALL, HILL, HUT, AUDIENCE, ROD];

