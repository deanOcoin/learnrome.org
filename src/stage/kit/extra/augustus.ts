import type { KitArt, Pen } from '../types';
import { detail, shade, voids } from '../world/g';

/**
 * drawings for Augustus's story that the kit lacks: the bronze tablets of his own account before
 * his tomb, a board of the proscribed, the Rostra with its ships' beaks, the man called Lucky's
 * donkey (Suetonius, Augustus 96), his door with the laurels and the oak crown the senate voted
 * it, the acanthus of the Altar of Augustan Peace, the mirror he asked for at Nola, and a stone
 * calendar of Caesar's year with the month that took his name, and his Mausoleum. each is
 * drawn by role, so the look's paint (carved limestone first of all) decides its colours.
 */

const TAU = Math.PI * 2;
const P = () => new Path2D();

function poly(p: Path2D, pts: readonly number[], close = true): Path2D {
  p.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length - 1; i += 2) p.lineTo(pts[i], pts[i + 1]);
  if (close) p.closePath();
  return p;
}

function rect(p: Path2D, x: number, y: number, w: number, h: number): Path2D {
  p.rect(x, y, w, h);
  return p;
}

function ellipse(p: Path2D, x: number, y: number, rx: number, ry: number, rot = 0): Path2D {
  p.moveTo(x + Math.cos(rot) * rx, y + Math.sin(rot) * rx);
  p.ellipse(x, y, rx, ry, rot, 0, TAU);
  return p;
}

// a limb as a tapering band between two points, round at both ends
function limb(p: Path2D, x0: number, y0: number, x1: number, y1: number, w0: number, w1: number): Path2D {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  p.moveTo(x0 + nx * w0, y0 + ny * w0);
  p.lineTo(x1 + nx * w1, y1 + ny * w1);
  p.arc(x1, y1, w1, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI, true);
  p.lineTo(x0 - nx * w0, y0 - ny * w0);
  p.arc(x0, y0, w0, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI, true);
  p.closePath();
  return p;
}

// a little random that is the same every time for one seed
function rng(seed: number, salt: number): () => number {
  let s = (seed * 9301 + salt * 49297 + 233280) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

// lines of writing too small to read: short strokes in rows, ragged at the right
function writing(pen: Pen, x0: number, x1: number, y0: number, rows: number, gap: number, seed: number, w = 0.7): void {
  const r = rng(seed, 7);
  const p = P();
  for (let i = 0; i < rows; i++) {
    const y = y0 + i * gap;
    let x = x0;
    const end = x1 - r() * (x1 - x0) * 0.12;
    while (x < end) {
      const len = Math.min(end - x, 1.4 + r() * 4.2);
      p.moveTo(x, y);
      p.lineTo(x + len, y);
      x += len + 1 + r() * 0.8;
    }
  }
  pen.line(p, { w, alpha: 0.85 });
}

// a leafy crown of laurel or oak: overlapping leaves round a ring
function wreath(pen: Pen, cx: number, cy: number, r: number, leaf: number, oak: boolean): void {
  const p = P();
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    const t = a + Math.PI / 2 + 0.5;
    if (oak) {
      // an oak leaf: a lobed oval
      for (let k = -1; k <= 1; k++) ellipse(p, x + Math.cos(t) * k * leaf * 0.45, y + Math.sin(t) * k * leaf * 0.45, leaf * 0.42, leaf * 0.3, t);
    } else ellipse(p, x, y, leaf, leaf * 0.38, t);
  }
  pen.part(p, 'plant');
  pen.line(p, { w: 0.35, alpha: 0.75 });
  const ring = P();
  ring.moveTo(cx + r, cy);
  ring.arc(cx, cy, r, 0, TAU);
  pen.line(ring, { w: 0.6, alpha: 0.6 });
}

/* ------------------------------------------------------------------ the bronze tablets */

const pillar: KitArt = {
  id: 'augustus-pillar',
  kind: 'prop',
  h: 4.4,
  aspect: 0.46,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'one of the two bronze pillars set before the Mausoleum with his account of his life cut on them (Suetonius, Augustus 101): a tall bronze tablet in a moulded frame on a stone plinth, its face filled with rows of writing',
  draw(pen, o) {
    const W = 46;
    // the plinth, two steps
    pen.part(rect(P(), 3, 90, W - 6, 10), 'stone');
    pen.part(rect(P(), 6, 85, W - 12, 6), 'stone');
    // the frame and the bronze face in it
    const frame = rect(P(), 7, 9, W - 14, 77);
    pen.part(frame, 'metal');
    pen.line(frame, { w: 0.6 });
    const face = rect(P(), 10, 14, W - 20, 68);
    pen.part(face, 'gold');
    pen.line(face, { w: 0.5, alpha: 0.7 });
    // a cornice and a low gable on top
    pen.part(rect(P(), 5, 6, W - 10, 4), 'metal');
    pen.part(poly(P(), [8, 6, W / 2, 0.5, W - 8, 6]), 'metal');
    // the heading, larger, then the columns of the text
    const head = P();
    head.moveTo(13, 18);
    head.lineTo(W - 13, 18);
    pen.line(head, { w: 1.4, alpha: 0.9 });
    writing(pen, 12.5, W - 12.5, 23, 22, 2.6, o.seed + 3, 0.55);
  },
};

/* ------------------------------------------------------------------ a board of the proscribed */

const list: KitArt = {
  id: 'augustus-list',
  kind: 'prop',
  h: 2.3,
  aspect: 0.72,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'a whitewashed board on two posts with the names of the proscribed of 43 BCE: a dark band at the head, then rows of names too small to read (Appian, Civil Wars 4.7-11)',
  draw(pen, o) {
    const W = 72;
    pen.part(rect(P(), 12, 40, 4, 60), 'wood');
    pen.part(rect(P(), W - 16, 40, 4, 60), 'wood');
    const board = rect(P(), 4, 2, W - 8, 54);
    pen.part(board, 'wood');
    const face = rect(P(), 7, 5, W - 14, 48);
    pen.part(face, 'pale');
    pen.part(rect(P(), 9, 8, W - 18, 6), 'dark');
    writing(pen, 10, W / 2 - 2, 18.5, 11, 3.1, o.seed + 1, 0.8);
    writing(pen, W / 2 + 2, W - 10, 18.5, 11, 3.1, o.seed + 2, 0.8);
    // the nails at its corners
    const nails = P();
    for (const [x, y] of [
      [6.5, 4.5],
      [W - 6.5, 4.5],
      [6.5, 53.5],
      [W - 6.5, 53.5],
    ]) ellipse(nails, x, y, 0.8, 0.8);
    pen.part(nails, 'metal');
  },
};

/* ------------------------------------------------------------------ the Rostra */

const rostra: KitArt = {
  id: 'augustus-rostra',
  kind: 'building',
  h: 4.2,
  aspect: 2.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the Rostra in the Forum, the speakers' platform: a long podium of squared stone with a railing along its top, the bronze beaks of captured warships fixed along its face (Cicero's head and hands were nailed up here; none of that is drawn)",
  draw(pen) {
    const W = 260;
    // the podium and its courses
    const body = rect(P(), 6, 34, W - 12, 66);
    pen.part(body, 'stone');
    const courses = P();
    for (let y = 46; y < 100; y += 12) {
      courses.moveTo(6, y);
      courses.lineTo(W - 6, y);
      for (let x = 6 + ((y / 12) % 2) * 15; x < W - 6; x += 30) {
        courses.moveTo(x, y);
        courses.lineTo(x, y + 12);
      }
    }
    pen.line(courses, { w: 0.5, alpha: 0.45 });
    // the cornice and the railing
    pen.part(rect(P(), 2, 29, W - 4, 6), 'stone');
    const rail = P();
    rect(rail, 4, 10, W - 8, 3);
    for (let x = 8; x < W - 6; x += 9) rect(rail, x, 12, 2.2, 17);
    pen.part(rail, 'metal');
    // the beaks: curved prows of bronze, each with its three-bladed ram, in a row along the face
    const beaks = P();
    for (let i = 0; i < 6; i++) {
      const x = 26 + i * ((W - 52) / 5);
      beaks.moveTo(x - 9, 46);
      beaks.bezierCurveTo(x - 9, 60, x - 4, 70, x + 2, 74);
      beaks.lineTo(x + 10, 74);
      beaks.lineTo(x + 10, 70);
      beaks.lineTo(x + 5, 70);
      beaks.bezierCurveTo(x + 2, 64, x + 2, 54, x + 6, 46);
      beaks.closePath();
      // the ram's blades
      rect(beaks, x + 9, 64, 7, 2);
      rect(beaks, x + 9, 68, 8, 2);
      rect(beaks, x + 9, 72, 7, 2);
    }
    pen.part(beaks, 'metal');
    pen.line(beaks, { w: 0.6, alpha: 0.7 });
    // steps up at the left end
    pen.part(poly(P(), [0, 100, 0, 88, 6, 88, 6, 76, 12, 76, 12, 100]), 'stone');
  },
};

/* ------------------------------------------------------------------ Lucky's donkey */

const donkey: KitArt = {
  id: 'augustus-donkey',
  kind: 'animal',
  h: 1.45,
  aspect: 1.15,
  anchor: [0.5, 1],
  poses: { stand: 1, walk: 8 },
  about:
    "a donkey, long-eared and patient: Nicon, Victor, whom Octavian met with his driver Eutychus, Lucky, on the morning of Actium (Suetonius, Augustus 96; Plutarch, Antony 65); walk plods",
  draw(pen, o) {
    const ph = o.pose === 'walk' ? (o.frame / Math.max(1, o.frames)) * TAU : 0;
    const walk = o.pose === 'walk' ? 1 : 0;
    const bob = walk * Math.sin(ph * 2) * 0.8;
    // legs: far pair first, near pair last; each swings with the gait
    const leg = (x: number, phase: number, near: boolean) => {
      const s = walk * Math.sin(ph + phase);
      const lift = walk * Math.max(0, Math.cos(ph + phase)) * 4;
      const kx = x + s * 6;
      const p = P();
      limb(p, x, 62 + bob, kx + s * 1.5, 80 - lift * 0.5, 3.6, 2.4);
      limb(p, kx + s * 1.5, 80 - lift * 0.5, kx + s * 4, 97 - lift, 2.4, 1.8);
      pen.part(p, near ? 'beast' : 'beast2');
      // the small hoof
      pen.part(ellipse(P(), kx + s * 4 + 0.8, 97.5 - lift, 2.4, 1.6), 'dark');
    };
    leg(30, Math.PI, false);
    leg(80, 0, false);
    // the tail, with its tuft
    const tail = P();
    limb(tail, 22, 52 + bob, 17, 74 + bob, 1.4, 1);
    pen.part(tail, 'beast');
    pen.part(ellipse(P(), 16.5, 77 + bob, 2.6, 4.6, 0.2), 'dark');
    // the barrel of the body
    const body = P();
    body.moveTo(24, 50 + bob);
    body.bezierCurveTo(26, 40 + bob, 50, 38 + bob, 74, 42 + bob);
    body.bezierCurveTo(86, 44 + bob, 90, 56 + bob, 86, 64 + bob);
    body.bezierCurveTo(80, 72 + bob, 40, 73 + bob, 28, 66 + bob);
    body.bezierCurveTo(22, 62 + bob, 22, 55 + bob, 24, 50 + bob);
    pen.part(body, 'beast');
    // the neck, held low and forward, and the long head
    const nod = walk * Math.sin(ph * 2 + 0.6) * 1.2;
    const neck = P();
    neck.moveTo(76, 44 + bob);
    neck.bezierCurveTo(84, 36 + bob, 92, 28 + nod, 98, 24 + nod);
    neck.lineTo(104, 33 + nod);
    neck.bezierCurveTo(98, 42 + bob, 92, 52 + bob, 86, 58 + bob);
    neck.closePath();
    pen.part(neck, 'beast');
    const head = P();
    head.moveTo(96, 21 + nod);
    head.bezierCurveTo(102, 18 + nod, 108, 24 + nod, 113, 36 + nod);
    head.bezierCurveTo(115, 40 + nod, 112, 44 + nod, 108, 43 + nod);
    head.bezierCurveTo(104, 41 + nod, 100, 36 + nod, 97, 31 + nod);
    head.closePath();
    pen.part(head, 'beast');
    // the ears: the whole point of a donkey
    const ears = P();
    ellipse(ears, 95, 11 + nod, 2.4, 9.5, -0.35);
    ellipse(ears, 99, 12 + nod, 2.2, 9, -0.12);
    pen.part(ears, 'beast');
    // a short mane standing up along the neck, the pale muzzle, an eye
    const mane = P();
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const x = 80 + t * 16;
      const y = 41 - t * 18 + bob * (1 - t) + nod * t;
      limb(mane, x, y, x - 1, y - 3.5, 1.4, 0.8);
    }
    pen.part(mane, 'hair');
    pen.part(ellipse(P(), 110.5, 39.5 + nod, 3.6, 3.4, 0.5), 'pale');
    pen.part(ellipse(P(), 102.5, 26.5 + nod, 1, 1), 'dark');
    // a pack saddle with two baskets: he is on his way to market
    const pack = P();
    rect(pack, 42, 36 + bob, 26, 6);
    ellipse(pack, 50, 49 + bob, 8, 7);
    ellipse(pack, 62, 49 + bob, 7, 6.5);
    pen.part(pack, 'cloth');
    pen.line(pack, { w: 0.5, alpha: 0.6 });
    leg(36, 0, true);
    leg(76, Math.PI, true);
  },
};

/* ------------------------------------------------------------------ his door */

const door: KitArt = {
  id: 'augustus-door',
  kind: 'building',
  h: 7.5,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'the door of his house on the Palatine as the senate honoured it in 27 BCE (Res Gestae 34): laurel trees planted either side of the doorposts at public expense, the civic crown of oak leaves fixed over the door',
  draw(pen) {
    const W = 150;
    // the house front: plain ashlar and a cornice
    const wall = rect(P(), 2, 14, W - 4, 86);
    pen.part(wall, 'stone');
    const joints = P();
    for (let y = 26; y < 100; y += 12) {
      joints.moveTo(2, y);
      joints.lineTo(W - 2, y);
    }
    pen.line(joints, { w: 0.4, alpha: 0.35 });
    pen.part(rect(P(), 0, 10, W, 5), 'stone');
    // the doorway: jambs, a lintel, the two leaves with their panels and studs
    pen.part(rect(P(), 52, 30, 46, 70), 'marble');
    const leaves = P();
    rect(leaves, 57, 36, 17.5, 64);
    rect(leaves, 75.5, 36, 17.5, 64);
    pen.part(leaves, 'wood');
    pen.line(leaves, { w: 0.7, alpha: 0.9 });
    // the gap between the leaves, dark
    pen.part(rect(P(), 74.4, 36, 1.2, 64), 'dark');
    const panels = P();
    for (const x of [60, 78.5]) {
      rect(panels, x, 40, 11.5, 24);
      rect(panels, x, 68, 11.5, 28);
    }
    pen.line(panels, { w: 0.6, alpha: 0.7 });
    const lintel = rect(P(), 48, 26, 54, 5);
    pen.part(lintel, 'marble');
    pen.line(lintel, { w: 0.6, alpha: 0.8 });
    pen.line(rect(P(), 52, 30, 46, 70), { w: 0.7, alpha: 0.85 });
    // the oak crown over the door, its ribbons hanging
    wreath(pen, 75, 16.5, 7.5, 3.4, true);
    const rib = P();
    limb(rib, 70, 23, 66, 31, 0.9, 0.6);
    limb(rib, 80, 23, 84, 31, 0.9, 0.6);
    pen.part(rib, 'cloth');
    // the laurels, one either side, in their beds
    for (const x of [26, 124]) {
      const trunk = P();
      limb(trunk, x, 100, x + 0.5, 60, 2.2, 1.4);
      pen.part(trunk, 'wood');
      const crown = P();
      const r = rng(Math.round(x), 3);
      for (let i = 0; i < 26; i++) {
        const a = r() * TAU;
        const d = Math.sqrt(r()) * 15;
        ellipse(crown, x + Math.cos(a) * d * 0.9, 44 + Math.sin(a) * d * 1.25, 4.2, 2, r() * TAU);
      }
      ellipse(crown, x, 44, 13, 17);
      pen.part(crown, 'plant');
      pen.line(crown, { w: 0.4, alpha: 0.8 });
      pen.line(trunk, { w: 0.5, alpha: 0.7 });
      const bed = rect(P(), x - 9, 95, 18, 5);
      pen.part(bed, 'stone');
      pen.line(bed, { w: 0.5, alpha: 0.7 });
    }
  },
};

/* ------------------------------------------------------------------ the acanthus */

const acanthus: KitArt = {
  id: 'augustus-acanthus',
  kind: 'prop',
  h: 1.6,
  aspect: 3.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "a stretch of the Ara Pacis's lower band: acanthus scrolls curling out of one another, rosettes in their eyes, a swan on a tendril. tiles side to side",
  draw(pen, o) {
    const W = 320;
    const r = rng(o.seed + 1, 9);
    // the ground of the panel
    pen.part(rect(P(), 0, 6, W, 94), 'marble');
    const stems = P();
    const leaves = P();
    const roses = P();
    // a wave of scrolls along the band, each curling the other way
    for (let i = 0; i < 6; i++) {
      const cx = 26 + i * 54;
      const up = i % 2 === 0;
      const cy = up ? 42 : 66;
      stems.moveTo(cx - 27, up ? 66 : 42);
      stems.bezierCurveTo(cx - 14, up ? 70 : 38, cx - 18, cy + (up ? 18 : -18), cx, cy + (up ? 14 : -14));
      // the curl itself, a spiral
      for (let k = 0; k < 28; k++) {
        const a = (k / 28) * TAU * 1.25;
        const rr = 14 - k * 0.42;
        const x = cx + Math.cos(a + (up ? Math.PI / 2 : -Math.PI / 2)) * rr * (up ? 1 : -1);
        const y = cy + Math.sin(a + (up ? Math.PI / 2 : -Math.PI / 2)) * rr;
        if (k === 0) stems.moveTo(x, y);
        else stems.lineTo(x, y);
      }
      ellipse(roses, cx, cy, 3.6, 3.6);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        ellipse(roses, cx + Math.cos(a) * 3.8, cy + Math.sin(a) * 3.8, 1.8, 1.1, a);
      }
      // the acanthus leaves sheathing the stem: long, lobed, curling at the tip
      for (let k = 0; k < 5; k++) {
        const a = r() * TAU;
        const d = 10 + r() * 10;
        const lx = cx + Math.cos(a) * d;
        const ly = cy + Math.sin(a) * d * 0.9;
        for (let j = 0; j < 3; j++) ellipse(leaves, lx + Math.cos(a) * j * 2.6, ly + Math.sin(a) * j * 2.6, 3.4 - j * 0.6, 1.5, a + 0.4);
      }
    }
    pen.part(leaves, 'plant');
    pen.line(stems, { w: 1.6, alpha: 0.9 });
    pen.part(roses, 'pale');
    pen.line(roses, { w: 0.5, alpha: 0.7 });
    // a swan, wings half open, on the third scroll
    const swan = P();
    ellipse(swan, 140, 30, 7, 4, -0.2);
    limb(swan, 145, 28, 150, 17, 1.2, 1);
    ellipse(swan, 151.5, 16, 2, 1.5);
    poly(swan, [134, 28, 128, 18, 140, 26]);
    pen.part(swan, 'pale');
    pen.line(swan, { w: 0.5, alpha: 0.7 });
    // the frame: a fillet top and bottom
    const fr = P();
    rect(fr, 0, 6, W, 2.5);
    rect(fr, 0, 97.5, W, 2.5);
    pen.part(fr, 'marble');
    pen.line(fr, { w: 0.5, alpha: 0.5 });
  },
};

/* ------------------------------------------------------------------ the mirror at Nola */

const mirror: KitArt = {
  id: 'augustus-mirror',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'first person, lying in bed: an old hand at the lower right holding up a round bronze mirror by its handle (Suetonius, Augustus 99: on his last day he asked for a mirror and had his hair combed). light it or keep it at the edge',
  draw(pen) {
    // the sleeve and the hand rising from the bottom right
    const arm = P();
    limb(arm, 160, 104, 140, 80, 10, 7);
    pen.part(arm, 'cloth');
    pen.line(arm, { w: 0.6, alpha: 0.5 });
    const hand = P();
    ellipse(hand, 137, 77, 6.5, 5.5, -0.6);
    limb(hand, 133, 74, 129, 69, 2, 1.6);
    limb(hand, 136, 72, 133, 66, 2, 1.6);
    pen.part(hand, 'skin');
    pen.line(hand, { w: 0.5, alpha: 0.5 });
    // the handle and the disc, tilted toward the eye
    const handle = P();
    limb(handle, 134, 74, 128, 63, 1.5, 1.3);
    pen.part(handle, 'metal');
    pen.line(handle, { w: 0.5, alpha: 0.7 });
    const disc = ellipse(P(), 124, 54, 9.5, 10.5, -0.35);
    pen.part(disc, 'metal');
    pen.line(disc, { w: 0.8, alpha: 0.9 });
    // the polished face, paler, a beaded rim and a glint
    pen.part(ellipse(P(), 124, 54, 7.6, 8.6, -0.35), 'pale');
    const beads = P();
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU;
      ellipse(beads, 124 + Math.cos(a) * 8.6, 54 + Math.sin(a) * 9.6, 0.5, 0.5);
    }
    pen.part(beads, 'dark');
    const glint = P();
    glint.moveTo(119, 50);
    glint.quadraticCurveTo(120.5, 47, 124, 46.5);
    pen.line(glint, { w: 0.7, alpha: 0.5 });
  },
};

/* ------------------------------------------------------------------ the calendar of 8 BCE */

// capitals cut as strokes on a grid 4 wide and 6 tall, as on the calendar of Numa's story
const GLYPHS: Readonly<Record<string, readonly (readonly number[])[]>> = {
  A: [[0, 6, 2, 0, 4, 6], [0.8, 3.9, 3.2, 3.9]],
  B: [[0, 0, 0, 6, 3, 6, 4, 5, 4, 4, 3, 3, 0, 3], [0, 0, 3, 0, 4, 1, 4, 2, 3, 3]],
  C: [[4, 1, 3, 0, 1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5]],
  D: [[0, 0, 0, 6, 2.5, 6, 4, 4.5, 4, 1.5, 2.5, 0, 0, 0]],
  E: [[4, 0, 0, 0, 0, 6, 4, 6], [0, 3, 3, 3]],
  F: [[4, 0, 0, 0, 0, 6], [0, 3, 3, 3]],
  G: [[4, 1, 3, 0, 1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5, 4, 3.5, 2.4, 3.5]],
  H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]],
  I: [[2, 0, 2, 6]],
  L: [[0, 0, 0, 6, 4, 6]],
  M: [[0, 6, 0, 0, 2, 4, 4, 0, 4, 6]],
  N: [[0, 6, 0, 0, 4, 6, 4, 0]],
  O: [[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0]],
  P: [[0, 6, 0, 0, 3, 0, 4, 1, 4, 2, 3, 3, 0, 3]],
  R: [[0, 6, 0, 0, 3, 0, 4, 1, 4, 2, 3, 3, 0, 3], [2, 3, 4, 6]],
  S: [[4, 1, 3, 0, 1, 0, 0, 1, 0, 2, 1, 3, 3, 3, 4, 4, 4, 5, 3, 6, 1, 6, 0, 5]],
  T: [[0, 0, 4, 0], [2, 0, 2, 6]],
  V: [[0, 0, 2, 6, 4, 0]],
  X: [[0, 0, 4, 6], [4, 0, 0, 6]],
};

/** a word cut at x, y (its top left), letters `s` units tall; returns its width */
function word(p: Path2D, text: string, x: number, y: number, s: number): number {
  const k = s / 6;
  let cx = x;
  for (const ch of text) {
    const g = GLYPHS[ch];
    // an I is narrow: it stands in a box half as wide as the others
    const nx = ch === 'I' ? cx - 1.2 * k : cx;
    if (g) {
      for (const st of g) {
        p.moveTo(nx + st[0] * k, y + st[1] * k);
        for (let i = 2; i < st.length; i += 2) p.lineTo(nx + st[i] * k, y + st[i + 1] * k);
      }
    }
    cx += (ch === 'I' ? 3 : 5.4) * k;
  }
  return cx - x;
}

// Caesar's year of 365 days, in force since 45 BCE: Quintilis is already Iulius, and Sextilis
// already has its thirty-one days before the senate gives it his name in 8 BCE
const JULIAN: readonly (readonly [string, number])[] = [
  ['IAN', 31],
  ['FEB', 28],
  ['MAR', 31],
  ['APR', 30],
  ['MAI', 31],
  ['IVN', 30],
  ['IVL', 31],
  ['SEX', 31],
  ['SEP', 30],
  ['OCT', 31],
  ['NOV', 30],
  ['DEC', 31],
];
const NUNDINAE = 'ABCDEFGH';
const MARKS = ['F', 'C', 'N', 'NP', 'C', 'F', 'C', 'C'];

const fasti: KitArt = {
  id: 'augustus-fasti',
  kind: 'prop',
  h: 3.2,
  aspect: 2.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { renamed: [false, true] },
  about:
    "a stone calendar of Caesar's year as it stood in 8 BCE, twelve columns of days with IVL already in the seventh; renamed cuts the eighth month's head as AVG, freshly cut and deeper, where it was SEX (Macrobius, Saturnalia 1.12.35)",
  draw(pen, o) {
    const W = 250;
    const renamed = o.v.renamed === true;
    // the slab on its plinth, with a moulded frame
    const slab = P();
    slab.rect(4, 6, W - 8, 86);
    pen.part(slab, 'marble');
    const plinth = P();
    plinth.rect(0, 92, W, 8);
    plinth.rect(0, 2, W, 5);
    pen.part(plinth, 'marble');
    shade(pen, plinth, [0, 96, W, 100], 0.2);
    const fr = P();
    fr.rect(8, 10, W - 16, 78);
    pen.line(fr, { w: 1, alpha: 0.8 });
    const cw = (W - 24) / 12;
    const cut = P();
    const fresh = P();
    const fine = P();
    JULIAN.forEach(([name, days], i) => {
      const x0 = 12 + i * cw;
      if (i > 0) {
        fine.moveTo(x0 - 0.2, 13);
        fine.lineTo(x0 - 0.2, 86);
      }
      const head = i === 7 && renamed ? 'AVG' : name;
      const ww = word(P(), head, 0, 0, 5);
      word(i === 7 && renamed ? fresh : cut, head, x0 + (cw - ww) / 2, 13, 5);
      // the days in rows: the market-day letters A to H, and a mark for what each day allows
      const rh = 66 / 31;
      for (let d = 0; d < days; d++) {
        const y = 21.5 + d * rh;
        word(fine, NUNDINAE[(i * 3 + d) % 8], x0 + 2, y, rh * 0.62);
        word(fine, MARKS[(i * 5 + d * 3) % MARKS.length], x0 + cw * 0.52, y, rh * 0.62);
      }
    });
    pen.line(cut, { w: 0.75, alpha: 0.95 });
    if (renamed) {
      // the old name smoothed away and the new one cut deeper into the fresh face
      const patch = P();
      patch.rect(12 + 7 * cw + 0.6, 12, cw - 1.2, 7.5);
      pen.part(patch, 'pale', { alpha: 0.85 });
      pen.line(fresh, { w: 1.1, alpha: 1 });
    }
    detail(pen, fine, 1.2, 0.32, 0.8);
  },
};

/* ------------------------------------------------------------------ his Mausoleum */

const mausoleum: KitArt = {
  id: 'augustus-mausoleum',
  kind: 'building',
  h: 42,
  aspect: 1.7,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'his Mausoleum by the Tiber as Strabo saw it (Geography 5.3.8): a high drum faced with white stone, an obelisk either side of its door, earth heaped on it to the top and planted with evergreens, and his bronze statue on the summit',
  draw(pen, o) {
    const W = 170;
    const cx = W / 2;
    // the drum: a plinth, the white face in courses, a cornice
    const drum = rect(P(), 10, 54, W - 20, 46);
    pen.part(drum, 'marble');
    const courses = P();
    for (let y = 62; y < 96; y += 7) {
      courses.moveTo(10, y);
      courses.lineTo(W - 10, y);
    }
    detail(pen, courses, 7, 0.4, 0.45);
    // the far side of the drum turns away from the light
    shade(pen, rect(P(), o.light > 0 ? W - 46 : 10, 54, 36, 46), [10, 54, W - 10, 100], 0.18);
    shade(pen, rect(P(), o.light > 0 ? W - 22 : 10, 54, 12, 46), [10, 54, W - 10, 100], 0.2);
    const bands = P();
    rect(bands, 6, 95, W - 12, 5);
    rect(bands, 7, 50.5, W - 14, 4.5);
    pen.part(bands, 'stone');
    pen.line(bands, { w: 0.5, alpha: 0.7 });
    // the door, and the two obelisks that stood before it
    const doorway = rect(P(), cx - 6.5, 74, 13, 26);
    pen.part(rect(P(), cx - 9, 71, 18, 29), 'stone');
    voids(pen, doorway, 0.95);
    const obel = P();
    for (const sx of [-1, 1]) {
      const x = cx + sx * 22;
      poly(obel, [x - 2.2, 100, x - 1.5, 60, x, 56.5, x + 1.5, 60, x + 2.2, 100]);
    }
    pen.part(obel, 'stone');
    pen.line(obel, { w: 0.5, alpha: 0.7 });
    // the earth mound, a soft cone of terraces to the top
    const mound = P();
    mound.moveTo(12, 51);
    mound.bezierCurveTo(34, 44, 52, 36, cx - 14, 20);
    mound.lineTo(cx + 14, 20);
    mound.bezierCurveTo(W - 52, 36, W - 34, 44, W - 12, 51);
    mound.closePath();
    pen.part(mound, 'plant');
    pen.line(mound, { w: 0.5, alpha: 0.6 });
    // evergreens on its terraces: full, round-shouldered, a few, set apart so they read as trees
    const trees = P();
    const tree = (x: number, y: number, h: number, w: number) => {
      trees.moveTo(x - w * 0.42, y);
      trees.bezierCurveTo(x - w * 0.62, y - h * 0.45, x - w * 0.42, y - h * 0.88, x, y - h);
      trees.bezierCurveTo(x + w * 0.42, y - h * 0.88, x + w * 0.62, y - h * 0.45, x + w * 0.42, y);
      trees.closePath();
    };
    for (const [x, y, h] of [
      [-60, 50, 15],
      [-41, 44.5, 17],
      [41, 44.5, 17],
      [60, 50, 15],
      [-22, 33, 14],
      [22, 33, 14],
    ] as const) tree(cx + x, y, h, 9);
    pen.part(trees, 'plant');
    shade(pen, trees, [12, 18, W - 12, 51], 0.22);
    pen.line(trees, { w: 0.45, alpha: 0.75 });
    // the drum at the summit, and the bronze statue on it, one arm raised
    const top = rect(P(), cx - 11, 13, 22, 8);
    pen.part(top, 'marble');
    pen.line(top, { w: 0.5, alpha: 0.7 });
    const st = P();
    st.moveTo(cx - 2.6, 13);
    st.lineTo(cx - 2.1, 4.8);
    st.arc(cx, 3.2, 1.7, Math.PI, TAU * 1.5);
    st.lineTo(cx + 2.6, 13);
    st.closePath();
    poly(st, [cx + 2, 6.4, cx + 6.2, 1.4, cx + 7, 2.2, cx + 2.6, 8.6]);
    pen.part(st, 'metal', { pigment: 'bronze' });
  },
};

export const ARTS: readonly KitArt[] = [pillar, list, rostra, donkey, door, acanthus, mirror, fasti, mausoleum];
