import { circle, curve, poly, smooth, strip, type P } from '../figures/geom';
import type { DrawOpts, KitArt, Pen } from '../types';

/**
 * Honorius's drawings. the bird he called Roma, as Procopius tells it (Wars 3.2.25-26): "a very
 * large" one among his poultry, drawn bigger and finer than the kit's hen, and the first-person
 * frame of the story's turn, his hand resting on a balustrade with grain and the bird eating from it.
 *
 * the hen is drawn in her own units: feet at the origin, y up negative, facing right, about 78
 * units tall from her feet to the top of her comb.
 */

const D = Math.PI / 180;

interface HenPose {
  /** 0 standing up to 1 the head right down at the target */
  readonly peck: number;
  /** where the beak goes at a full peck, in the hen's units */
  readonly target: P;
  /** -1 to 1, the stride */
  readonly step: number;
  /** units the body rises at mid-stride */
  readonly bob: number;
  /** leave the legs out: they are below the frame */
  readonly legs: boolean;
}

/** a row of feather tips: small arcs along a line, as a cutter gouges them */
function scallops(from: P, to: P, n: number, r: number, path: Path2D = new Path2D()): Path2D {
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const x = from[0] + (to[0] - from[0]) * u;
    const y = from[1] + (to[1] - from[1]) * u;
    path.moveTo(x - r, y - r * 0.2);
    path.quadraticCurveTo(x, y + r * 1.1, x + r, y - r * 0.2);
  }
  return path;
}

function drawHen(pen: Pen, p: HenPose): void {
  const ctx = pen.ctx;
  const bob = p.bob;
  // the legs, scaled and yellow, three toes forward and one back
  if (p.legs) {
    const legs = new Path2D();
    const feet: P[] = [
      [-2 + p.step * 6, 0],
      [7 - p.step * 6, 0],
    ];
    const hips: P[] = [
      [-1, -19 - bob],
      [6, -19 - bob],
    ];
    feet.forEach((f, i) => {
      const h = hips[i];
      strip([h, [f[0] + 1, -7], f], [4.4, 3, 2.6], legs);
    });
    pen.part(legs, 'gold');
    const toes = new Path2D();
    for (const f of feet) {
      toes.moveTo(f[0], f[1]);
      toes.lineTo(f[0] + 8, f[1] + 0.6);
      toes.moveTo(f[0], f[1]);
      toes.lineTo(f[0] + 6, f[1] - 2.4);
      toes.moveTo(f[0], f[1]);
      toes.lineTo(f[0] - 5, f[1] + 0.4);
      // the scales up the shank
      for (let k = 0; k < 4; k++) toes.moveTo(f[0] - 1.6, -3 - k * 2.6), toes.lineTo(f[0] + 1.8, -4 - k * 2.6);
    }
    pen.line(toes, { w: 1.1, alpha: 1 });
  }

  // the body tips forward about the hip as she reaches down, tail up, so the neck only has to
  // reach the rest of the way (with the neck alone she stretched like a goose)
  const lean = p.peck * 30 * D;
  const hip: P = [2, -20 - bob];
  ctx.save();
  ctx.translate(hip[0], hip[1]);
  ctx.rotate(lean);
  ctx.translate(-hip[0], -hip[1]);

  const B = (x: number, y: number): P => [x, y - bob];
  // the tail: a short fan of stiff feathers, raised
  const tail = smooth([B(-28, -46), B(-38, -58), B(-46, -74), B(-53, -73), B(-57, -60), B(-52, -45), B(-40, -36)]);
  pen.part(tail, 'beast');
  const tl = new Path2D();
  for (let k = 0; k < 5; k++) {
    const a = -1 + k * 0.5;
    curve([B(-34 - k, -44), B(-42 - k * 1.4 + a, -58 - k * 0.6), B(-48 - k * 1.2, -70 + k * 2)], tl);
  }
  pen.line(tl, { w: 0.9, alpha: 0.9 });

  // the body: plump, the breast forward, the back sloping up to the tail
  const body = smooth([B(27, -45), B(23, -27), B(10, -17), B(-10, -15), B(-27, -21), B(-38, -33), B(-41, -45), B(-31, -52), B(-14, -55), B(3, -55), B(15, -57), B(22, -53)]);
  pen.part(body, 'beast2');
  // the speckled breast and back, rows of feather tips
  const sp = new Path2D();
  scallops(B(4, -48), B(22, -46), 4, 2.4, sp);
  scallops(B(2, -40), B(22, -38), 4, 2.6, sp);
  scallops(B(-2, -31), B(19, -29), 4, 2.7, sp);
  scallops(B(-4, -23), B(12, -21), 3, 2.6, sp);
  scallops(B(-34, -43), B(-24, -48), 2, 2.4, sp);
  scallops(B(-36, -33), B(-24, -28), 2, 2.5, sp);
  pen.line(sp, { w: 0.75, alpha: 0.85 });
  pen.line(body, { w: 1.1, alpha: 1 });

  // the wing folded along her side, a darker block, its flight feathers in rows
  const wing = smooth([B(-26, -45), B(-8, -50), B(10, -44), B(13, -34), B(1, -26), B(-17, -25), B(-30, -33)]);
  pen.part(wing, 'beast');
  const wl = new Path2D();
  scallops(B(-20, -42), B(6, -42), 5, 2.6, wl);
  scallops(B(-22, -35), B(8, -34), 5, 2.8, wl);
  for (let k = 0; k < 5; k++) curve([B(-24 + k * 5, -30), B(-28 + k * 4.4, -27.5), B(-33 + k * 3.5, -29)], wl);
  pen.line(wl, { w: 0.8, alpha: 0.95 });
  pen.line(wing, { w: 1, alpha: 1 });

  // the neck and head reach from the shoulder toward the grain
  const shoulder: P = B(14, -55);
  const rest: P = B(29, -68);
  // the target is in her upright units: turned back into the leaning body, so the beak lands on it
  const dx = p.target[0] - hip[0];
  const dy = p.target[1] - hip[1];
  const t: P = [hip[0] + dx * Math.cos(lean) + dy * Math.sin(lean), hip[1] - dx * Math.sin(lean) + dy * Math.cos(lean)];
  const head: P = [rest[0] + (t[0] - rest[0]) * p.peck, rest[1] + (t[1] - rest[1]) * p.peck];
  const mid: P = [(shoulder[0] + head[0]) / 2 + 3, (shoulder[1] + head[1]) / 2 - 2 * (1 - p.peck)];
  const neck = strip([shoulder, mid, head], [18, 12, 10]);
  pen.part(neck, 'beast2');
  // the hackles: two rows of feather tips down the neck, so a long reach still reads as feathers
  // and not a white tube (that is what made her look like a goose)
  const len = Math.hypot(head[0] - shoulder[0], head[1] - shoulder[1]) || 1;
  const d: P = [(head[0] - shoulder[0]) / len, (head[1] - shoulder[1]) / len];
  const n: P = [-d[1], d[0]];
  const hackles = new Path2D();
  for (let k = 0; k < 7; k++) {
    for (const side of [-1, 1]) {
      const u = 0.1 + k * 0.12 + (side > 0 ? 0.06 : 0);
      const cx = shoulder[0] + (head[0] - shoulder[0]) * u + n[0] * side * 2.8;
      const cy = shoulder[1] + (head[1] - shoulder[1]) * u + n[1] * side * 2.8;
      const r = 2.3;
      hackles.moveTo(cx + n[0] * r, cy + n[1] * r);
      hackles.quadraticCurveTo(cx - d[0] * r * 1.3, cy - d[1] * r * 1.3, cx - n[0] * r, cy - n[1] * r);
    }
  }
  pen.line(hackles, { w: 0.7, alpha: 0.85 });

  // the head, turned down as she pecks
  const tilt = p.peck * 46 * D;
  ctx.save();
  ctx.translate(head[0], head[1]);
  ctx.rotate(tilt);
  const comb = smooth([[-7, -4], [-7, -10, 1], [-4.6, -7.2], [-3, -13, 1], [-0.6, -8], [1.4, -12.6, 1], [3, -7.6], [5.4, -10.4, 1], [6, -5], [3, -4.6]]);
  pen.part(comb, 'accent');
  pen.line(comb, { w: 0.8, alpha: 1 });
  const skull = circle(0, 0, 6.6);
  pen.part(skull, 'beast2');
  pen.line(skull, { w: 0.9, alpha: 1 });
  const wattle = smooth([[3.4, 3.4], [5.4, 8], [3.8, 11.6], [1.2, 9.6], [1.4, 5]]);
  pen.part(wattle, 'accent');
  pen.line(wattle, { w: 0.7, alpha: 1 });
  const beak = poly([[5.4, -2.6], [13.6, 0.8], [5.4, 3]]);
  pen.part(beak, 'gold');
  pen.line(beak, { w: 0.8, alpha: 1 });
  pen.line(curve([[6, 0.4], [10.5, 1.2]]), { w: 0.5, alpha: 0.8 });
  pen.part(circle(2, -1.6, 1.5), 'dark');
  pen.line(circle(2, -1.6, 2.6), { w: 0.5, alpha: 0.7 });
  ctx.restore();

  ctx.restore();
}

/** the hen's pose for a frame of the art's own poses */
function henPose(o: DrawOpts, target: P, legs = true): HenPose {
  const ph = o.frames > 0 ? o.frame / o.frames : 0;
  if (o.pose === 'peck') return { peck: [0, 0.7, 1, 0.45][o.frame] ?? 0, target, step: 0, bob: 0, legs };
  if (o.pose === 'walk') {
    const s = Math.sin(ph * Math.PI * 2);
    return { peck: Math.max(0, Math.cos(ph * Math.PI * 4)) * 0.12, target, step: s, bob: Math.abs(s) * 1.6, legs };
  }
  if (o.pose === 'look') return { peck: 0, target, step: 0, bob: -1.5, legs };
  return { peck: 0, target, step: 0, bob: 0, legs };
}

const ROMA: KitArt = {
  id: 'honorius-roma',
  kind: 'animal',
  h: 0.75,
  aspect: 1.3,
  anchor: [0.5, 1],
  poses: { stand: 1, peck: 4, walk: 8, look: 1 },
  about: 'Roma, the bird Honorius loved, "a very large" one among his poultry (Procopius, Wars 3.2.26): a big speckled hen, comb and wattles in the accent; peck is at the ground in front of her',
  draw(pen, o) {
    const ctx = pen.ctx;
    ctx.save();
    // a little smaller in her box than she could be: the tail she lifts as she pecks stays in it
    ctx.translate(66, 99);
    ctx.scale(1.06, 1.06);
    drawHen(pen, henPose(o, [38, -12]));
    ctx.restore();
  },
};

/**
 * first person: the emperor's right hand resting palm up on a marble balustrade with grain on it,
 * his wide sleeve and its jewelled cuff, and Roma standing on the balustrade, pecking from the
 * hand. a whole 16:9 frame (178 by 100 units) anchored at its bottom centre; the balustrade fills
 * the bottom quarter, where the captions sit, so the bird and the hand stand clear of them
 */
const HOLD_ROMA: KitArt = {
  id: 'honorius-hold-roma',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { peck: 4, still: 1 },
  about: 'first person: your hand resting palm up with grain on a balustrade, the imperial sleeve and cuff, and Roma pecking from it (Procopius, Wars 3.2.25: "it has just eaten from my hands")',
  draw(pen, o) {
    const ctx = pen.ctx;
    const top = 76;
    // the balustrade: its top and its moulded face
    const face = poly([[-2, top + 3], [180, top + 3], [180, 102], [-2, 102]]);
    pen.part(face, 'stone');
    const lip = poly([[-2, top], [180, top], [180, top + 3.4], [-2, top + 3.4]]);
    pen.part(lip, 'marble');
    pen.line(lip, { w: 0.9, alpha: 1 });
    const mould = new Path2D();
    mould.moveTo(-2, top + 6.4);
    mould.lineTo(180, top + 6.4);
    mould.moveTo(-2, top + 8);
    mould.lineTo(180, top + 8);
    pen.line(mould, { w: 0.7, alpha: 0.9 });

    // the hand is the kit's drawing below, set about its wrist, larger. it rests on the lip of the
    // balustrade at her feet, so she pecks down into it as a hen pecks at the ground (held up at
    // her breast, she had to reach out level for it, like a goose)
    const wrist: P = [139, 88];
    const armK = 1.1;
    const at: P = [120, 81];
    const toFrame = (q: P): P => [at[0] + (q[0] - wrist[0]) * armK, at[1] + (q[1] - wrist[1]) * armK];
    // where she eats: the grain at the front of the palm, the nearest she can reach
    const palm: P = toFrame([112, 79]);

    // the forearm in its wide sleeve, from the bottom right corner forward to the cuff on the stone
    const sleeve = smooth([[122, 73], [140, 81], [182, 93, 1], [182, 104, 1], [138, 104, 1], [118, 99], [110, 89]]);
    pen.part(sleeve, 'cloak');
    const folds = new Path2D();
    curve([[133, 83], [144, 95], [149, 104]], folds);
    curve([[125, 91], [131, 103]], folds);
    curve([[151, 87], [159, 99], [163, 104]], folds);
    pen.line(folds, { w: 0.9, alpha: 0.8 });
    pen.line(sleeve, { w: 1.1, alpha: 1 });
    const cuff = strip([[124, 74], [117, 81], [111, 89]], [7, 7.4, 7.4], undefined, false);
    pen.part(cuff, 'gold');
    const stones = new Path2D();
    for (let k = 0; k < 4; k++) circle(122.6 - k * 3.6, 76 + k * 3.9, 1.1, stones);
    pen.line(stones, { w: 0.6, alpha: 1 });
    pen.line(cuff, { w: 0.9, alpha: 1 });

    ctx.save();
    ctx.translate(at[0], at[1]);
    ctx.scale(armK, armK);
    ctx.translate(-wrist[0], -wrist[1]);
    // the hand, palm up and cupped, the thumb along its near side, the fingers curled a little
    const hand = smooth([
      [139, 80],
      [131, 79],
      [122, 79.5],
      [112, 78],
      [104, 76],
      [101, 77.4],
      [103, 80],
      [110, 83.6],
      [120, 86],
      [131, 87.6],
      [139, 89],
    ]);
    pen.part(hand, 'skin');
    pen.line(hand, { w: 1, alpha: 1 });
    // the fingers' ends lifting at the left, their creases
    const fingerTips = smooth([[101.6, 76.6], [101.2, 73], [103.2, 72], [106.4, 75.4], [108, 72.6], [111, 75.8], [112.6, 74], [115.4, 77.8], [110, 78], [104, 77.6]]);
    pen.part(fingerTips, 'skin');
    const fingers = new Path2D();
    curve([[104, 76], [101.6, 73.4], [103, 72.4], [106.4, 75.6]], fingers);
    curve([[108, 76.6], [106.4, 73.6], [108.2, 72.8], [111, 76.8]], fingers);
    curve([[112.4, 77.6], [111.6, 74.8], [113.6, 74.4], [115.4, 78.2]], fingers);
    pen.line(fingers, { w: 0.8, alpha: 1 });
    // the thumb, along the near edge of the palm
    const thumb = smooth([[133, 86], [124, 88.6], [116, 88.8], [113, 87], [116, 85.4], [125, 84.6], [132, 83.4]]);
    pen.part(thumb, 'skin');
    pen.line(thumb, { w: 0.9, alpha: 1 });
    pen.line(curve([[134, 82], [124, 82.6], [117, 81]]), { w: 0.5, alpha: 0.7 });
    // the grain heaped in the hollow, a few grains pecked away as she eats
    const grain = new Path2D();
    const left = o.pose === 'peck' ? 9 - (o.frame % 4) : 10;
    const spots: P[] = [
      [112, 79.6],
      [115, 79],
      [118, 80],
      [113.6, 81.4],
      [116.6, 81.6],
      [120, 81],
      [110, 80.6],
      [122, 80.4],
      [114.6, 77.8],
      [118.4, 78.2],
    ];
    spots.slice(0, left).forEach(([x, y], i) => {
      grain.moveTo(x + 1.1, y);
      grain.ellipse(x, y, 1.1, 0.7, (i * 37) % 180, 0, Math.PI * 2);
    });
    pen.part(grain, 'gold');
    pen.line(grain, { w: 0.4, alpha: 0.9 });
    ctx.restore();

    // Roma on the balustrade, drawn last so her head is over the hand as she eats from it
    const hx = 56;
    const s = 0.7;
    ctx.save();
    ctx.translate(hx, top + 0.6);
    ctx.scale(s, s);
    drawHen(pen, henPose(o, [(palm[0] - 3 - hx) / s, (palm[1] - 6.5 - top) / s], true));
    ctx.restore();

  },
};

/**
 * fire as a block cutter draws it: tongues of flame in the accent's fire, outlined, with the
 * cutter's lines up their middles, leaning with the wind. the fx fires print pale in the woodcut,
 * so the fires of 410 on the roofs are drawn, as the hen's comb is, in the one red
 */
const FLAMES: KitArt = {
  id: 'honorius-flames',
  kind: 'prop',
  h: 4,
  aspect: 1.6,
  anchor: [0.5, 1],
  poses: { burn: 6, still: 1 },
  about: 'fire on a roof or in a street as a woodcut draws it: outlined tongues of flame, leaning and flickering in burn (the fires of Rome, 410)',
  draw(pen, o) {
    const ph = o.frames > 0 ? o.frame / o.frames : 0;
    const w = 160;
    const tongues = 7;
    for (let i = 0; i < tongues; i++) {
      // the tall ones in the middle, each on its own beat
      const u = (i + 0.5) / tongues;
      const x = 14 + u * (w - 28);
      const tall = 36 + 58 * Math.sin(u * Math.PI) * (0.82 + 0.18 * ((i * 7) % 3) / 2);
      const sway = Math.sin((ph + i * 0.37) * Math.PI * 2);
      const lean = 9 + sway * 5;
      const half = 8 + Math.sin(u * Math.PI) * 7;
      const tip: P = [x + lean, 100 - tall - Math.abs(sway) * 4];
      const flame = smooth([
        [x - half, 100, 1],
        [x - half * 0.9, 100 - tall * 0.35],
        [x - half * 0.3 + lean * 0.4, 100 - tall * 0.7],
        [tip[0], tip[1], 1],
        [x + half * 0.5 + lean * 0.55, 100 - tall * 0.6],
        [x + half, 100 - tall * 0.3],
        [x + half, 100, 1],
      ]);
      pen.part(flame, 'fire');
      pen.line(flame, { w: 1.1, alpha: 1 });
      // the cutter's lines up the middle of each tongue
      const inner = new Path2D();
      curve([[x - half * 0.3, 98], [x + lean * 0.2, 100 - tall * 0.45], [x + lean * 0.6, 100 - tall * 0.75]], inner);
      curve([[x + half * 0.35, 98], [x + half * 0.2 + lean * 0.3, 100 - tall * 0.4]], inner);
      pen.line(inner, { w: 0.8, alpha: 0.9 });
    }
    // sparks thrown up, little cut lozenges
    const sparks = new Path2D();
    for (let k = 0; k < 9; k++) {
      const sx = 20 + ((k * 37 + o.frame * 11) % (w - 40));
      const sy = 30 - ((k * 23 + o.frame * 9) % 28);
      sparks.moveTo(sx, sy - 2);
      sparks.lineTo(sx + 1.2, sy);
      sparks.lineTo(sx, sy + 2);
      sparks.lineTo(sx - 1.2, sy);
      sparks.closePath();
    }
    pen.part(sparks, 'fire');
  },
};

export const ARTS: readonly KitArt[] = [ROMA, HOLD_ROMA, FLAMES];
