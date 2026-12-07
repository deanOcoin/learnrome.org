import { circle, curve, oval, poly, smooth, strip, type P as Pt, type Q } from '../figures/geom';
import type { DrawOpts, KitArt, Pen, Role } from '../types';
import { opt, P, poly as gpoly, rng } from '../world/g';

/**
 * drawings for Cleopatra's story, told as an Egyptian painting: the bands that rule a temple wall
 * into registers (the block border, the water, the sky with its stars), the Ptolemies and their
 * queen in the canonical manner of the temple walls (head and legs in profile, shoulders square
 * on, the stride), and the things the story turns on: the sack she was carried in, the cup and
 * the pearl, her tomb with the ropes at its window, the basket of figs.
 */

/** a part in a named colour where the paint shows colour, else in its role */
const tint = (pen: Pen, p: Path2D, role: Role, pigment: string, alpha?: number) => pen.part(p, role, { pigment, ...(alpha !== undefined ? { alpha } : {}) });

/** fill each shape on its own: overlapping shapes in one path can cut holes where they cross */
const each = (pen: Pen, role: Role, shapes: readonly Path2D[], pigment?: string) => {
  for (const s of shapes) pen.part(s, role, pigment ? { pigment } : undefined);
};

/* ------------------------------------------------------------------ the bands */

const BAND_KINDS = ['blocks', 'water', 'sky', 'ground'] as const;

/**
 * a band that rules a painted wall into registers, tiling side to side: the block border of
 * coloured oblongs, the water as the painters wrote it (blue, with black zigzags), the sky sign
 * with its stars, or the plain ground line with a red rule
 */
const BAND: KitArt = {
  id: 'cleopatra-band',
  kind: 'prop',
  h: 0.5,
  aspect: 8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { kind: BAND_KINDS },
  about:
    'a band that rules an Egyptian wall into registers, tiling side to side: blocks (the border of coloured oblongs), water (blue with black zigzags, as the painters wrote water), sky (the sky sign, blue with yellow stars) or ground (a dark line with a red rule under it); stand figures on its top',
  draw(pen, o) {
    const kind = opt(o, 'kind', BAND_KINDS);
    const W = 800;
    const rules = P();
    if (kind === 'blocks') {
      // oblongs of four colours between white gaps, the period dividing the width so it tiles
      const cols = ['egyptian-blue', 'egyptian-red', 'malachite', 'egyptian-yellow'];
      const roles: Role[] = ['water', 'accent', 'plant', 'gold'];
      const per = 25;
      for (let i = 0; i < W / per; i++) {
        const b = P();
        gpoly(b, [i * per + 2.5, 18, i * per + per - 2.5, 18, i * per + per - 2.5, 82, i * per + 2.5, 82]);
        tint(pen, b, roles[i % 4], cols[i % 4]);
      }
      gpoly(rules, [0, 0, W, 0, W, 12, 0, 12]);
      gpoly(rules, [0, 88, W, 88, W, 100, 0, 100]);
      pen.part(rules, 'dark');
      return;
    }
    if (kind === 'water') {
      const field = P();
      gpoly(field, [0, 0, W, 0, W, 100, 0, 100]);
      tint(pen, field, 'water', 'egyptian-blue');
      // three rows of zigzags, a whole number of teeth to the width
      const zig = P();
      const teeth = 40;
      for (const y of [22, 50, 78]) {
        const pts: Q[] = [];
        for (let i = 0; i <= teeth * 2; i++) pts.push([(i * W) / (teeth * 2), y + (i % 2 ? -7 : 7)]);
        poly(pts, false, zig);
      }
      pen.line(zig, { w: 2.2, alpha: 0.95 });
      gpoly(rules, [0, 0, W, 0, W, 4, 0, 4]);
      pen.part(rules, 'dark');
      return;
    }
    if (kind === 'sky') {
      const field = P();
      gpoly(field, [0, 10, W, 10, W, 90, 0, 90]);
      tint(pen, field, 'water', 'egyptian-blue');
      const stars = P();
      const n = 16;
      for (let i = 0; i < n; i++) {
        const cx = ((i + 0.5) * W) / n;
        const cy = 50 + (i % 2 ? 9 : -9);
        const pts: Q[] = [];
        for (let k = 0; k < 10; k++) {
          const a = -Math.PI / 2 + (k * Math.PI) / 5;
          const rr = k % 2 ? 8 : 21;
          pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1]);
        }
        poly(pts, true, stars);
      }
      tint(pen, stars, 'gold', 'egyptian-yellow');
      gpoly(rules, [0, 0, W, 0, W, 10, 0, 10]);
      gpoly(rules, [0, 90, W, 90, W, 100, 0, 100]);
      pen.part(rules, 'dark');
      return;
    }
    // the ground line: a dark rule and a red one under it, as a scribe ruled a register
    gpoly(rules, [0, 0, W, 0, W, 34, 0, 34]);
    pen.part(rules, 'dark');
    const red = P();
    gpoly(red, [0, 56, W, 56, W, 74, 0, 74]);
    tint(pen, red, 'accent', 'red-ink');
  },
};

/* ------------------------------------------------------------------ the canonical figure */

const AS = ['king', 'queen'] as const;
const CROWNS = ['double', 'nemes', 'blue', 'hathor'] as const;
const CARRY = ['staff', 'ankh', 'sistrum', 'none'] as const;
type Crown = (typeof CROWNS)[number];

/**
 * a Ptolemy or his queen as the temple walls show them, in a box 75 wide and 100 tall facing
 * right: the head and the legs in profile, the eye and the shoulders square on, the stride with the
 * far foot forward. the figure stands 70 units from sole to brow; a crown rises above
 */
function pharaoh(pen: Pen, o: DrawOpts): void {
  const r = rng(o.seed, 17);
  const queen = opt(o, 'as', AS) === 'queen';
  const crown: Crown = (o.v.crown as Crown) && CROWNS.includes(o.v.crown as Crown) ? (o.v.crown as Crown) : queen ? 'hathor' : (['double', 'nemes', 'blue'] as const)[Math.floor(r() * 3)];
  const carry = opt(o, 'carry', CARRY);
  const offer = o.pose === 'offer';
  // laid out in death as the dead are painted: feet together, arms crossed on the breast
  const rest = o.pose === 'rest';
  // men are painted red-brown, women a pale yellow, as the painters' convention has it
  const skin = (p: Path2D) => tint(pen, p, 'skin', queen ? 'yellow-ochre' : 'egyptian-red');
  const ink = (p: Path2D, w = 0.9, a = 0.95) => pen.line(p, { w, alpha: a });

  // the legs: the far one steps forward (a woman's step is shorter)
  const step = rest ? 0 : queen ? 7 : 12;
  const rear = strip([[34, 66], [33, 82], [31.5, 96.5]], [8, 5.2, 3.4]);
  const front = strip([[40, 66], [42 + step * 0.45, 82], [44 + step * 0.8, 96.5]], [8, 5.2, 3.4]);
  skin(rear);
  skin(front);
  // the feet, long and flat, toes to the right
  const feet: Path2D[] = [];
  for (const x of [26.5, 39 + step * 0.8]) {
    const f = P();
    smooth([[x, 100, 1], [x + 1.5, 95.5], [x + 7, 95.8], [x + 15, 98.4], [x + 15.5, 100, 1]], true, f);
    feet.push(f);
  }
  each(pen, 'skin', feet, queen ? 'yellow-ochre' : 'egyptian-red');
  const sandal = P();
  for (const x of [26.5, 39 + step * 0.8]) gpoly(sandal, [x, 99, x + 15.6, 99, x + 15.6, 100.4, x, 100.4]);
  pen.part(sandal, 'leather');

  if (queen) {
    // the sheath dress from under the breast to the ankles, its fine linen showing the legs
    const dress = P();
    smooth([[31, 41], [44, 41], [46.5, 56], [47 + step * 0.5, 80], [48 + step * 0.7, 95, 1], [30.5, 95, 1], [30, 76], [31.5, 58]], true, dress);
    tint(pen, dress, 'pale', 'egyptian-white', 0.92);
    ink(dress, 0.8);
    const folds = P();
    for (let i = 0; i < 4; i++) curve([[34 + i * 3, 60], [33.5 + i * 3.5, 78], [33 + i * 4, 94]], folds);
    pen.line(folds, { w: 0.35, alpha: 0.5 });
    // the red sash at the waist, its ends falling in front
    const sash = P();
    gpoly(sash, [31.5, 55, 46, 55, 46.3, 58, 31.3, 58]);
    if (!rest) strip([[45, 57], [48.5, 68], [49.5, 79]], [2.6, 2.2, 1.8], sash);
    tint(pen, sash, 'accent', 'egyptian-red');
  } else {
    // the kilt: pleated linen with the triangular apron forward, a gold belt
    const kilt = P();
    gpoly(kilt, [30.5, 56, 45.5, 56, 50 + step * 0.4, 77, 28.5, 76.5]);
    tint(pen, kilt, 'pale', 'egyptian-white');
    ink(kilt, 0.8);
    const apron = P();
    gpoly(apron, [39, 58, 45, 58, 51 + step * 0.4, 77.5, 41, 77.5]);
    tint(pen, apron, 'cloth2', 'egyptian-yellow');
    ink(apron, 0.6);
    const pleats = P();
    for (let i = 0; i < 6; i++) curve([[32 + i * 2.2, 59], [30.5 + i * 2.6, 76]], pleats);
    pen.line(pleats, { w: 0.35, alpha: 0.55 });
    const belt = P();
    gpoly(belt, [30, 54, 46, 54, 46, 58, 30, 58]);
    tint(pen, belt, 'gold', 'egyptian-yellow');
    ink(belt, 0.5);
  }

  // the torso, square on at the shoulders and turning to profile at the waist
  const torso = P();
  smooth(
    queen
      ? [[27.5, 37.5], [48, 37.5, 1], [47.5, 44], [44.5, 49], [44, 56], [32, 56], [30.5, 46]]
      : [[25, 37], [50.5, 37, 1], [50, 43], [46.5, 49], [45.5, 56.5], [31, 56.5], [29, 46]],
    true,
    torso,
  );
  skin(torso);
  ink(torso, 0.7, 0.8);
  if (queen) {
    // the breast in profile, as the painters drew it, and the dress's strap
    const br = P();
    curve([[44.5, 41.5], [48, 44.5], [45.5, 47.5]], br);
    ink(br, 0.6, 0.8);
  }

  // the near arm hangs at the back of the body; what it holds
  const near = P();
  const nearPts: Pt[] = rest ? [[28.5, 39], [31.5, 48.5], [44, 42.5]] : offer ? [[29, 39], [31, 47], [39, 50]] : [[28.5, 39], [27.5, 50], [29, 62]];
  strip(nearPts, [5.4, 4.2, 3.4], near);
  skin(near);
  ink(near, 0.6, 0.7);
  const hand = P();
  const hx = nearPts[2][0];
  const hy = nearPts[2][1];
  circle(hx, hy + 0.5, 2.1, hand);
  skin(hand);

  // the broad collar of beads, rows of colour round the shoulders
  const rows: [number, string, Role][] = [
    [6.6, 'egyptian-blue', 'water'],
    [5.2, 'egyptian-red', 'accent'],
    [3.8, 'malachite', 'plant'],
    [2.4, 'egyptian-yellow', 'gold'],
  ];
  for (const [rr, pig, role] of rows) {
    const c = P();
    c.moveTo(29, 37.5);
    c.quadraticCurveTo(37.5, 37.5 + rr * 2.1, 47, 37.5);
    c.lineTo(46, 36.5);
    c.quadraticCurveTo(37.5, 36.5 + (rr - 1.4) * 2.1, 30, 36.5);
    c.closePath();
    tint(pen, c, role, pig);
  }
  const collarLine = P();
  curve([[28.5, 37.6], [37.5, 51.5], [47.5, 37.6]], collarLine);
  ink(collarLine, 0.5, 0.7);

  // the neck and the head in profile, facing right
  const neck = P();
  gpoly(neck, [35.5, 38, 42.5, 38, 42, 30, 36.5, 30]);
  skin(neck);
  const head = P();
  smooth([[35, 29.5], [35, 21], [39, 16], [45, 16.5], [47.5, 20], [48, 22.5], [50, 25.5, 1], [48.3, 26], [48.6, 28.4], [47.4, 29.2], [47.8, 30.6], [45, 32.5], [40.5, 32.2]], true, head);
  skin(head);
  ink(head, 0.7, 0.85);
  // the eye drawn as if seen from the front, lined with kohl that runs back to the temple
  const eye = P();
  oval(45.2, 22.7, 1.8, 0.95, 0, eye);
  tint(pen, eye, 'pale', 'egyptian-white');
  const iris = P();
  circle(45.6, 22.7, 0.75, iris);
  pen.part(iris, 'dark');
  const kohl = P();
  curve([[47.2, 22.5], [44.6, 21.6], [42.6, 22.6], [40.4, 23.2]], kohl);
  curve([[46.5, 20.6], [44.2, 19.9], [42, 20.6]], kohl);
  ink(kohl, 0.8, 1);
  const mouth = P();
  curve([[48.4, 27.6], [47.2, 27.8]], mouth);
  ink(mouth, 0.5, 0.8);

  // the hair or the headcloth, and the crown
  if (queen) {
    // the long wig of three parts: one lappet falls in front of the shoulder
    const wig = P();
    smooth([[33.5, 17], [39, 13.5], [46, 14.5], [47.5, 18.5], [44.5, 19.5], [43, 25], [44, 33], [44.8, 41, 1], [40.5, 41, 1], [39.6, 33], [36.5, 35], [32.5, 41, 1], [29, 40.5, 1], [32, 30]], true, wig);
    pen.part(wig, 'hair');
    const strands = P();
    for (let i = 0; i < 5; i++) curve([[34.5 + i * 1.4, 24], [33 + i * 1.3, 33], [31 + i * 1.6, 40]], strands);
    pen.line(strands, { w: 0.3, alpha: 0.35 });
    // the vulture cap in gold, its wing down the side of the head
    const vulture = P();
    smooth([[34, 18], [40, 14.2], [46.5, 15.2], [46.8, 17.6], [41, 18.5], [37.5, 24], [34.5, 27]], true, vulture);
    tint(pen, vulture, 'gold', 'egyptian-yellow');
    ink(vulture, 0.5, 0.7);
  } else if (crown === 'nemes') {
    // the striped headcloth, its lappet in front of the shoulder and its tail behind
    const nemes = P();
    smooth([[33, 31], [33.5, 19], [38.5, 14.5], [45.5, 15], [47.4, 18.6], [43.8, 19.2], [42.5, 24], [43.6, 30], [44.6, 41, 1], [40.4, 41, 1], [39.2, 31], [35.5, 34], [30, 39, 1], [29.5, 33]], true, nemes);
    tint(pen, nemes, 'gold', 'egyptian-yellow');
    ink(nemes, 0.7, 0.9);
    const stripes = P();
    for (let i = 0; i < 6; i++) curve([[35 + i * 1.6, 16.5 + i * 0.3], [34 + i * 1.6, 26], [32 + i * 1.8, 36]], stripes);
    pen.line(stripes, { w: 1.1, alpha: 0.75 });
  } else {
    // a short wig under the crown
    const wig = P();
    smooth([[34, 26], [34.5, 18], [40, 15.5], [45.5, 16.5], [44, 20], [42.5, 25], [41, 31], [36, 32]], true, wig);
    pen.part(wig, 'hair');
  }
  // the crown
  if (crown === 'double') {
    // the white crown of the south standing inside the red crown of the north
    const white = P();
    smooth([[36, 15], [36.8, 6], [39.5, -1], [42.5, 1.5], [44, 9], [45, 16]], true, white);
    tint(pen, white, 'pale', 'egyptian-white');
    ink(white, 0.7);
    const red = P();
    gpoly(red, [33.5, 17.5, 33.5, 6.5, 37, 6.5, 37.5, 12.5, 46.5, 12.5, 47, 17.5]);
    tint(pen, red, 'accent', 'egyptian-red');
    ink(red, 0.7);
    // the red crown's wire curling forward
    const curl = P();
    curve([[35.5, 7.5], [38.5, 3.5], [43, 4.5], [44.5, 8.5], [42.5, 10.5], [41, 9]], curl);
    ink(curl, 0.9, 0.9);
  } else if (crown === 'blue') {
    // the blue war crown, studded with gold rings
    const blue = P();
    smooth([[33.5, 19], [33, 9], [36, 2.5], [43, 1.5], [48, 6], [48, 13], [46.5, 18.5]], true, blue);
    tint(pen, blue, 'water', 'egyptian-blue');
    ink(blue, 0.7);
    const studs = P();
    for (let y = 5; y < 18; y += 3.2) for (let x = 35.5; x < 47; x += 3.2) circle(x + ((y / 3.2) % 2) * 1.6, y, 0.55, studs);
    tint(pen, studs, 'gold', 'egyptian-yellow');
  } else if (crown === 'hathor') {
    // Hathor's crown on the queen: a ring of cobras, the cow's horns round the sun, two tall plumes
    const modius = P();
    gpoly(modius, [35.5, 14.8, 44.5, 14.8, 44, 11.2, 36, 11.2]);
    tint(pen, modius, 'gold', 'egyptian-yellow');
    ink(modius, 0.5);
    const plumes = P();
    smooth([[37.5, 11.5], [36.5, -8], [39.5, -14], [41.5, -8], [41.2, 11.5]], true, plumes);
    tint(pen, plumes, 'pale', 'egyptian-white');
    ink(plumes, 0.6);
    const horns = P();
    strip([[33, 4], [33.5, 9.5], [40, 11], [46.5, 9.5], [47, 4]], [1.6, 2.2, 2.6, 2.2, 1.6], horns);
    pen.part(horns, 'dark');
    const sun = P();
    circle(40, 4.2, 5.2, sun);
    tint(pen, sun, 'accent', 'egyptian-red');
    ink(sun, 0.6);
  }
  // the uraeus at the brow: the cobra rearing, the sign of a king or a queen
  const uraeus = P();
  smooth([[45.5, 17.6], [47.4, 13.2], [49.2, 12.8], [49, 15], [47.6, 18.2]], true, uraeus);
  tint(pen, uraeus, 'gold', 'egyptian-yellow');
  ink(uraeus, 0.5);
  if (!queen) {
    // the king's false beard, plaited, on a strap
    const beard = P();
    gpoly(beard, [46.2, 31.2, 48.4, 31, 49.4, 38.2, 47.4, 38.6]);
    tint(pen, beard, 'hair', 'lamp-black');
  }

  // the far arm reaches forward: the long staff, an ankh, a sistrum, or both hands raised to offer
  const far = P();
  const farPts: Pt[] = rest ? [[47.5, 39.5], [44.5, 48.5], [32, 42.5]] : offer ? [[47.5, 39.5], [53, 46], [60, 43]] : carry === 'staff' ? [[47.5, 39.5], [53, 47.5], [61, 46]] : [[47.5, 39.5], [52.5, 48], [58, 54]];
  strip(farPts, [5.2, 4, 3.2], far);
  skin(far);
  ink(far, 0.6, 0.7);
  const fh = P();
  circle(farPts[2][0], farPts[2][1], 2.1, fh);
  skin(fh);
  const held = P();
  if (offer) {
    // a jar of ointment held up to the god
    smooth([[57.5, 41.5], [57, 36], [58.2, 33.6], [61.8, 33.6], [63, 36], [62.5, 41.5]], true, held);
    tint(pen, held, 'gold', 'egyptian-yellow');
    ink(held, 0.6);
  } else if (carry === 'staff' && !rest) {
    gpoly(held, [60.4, 18, 62, 18, 62, 99, 60.4, 99]);
    pen.part(held, 'wood');
    const knob = P();
    oval(61.2, 18, 2.2, 1.4, 0, knob);
    tint(pen, knob, 'gold', 'egyptian-yellow');
  }
  // the near hand's ankh, or the sistrum a queen shakes for the goddess
  const sign = P();
  if (!offer && !rest && (carry === 'ankh' || carry === 'staff')) {
    strip([[hx, hy + 2], [hx, hy + 10]], [1.3], sign);
    oval(hx, hy - 0.6, 1.6, 2.4, 0, sign);
    strip([[hx - 3.2, hy + 2.4], [hx + 3.2, hy + 2.4]], [1.2], sign);
    pen.line(sign, { w: 1, alpha: 0.95 });
  } else if (!offer && !rest && carry === 'sistrum') {
    const s = P();
    strip([[hx, hy + 1], [hx, hy - 10]], [1.4], s);
    oval(hx, hy - 14, 2.6, 4, 0, s);
    tint(pen, s, 'gold', 'egyptian-yellow');
    ink(s, 0.5);
  }
}

const PHARAOH: KitArt = {
  id: 'cleopatra-pharaoh',
  kind: 'figure',
  h: 2.6,
  aspect: 0.75,
  anchor: [0.5, 1],
  poses: { stand: 1, offer: 1, rest: 1 },
  options: { as: AS, crown: CROWNS, carry: CARRY },
  about:
    "a Ptolemy or his queen as the temple walls show them (Cleopatra and Caesarion at Dendera): head and legs in profile, the eye and the shoulders square on, the far foot forward; as king (red-brown, the kilt and the false beard; crown double, nemes or blue, else by seed) or queen (pale yellow, the sheath dress, the long wig and vulture cap under Hathor's horns, sun and plumes); carry a staff, an ankh or a sistrum; offer holds up a jar to a god; rest lays the figure out as the dead are painted, feet together and arms crossed on the breast (turn it 90 to lay it on a couch)",
  draw(pen, o) {
    pharaoh(pen, o);
  },
};

/* ------------------------------------------------------------------ the sack */

/**
 * inside the sack for bedding, for the camera: a dark field of coarse weave with the sack's mouth
 * cut out of it, gathered with a cord. shut leaves a slit of light where the cord is tied; open
 * spreads the mouth wide
 */
const SACK: KitArt = {
  id: 'cleopatra-sack',
  kind: 'prop',
  h: 8,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: { shut: 1, open: 1 },
  about:
    'first person inside the sack for bedding Cleopatra was carried in (Plutarch, Caesar 49): coarse brown weave all round and the mouth of the sack, gathered on its cord; shut is a slit of light where it is tied, open the mouth spread wide. put it on the camera 1 m ahead (8 m: at grow 0.4 it still covers a phone held upright) and grow it to open the mouth past the edges',
  draw(pen, o) {
    const open = o.pose === 'open';
    const r = rng(o.seed, 5);
    const cx = 50;
    const cy = 50;
    // the mouth's ragged edge: the cloth gathered into folds round it
    const n = 26;
    const rx = open ? 6.5 : 4.6;
    const ry = open ? 4.8 : 1.4;
    const edge: Q[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k = 1 + (i % 2 ? 0.1 : -0.07) + (r() - 0.5) * 0.12;
      edge.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    const field = P();
    field.moveTo(-2, -2);
    field.lineTo(102, -2);
    field.lineTo(102, 102);
    field.lineTo(-2, 102);
    field.closePath();
    // the mouth wound the other way, so it cuts a hole in the field
    smooth([...edge].reverse(), true, field);
    tint(pen, field, 'leather', 'umber');
    pen.ctx.save();
    pen.ctx.clip(field);
    // the light comes in at the mouth and dies away into the cloth
    pen.glow(cx, cy, rx * 4.2, pen.colour('cloth', 'ochre'), 0.32);
    // the coarse weave, a thread at a time, darker away from the light
    const weave = P();
    const step = 1.15;
    for (let x = 0; x <= 100; x += step) curve([[x, 0], [x + (r() - 0.5) * 0.7, 50], [x, 100]], weave);
    for (let y = 0; y <= 100; y += step) curve([[0, y], [50, y + (r() - 0.5) * 0.7], [100, y]], weave);
    pen.line(weave, { w: 0.16, alpha: 0.42 });
    // the folds running into the mouth, gathered by the cord
    const folds = P();
    for (let i = 0; i < n; i += 1) {
      const [x, y] = edge[i];
      const dx = x - cx;
      const dy = y - cy;
      const l = Math.hypot(dx, dy) || 1;
      const len = 2 + r() * 3.5;
      folds.moveTo(x + (dx / l) * 0.3, y + (dy / l) * 0.3);
      folds.lineTo(x + (dx / l) * len, y + (dy / l) * len * (open ? 1 : 2.2));
    }
    pen.line(folds, { w: 0.4, alpha: 0.55 });
    pen.ctx.restore();
    // the cord round the mouth, its knot and its end hanging
    const cord = P();
    smooth(edge.map(([x, y]) => [cx + (x - cx) * 1.1, cy + (y - cy) * 1.14] as Q), true, cord);
    pen.line(cord, { w: 0.55, alpha: 0.9 });
    const tail = P();
    curve([[cx + rx * 0.9, cy + ry * 1.2], [cx + rx * 1.3, cy + ry * 2 + 2], [cx + rx * 1.1, cy + ry * 2 + 5]], tail);
    pen.line(tail, { w: 0.5, alpha: 0.85 });
  },
};

/* ------------------------------------------------------------------ the cup and the pearl */

/**
 * a gold cup of vinegar on its foot, seen a little from above; drop has a pearl falling into it,
 * gone has the vinegar fizzing where it was (Pliny, Natural History 9.119-121)
 */
const CUP: KitArt = {
  id: 'cleopatra-cup',
  kind: 'prop',
  h: 0.24,
  aspect: 1.3,
  anchor: [0.5, 1],
  poses: { still: 1, drop: 10, gone: 4 },
  about:
    "the cup of vinegar Cleopatra dropped her pearl in, as Pliny tells it (Natural History 9.119-121): a gold cup on its foot, a little from above; drop has the pearl falling into it and going under in a crown of drops (ten frames, a second and a quarter), gone the vinegar fizzing where it was (four frames)",
  draw(pen, o) {
    const W = 130;
    const cx = W / 2;
    const f = o.frames > 1 ? o.frame / o.frames : 0;
    // the foot and the stem
    const foot = P();
    smooth([[cx - 22, 99, 1], [cx - 19, 93], [cx - 6, 90], [cx - 5, 80], [cx + 5, 80], [cx + 6, 90], [cx + 19, 93], [cx + 22, 99, 1]], true, foot);
    tint(pen, foot, 'gold', 'egyptian-yellow');
    pen.line(foot, { w: 0.7, alpha: 0.9 });
    // the bowl, and the vinegar's surface inside its lip
    const bowl = P();
    smooth([[cx - 50, 52, 1], [cx - 44, 68], [cx - 24, 80], [cx + 24, 80], [cx + 44, 68], [cx + 50, 52, 1]], true, bowl);
    tint(pen, bowl, 'gold', 'egyptian-yellow');
    pen.line(bowl, { w: 0.8, alpha: 0.95 });
    const band = P();
    curve([[cx - 46, 62], [cx, 72], [cx + 46, 62]], band);
    pen.line(band, { w: 0.5, alpha: 0.7 });
    const lip = P();
    oval(cx, 52, 50, 9, 0, lip);
    tint(pen, lip, 'gold', 'egyptian-yellow');
    pen.line(lip, { w: 0.8, alpha: 0.95 });
    const wine = P();
    oval(cx, 53, 45, 6.6, 0, wine);
    tint(pen, wine, 'pale', 'linen');
    pen.line(wine, { w: 0.4, alpha: 0.6 });
    // the handles
    const handles = P();
    handles.addPath(strip([[cx - 49, 55], [cx - 60, 50], [cx - 58, 60], [cx - 46, 63]], [2.6]));
    handles.addPath(strip([[cx + 49, 55], [cx + 60, 50], [cx + 58, 60], [cx + 46, 63]], [2.6]));
    tint(pen, handles, 'gold', 'egyptian-yellow');
    pen.line(handles, { w: 0.5, alpha: 0.8 });
    if (o.pose === 'drop') {
      // ten frames, one turn of a still cast's frames (0.8 a second, so 1.25 s): 0 to 5 the pearl
      // falling, faster as it goes; 6 going in under a crown of drops; 7 the rings it leaves; 8 and
      // 9 the vinegar still, the moment before she lets it go. the engine turns a cast's frames from
      // the scene's start, so the pose switched in at 6.0 s (the pearl scene) opens on frame 8 and
      // plays the fall once to its end; turned from the pose's own start, the fall would come first
      // and the still vinegar after, which reads as well
      const i = o.frames > 1 ? Math.round(o.frame) % 10 : 3;
      const px = cx + 4;
      const pearlAt = (y: number) => {
        const pearl = P();
        circle(px, y, 5.2, pearl);
        tint(pen, pearl, 'pale', 'egyptian-white');
        pen.line(pearl, { w: 0.8, alpha: 0.95 });
        const shine = P();
        circle(px - 1.6, y - 1.6, 1.3, shine);
        tint(pen, shine, 'pale', 'lime-white');
      };
      if (i <= 5) {
        const y = 10 + 38 * ((i + 0.5) / 6) ** 2;
        // a streak over it once it is moving fast
        if (i >= 3) {
          const streak = P();
          for (const dx of [-2.4, 2.4]) curve([[px + dx, y - 8 - i * 1.6], [px + dx, y - 6.4]], streak);
          pen.line(streak, { w: 0.5, alpha: 0.5 });
        }
        pearlAt(y);
      } else if (i === 6) {
        // half under the surface, the drops thrown up round it
        pen.ctx.save();
        const above = poly([[px - 9, 0], [px + 9, 0], [px + 9, 53.2], [px - 9, 53.2]]);
        pen.ctx.clip(above);
        pearlAt(55);
        pen.ctx.restore();
        // the splash thrown up from the ring's edge, a drop at the top of each jet
        const jets = P();
        for (const [x0, x1, y1] of [[-10, -13.4, 46.6], [-5.6, -8.2, 43.6], [5.6, 8.2, 43.6], [10, 13.4, 46.6]] as const) curve([[px + x0, 53], [px + (x0 + x1) / 2, 49], [px + x1, y1]], jets);
        pen.line(jets, { w: 0.75, alpha: 0.85 });
        const crown = P();
        for (const [dx, y, r] of [[-14, 44.4, 1.5], [-8.8, 41.2, 1.6], [0, 39.4, 1.3], [8.8, 41.2, 1.6], [14, 44.4, 1.5]] as const) circle(px + dx, y, r, crown);
        tint(pen, crown, 'pale', 'lime-white');
        pen.line(crown, { w: 0.4, alpha: 0.8 });
        const ring = P();
        oval(px, 53.6, 11, 2, 0, ring);
        pen.line(ring, { w: 0.5, alpha: 0.8 });
      } else if (i === 7) {
        // gone under: two rings spreading, the last drops falling back
        const rings = P();
        oval(px, 53.6, 15, 2.6, 0, rings);
        oval(px, 53.6, 7, 1.3, 0, rings);
        pen.line(rings, { w: 0.5, alpha: 0.7 });
        const drops = P();
        circle(px - 7, 50.4, 0.9, drops);
        circle(px + 9, 49.6, 0.8, drops);
        tint(pen, drops, 'pale', 'lime-white');
        pen.line(drops, { w: 0.4, alpha: 0.8 });
      } else {
        const still = P();
        curve([[cx - 20, 53.5], [cx - 8, 54.5]], still);
        pen.line(still, { w: 0.3, alpha: 0.4 });
      }
    } else if (o.pose === 'gone') {
      // bubbles rising from where it lies, in rings spreading on the surface
      const bub = P();
      for (let i = 0; i < 9; i++) {
        const u = (f + i / 9) % 1;
        const x = cx + Math.sin(i * 2.3) * 14;
        const y = 53 - u * 10;
        circle(x, y, 0.9 + (1 - u) * 1.3, bub);
      }
      pen.line(bub, { w: 0.5, alpha: 0.85 });
      const rings = P();
      oval(cx + 2, 53.5, 6 + f * 14, 1 + f * 2, 0, rings);
      pen.line(rings, { w: 0.4, alpha: 0.6 * (1 - f) });
    } else {
      const still = P();
      curve([[cx - 20, 53.5], [cx - 8, 54.5]], still);
      pen.line(still, { w: 0.3, alpha: 0.4 });
    }
  },
};

/* ------------------------------------------------------------------ the tomb */

/**
 * the tomb Cleopatra had built beside the temple of Isis, where she shut herself in with her
 * treasure (Plutarch, Antony 74-77): a tall Egyptian block, its walls leaning in, the cornice
 * flaring at the top under a winged sun, the bronze doors barred, and the high window she let the
 * ropes down from
 */
const TOMB: KitArt = {
  id: 'cleopatra-tomb',
  kind: 'building',
  h: 16,
  aspect: 1.05,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { ropes: [true, false], lit: [false, true] },
  about:
    "Cleopatra's tomb by the temple of Isis (Plutarch, Antony 74-77): a tall block of white stone, its walls leaning in, a flared cornice painted in leaves under a winged sun, the bronze doors shut, and a high window with the ropes she let down from it hanging to the ground; lit puts a lamp's light in the window",
  draw(pen, o) {
    const W = 105;
    const ropes = o.v.ropes !== false;
    const lit = o.v.lit === true;
    // the body of the tomb, battered: wider at its foot
    const body = P();
    gpoly(body, [10, 100, W - 10, 100, W - 18, 24, 18, 24]);
    tint(pen, body, 'marble', 'egyptian-white');
    pen.line(body, { w: 0.6, alpha: 0.9 });
    // courses of the stone
    const courses = P();
    for (let y = 30; y < 100; y += 7) {
      const t = (y - 24) / 76;
      curve([[18 - 8 * t, y], [W - 18 + 8 * t, y]], courses);
    }
    pen.line(courses, { w: 0.28, alpha: 0.45 });
    // the torus moulding up the corners and across under the cornice
    const torus = P();
    gpoly(torus, [10, 100, 13, 100, 20.6, 24, 17.6, 24]);
    gpoly(torus, [W - 10, 100, W - 13, 100, W - 20.6, 24, W - 17.6, 24]);
    gpoly(torus, [16, 21, W - 16, 21, W - 16, 25, 16, 25]);
    tint(pen, torus, 'gold', 'egyptian-yellow');
    pen.line(torus, { w: 0.4, alpha: 0.8 });
    // the cavetto cornice, flaring, painted in upright leaves of three colours
    const cornice = P();
    smooth([[15, 21, 1], [12, 12], [8, 5, 1], [W - 8, 5, 1], [W - 12, 12], [W - 15, 21, 1]], true, cornice);
    tint(pen, cornice, 'marble', 'egyptian-white');
    pen.line(cornice, { w: 0.6, alpha: 0.9 });
    const cols = ['egyptian-blue', 'egyptian-red', 'malachite'];
    const roles: Role[] = ['water', 'accent', 'plant'];
    for (let i = 0; i < 17; i++) {
      const x = 14 + i * 4.6;
      const leaf = P();
      smooth([[x - 1.6, 20, 1], [x - 1.4, 10], [x, 7], [x + 1.4, 10], [x + 1.6, 20, 1]], true, leaf);
      tint(pen, leaf, roles[i % 3], cols[i % 3]);
    }
    const top = P();
    gpoly(top, [7, 2, W - 7, 2, W - 7, 5.5, 7, 5.5]);
    tint(pen, top, 'dark', 'lamp-black');
    // the winged sun over the door
    const wings = P();
    smooth([[W / 2 - 22, 31], [W / 2 - 14, 27.6], [W / 2, 29], [W / 2 + 14, 27.6], [W / 2 + 22, 31], [W / 2 + 13, 33.4], [W / 2, 32], [W / 2 - 13, 33.4]], true, wings);
    tint(pen, wings, 'water', 'egyptian-blue');
    pen.line(wings, { w: 0.4, alpha: 0.8 });
    const sun = P();
    circle(W / 2, 30.4, 3.2, sun);
    tint(pen, sun, 'accent', 'egyptian-red');
    pen.line(sun, { w: 0.4, alpha: 0.8 });
    // the doors, bronze, shut and barred from inside: two leaves in a deep frame
    const frame = P();
    gpoly(frame, [W / 2 - 15, 100, W / 2 + 15, 100, W / 2 + 15, 56, W / 2 - 15, 56]);
    tint(pen, frame, 'stone', 'papyrus-dark');
    pen.line(frame, { w: 0.5, alpha: 0.9 });
    const doors = P();
    gpoly(doors, [W / 2 - 11, 100, W / 2 + 11, 100, W / 2 + 11, 60, W / 2 - 11, 60]);
    tint(pen, doors, 'metal', 'bronze');
    pen.line(doors, { w: 0.5, alpha: 0.9 });
    const seam = P();
    curve([[W / 2, 60], [W / 2, 100]], seam);
    for (const y of [68, 78, 88]) curve([[W / 2 - 10, y], [W / 2 + 10, y]], seam);
    pen.line(seam, { w: 0.4, alpha: 0.75 });
    const studs = P();
    for (let y = 63; y < 99; y += 5) for (const x of [W / 2 - 8, W / 2 - 3, W / 2 + 3, W / 2 + 8]) circle(x, y, 0.55, studs);
    tint(pen, studs, 'gold', 'egyptian-yellow');
    // the high window, dark or lit, and the ropes let down from it
    const wx = 33;
    const win = P();
    gpoly(win, [wx - 6, 47, wx + 6, 47, wx + 6, 35, wx - 6, 35]);
    if (lit) {
      tint(pen, win, 'fire', 'flame');
      pen.glow(wx, 41, 12, pen.colour('fire', 'flame'), 0.45);
    } else tint(pen, win, 'dark', 'lamp-black');
    pen.line(win, { w: 0.6, alpha: 0.95 });
    const sill = P();
    gpoly(sill, [wx - 7.5, 47, wx + 7.5, 47, wx + 7.5, 49, wx - 7.5, 49]);
    tint(pen, sill, 'stone', 'papyrus-dark');
    if (ropes) {
      const rp = P();
      curve([[wx - 3, 47.5], [wx - 4.2, 70], [wx - 3.4, 99]], rp);
      curve([[wx + 2.5, 47.5], [wx + 3.6, 72], [wx + 2.4, 99]], rp);
      pen.line(rp, { w: 0.9, alpha: 0.95 });
    }
  },
};

/* ------------------------------------------------------------------ the figs */

/**
 * a basket of figs under their leaves, as the countryman brought it past the guards (Plutarch,
 * Antony 85-86); snake puts the asp among the leaves, as the story goes
 */
const FIGS: KitArt = {
  id: 'cleopatra-figs',
  kind: 'prop',
  h: 0.42,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { snake: [false, true] },
  about:
    'the basket of figs the countryman carried in to Cleopatra (Plutarch, Antony 85-86): a woven basket heaped with ripe figs and their broad leaves; snake shows the asp rising from among them, as the story goes (Plutarch says no one knows)',
  draw(pen, o) {
    const W = 150;
    const r = rng(o.seed, 9);
    // the heap of figs above the rim
    const figs: Path2D[] = [];
    for (let i = 0; i < 11; i++) {
      const x = 30 + (i % 6) * 18 + (i >= 6 ? 9 : 0) + (r() - 0.5) * 4;
      const y = i >= 6 ? 38 : 50;
      const f = P();
      smooth([[x, y - 10], [x + 6.5, y - 2], [x + 8, y + 6], [x, y + 9], [x - 8, y + 6], [x - 6.5, y - 2]], true, f);
      figs.push(f);
    }
    for (const f of figs) {
      tint(pen, f, 'cloak', 'tyrian');
      pen.line(f, { w: 0.5, alpha: 0.85 });
    }
    // fig leaves, broad and lobed, laid over the fruit
    const leaves: Path2D[] = [];
    for (const [x, y, a] of [
      [26, 46, -0.5],
      [122, 44, 0.6],
      [72, 32, 0.1],
    ] as const) {
      const l = P();
      const pts: Q[] = [];
      for (let k = 0; k < 10; k++) {
        const t = (k / 10) * Math.PI * 2;
        const rr = 15 * (0.65 + 0.35 * Math.abs(Math.cos(t * 1.5)));
        pts.push([x + Math.cos(t + a) * rr * 1.2, y + Math.sin(t + a) * rr * 0.55]);
      }
      smooth(pts, true, l);
      leaves.push(l);
    }
    each(pen, 'plant', leaves, 'malachite');
    for (const l of leaves) pen.line(l, { w: 0.5, alpha: 0.8 });
    if (o.v.snake === true) {
      // the asp's head and spread hood among the leaves
      const body = P();
      strip([[88, 56], [93, 40], [92, 26], [96, 16]], [6, 7, 7.5, 6], body);
      tint(pen, body, 'beast2', 'yellow-ochre');
      pen.line(body, { w: 0.6, alpha: 0.9 });
      const hood = P();
      smooth([[91, 30], [87, 21], [91, 12], [98, 10], [101, 17], [99, 27]], true, hood);
      tint(pen, hood, 'beast2', 'yellow-ochre');
      pen.line(hood, { w: 0.6, alpha: 0.9 });
      const eye = P();
      circle(97.4, 13.4, 0.9, eye);
      pen.part(eye, 'dark');
    }
    // the basket, woven in rows
    const basket = P();
    smooth([[12, 52, 1], [W - 12, 52, 1], [W - 22, 96], [W - 30, 100, 1], [30, 100, 1], [22, 96]], true, basket);
    tint(pen, basket, 'wood', 'ochre');
    pen.line(basket, { w: 0.7, alpha: 0.95 });
    const weave = P();
    for (let y = 60; y < 98; y += 6.5) curve([[15 + (y - 52) * 0.2, y], [W / 2, y + 1.5], [W - 15 - (y - 52) * 0.2, y]], weave);
    for (let x = 22; x < W - 18; x += 7) curve([[x, 54], [x + (W / 2 - x) * 0.12, 99]], weave);
    pen.line(weave, { w: 0.35, alpha: 0.55 });
    const rim = P();
    gpoly(rim, [10, 50, W - 10, 50, W - 11, 56, 11, 56]);
    tint(pen, rim, 'wood', 'sepia-wash');
    pen.line(rim, { w: 0.5, alpha: 0.85 });
  },
};


/* ------------------------------------------------------------------ the stand */

/**
 * a tall offering stand of the kind painted in tomb banquets, a cup or a heap of food on its top:
 * a slender shaft flaring to a round dish, on a spreading foot
 */
const STAND: KitArt = {
  id: 'cleopatra-stand',
  kind: 'prop',
  h: 1.05,
  aspect: 0.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a tall Egyptian offering stand, as painted in tomb banquets: a slender shaft on a spreading foot, flaring to a dish at the top (set a cup on it at 0.96 of its height)',
  draw(pen) {
    const cx = 25;
    const stand = P();
    smooth([[cx - 14, 100, 1], [cx - 10, 92], [cx - 3.2, 84], [cx - 2.6, 20], [cx - 9, 8], [cx - 16, 4.5, 1], [cx + 16, 4.5, 1], [cx + 9, 8], [cx + 2.6, 20], [cx + 3.2, 84], [cx + 10, 92], [cx + 14, 100, 1]], true, stand);
    tint(pen, stand, 'gold', 'egyptian-yellow');
    pen.line(stand, { w: 0.7, alpha: 0.95 });
    const bands = P();
    for (const y of [24, 50, 76]) gpoly(bands, [cx - 3, y, cx + 3, y, cx + 3, y + 3, cx - 3, y + 3]);
    tint(pen, bands, 'water', 'egyptian-blue');
    const dish = P();
    gpoly(dish, [cx - 17, 3.4, cx + 17, 3.4, cx + 17, 5.6, cx - 17, 5.6]);
    tint(pen, dish, 'accent', 'egyptian-red');
  },
};

export const ARTS: readonly KitArt[] = [BAND, PHARAOH, SACK, CUP, TOMB, FIGS, STAND];
