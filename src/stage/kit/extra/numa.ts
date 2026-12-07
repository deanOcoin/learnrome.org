import { drawFigure, type Look } from '../figures/body';
import { curve, rng as frng, smooth, strip, type P as Pt } from '../figures/geom';
import { dims, FOOT_POSES, posed, solve, type Body } from '../figures/puppet';
import type { DrawOpts, KitArt, Pen } from '../types';
import { blob, circle, detail, ell, P, poly, rng, shade, TAU, voids } from '../world/g';

/**
 * drawings for Numa's story, which the shared kit doesn't have: the king himself, the shield that
 * fell from the sky and the priests who danced with it, the little bronze shrine of Janus with its
 * doors, Vesta's round temple, a stone calendar of the old year, the bier he was carried on, the
 * stone chests his books were buried in, Egeria's spring, a night sky, and the garlands hung
 * between ox skulls that run round an altar's walls (the Ara Pacis is the model), the frame of the
 * whole story.
 */

type V = Readonly<Record<string, string | number | boolean>>;

/* ------------------------------------------------------------------ people */

interface PersonDef {
  readonly id: string;
  readonly about: string;
  readonly h: number;
  readonly options?: Readonly<Record<string, readonly (string | number | boolean)[]>>;
  readonly look: (v: V, r: () => number, pose: string) => Look;
  /** drawn before the body, in its centimetres (feet at the origin): what he holds on the far side */
  readonly behind?: (pen: Pen, b: Body, o: DrawOpts) => void;
}

/** a plain look every person here starts from */
function base(o: Partial<Look>): Look {
  return {
    build: { tall: 1, broad: 1, belly: 0.2, woman: false, child: false },
    nose: 'straight',
    old: false,
    hair: 'short',
    hairRole: 'hair',
    beard: 'none',
    head: 'none',
    headRole: 'pale',
    crest: 'none',
    crestRole: 'accent',
    crown: 'none',
    tilt: 0,
    top: 'tunic',
    topRole: 'pale',
    hem: 1.2,
    sleeves: 1,
    armour: 'none',
    armourRole: 'metal',
    beltRole: 'leather',
    drape: 'none',
    drapeRole: 'pale',
    feet: 'shoe',
    feetRole: 'leather',
    shield: 'none',
    shieldRole: 'metal',
    emblem: 'none',
    kit: { near: 'none', far: 'none' },
    standard: 'eagle',
    extras: [],
    seat: 'none',
    ...o,
  };
}

function personArt(def: PersonDef): KitArt {
  return {
    id: def.id,
    kind: 'figure',
    h: def.h,
    aspect: 1,
    anchor: [0.5, 1],
    poses: FOOT_POSES,
    options: def.options,
    about: def.about,
    draw(pen, o) {
      const r = frng(o.seed * 7919 + def.id.length * 131 + 29);
      const look = def.look(o.v, r, o.pose);
      const d = dims(look.build);
      const frames = Math.max(1, o.frames);
      const body = solve(posed(o.pose, o.frame % frames, frames, look.kit, (r() - 0.5) * 4), d);
      const ctx = pen.ctx;
      ctx.save();
      ctx.translate(50, 100);
      const k = 100 / (def.h * 100);
      ctx.scale(k, k);
      def.behind?.(pen, body, o);
      drawFigure(pen, body, look, 1 / (pen.u * k));
      ctx.restore();
    },
  };
}

const CARRY = ['none', 'lamp', 'staff', 'scroll'] as const;

const KING = personArt({
  id: 'numa-king',
  h: 2.3,
  about:
    "Numa as Roman coins show him: an old king with long hair, a full beard and a diadem, in the toga; veil draws the toga over his head to sacrifice, carry gives him a lamp (Egeria's grove at night), the augur's curved staff, or his book",
  options: { veil: [false, true], carry: CARRY },
  look(v) {
    const veil = v.veil === true;
    const carry = (CARRY as readonly string[]).includes(String(v.carry)) ? (v.carry as (typeof CARRY)[number]) : 'none';
    return base({
      build: { tall: 1.02, broad: 1, belly: 0.25, woman: false, child: false },
      old: true,
      hair: 'long',
      hairRole: 'pale',
      beard: 'full',
      head: veil ? 'veil' : 'none',
      crown: veil ? 'none' : 'diadem',
      hem: 1.5,
      drape: 'toga',
      stripe: 'accent',
      kit: { near: carry, far: carry === 'scroll' ? 'none' : 'toga' },
      extras: carry === 'staff' ? ['lituus'] : [],
    });
  },
});

const SALIUS = personArt({
  id: 'numa-salius',
  h: 2.3,
  about:
    'a Salian priest of Mars as Livy and Dionysius describe them: the pointed cap, an embroidered tunic under a bronze breastplate, a short cloak, a sword at the hip, a staff in one hand and on the other arm one of the twelve shields shaped like a figure eight (Livy 1.20.4)',
  look(_v, r) {
    return base({
      build: { tall: 0.98 + r() * 0.05, broad: 1, belly: 0.1, woman: false, child: false },
      hair: 'short',
      beard: r() > 0.5 ? 'short' : 'none',
      head: 'conical',
      headRole: 'metal',
      top: 'tunic',
      topRole: 'cloth2',
      hem: 0.9,
      armour: 'muscle',
      armourRole: 'metal',
      belt: 'cingulum',
      cloak: { kind: 'back', role: 'accent', len: 20 },
      feet: 'shoe',
      kit: { near: 'staff', far: 'shield' },
      scabbard: 'right',
    });
  },
  behind(pen, b) {
    // the shield on the far arm, held out before him as they carried it through the streets
    const f = b.arms[1].fist;
    ancile(pen, f[0] + 8, f[1] - 2, 0.62);
  },
});

/* ------------------------------------------------------------------ the ancile */

/** the shield that fell from the sky: an oval cut in at both sides (Ovid, Fasti 3.377), centred on x, y, s times 60 by 100 */
function ancilePath(x: number, y: number, s: number): Path2D {
  const pts: Pt[] = [
    [0, -48],
    [17, -44],
    [27, -32],
    [27, -17],
    [17, -5],
    [15, 0],
    [17, 5],
    [27, 17],
    [27, 32],
    [17, 44],
    [0, 48],
    [-17, 44],
    [-27, 32],
    [-27, 17],
    [-17, 5],
    [-15, 0],
    [-17, -5],
    [-27, -17],
    [-27, -32],
    [-17, -44],
  ];
  return smooth(pts.map(([px, py]) => [x + px * s, y + py * s] as Pt));
}

function ancile(pen: Pen, x: number, y: number, s: number): void {
  const p = ancilePath(x, y, s);
  pen.part(p, 'metal');
  // a raised rim, the spine down the middle, the boss, and the hammered ribs of each lobe
  const rim = ancilePath(x, y, s * 0.84);
  pen.line(rim, { w: 1.4 * s, alpha: 0.75 });
  const ribs = P();
  for (const dy of [-1, 1]) {
    for (const k of [0.3, 0.56]) {
      ribs.moveTo(x - 20 * k * s * 1.6, y + dy * (24 - k * 4) * s);
      ribs.quadraticCurveTo(x, y + dy * (24 + 22 * k) * s, x + 20 * k * s * 1.6, y + dy * (24 - k * 4) * s);
    }
  }
  ribs.moveTo(x, y - 40 * s);
  ribs.lineTo(x, y + 40 * s);
  detail(pen, ribs, 3 * s, 1.1 * s, 0.6);
  const boss = P();
  circle(boss, x, y, 6 * s);
  pen.part(boss, 'gold');
  pen.line(boss, { w: 1 * s, alpha: 0.7 });
  shade(pen, p, [x, y - 50 * s, x + 30 * s, y + 50 * s], 0.12);
}

const ANCILE: KitArt = {
  id: 'numa-ancile',
  kind: 'prop',
  h: 1,
  aspect: 0.64,
  anchor: [0.5, 0.5],
  poses: { still: 1 },
  about: 'the ancile, the bronze shield that fell from the sky in the reign of Numa, oval and cut in at both sides; eleven copies were made so no thief could tell it (Plutarch, Numa 13)',
  draw(pen) {
    ancile(pen, 32, 50, 1);
  },
};

/* ------------------------------------------------------------------ the shrine of Janus */

const JANUS: KitArt = {
  id: 'numa-janus',
  kind: 'building',
  h: 6.5,
  aspect: 1.05,
  anchor: [0.5, 1],
  poses: { open: 1, half: 1, shut: 1, bare: 1 },
  about:
    "the shrine of Janus on the Forum, all of bronze and just big enough for the god's two-faced statue (Procopius, Wars 5.25): open shows the god in the doorway, half the doors swinging to, shut the doors closed as Numa kept them, bare the doorway with no leaves, for the numa-doors effect to close in depth",
  draw(pen, o) {
    const W = 105;
    const cx = W / 2;
    // the steps
    const steps = P();
    steps.rect(8, 92, W - 16, 8);
    steps.rect(13, 86, W - 26, 6.4);
    pen.part(steps, 'stone');
    detail(pen, poly(P(), [8, 92, W - 8, 92], false), 2, 0.6, 0.6);
    // the bronze box of the shrine, its corner pilasters and panels
    const body = P();
    body.rect(19, 33, W - 38, 53);
    pen.part(body, 'metal');
    const pil = P();
    pil.rect(19, 33, 6, 53);
    pil.rect(W - 25, 33, 6, 53);
    pen.part(pil, 'metal');
    pen.line(pil, { w: 0.6, alpha: 0.6 });
    shade(pen, body, [W - 32, 33, W - 19, 86], 0.16);
    // latticed windows either side of the door
    for (const x of [27, W - 36]) {
      const win = P();
      win.rect(x, 46, 9, 16);
      voids(pen, win, 0.6);
      const lat = P();
      for (let k = 0; k <= 4; k++) {
        lat.moveTo(x + k * 2.25, 46);
        lat.lineTo(x + 9 - k * 2.25 + (k === 0 ? 0 : 0), 62);
        lat.moveTo(x + k * 2.25, 62);
        lat.lineTo(x + 9 - k * 2.25, 46);
      }
      pen.line(lat, { w: 0.7, alpha: 0.85 });
      const fr = P();
      fr.rect(x - 1, 45, 11, 18);
      pen.line(fr, { w: 0.9, alpha: 0.7 });
    }
    // the cornice and a low gable
    const corn = P();
    corn.rect(15, 27, W - 30, 6.5);
    pen.part(corn, 'metal');
    shade(pen, corn, [15, 31, W - 15, 33.5], 0.25);
    const dent = P();
    for (let x = 17; x < W - 16; x += 3.2) dent.rect(x, 31, 1.6, 2);
    detail(pen, dent, 3.2, 0.5, 0.7);
    const roof = P();
    poly(roof, [13, 27, cx, 13, W - 13, 27]);
    pen.part(roof, 'metal');
    const tymp = P();
    poly(tymp, [21, 25.4, cx, 16, W - 21, 25.4]);
    shade(pen, tymp, [21, 16, W - 21, 26], 0.12);
    pen.line(tymp, { w: 0.6, alpha: 0.6 });
    // a garland swag over the door
    const gar = P();
    curve([[36, 37.5], [cx, 44], [W - 36, 37.5]], gar);
    pen.line(gar, { w: 2.4, alpha: 0.9 });
    const ties = P();
    for (const x of [36, W - 36]) {
      ties.moveTo(x, 37.5);
      ties.quadraticCurveTo(x + (x < cx ? -2 : 2), 41, x + (x < cx ? -1 : 1), 44);
    }
    pen.line(ties, { w: 0.8, alpha: 0.8 });
    // the doorway
    const dx0 = 37.5;
    const dx1 = W - 37.5;
    const dy0 = 46.5;
    const dy1 = 86;
    const frame = P();
    frame.rect(dx0 - 2.5, dy0 - 2.5, dx1 - dx0 + 5, dy1 - dy0 + 2.5);
    pen.part(frame, 'metal');
    pen.line(frame, { w: 0.8, alpha: 0.7 });
    const door = P();
    door.rect(dx0, dy0, dx1 - dx0, dy1 - dy0);
    const dw = (dx1 - dx0) / 2;
    if (o.pose !== 'shut') {
      voids(pen, door, 0.92);
      // the god inside: a bearded head looking both ways on a pillar
      const herm = P();
      herm.rect(cx - 4, 68, 8, dy1 - 68);
      pen.part(herm, 'marble');
      const head = P();
      ell(head, cx, 60, 7.4, 8.4);
      pen.part(head, 'marble');
      const beards = P();
      for (const s of [-1, 1]) {
        blob(beards, [cx + s * 2, 61, cx + s * 7.8, 62, cx + s * 6.4, 68.5, cx + s * 2.4, 69.5, cx, 66]);
        // a nose and a brow on each face
        poly(beards, [cx + s * 6.8, 56.5, cx + s * 8.9, 59.6, cx + s * 7, 60]);
      }
      pen.part(beards, 'marble');
      const hairl = P();
      for (const s of [-1, 1]) {
        hairl.moveTo(cx + s * 2, 53.5);
        hairl.quadraticCurveTo(cx + s * 6, 54, cx + s * 7, 57);
        hairl.moveTo(cx + s * 4.2, 63.5);
        hairl.lineTo(cx + s * 5.4, 67);
        hairl.moveTo(cx + s * 5.6, 58);
        hairl.lineTo(cx + s * 6.2, 58.2);
      }
      detail(pen, hairl, 1.6, 0.5, 0.8);
      pen.line(head, { w: 0.6, alpha: 0.6 });
    }
    if (o.pose === 'bare') {
      // no leaves: the numa-doors effect hangs them in the doorway in depth
    } else if (o.pose === 'open') {
      // the leaves folded back against the jambs, edge on
      const leaves = P();
      leaves.rect(dx0, dy0, 2.6, dy1 - dy0);
      leaves.rect(dx1 - 2.6, dy0, 2.6, dy1 - dy0);
      pen.part(leaves, 'metal');
      pen.line(leaves, { w: 0.5, alpha: 0.6 });
    } else {
      // half: each leaf swung halfway, foreshortened, its free edge leaning in; shut: flat to the frame
      const k = o.pose === 'half' ? 0.55 : 1;
      const lean = o.pose === 'half' ? 2.2 : 0;
      for (const s of [-1, 1]) {
        const hx = s < 0 ? dx0 : dx1;
        const fx = hx - s * dw * k;
        const leaf = P();
        poly(leaf, [hx, dy0, fx, dy0 + lean, fx, dy1 - lean * 0.4, hx, dy1]);
        pen.part(leaf, 'metal');
        if (o.pose === 'half') pen.part(leaf, 'dark', { alpha: 0.18 });
        const panels = P();
        const px0 = Math.min(hx, fx) + 2;
        const pw = Math.abs(fx - hx) - 4;
        if (pw > 2) {
          panels.rect(px0, dy0 + 4, pw, (dy1 - dy0) * 0.42);
          panels.rect(px0, dy0 + 8 + (dy1 - dy0) * 0.42, pw, (dy1 - dy0) * 0.42);
        }
        pen.line(panels, { w: 0.8, alpha: 0.8 });
        const ring = P();
        circle(ring, fx + s * 2.6, (dy0 + dy1) / 2, 1.8);
        pen.line(ring, { w: 0.7, alpha: 0.9 });
        pen.line(leaf, { w: 0.6, alpha: 0.7 });
      }
      if (o.pose === 'shut') {
        const meet = P();
        meet.moveTo(cx, dy0);
        meet.lineTo(cx, dy1);
        pen.line(meet, { w: 1, alpha: 0.9 });
      }
    }
  },
};

/* ------------------------------------------------------------------ Vesta's round temple */

const VESTA: KitArt = {
  id: 'numa-vesta',
  kind: 'building',
  h: 12,
  aspect: 1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "Vesta's temple on the Forum: round, as Plutarch says Numa built it (Numa 11), a ring of columns on a round podium, a cone of a roof with an opening at the top for the smoke of her fire",
  draw(pen) {
    const cx = 50;
    const R = 40;
    // the round podium, its front curving toward us, and the steps
    const pod = P();
    pod.moveTo(cx - R - 4, 78);
    pod.lineTo(cx + R + 4, 78);
    pod.lineTo(cx + R + 4, 94);
    pod.quadraticCurveTo(cx, 101, cx - R - 4, 94);
    pod.closePath();
    pen.part(pod, 'marble');
    shade(pen, pod, [cx + R * 0.5, 78, cx + R + 4, 100], 0.16);
    shade(pen, pod, [cx - R - 4, 78, cx - R * 0.6, 100], 0.08);
    const pl = P();
    pl.moveTo(cx - R - 4, 81);
    pl.quadraticCurveTo(cx, 85, cx + R + 4, 81);
    pl.moveTo(cx - R - 4, 92);
    pl.quadraticCurveTo(cx, 98.5, cx + R + 4, 92);
    pen.line(pl, { w: 0.7, alpha: 0.7 });
    const steps = P();
    for (let k = 0; k < 5; k++) steps.rect(cx - 13 + k * 0.6, 84 + k * 3.2, 26 - k * 1.2, 3.2);
    pen.part(steps, 'marble');
    pen.line(steps, { w: 0.5, alpha: 0.6 });
    // the round wall of the cella behind the columns, with its door
    const cella = P();
    cella.rect(cx - R + 6, 37, 2 * R - 12, 41);
    pen.part(cella, 'stone');
    shade(pen, cella, [cx + 10, 37, cx + R - 6, 78], 0.2);
    const door = P();
    door.rect(cx - 6, 52, 12, 26);
    voids(pen, door, 0.85);
    // the ring of columns: spaced as round a circle, narrower toward the sides
    const cols = P();
    const flutes = P();
    for (let k = -4; k <= 4; k++) {
      const a = (k / 4.6) * (Math.PI / 2);
      const x = cx + Math.sin(a) * R;
      const w = 4.6 * (0.45 + 0.55 * Math.cos(a));
      cols.rect(x - w / 2, 40, w, 38);
      cols.rect(x - w / 2 - 0.9, 36.4, w + 1.8, 3.6);
      cols.rect(x - w / 2 - 0.7, 76.6, w + 1.4, 1.8);
      if (w > 3) {
        flutes.moveTo(x - w * 0.18, 41);
        flutes.lineTo(x - w * 0.18, 76);
        flutes.moveTo(x + w * 0.18, 41);
        flutes.lineTo(x + w * 0.18, 76);
      }
    }
    pen.part(cols, 'marble');
    pen.line(cols, { w: 0.4, alpha: 0.5 });
    detail(pen, flutes, 1.6, 0.4, 0.6);
    // the entablature, a band curving round
    const ent = P();
    ent.moveTo(cx - R - 3, 30);
    ent.quadraticCurveTo(cx, 33, cx + R + 3, 30);
    ent.lineTo(cx + R + 3, 36.6);
    ent.quadraticCurveTo(cx, 40, cx - R - 3, 36.6);
    ent.closePath();
    pen.part(ent, 'marble');
    shade(pen, ent, [cx + R * 0.45, 30, cx + R + 3, 40], 0.14);
    const fr = P();
    fr.moveTo(cx - R - 3, 33.4);
    fr.quadraticCurveTo(cx, 36.6, cx + R + 3, 33.4);
    pen.line(fr, { w: 0.5, alpha: 0.6 });
    // the roof: a low cone of tiles, ribs running up to the opening at its top
    const roof = P();
    roof.moveTo(cx - R - 5, 30.5);
    roof.quadraticCurveTo(cx - R * 0.55, 14, cx - 4, 9);
    roof.lineTo(cx + 4, 9);
    roof.quadraticCurveTo(cx + R * 0.55, 14, cx + R + 5, 30.5);
    roof.quadraticCurveTo(cx, 33.5, cx - R - 5, 30.5);
    roof.closePath();
    pen.part(roof, 'stone');
    shade(pen, roof, [cx + 8, 8, cx + R + 5, 34], 0.18);
    const ribs = P();
    for (let k = -6; k <= 6; k++) {
      const bx = cx + (k / 6) * (R + 3);
      ribs.moveTo(cx + k * 0.6, 10);
      ribs.quadraticCurveTo(cx + (k / 6) * R * 0.6, 17, bx, 31 + Math.cos((k / 6) * 1.3) * 1.8);
    }
    detail(pen, ribs, 2, 0.5, 0.75);
    const vent = P();
    vent.rect(cx - 5, 5.5, 10, 4);
    pen.part(vent, 'metal');
    const hole = P();
    ell(hole, cx, 5.6, 4.6, 1.2);
    voids(pen, hole, 0.9);
  },
};

/* ------------------------------------------------------------------ the calendar */

// letters for the calendar, cut as strokes on a grid 4 wide and 6 tall (a stone's capitals)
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
  K: [[0, 0, 0, 6], [4, 0, 0, 3.6], [1.3, 2.7, 4, 6]],
  M: [[0, 6, 0, 0, 2, 4, 4, 0, 4, 6]],
  N: [[0, 6, 0, 0, 4, 6, 4, 0]],
  O: [[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0]],
  P: [[0, 6, 0, 0, 3, 0, 4, 1, 4, 2, 3, 3, 0, 3]],
  Q: [[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0], [2.6, 4.6, 4.2, 6.6]],
  R: [[0, 6, 0, 0, 3, 0, 4, 1, 4, 2, 3, 3, 0, 3], [2, 3, 4, 6]],
  S: [[4, 1, 3, 0, 1, 0, 0, 1, 0, 2, 1, 3, 3, 3, 4, 4, 4, 5, 3, 6, 1, 6, 0, 5]],
  T: [[0, 0, 4, 0], [2, 0, 2, 6]],
  V: [[0, 0, 2, 6, 4, 0]],
  X: [[0, 0, 4, 6], [4, 0, 0, 6]],
};

/** a word cut in stone at x, y (its top left), letters `s` units tall */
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

// the old year as Numa set it, by tradition: 355 days, the first two months his (Censorinus 20)
const MONTHS: readonly (readonly [string, number])[] = [
  ['IAN', 29],
  ['FEB', 28],
  ['MAR', 31],
  ['APR', 29],
  ['MAI', 31],
  ['IVN', 29],
  ['QVI', 31],
  ['SEX', 29],
  ['SEP', 29],
  ['OCT', 31],
  ['NOV', 29],
  ['DEC', 29],
];
const NUNDINAE = 'ABCDEFGH';
const MARKS = ['F', 'C', 'N', 'NP', 'C', 'F', 'C', 'C'];

const FASTI: KitArt = {
  id: 'numa-fasti',
  kind: 'prop',
  h: 3.2,
  aspect: 2.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { added: [true, false] },
  about:
    "a stone calendar of the old Roman year, twelve columns of days as the painted calendar from Antium sets them out, January and February first; added false leaves their two columns uncut, as Romulus's year of ten months was said to be (Ovid, Fasti 1.27-44)",
  draw(pen, o) {
    const W = 250;
    const added = o.v.added !== false;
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
    const fine = P();
    MONTHS.forEach(([name, days], i) => {
      const x0 = 12 + i * cw;
      if (i > 0) {
        fine.moveTo(x0 - 0.2, 13);
        fine.lineTo(x0 - 0.2, 86);
      }
      if (!added && i < 2) return;
      const ww = word(P(), name, 0, 0, 5);
      word(cut, name, x0 + (cw - ww) / 2, 13, 5);
      // the days in rows: the market-day letters A to H, and a mark for what each day allows
      const rows = days;
      const rh = 66 / 31;
      for (let d = 0; d < rows; d++) {
        const y = 21.5 + d * rh;
        const n = NUNDINAE[(i * 3 + d) % 8];
        word(fine, n, x0 + 2, y, rh * 0.62);
        const m = MARKS[(i * 5 + d * 3) % MARKS.length];
        word(fine, m, x0 + cw * 0.52, y, rh * 0.62);
      }
    });
    pen.line(cut, { w: 0.75, alpha: 0.95 });
    detail(pen, fine, 1.2, 0.32, 0.8);
    if (!added) {
      // the two blank columns, smoothed for the new months still to be cut
      const blank = P();
      blank.rect(12.5, 12, cw * 2 - 1, 75);
      pen.part(blank, 'marble', { alpha: 0.9 });
    }
  },
};

/* ------------------------------------------------------------------ the stone chests */

const ARCA: KitArt = {
  id: 'numa-arca',
  kind: 'prop',
  h: 1.3,
  aspect: 2.1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { lid: ['on', 'off'], books: [false, true] },
  about:
    "one of the two stone chests dug up under the Janiculum in 181 BCE, eight feet long, lids sealed with lead, an inscription in Latin and Greek letters on each (Livy 40.29); lid off opens it, books shows the two bundles of books tied with waxed cord",
  draw(pen, o) {
    const W = 210;
    const lidOn = o.v.lid !== 'off';
    // the chest: a long block of stone on a low foot, carved with a panel for the inscription
    const box = P();
    box.rect(10, 42, W - 20, 52);
    box.rect(6, 92, W - 12, 8);
    pen.part(box, 'stone');
    shade(pen, box, [W - 40, 42, W - 6, 100], 0.15);
    const panel = P();
    panel.rect(62, 54, 86, 26);
    pen.line(panel, { w: 1, alpha: 0.75 });
    const ins = P();
    const r = rng(o.seed + 3, 1);
    for (let row = 0; row < 3; row++) {
      let x = 67;
      while (x < 140) {
        const w = 2 + r() * 2.4;
        const y = 59 + row * 7;
        if (r() > 0.25) {
          ins.moveTo(x, y);
          ins.lineTo(x + w * (r() > 0.5 ? 1 : 0.3), y + 4);
          if (r() > 0.5) {
            ins.moveTo(x + w, y);
            ins.lineTo(x, y + 4);
          } else {
            ins.moveTo(x, y);
            ins.lineTo(x + w, y);
          }
        }
        x += w + 1.6;
      }
    }
    detail(pen, ins, 1.4, 0.45, 0.85);
    if (lidOn) {
      const lid = P();
      lid.rect(6, 31, W - 12, 12);
      pen.part(lid, 'stone');
      shade(pen, lid, [6, 39, W - 6, 43], 0.2);
      // the lead run into the joint, clamping lid to chest
      const lead = P();
      for (const x of [30, 78, 132, 180]) lead.rect(x - 3, 38, 6, 9);
      pen.part(lead, 'metal');
      pen.part(lead, 'dark', { alpha: 0.25 });
    } else {
      // the lid slid off and leaning on the far end, the dark inside showing
      const inside = P();
      inside.rect(16, 42, W - 32, 4);
      voids(pen, inside, 0.9);
      const lid = P();
      poly(lid, [W - 12, 100, W + 0.5, 100, W - 4, 30, W - 16, 31]);
      pen.part(lid, 'stone');
      shade(pen, lid, [W - 16, 30, W, 100], 0.12);
      if (o.v.books === true) {
        // two bundles of rolls, tied round with waxed cord
        const rolls = P();
        const cords = P();
        for (const bx of [58, 112]) {
          for (let k = 0; k < 4; k++) {
            ell(rolls, bx + k * 7.5, 38 - (k % 2) * 3, 4, 6, 0);
          }
          rolls.rect(bx - 2, 34, 30, 8);
          cords.moveTo(bx + 4, 30);
          cords.lineTo(bx + 4, 44);
          cords.moveTo(bx + 20, 30);
          cords.lineTo(bx + 20, 44);
        }
        pen.part(rolls, 'pale');
        pen.line(rolls, { w: 0.5, alpha: 0.6 });
        pen.line(cords, { w: 1.4, alpha: 0.9 });
      }
    }
  },
};

/* ------------------------------------------------------------------ the bier */

const BIER: KitArt = {
  id: 'numa-bier',
  kind: 'prop',
  h: 1.2,
  aspect: 2.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'the bier the senators carried Numa to his grave on (Plutarch, Numa 22): a couch on a pair of poles for the bearers\' shoulders, a fringed pall hung over it, and the old king laid out on it in his toga with his head on a cushion, as Roman funeral reliefs carve the dead (the one from Amiternum)',
  draw(pen) {
    const W = 260;
    // the near pole, running out past both ends of the couch for the bearers
    const pole = P();
    pole.rect(2, 90, W - 4, 7);
    circle(pole, 2, 93.5, 3.5);
    circle(pole, W - 2, 93.5, 3.5);
    pen.part(pole, 'wood');
    shade(pen, pole, [0, 94, W, 97.5], 0.2);
    // the couch: a rail on turned legs that stand on the pole, its headboard curling up at the left
    const frame = P();
    frame.rect(34, 64, 196, 8);
    for (const x of [48, 214]) poly(frame, [x - 5, 72, x + 5, 72, x + 3, 77, x + 6, 83, x + 3, 90, x - 3, 90, x - 6, 83, x - 3, 77]);
    poly(frame, [34, 64, 29, 50, 31, 39, 41, 35, 47, 40, 42, 46, 43, 64]);
    pen.part(frame, 'wood');
    // the pall over the near side, fringed along its hem
    const pall = P();
    const hem: number[] = [];
    for (let x = 228; x > 40; x -= 9) hem.push(x, 84, x - 4.5, 80);
    poly(pall, [38, 58, 230, 58, 232, 80, ...hem, 38, 80]);
    pen.part(pall, 'cloth');
    const folds = P();
    for (const x of [72, 112, 152, 192]) {
      folds.moveTo(x, 60);
      folds.quadraticCurveTo(x + 3, 70, x - 1, 80);
    }
    detail(pen, folds, 1.6, 0.5, 0.6);
    // the king laid out in his toga, face up, his head on a cushion against the headboard
    const cushion = P();
    ell(cushion, 57, 53, 13, 5.5);
    pen.part(cushion, 'cloth2');
    const body = P();
    blob(body, [62, 57, 88, 47, 140, 46, 190, 48, 212, 47, 222, 52, 222, 58, 62, 58]);
    pen.part(body, 'pale');
    const drape = P();
    for (const [x0, x1] of [
      [96, 120],
      [130, 160],
      [168, 200],
    ]) {
      drape.moveTo(x0, 49);
      drape.quadraticCurveTo((x0 + x1) / 2, 56, x1, 50);
    }
    detail(pen, drape, 1.4, 0.45, 0.6);
    const head = P();
    ell(head, 60, 45, 7, 6.2);
    pen.part(head, 'skin');
    // his long beard lying along his chest, and the diadem round his hair
    const beard = P();
    poly(beard, [64, 41, 78, 44, 92, 48, 78, 50, 64, 49]);
    pen.part(beard, 'hair');
    const band = P();
    band.moveTo(55, 40);
    band.quadraticCurveTo(58, 46, 56, 50);
    pen.line(band, { w: 1.4, alpha: 0.85 });
  },
};

/* ------------------------------------------------------------------ the night and the spring */

const NIGHT: KitArt = {
  id: 'numa-night',
  kind: 'nature',
  h: 40,
  aspect: 2.4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a night sky as a carver cuts it: a crescent moon and a scatter of stars, to hang far behind a scene',
  draw(pen, o) {
    const W = 240;
    const mx = 176;
    const my = 26;
    // the crescent: the lit rim of the disc, then back along the shadow's curve inside it
    const R1 = 13;
    const R2 = 11;
    const ox = 6;
    const oy = -4;
    const d = Math.hypot(ox, oy);
    const psi = Math.atan2(oy, ox);
    const alpha = Math.acos((R1 * R1 - R2 * R2 + d * d) / (2 * d * R1));
    const i1: [number, number] = [mx + Math.cos(psi + alpha) * R1, my + Math.sin(psi + alpha) * R1];
    const i2: [number, number] = [mx + Math.cos(psi - alpha) * R1, my + Math.sin(psi - alpha) * R1];
    const b1 = Math.atan2(i1[1] - my - oy, i1[0] - mx - ox);
    const b2 = Math.atan2(i2[1] - my - oy, i2[0] - mx - ox);
    // the inner curve runs the way that stays inside the disc
    const mid = (ccw: boolean) => {
      let span = b1 - b2;
      if (!ccw && span < 0) span += TAU;
      if (ccw && span > 0) span -= TAU;
      const m = b2 + span / 2;
      return Math.hypot(mx + ox + Math.cos(m) * R2 - mx, my + oy + Math.sin(m) * R2 - my);
    };
    const moon = P();
    moon.moveTo(i1[0], i1[1]);
    moon.arc(mx, my, R1, psi + alpha, psi + TAU - alpha, false);
    moon.arc(mx + ox, my + oy, R2, b2, b1, mid(true) < mid(false));
    moon.closePath();
    pen.part(moon, 'pale');
    const stars = P();
    const r = rng(o.seed + 11, 2);
    for (let i = 0; i < 30; i++) {
      const x = 8 + r() * (W - 16);
      const y = 5 + r() * 62;
      if (Math.hypot(x - mx, y - my) < 24) continue;
      // a five-pointed star, as carvers cut them on tombs
      const s = 1.4 + r() * 1.6;
      const rot = r() * 1.2;
      const pts: number[] = [];
      for (let k = 0; k < 10; k++) {
        const a = rot - Math.PI / 2 + (k * Math.PI) / 5;
        const rr = k % 2 ? s * 0.42 : s;
        pts.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      poly(stars, pts);
    }
    pen.part(stars, 'pale');
  },
};

const GROTTO: KitArt = {
  id: 'numa-grotto',
  kind: 'nature',
  h: 7,
  aspect: 1.6,
  anchor: [0.5, 1],
  poses: { still: 1, flow: 4 },
  about: "Egeria's spring as Livy tells it (1.21.3): water that never fails running out of a dark cave in a rock into a pool in the middle of a grove; flow moves the water",
  draw(pen, o) {
    const f = o.pose === 'flow' ? o.frame / Math.max(1, o.frames) : 0;
    // the rock: low on the left, climbing in broken ledges to a crag on the right
    const rock = P();
    poly(rock, [0, 100, 3, 88, 12, 80, 22, 77, 30, 66, 42, 60, 50, 50, 61, 45, 70, 36, 83, 30, 92, 21, 104, 17, 113, 9, 126, 7, 134, 13, 145, 18, 151, 30, 156, 46, 158, 64, 160, 82, 160, 100]);
    pen.part(rock, 'stone');
    const ledges = P();
    for (const [x0, y0, x1, y1] of [
      [30, 67, 58, 70],
      [50, 52, 82, 55],
      [70, 38, 104, 41],
      [92, 23, 128, 25],
      [122, 44, 156, 47],
      [128, 64, 158, 66],
      [112, 26, 150, 30],
    ]) {
      ledges.moveTo(x0, y0);
      ledges.lineTo(x1, y1);
    }
    pen.line(ledges, { w: 0.9, alpha: 0.75 });
    const cracks = P();
    for (const [x, y, l] of [
      [60, 58, 8],
      [98, 30, 10],
      [140, 52, 12],
      [118, 70, 14],
    ]) {
      cracks.moveTo(x, y);
      cracks.lineTo(x + 2, y + l * 0.5);
      cracks.lineTo(x - 1, y + l);
    }
    detail(pen, cracks, 1.6, 0.5, 0.6);
    shade(pen, rock, [118, 7, 160, 100], 0.16);
    // the cave's mouth: a hollow that deepens inward, so a carving catches its rim and shades its depth
    const cave = P();
    const mouth = [74, 96, 72, 76, 78, 62, 90, 54, 104, 56, 113, 66, 117, 82, 116, 96];
    blob(cave, mouth);
    voids(pen, cave, 0.55);
    for (let k = 1; k <= 4; k++) {
      const t = k / 5;
      const inner = P();
      blob(
        inner,
        mouth.map((v, i) => (i % 2 ? v + (96 - v) * t * 0.55 : v + (95 - v) * t * 0.5)),
      );
      voids(pen, inner, 0.16);
    }
    pen.line(cave, { w: 1.6, alpha: 0.9 });
    // water as a carver cuts it: wavy lines spilling over the lip and lying in the pool
    const water = P();
    for (let k = 0; k < 4; k++) {
      const x = 86 + k * 3.2;
      const ph = f * TAU + k;
      water.moveTo(x, 84);
      water.bezierCurveTo(x + Math.sin(ph) * 1.2, 88, x - 2 - Math.cos(ph) * 1.2, 92, x - 5, 96);
    }
    const pool = P();
    ell(pool, 58, 96.6, 44, 3.4);
    pen.part(pool, 'water');
    for (let row = 0; row < 3; row++) {
      const y = 94.4 + row * 1.6;
      const half = 40 - row * 8;
      const off = ((f * 4 + row * 1.7) % 4) - 2;
      water.moveTo(58 - half, y);
      for (let x = 58 - half; x < 58 + half; x += 4) {
        water.quadraticCurveTo(x + 1 + off * 0.2, y - 0.9, x + 2, y);
        water.quadraticCurveTo(x + 3, y + 0.9, x + 4, y);
      }
    }
    pen.line(water, { w: 0.7, alpha: 0.85 });
    // ivy trailing from the cave's brow, and ferns along the ledges. each strand is a stem with
    // pointed leaves either side, cut as solid parts: hairlines and pea-sized leaves read as dots in stone
    const leaves = P();
    const vines = P();
    const r = rng(o.seed + 5, 4);
    const leaf = (x: number, y: number, side: number) => {
      leaves.moveTo(x, y);
      leaves.quadraticCurveTo(x + side * 1.8, y - 2.6, x + side * 4.6, y + 1.2);
      leaves.quadraticCurveTo(x + side * 1.6, y + 2.8, x, y);
      leaves.closePath();
    };
    for (let i = 0; i < 5; i++) {
      const x = 82 + i * 7 + r() * 2;
      const len = 14 + r() * 14;
      const sway = (r() - 0.5) * 5;
      const at = (u: number): Pt => [x + Math.sin(u * 2.4) * sway, 55 + u * len];
      const pts = Array.from({ length: 7 }, (_, j) => at(j / 6));
      strip(pts, pts.map((_, j) => 1.4 - j * 0.14), vines);
      for (let j = 5, n = 0; j < len; j += 5, n++) {
        const [lx, ly] = at(j / len);
        leaf(lx, ly, n % 2 ? 1 : -1);
      }
    }
    pen.part(vines, 'plant');
    for (const [x0, y0] of [
      [34, 64],
      [56, 49],
      [96, 20],
      [130, 42],
      [138, 62],
    ]) {
      for (let k = 0; k < 6; k++) {
        const a = -2.6 + k * 0.42;
        leaves.moveTo(x0, y0);
        leaves.quadraticCurveTo(x0 + Math.cos(a) * 5, y0 + Math.sin(a) * 6 - 2, x0 + Math.cos(a) * 9, y0 + Math.sin(a) * 7);
        leaves.quadraticCurveTo(x0 + Math.cos(a) * 5 + 1, y0 + Math.sin(a) * 6, x0, y0);
        leaves.closePath();
      }
    }
    pen.part(leaves, 'plant');
    pen.line(leaves, { w: 0.35, alpha: 0.5 });
  },
};

/* ------------------------------------------------------------------ the altar's garlands */

/** an ox skull with ribbons from its horns, centred on x at the top of a garland */
function bucranium(pen: Pen, x: number, y: number): void {
  const skull = P();
  blob(skull, [x - 7, y, x - 6.5, y + 10, x - 3.4, y + 22, x, y + 26, x + 3.4, y + 22, x + 6.5, y + 10, x + 7, y, x, y - 3]);
  pen.part(skull, 'marble');
  const horns = P();
  for (const s of [-1, 1]) {
    strip(
      [
        [x + s * 5.5, y + 1],
        [x + s * 13, y - 2],
        [x + s * 17, y - 9],
        [x + s * 15.5, y - 14],
      ],
      [4.6, 3.6, 2.4, 1],
      horns,
    );
  }
  pen.part(horns, 'marble');
  const eyes = P();
  ell(eyes, x - 3.2, y + 7.5, 1.8, 2.4);
  ell(eyes, x + 3.2, y + 7.5, 1.8, 2.4);
  ell(eyes, x - 1.2, y + 21, 0.8, 1.2);
  ell(eyes, x + 1.2, y + 21, 0.8, 1.2);
  voids(pen, eyes, 0.85);
  const lines = P();
  lines.moveTo(x, y + 2);
  lines.lineTo(x, y + 17);
  detail(pen, lines, 1.6, 0.5, 0.6);
  pen.line(skull, { w: 0.6, alpha: 0.6 });
  // the woollen bands tied to the horns, hanging and lifting a little
  const bands = P();
  for (const s of [-1, 1]) {
    curve(
      [
        [x + s * 13, y - 1],
        [x + s * 15, y + 9],
        [x + s * 12.5, y + 18],
        [x + s * 15, y + 28],
      ],
      bands,
    );
  }
  pen.line(bands, { w: 1.4, alpha: 0.8 });
}

/** a heavy garland of leaves and fruit sagging from (x0, y) to (x1, y) */
function garland(pen: Pen, x0: number, x1: number, y: number, sag: number, from = 0, to = 1): void {
  const pts: Pt[] = [];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const t = from + ((to - from) * i) / n;
    pts.push([x0 + (x1 - x0) * t, y + sag * 4 * t * (1 - t)]);
  }
  const widths = pts.map((_, i) => {
    const t = from + ((to - from) * i) / n;
    return 6 + 9 * Math.sin(Math.PI * t);
  });
  const g = strip(pts, widths);
  pen.part(g, 'plant');
  // the leaves and the fruit bound into it
  const bits = P();
  const r = rng(Math.round(x0 * 13 + y), 9);
  for (let i = 0; i < pts.length; i++) {
    const [px, py] = pts[i];
    const w = widths[i] / 2;
    for (let k = 0; k < 2; k++) {
      const a = r() * TAU;
      ell(bits, px + Math.cos(a) * w * 0.6, py + Math.sin(a) * w * 0.6, 1.8 + r() * 1.4, 1.1 + r() * 0.8, a);
    }
  }
  pen.part(bits, 'plant');
  pen.line(bits, { w: 0.3, alpha: 0.5 });
  const fruit = P();
  for (let i = 3; i < pts.length - 2; i += 3) {
    const t = from + ((to - from) * i) / n;
    if (t < 0.15 || t > 0.85) continue;
    circle(fruit, pts[i][0] + (r() - 0.5) * 3, pts[i][1] + 2, 2 + r() * 1.2);
  }
  pen.part(fruit, 'gold');
  pen.line(fruit, { w: 0.35, alpha: 0.6 });
}

function patera(pen: Pen, x: number, y: number): void {
  const p = P();
  circle(p, x, y, 7);
  pen.part(p, 'marble');
  const petals = P();
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    petals.moveTo(x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2);
    petals.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6);
  }
  detail(pen, petals, 1.2, 0.45, 0.7);
  pen.line(p, { w: 0.6, alpha: 0.7 });
}

const FESTOON: KitArt = {
  id: 'numa-festoon',
  kind: 'prop',
  h: 2.6,
  aspect: 3.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "the inside walls of Augustus's Altar of Peace: heavy garlands of fruit and leaves hung between ox skulls, a libation bowl over each swag, a moulding beneath. tiles side to side",
  draw(pen) {
    const W = 320;
    // the wall's mouldings above and below
    const mould = P();
    mould.rect(0, 0, W, 5);
    mould.rect(0, 90, W, 10);
    pen.part(mould, 'marble');
    const ml = P();
    ml.moveTo(0, 5);
    ml.lineTo(W, 5);
    ml.moveTo(0, 90);
    ml.lineTo(W, 90);
    ml.moveTo(0, 94);
    ml.lineTo(W, 94);
    pen.line(ml, { w: 0.8, alpha: 0.75 });
    const egg = P();
    for (let x = 4; x < W; x += 8) ell(egg, x, 97, 2.6, 2.2);
    detail(pen, egg, 4, 0.5, 0.7);
    // swags between the skulls; the outer halves join the next tile's
    const y = 24;
    garland(pen, 80, 240, y, 40);
    garland(pen, -80, 80, y, 40, 0.5, 1);
    garland(pen, 240, 400, y, 40, 0, 0.5);
    patera(pen, 160, 26);
    patera(pen, 0, 26);
    patera(pen, W, 26);
    bucranium(pen, 80, 14);
    bucranium(pen, 240, 14);
    // ribbons fluttering from where each garland is tied
    const rib = P();
    for (const x of [80, 240]) {
      for (const s of [-1, 1]) {
        curve(
          [
            [x + s * 4, y + 8],
            [x + s * 10, y + 22],
            [x + s * 6, y + 34],
            [x + s * 13, y + 46],
          ],
          rib,
        );
      }
    }
    pen.line(rib, { w: 1.1, alpha: 0.75 });
  },
};

/* ------------------------------------------------------------------ a flamen's cap, for the procession */

const FLAMEN = personArt({
  id: 'numa-flamen',
  h: 2.3,
  about:
    "a flamen, one of the priests of a single god that Livy says Numa made (1.20.1-2): the toga, the thick cloak called the laena, and the apex, a close cap with a spike of olive wood on top, as the flamens wear it on Augustus's Altar of Peace",
  look(_v, r) {
    return base({
      build: { tall: 0.98 + r() * 0.06, broad: 1, belly: 0.15 + r() * 0.2, woman: false, child: false },
      old: r() > 0.5,
      hair: 'short',
      beard: 'none',
      head: 'conical',
      headRole: 'pale',
      crest: 'knob',
      crestRole: 'pale',
      hem: 1.6,
      drape: 'toga',
      cloak: { kind: 'back', role: 'cloth2', len: 22 },
      kit: { near: 'none', far: 'toga' },
    });
  },
});

const PRAETOR = personArt({
  id: 'numa-praetor',
  h: 2.25,
  about:
    'a magistrate of the Republic in the toga with its purple border, reading from a roll held open in his hands: the praetor Quintus Petillius with the books from the chest (Livy 40.29)',
  look(_v, r) {
    return base({
      build: { tall: 1, broad: 1, belly: 0.25 + r() * 0.15, woman: false, child: false },
      hair: 'short',
      hairRole: 'hair',
      beard: 'none',
      hem: 1.5,
      drape: 'toga',
      stripe: 'accent',
      kit: { near: 'scroll', far: 'scroll' },
    });
  },
});


/** one bronze leaf of the shrine's doors, hinged on its left: two sunk panels, studs, a ring */
const DOOR: KitArt = {
  id: 'numa-door',
  kind: 'prop',
  h: 2.45,
  aspect: 0.38,
  anchor: [0, 1],
  poses: { still: 1 },
  about: "one leaf of the bronze doors of Janus's shrine, hinged on its left edge, for the numa-doors effect: two sunk panels, rows of studs and a ring at its free edge",
  draw(pen) {
    const W = 38;
    const leaf = P();
    leaf.rect(0, 0, W, 100);
    pen.part(leaf, 'metal');
    pen.line(leaf, { w: 0.9, alpha: 0.8 });
    const panels = P();
    panels.rect(5, 6, W - 10, 40);
    panels.rect(5, 54, W - 10, 40);
    pen.part(panels, 'dark', { alpha: 0.18 });
    pen.line(panels, { w: 1.1, alpha: 0.85 });
    const studs = P();
    for (const y of [3, 50, 97]) for (let x = 4; x < W - 2; x += 6) circle(studs, x, y, 0.9);
    pen.part(studs, 'gold');
    const ring = P();
    circle(ring, W - 6, 50, 3.2);
    pen.line(ring, { w: 1.2, alpha: 0.95 });
    const plate = P();
    circle(plate, W - 6, 46.5, 1.6);
    pen.part(plate, 'gold');
    shade(pen, leaf, [W - 6, 0, W, 100], 0.12);
  },
};

export const ARTS: readonly KitArt[] = [KING, SALIUS, FLAMEN, PRAETOR, ANCILE, JANUS, DOOR, VESTA, FASTI, ARCA, BIER, NIGHT, GROTTO, FESTOON];

