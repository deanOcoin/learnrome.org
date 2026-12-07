import { drawFigure, type Look } from '../figures/body';
import { circle, curve, oval, poly, rng as frng, smooth, strip, type P } from '../figures/geom';
import { dims, FOOT_POSES, posed, solve } from '../figures/puppet';
import type { DrawOpts, KitArt, Pen, Role } from '../types';
import { DEG, detail, P as path, rng, shade } from '../world/g';

/**
 * drawings for Caligula's story, which the shared kit doesn't have: the boots that named him, the
 * boy who wore them, the seashells of the Channel and a helmet full of them in first person, the
 * horse's marble stall, and a painted corridor for the last scene, a backdrop in perspective as
 * a real stage would hang one.
 */

const veil = (pen: Pen, p: Path2D, a = 0.28) => {
  // the far one of a pair reads behind in the colour paints
  if (pen.paint.mode === 'flat' || pen.paint.mode === 'painted') pen.part(p, 'dark', { alpha: a });
};

/* ------------------------------------------------------------------ the boots */

/** one caliga in profile, toe to the right, in a box 160 by 100 */
function boot(pen: Pen, dx: number, dy: number, far: boolean): void {
  const T = (x: number, y: number): P => [x + dx, y + dy];
  // the boot is empty: through its openwork you see the dark inside
  const shape = smooth([T(57, 92), T(51, 72), T(54, 48), T(58, 27), T(73, 23), T(89, 27), T(92, 47), T(104, 60), T(126, 69), T(144, 78), T(150, 88), T(147, 93)]);
  pen.part(shape, 'dark', { alpha: 0.94 });
  // each strap filled on its own: crossing straps wound opposite ways would cut holes in one path
  const straps: Path2D[] = [];
  const add = (p: Path2D) => straps.push(p);
  // the heel, closed, and the cuff round the ankle
  add(smooth([T(57, 92), T(51, 72), T(54, 48), T(58, 28), T(67, 28), T(69, 54), T(72, 91)]));
  add(strip([T(57, 30), T(73, 25.5), T(90, 29)], [7]));
  // the net cut from one hide: straps rise from the sole to the lacing along the instep, and cross
  const lace: P[] = [T(91, 33), T(93, 47), T(103, 58), T(117, 65), T(131, 71), T(143, 78), T(149, 86)];
  const sole: P[] = [T(72, 89), T(84, 89), T(97, 89), T(110, 89), T(123, 89), T(136, 89), T(146, 89)];
  for (let i = 0; i < 6; i++) {
    add(strip([sole[i], lace[i + 1]], [4.6, 3.6]));
    add(strip([sole[i + 1], lace[i]], [4.2, 3.2]));
  }
  add(strip(lace, [4.4, 4.4, 4.4, 4.2, 4, 3.8, 3.6]));
  add(strip([T(146, 89), T(151, 85), T(149, 80)], [4, 3.7, 3.4]));
  for (const p of straps) pen.part(p, 'leather');
  if (pen.paint.mode !== 'line') for (const p of straps) pen.line(p, { w: 0.5, alpha: 0.5 });
  // the thong laced up the front and tied at the ankle, its ends hanging
  const tie = new Path2D();
  for (let i = 0; i < 5; i++) {
    const a = lace[i];
    const b = lace[i + 1];
    curve([[a[0] - 3, a[1] + 2], [(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2 - 3], [b[0] + 1, b[1] - 3]], tie);
  }
  curve([T(90, 31), T(97, 38), T(96, 49)], tie);
  curve([T(91, 32), T(101, 35), T(105, 44)], tie);
  pen.line(tie, { w: 1.5, alpha: 0.9 });
  // the thick sole, and the hobnails under it that rang on a stone road
  const soleP = smooth([T(54, 89), T(149, 86), T(152, 93), T(147, 98), T(58, 99), T(52, 95)]);
  pen.part(soleP, 'leather');
  pen.part(soleP, 'dark', { alpha: 0.45 });
  const nails = new Path2D();
  for (let x = 60; x < 148; x += 7.5) circle(T(x, 98.6)[0], T(x, 98.6)[1], 1.9, nails);
  pen.part(nails, 'metal');
  if (far) {
    veil(pen, shape, 0.3);
    veil(pen, soleP, 0.3);
  }
}

const CALIGAE: KitArt = {
  id: 'caligae',
  kind: 'prop',
  h: 0.2,
  aspect: 1.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "a pair of caligae, the soldier's hobnailed openwork boots, cut small for a child: the boots that gave Gaius his nickname (Suetonius, Caligula 9)",
  draw(pen) {
    boot(pen, -40, -3, true);
    boot(pen, 2, 0, false);
  },
};

/* ------------------------------------------------------------------ the boy */

const BOY: KitArt = {
  id: 'boy-soldier',
  kind: 'figure',
  h: 1.2,
  aspect: 0.9,
  anchor: [0.5, 1],
  poses: FOOT_POSES,
  options: { helmet: [true, false] },
  about: "little Gaius in the Rhine camps, about two: a soldier's red tunic and belt, the hobnailed boots, a helmet too big for him (Tacitus, Annals 1.41)",
  draw(pen, o) {
    const r = frng(o.seed * 7919 + 977);
    const helmet = o.v.helmet !== false;
    const look: Look = {
      build: { tall: 0.74, broad: 1.08, belly: 0.3, woman: false, child: true },
      nose: 'snub',
      old: false,
      hair: 'curls',
      hairRole: 'hair',
      beard: 'none',
      head: helmet ? 'gallic' : 'none',
      headRole: 'metal',
      crest: helmet ? 'knob' : 'none',
      crestRole: 'accent',
      crown: 'none',
      // the helmet sits crooked on a small head
      tilt: helmet ? -7 + (r() - 0.5) * 2 : 0,
      top: 'tunic',
      topRole: 'cloak',
      hem: 0.7,
      sleeves: 1,
      armour: 'none',
      armourRole: 'metal',
      belt: 'cingulum',
      beltRole: 'leather',
      drape: 'none',
      drapeRole: 'cloth',
      feet: 'boot',
      feetRole: 'leather',
      shield: 'none',
      shieldRole: 'accent',
      emblem: 'none',
      kit: { near: 'none', far: 'none' },
      standard: 'eagle',
      scabbard: 'right',
      extras: [],
      seat: 'stool',
    };
    // a toddler's head is a quarter of him
    const d = { ...dims(look.build), head: 0.84 };
    const frames = Math.max(1, o.frames);
    const body = solve(posed(o.pose, o.frame % frames, frames, look.kit, 0), d);
    const ctx = pen.ctx;
    ctx.save();
    ctx.translate(0.5 * 0.9 * 100, 100);
    const k = 100 / (1.2 * 100);
    ctx.scale(k, k);
    drawFigure(pen, body, look, 1 / (pen.u * k));
    ctx.restore();
  },
};

/* ------------------------------------------------------------------ the shells */

const SHELL_KINDS = ['mixed', 'scallop', 'cockle', 'whelk', 'mussel'] as const;
type ShellKind = Exclude<(typeof SHELL_KINDS)[number], 'mixed'>;
const SHELL_ROLES: readonly Role[] = ['pale', 'marble', 'pale', 'earth', 'pale', 'gold'];

/** one shell centred on (x, y), s units across, turned a degrees */
function shell(pen: Pen, kind: ShellKind, x: number, y: number, s: number, a: number, role: Role, fine = true): void {
  const ctx = pen.ctx;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a * DEG);
  ctx.scale(s / 100, s / 100);
  if (kind === 'scallop' || kind === 'cockle') {
    const fan = kind === 'scallop';
    const body = new Path2D();
    // the fan from its hinge, scalloped along its edge
    body.moveTo(0, 34);
    const n = fan ? 9 : 7;
    for (let i = 0; i <= n; i++) {
      const t = (-62 + (124 * i) / n) * DEG;
      const rr = fan ? 50 : 44;
      const bx = Math.sin(t) * rr;
      const by = 34 - Math.cos(t) * rr * (fan ? 1.08 : 1.2);
      if (i === 0) body.lineTo(bx, by);
      else {
        const tm = (-62 + (124 * (i - 0.5)) / n) * DEG;
        body.quadraticCurveTo(Math.sin(tm) * (rr + 7), 34 - Math.cos(tm) * (rr + 7) * (fan ? 1.08 : 1.2), bx, by);
      }
    }
    body.closePath();
    if (fan) poly([[-18, 36], [-26, 26], [-8, 24], [8, 24], [26, 26], [18, 36]], true, body);
    pen.part(body, role);
    if (fine) {
      const ribs = new Path2D();
      for (let i = 1; i < n; i++) {
        const t = (-62 + (124 * i) / n) * DEG;
        curve([[0, 32], [Math.sin(t) * 30, 34 - Math.cos(t) * 32], [Math.sin(t) * 46, 34 - Math.cos(t) * 50]], ribs);
      }
      pen.line(ribs, { w: 3, alpha: 0.5 });
      pen.line(body, { w: 3, alpha: 0.7 });
    }
  } else if (kind === 'whelk') {
    const body = smooth([[-46, 20], [-30, -8], [-6, -30], [22, -40], [46, -34], [40, -14], [22, 6], [6, 26], [-16, 36], [-38, 34]]);
    pen.part(body, role);
    if (fine) {
      const turns = new Path2D();
      curve([[22, -40], [24, -22], [10, -4], [-14, 16], [-40, 26]], turns);
      curve([[42, -24], [30, -12], [12, 6]], turns);
      curve([[30, -38], [34, -30], [36, -22]], turns);
      pen.line(turns, { w: 3, alpha: 0.6 });
      pen.line(body, { w: 3, alpha: 0.7 });
    }
    pen.part(oval(-34, 26, 10, 6, -0.3), 'dark', { alpha: 0.7 });
  } else {
    const body = smooth([[-48, 6], [-34, -14], [0, -22], [36, -14], [50, 2], [30, 14], [-4, 16], [-36, 14]]);
    pen.part(body, 'dark');
    pen.part(smooth([[-30, -6], [0, -14], [30, -6], [0, -2]]), 'water', { alpha: 0.45 });
    if (fine) pen.line(body, { w: 3, alpha: 0.6 });
  }
  ctx.restore();
}

function shellKind(o: DrawOpts, r: () => number): ShellKind {
  const k = typeof o.v.kind === 'string' && (SHELL_KINDS as readonly string[]).includes(o.v.kind) ? (o.v.kind as (typeof SHELL_KINDS)[number]) : 'mixed';
  if (k !== 'mixed') return k;
  const x = r();
  return x < 0.4 ? 'scallop' : x < 0.65 ? 'cockle' : x < 0.85 ? 'whelk' : 'mussel';
}

const SHELL: KitArt = {
  id: 'shell',
  kind: 'prop',
  h: 0.09,
  aspect: 1.3,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { kind: SHELL_KINDS },
  about: 'a seashell on the sand: scallop, cockle, whelk or mussel (mixed picks by seed); scatter a crowd of them for the Channel beach (Suetonius, Caligula 46)',
  draw(pen, o) {
    const r = rng(o.seed, 5);
    const kind = shellKind(o, r);
    const role = kind === 'mussel' ? 'dark' : SHELL_ROLES[Math.floor(r() * SHELL_ROLES.length)];
    shell(pen, kind, 65, 62, 72, (r() - 0.5) * 50, role);
  },
};

/* ------------------------------------------------------------------ a helmet full of shells */

const W = 178;

/** a hand seen from above, gripping an edge; a forearm comes up from below the frame */
function grip(pen: Pen, at: P, side: -1 | 1, bob: number): void {
  const [x, y] = [at[0], at[1] + bob];
  pen.part(strip([[x + side * 26, 112], [x + side * 6, y + 6]], [26, 18], undefined, false), 'cloak');
  const hand = smooth([[x - 11 * side, y + 10], [x - 13 * side, y - 2], [x - 6 * side, y - 9], [x + 6 * side, y - 8], [x + 12 * side, y + 2], [x + 10 * side, y + 12], [x, y + 15]]);
  pen.part(hand, 'skin');
  const k = new Path2D();
  for (let i = 0; i < 3; i++) curve([[x - (8 - i * 5) * side, y - 6 + i], [x - (7 - i * 5) * side, y - 1 + i]], k);
  pen.line(k, { w: 0.6, alpha: 0.6 });
  if (pen.paint.mode !== 'line') pen.line(hand, { w: 0.6, alpha: 0.5 });
}

const HOLD_HELMET: KitArt = {
  id: 'hold-helmet',
  kind: 'hold',
  h: 1,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { still: 1, breathe: 4 },
  about: 'first person on the beach: your helmet held upside down in both hands, heaped with the seashells you were ordered to gather (Suetonius, Caligula 46)',
  draw(pen, o) {
    const bob = o.pose === 'breathe' ? [0, 0.8, 1.2, 0.6][o.frame % 4] ?? 0 : 0;
    const cx = W / 2;
    const rimY = 70 + bob;
    // held low, so the beach shows over it
    const ctx = pen.ctx;
    ctx.save();
    ctx.translate(cx, 100);
    ctx.scale(0.82, 0.82);
    ctx.translate(-cx, -100 + 2);
    // the bowl, upside down: its crown toward you and down, the neck guard flaring at the far side
    const bowl = smooth([[cx - 40, rimY], [cx - 38, rimY + 14], [cx - 26, rimY + 27], [cx, rimY + 31], [cx + 26, rimY + 27], [cx + 38, rimY + 14], [cx + 40, rimY]], false);
    bowl.closePath();
    pen.part(bowl, 'metal');
    shadeIf(pen, bowl, 0.16);
    // the brow ridges that stiffen it, and the rivets
    const ridges = new Path2D();
    curve([[cx - 33, rimY + 9], [cx, rimY + 15], [cx + 33, rimY + 9]], ridges);
    curve([[cx - 28, rimY + 18], [cx, rimY + 23], [cx + 28, rimY + 18]], ridges);
    pen.line(ridges, { w: 1.1, alpha: 0.7 });
    const rivets = new Path2D();
    for (const dx of [-30, -15, 15, 30]) circle(cx + dx, rimY + 11 + Math.abs(dx) * -0.08, 1.2, rivets);
    pen.part(rivets, 'gold');
    // the cheek pieces swing loose on their hinges
    for (const s of [-1, 1] as const) {
      const ch = smooth([[cx + s * 37, rimY + 4], [cx + s * 47, rimY + 8], [cx + s * 49, rimY + 22], [cx + s * 42, rimY + 32], [cx + s * 36, rimY + 18]]);
      pen.part(ch, 'metal');
      veil(pen, ch, 0.18);
      if (pen.paint.mode !== 'line') pen.line(ch, { w: 0.6, alpha: 0.5 });
    }
    // the inside of the rim, dark, and the heap of shells over it
    pen.part(oval(cx, rimY, 40, 8.5), 'dark', { alpha: 0.9 });
    const heap = smooth([[cx - 40, rimY + 1], [cx - 34, rimY - 9], [cx - 18, rimY - 17], [cx + 2, rimY - 20], [cx + 20, rimY - 16], [cx + 35, rimY - 8], [cx + 40, rimY + 1], [cx, rimY + 6]]);
    pen.part(heap, 'earth', { alpha: 0.75 });
    const r = rng(o.seed, 41);
    const kinds: ShellKind[] = ['scallop', 'cockle', 'whelk', 'scallop', 'cockle'];
    // back to front, so the front ones lie on top
    const spots: [number, number][] = [];
    for (let i = 0; i < 34; i++) {
      const u = r() * 2 - 1;
      const top = rimY - 17 * (1 - u * u) - 2;
      spots.push([cx + u * 36, top + r() * (rimY + 3 - top)]);
    }
    spots.sort((a, b) => a[1] - b[1]);
    for (const [x, y] of spots) shell(pen, kinds[Math.floor(r() * kinds.length)], x, y, 7 + r() * 4, (r() - 0.5) * 120, SHELL_ROLES[Math.floor(r() * SHELL_ROLES.length)]);
    // a few strays caught on the rim and the cheek pieces
    shell(pen, 'scallop', cx + 41, rimY + 18, 8, 30, 'pale');
    shell(pen, 'whelk', cx - 44, rimY + 13, 7, -40, 'marble');
    // your hands on the bowl's sides
    grip(pen, [cx - 44, rimY + 16], -1, 0);
    grip(pen, [cx + 44, rimY + 16], 1, 0);
    ctx.restore();
  },
};

function shadeIf(pen: Pen, p: Path2D, a: number): void {
  if (pen.paint.mode === 'flat' || pen.paint.mode === 'painted') pen.part(p, 'dark', { alpha: a });
}

/* ------------------------------------------------------------------ the stall */

const STALL: KitArt = {
  id: 'stall',
  kind: 'building',
  h: 4.4,
  aspect: 1.7,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "Incitatus's stall as Suetonius lists it (Caligula 55): marble walls, an ivory manger, purple blankets, a collar of gems on its peg",
  draw(pen) {
    const Wd = 170;
    // the back wall, panelled in veined marble, with a cornice
    const wall = path();
    wall.rect(4, 14, Wd - 8, 86);
    pen.part(wall, 'marble');
    const panels = path();
    for (const x of [16, 62, 108]) panels.rect(x, 26, 40, 46);
    pen.part(panels, 'stone', { alpha: 0.45 });
    pen.line(panels, { w: 0.6, alpha: 0.7 });
    const cornice = path();
    cornice.rect(0, 6, Wd, 9);
    pen.part(cornice, 'marble');
    shade(pen, cornice, [0, 6, Wd, 15], 0.18);
    const dentils = path();
    for (let x = 3; x < Wd; x += 5) dentils.rect(x, 15, 2.6, 3);
    pen.part(dentils, 'stone');
    // pilasters at the ends and in the middle
    for (const x of [4, 81, 158]) {
      const pil = path();
      pil.rect(x, 18, 8, 82);
      pen.part(pil, 'marble');
      const fl = path();
      for (let k = 1; k < 4; k++) {
        fl.moveTo(x + k * 2, 24);
        fl.lineTo(x + k * 2, 94);
      }
      detail(pen, fl, 2.2, 0.4, 0.6);
      shade(pen, pil, [x + 5, 18, x + 8, 100], 0.2);
    }
    // the manger: ivory, on lion's feet, heaped with barley Dio calls golden
    const mx = 112;
    const manger = smooth([[mx, 58], [mx + 46, 58], [mx + 43, 72], [mx + 3, 72]]);
    pen.part(manger, 'pale');
    pen.line(manger, { w: 0.8, alpha: 0.8 });
    const barley = path();
    poly([[mx + 2, 58], [mx + 8, 52], [mx + 18, 50], [mx + 30, 51], [mx + 40, 53], [mx + 45, 58]], true, barley);
    pen.part(barley, 'gold');
    const legs = path();
    for (const lx of [mx + 6, mx + 38]) {
      legs.moveTo(lx, 72);
      legs.lineTo(lx + 3, 72);
      legs.lineTo(lx + 4, 92);
      legs.quadraticCurveTo(lx + 7, 96, lx + 5, 99);
      legs.lineTo(lx - 2, 99);
      legs.quadraticCurveTo(lx - 3, 95, lx + 1, 92);
      legs.closePath();
    }
    pen.part(legs, 'pale');
    pen.line(legs, { w: 0.6, alpha: 0.6 });
    // the jewelled collar, hung from its peg over the manger
    const px = 136;
    const py = 27;
    const peg = path();
    peg.rect(px - 1.5, py - 2, 3, 3);
    pen.part(peg, 'gold');
    const loop: P[] = [];
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      loop.push([px + Math.sin(a) * 6.5, py + 8.5 - Math.cos(a) * 8.5]);
    }
    const strand = path();
    curve(loop, strand);
    pen.line(strand, { w: 1.6 });
    const gems = path();
    for (let i = 1; i < 12; i++) circle(loop[i][0], loop[i][1], i % 2 ? 1.5 : 1.1, gems);
    pen.part(gems, 'gold');
    const stones = path();
    for (const i of [3, 6, 9]) circle(loop[i][0], loop[i][1], 1.9, stones);
    pen.part(stones, 'accent');
    // the low marble partition in front, a purple blanket thrown over it, fringed in gold
    const part = path();
    part.rect(10, 66, 62, 34);
    pen.part(part, 'marble');
    shade(pen, part, [52, 66, 72, 100], 0.2);
    const blanket = smooth([[14, 64], [40, 61], [66, 64], [68, 78], [62, 86], [50, 82], [38, 88], [26, 83], [16, 86], [12, 76]]);
    pen.part(blanket, 'accent');
    const fringe = path();
    for (let x = 16; x < 66; x += 3) {
      const y = 82 + Math.sin(x * 0.4) * 3;
      fringe.moveTo(x, y);
      fringe.lineTo(x + 0.6, y + 4);
    }
    pen.line(fringe, { w: 1 });
    const fold = path();
    curve([[24, 66], [28, 76], [26, 83]], fold);
    curve([[46, 63], [48, 74], [50, 82]], fold);
    pen.line(fold, { w: 0.7, alpha: 0.6 });
    const floorLine = path();
    floorLine.moveTo(0, 99.5);
    floorLine.lineTo(Wd, 99.5);
    pen.line(floorLine, { w: 0.8, alpha: 0.5 });
  },
};

/* ------------------------------------------------------------------ the painted corridor */

const PASSAGE: KitArt = {
  id: 'passage',
  kind: 'building',
  h: 9,
  aspect: 1.78,
  anchor: [0.5, 1],
  poses: { still: 1, burn: 6 },
  about: "a covered passage under the Palatine, painted in perspective as a stage backdrop (the streets of the Teatro Olimpico are the model): a vault going away to a lit door, lamps on the walls; burn flickers them",
  draw(pen, o) {
    const Wd = 178;
    const vx = Wd / 2;
    const vy = 60;
    const fl = o.pose === 'burn' ? o.frame / Math.max(1, o.frames) : 0;
    // walls, floor and vault, each a plane running to one vanishing point
    const fr = { l: 2, r: Wd - 2, top: 6, base: 100, spring: 40 };
    const end = { l: vx - 9, r: vx + 9, top: vy - 16, base: vy + 9, spring: vy - 6 };
    const floor = path();
    poly([[fr.l, fr.base], [end.l, end.base], [end.r, end.base], [fr.r, fr.base]], true, floor);
    pen.part(floor, 'stone');
    const lw = path();
    poly([[fr.l, fr.spring], [end.l, end.spring], [end.l, end.base], [fr.l, fr.base]], true, lw);
    pen.part(lw, 'earth');
    const rw = path();
    poly([[fr.r, fr.spring], [end.r, end.spring], [end.r, end.base], [fr.r, fr.base]], true, rw);
    pen.part(rw, 'earth');
    shadeIf(pen, rw, 0.25);
    const vault = path();
    vault.moveTo(fr.l, fr.spring);
    vault.quadraticCurveTo(vx, fr.top - 30, fr.r, fr.spring);
    vault.lineTo(end.r, end.spring);
    vault.quadraticCurveTo(vx, end.top - 8, end.l, end.spring);
    vault.closePath();
    pen.part(vault, 'stone');
    shadeIf(pen, vault, 0.35);
    // the door at the far end, daylight beyond it
    const door = path();
    door.moveTo(end.l + 2, end.base);
    door.lineTo(end.l + 2, end.spring);
    door.quadraticCurveTo(vx, end.top - 4, end.r - 2, end.spring);
    door.lineTo(end.r - 2, end.base);
    door.closePath();
    pen.part(door, 'pale');
    pen.glow(vx, vy, 16, pen.colour('pale'), 0.5);
    // the vault's ribs and the floor's joints, closer together as they go away
    const ribs = path();
    const joints = path();
    for (let i = 0; i < 9; i++) {
      const t = 1 - Math.pow(0.72, i + 0.6);
      const l = fr.l + (end.l - fr.l) * t;
      const rr = fr.r + (end.r - fr.r) * t;
      const sp = fr.spring + (end.spring - fr.spring) * t;
      const top = fr.top - 30 + (end.top - 8 - (fr.top - 30)) * t;
      const base = fr.base + (end.base - fr.base) * t;
      ribs.moveTo(l, base);
      ribs.lineTo(l, sp);
      ribs.quadraticCurveTo(vx, top, rr, sp);
      ribs.lineTo(rr, base);
      joints.moveTo(l, base);
      joints.lineTo(rr, base);
    }
    for (const k of [-0.6, -0.2, 0.2, 0.6]) {
      joints.moveTo(vx + k * (fr.r - fr.l) * 0.5, fr.base);
      joints.lineTo(vx + k * 18 * 0.5, end.base);
    }
    pen.line(ribs, { w: 1.2, alpha: 0.75 });
    detail(pen, joints, 2, 0.6, 0.45);
    // lamps on the walls, a pool of light under each, flickering
    for (let i = 0; i < 4; i++) {
      const t = 1 - Math.pow(0.6, i + 0.5);
      for (const s of [-1, 1] as const) {
        const x = s < 0 ? fr.l + (end.l - fr.l) * t + 2 : fr.r + (end.r - fr.r) * t - 2;
        const y = fr.spring + 14 + (end.spring + 4 - fr.spring - 14) * t;
        const k = 1 - t * 0.7;
        const f = 0.85 + 0.15 * Math.sin((fl + i * 0.31 + (s > 0 ? 0.5 : 0)) * Math.PI * 2);
        pen.glow(x, y, 14 * k, pen.colour('fire'), 0.55 * f);
        const lamp = path();
        lamp.ellipse(x, y + 2 * k, 2.4 * k, 1.2 * k, 0, 0, Math.PI * 2);
        pen.part(lamp, 'gold');
        const flame = path();
        flame.ellipse(x + 1.6 * k * s * -1, y + 0.2 * k, 0.9 * k, 2 * k * f, 0, 0, Math.PI * 2);
        pen.part(flame, 'fire');
      }
    }
    // the near arch frames it all: its opening wound the other way, so it cuts a hole
    const frame = path();
    frame.rect(0, 0, Wd, 100);
    frame.moveTo(fr.l + 7, 100);
    frame.lineTo(fr.r - 7, 100);
    frame.lineTo(fr.r - 7, fr.spring + 4);
    frame.quadraticCurveTo(vx, fr.top - 20, fr.l + 7, fr.spring + 4);
    frame.closePath();
    pen.part(frame, 'stone');
    shadeIf(pen, frame, 0.3);
    const mould = path();
    mould.moveTo(fr.l + 7, 100);
    mould.lineTo(fr.l + 7, fr.spring + 4);
    mould.quadraticCurveTo(vx, fr.top - 20, fr.r - 7, fr.spring + 4);
    mould.lineTo(fr.r - 7, 100);
    pen.line(mould, { w: 1.4, alpha: 0.8 });
  },
};

/* ------------------------------------------------------------------ lights on stands */

const LAMP_KINDS = ['candelabrum', 'torch'] as const;

const LAMPSTAND: KitArt = {
  id: 'lampstand',
  kind: 'prop',
  h: 2.3,
  aspect: 0.6,
  anchor: [0.5, 1],
  poses: { burn: 4, still: 1 },
  options: { kind: LAMP_KINDS },
  about: 'a light on a stand: a bronze candelabrum on lion feet with an oil lamp on top, or a torch in a tall iron holder; burn moves the flame',
  draw(pen, o) {
    const kind = typeof o.v.kind === 'string' && (LAMP_KINDS as readonly string[]).includes(o.v.kind) ? o.v.kind : 'candelabrum';
    const f = o.pose === 'burn' ? o.frame / Math.max(1, o.frames) : 0;
    const cx = 30;
    const sway = Math.sin(f * Math.PI * 2) * 0.9;
    const tongue = (x: number, y: number, w: number, h: number) => {
      // no halo drawn here: a glow cut off at the box's edge shows its corners. the story lays
      // a glow effect over the flame, which can spill as far as it likes
      const fl = path();
      fl.moveTo(x - w / 2, y);
      fl.quadraticCurveTo(x - w * 0.6, y - h * 0.45, x + sway, y - h * (1 + 0.08 * Math.sin(f * Math.PI * 4)));
      fl.quadraticCurveTo(x + w * 0.6, y - h * 0.45, x + w / 2, y);
      fl.closePath();
      pen.part(fl, 'fire');
    };
    if (kind === 'torch') {
      const pole = path();
      pole.rect(cx - 1, 22, 2, 78);
      pen.part(pole, 'metal');
      const foot = path();
      foot.moveTo(cx - 9, 100);
      foot.lineTo(cx, 88);
      foot.lineTo(cx + 9, 100);
      pen.line(foot, { w: 1.6 });
      // the iron basket at the top and the pitch-soaked bundle in it
      const basket = path();
      basket.moveTo(cx - 5, 12);
      basket.lineTo(cx - 3, 22);
      basket.lineTo(cx + 3, 22);
      basket.lineTo(cx + 5, 12);
      basket.closePath();
      pen.part(basket, 'wood');
      const bands = path();
      bands.moveTo(cx - 5, 15);
      bands.lineTo(cx + 5, 15);
      bands.moveTo(cx - 4, 19);
      bands.lineTo(cx + 4, 19);
      pen.line(bands, { w: 0.8 });
      tongue(cx, 14, 9, 10);
      return;
    }
    // three lion feet, a slim shaft with its knops, a dish, and the lamp on it
    const feet = path();
    for (const s of [-1, 1] as const) {
      feet.moveTo(cx, 90);
      feet.quadraticCurveTo(cx + s * 7, 92, cx + s * 11, 98);
      feet.lineTo(cx + s * 13, 100);
      feet.lineTo(cx + s * 8, 100);
      feet.quadraticCurveTo(cx + s * 5, 95, cx, 94);
      feet.closePath();
    }
    pen.part(feet, 'gold');
    const shaft = path();
    shaft.rect(cx - 0.9, 20, 1.8, 72);
    pen.part(shaft, 'gold');
    const knops = path();
    for (const y of [34, 56, 78]) knops.ellipse(cx, y, 2.4, 1.3, 0, 0, Math.PI * 2);
    knops.ellipse(cx, 90, 3.2, 1.8, 0, 0, Math.PI * 2);
    pen.part(knops, 'gold');
    const dish = path();
    dish.moveTo(cx - 9, 18);
    dish.lineTo(cx + 9, 18);
    dish.quadraticCurveTo(cx + 6, 22, cx, 22.5);
    dish.quadraticCurveTo(cx - 6, 22, cx - 9, 18);
    dish.closePath();
    pen.part(dish, 'gold');
    const lampP = path();
    lampP.ellipse(cx, 15.6, 5.6, 2.4, 0, 0, Math.PI * 2);
    lampP.moveTo(cx + 4, 14);
    lampP.lineTo(cx + 9, 13.2);
    lampP.lineTo(cx + 9, 15.6);
    lampP.lineTo(cx + 4, 17);
    lampP.closePath();
    pen.part(lampP, 'earth');
    if (pen.paint.mode !== 'line') pen.line(lampP, { w: 0.5, alpha: 0.6 });
    tongue(cx + 8.4, 13.4, 3.2, 7);
  },
};

export const ARTS: readonly KitArt[] = [CALIGAE, BOY, SHELL, HOLD_HELMET, STALL, PASSAGE, LAMPSTAND];
