import type { DrawOpts, KitArt, Pen } from '../types';
import { P, TAU, circle, detail, flame, glow, opt, poly, rng, seg, shade, voids } from './g';

/**
 * ships, drawn bow to the right with the waterline on the box's foot, and the engines of a siege.
 * oars sweep in the row pose: forward in the air, back through the water.
 */

/** one bank of oars: ports along the hull, blades sweeping with the frame */
function oars(pen: Pen, o: DrawOpts, x0: number, x1: number, portY: number, n: number, len: number, role: 'wood' | 'metal' = 'wood', pigment?: string, lag = 0): void {
  const p = P();
  const ports = P();
  const ph = o.pose === 'row' ? (o.frame / Math.max(1, o.frames)) * TAU + lag : 1.2 + lag;
  const sweep = Math.sin(ph);
  const lift = Math.max(0, Math.cos(ph));
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
    const bx = x - len * 0.42 + sweep * len * 0.34;
    // the blades skim back just over the water, so the ship always rests on it
    const by = Math.min(100, 100 - lift * (100 - portY) * 0.12);
    const dx = bx - x;
    const dy = by - portY;
    const l = Math.hypot(dx, dy) || 1;
    const nx = (-dy / l) * 0.5;
    const ny = (dx / l) * 0.5;
    poly(p, [x + nx, portY + ny, bx + nx, by + ny, bx - nx, by - ny, x - nx, portY - ny]);
    // the blade
    const ux = dx / l;
    const uy = dy / l;
    poly(p, [bx - ux * 4 + nx * 2.2, by - uy * 4 + ny * 2.2, bx + nx * 1.6, by + ny * 1.6, bx - nx * 1.6, by - ny * 1.6, bx - ux * 4 - nx * 2.2, by - uy * 4 - ny * 2.2]);
    ports.moveTo(x + 0.9, portY);
    ports.arc(x, portY, 0.9, 0, TAU);
  }
  pen.part(p, role, pigment ? { pigment } : undefined);
  voids(pen, ports, 0.9);
}

interface HullSpec {
  readonly x0: number;
  readonly x1: number;
  /** the rail's height */
  readonly deck: number;
  /** how high the stern ornament curls */
  readonly stern: number;
  readonly ram: boolean;
  readonly role?: 'wood' | 'gold';
  readonly pigment?: string;
}

/** a galley's hull: the stern curling up into its fan, the bow and its bronze ram at the waterline */
function hull(pen: Pen, h: HullSpec): Path2D {
  const { x0, x1, deck, stern } = h;
  // the hull's foot sits above the box's foot: the near oars reach down past it to the water
  const W = 94;
  const p = P();
  p.moveTo(x0 + 12, W);
  // the stern rises and curls forward
  p.quadraticCurveTo(x0 + 2, W - 1, x0 + 1, deck + 2);
  p.quadraticCurveTo(x0 - 2, stern + 10, x0 + 4, stern);
  p.quadraticCurveTo(x0 + 10, stern - 4, x0 + 12, stern + 4);
  p.quadraticCurveTo(x0 + 6, stern + 2, x0 + 7, stern + 9);
  p.quadraticCurveTo(x0 + 8, deck - 2, x0 + 16, deck);
  p.lineTo(x1 - 10, deck);
  // the bow post, then down to the ram
  p.quadraticCurveTo(x1 - 4, deck - 2, x1 - 2, deck - 6);
  p.lineTo(x1, deck - 5);
  p.quadraticCurveTo(x1 - 2, deck + 4, x1 - 6, W - 4);
  if (h.ram) {
    p.lineTo(x1 + 4, W - 3.5);
    p.lineTo(x1 + 6, W - 1.8);
    p.lineTo(x1 + 4, W);
  } else p.quadraticCurveTo(x1 - 8, W - 0.4, x1 - 12, W);
  p.closePath();
  pen.part(p, h.role ?? 'wood', h.pigment ? { pigment: h.pigment } : undefined);
  const wl = P();
  seg(wl, x0 + 10, deck + 3, x1 - 8, deck + 3);
  for (let y = deck + 6; y < W - 2; y += 3) seg(wl, x0 + 12, y, x1 - 10, y);
  detail(pen, wl, 3, 0.3, 0.5);
  if (h.ram) {
    const r = P();
    poly(r, [x1 - 6, W - 4.5, x1 + 4, W - 3.5, x1 + 6, W - 1.8, x1 + 4, W, x1 - 8, W]);
    pen.part(r, 'metal', { pigment: 'bronze' });
  }
  // the painted eye at the bow
  const eye = P();
  circle(eye, x1 - 12, deck + 5, 1.8);
  pen.part(eye, 'pale');
  const pupil = P();
  circle(pupil, x1 - 11.6, deck + 5, 0.8);
  pen.part(pupil, 'dark');
  const s = P();
  s.rect(x0, deck + 8, x1 - x0, W - deck - 8);
  pen.ctx.save();
  pen.ctx.clip(p);
  shade(pen, s, [x0, deck, x1, 100], 0.2);
  pen.ctx.restore();
  return p;
}

function squareSail(pen: Pen, x: number, top: number, w: number, h: number, billow: number, pigment?: string): void {
  const m = P();
  m.rect(x - 0.9, top - 4, 1.8, 100 - top - 10);
  pen.part(m, 'wood');
  const s = P();
  s.moveTo(x - w / 2, top);
  s.lineTo(x + w / 2, top);
  s.quadraticCurveTo(x + w / 2 + billow, top + h / 2, x + w / 2, top + h);
  s.quadraticCurveTo(x, top + h + billow * 0.6, x - w / 2, top + h);
  s.quadraticCurveTo(x - w / 2 + billow, top + h / 2, x - w / 2, top);
  s.closePath();
  pen.part(s, 'sail', pigment ? { pigment } : undefined);
  const l = P();
  for (let k = 1; k < 6; k++) seg(l, x - w / 2 + (w * k) / 6 + billow * 0.3, top + 0.5, x - w / 2 + (w * k) / 6 + billow * 0.5, top + h);
  detail(pen, l, w / 6, 0.3, 0.45);
  const y = P();
  y.rect(x - w / 2 - 2, top - 1.2, w + 4, 1.6);
  pen.part(y, 'wood');
  const ropes = P();
  seg(ropes, x, top - 4, x - w * 0.9, 88);
  seg(ropes, x, top - 4, x + w * 0.9, 88);
  pen.line(ropes, { w: 0.25, alpha: 0.6 });
}

const trireme: KitArt = {
  id: 'trireme',
  kind: 'ship',
  h: 14,
  aspect: 2.9,
  anchor: [0.5, 1],
  poses: { still: 1, row: 8 },
  options: { sail: [false, true] },
  about: 'a trireme: three banks of oars, the bronze ram at the waterline, the eye at the bow, the stern curled into its fan; row sweeps the oars',
  draw(pen, o) {
    const sail = opt(o, 'sail', [false, true]);
    const x0 = 14;
    const x1 = 272;
    if (sail) squareSail(pen, 150, 16, 70, 44, 6);
    hull(pen, { x0, x1, deck: 76, stern: 48, ram: true });
    // the outrigger for the top bank; the three banks of oars in front of the hull
    const out = P();
    out.rect(x0 + 34, 76.5, x1 - x0 - 70, 3.2);
    pen.part(out, 'wood');
    oars(pen, o, x0 + 36, x1 - 36, 78.5, 24, 28, 'wood', undefined, 0.5);
    oars(pen, o, x0 + 44, x1 - 44, 83, 21, 24, 'wood', undefined, 0.25);
    oars(pen, o, x0 + 40, x1 - 40, 87.5, 22, 20, 'wood', undefined, 0);
    // the deck screens and the steering oars at the stern
    const st = P();
    poly(st, [x0 + 22, 76, x0 + 14, 99, x0 + 18, 99.5, x0 + 26, 76]);
    pen.part(st, 'wood');
    const rail = P();
    for (let x = x0 + 30; x < x1 - 20; x += 6) seg(rail, x, 76, x, 71);
    seg(rail, x0 + 28, 71, x1 - 18, 71);
    detail(pen, rail, 6, 0.4, 0.7);
  },
};

const quinquereme: KitArt = {
  id: 'quinquereme',
  kind: 'ship',
  h: 16,
  aspect: 3.0,
  anchor: [0.5, 1],
  poses: { still: 1, row: 8 },
  options: { sail: [false, true], corvus: [true, false] },
  about: "a Roman quinquereme of the Punic Wars: a heavy hull, oars in banks, the corvus (the boarding bridge with its spike) raised at the bow, a fighting tower; corvus false leaves the bridge off (Rome gave it up after the First Punic War) and raises a second tower at the bow, as the big ships at Actium carried",
  draw(pen, o) {
    const sail = opt(o, 'sail', [false, true]);
    const corvus = opt(o, 'corvus', [true, false]);
    const x0 = 12;
    const x1 = 280;
    if (sail) squareSail(pen, 140, 14, 80, 46, 7);
    hull(pen, { x0, x1, deck: 72, stern: 42, ram: true });
    oars(pen, o, x0 + 36, x1 - 40, 79, 26, 30, 'wood', undefined, 0.4);
    oars(pen, o, x0 + 40, x1 - 46, 86, 24, 24, 'wood', undefined, 0);
    // the tower amidships
    const tw = P();
    tw.rect(110, 52, 22, 22);
    for (let x = 110; x < 132; x += 4.4) tw.rect(x, 48, 2.6, 4.2);
    pen.part(tw, 'wood');
    if (!corvus) {
      // a second, smaller tower at the bow
      const bow = P();
      bow.rect(x1 - 58, 58, 18, 16);
      for (let x = x1 - 58; x < x1 - 40; x += 4.5) bow.rect(x, 54.4, 2.6, 3.8);
      pen.part(bow, 'wood');
    }
    if (corvus) {
      // the corvus: a pole at the bow, the bridge hauled up against it
      const c = P();
      c.rect(x1 - 46, 20, 2, 54);
      poly(c, [x1 - 48, 72, x1 - 30, 24, x1 - 26, 25.5, x1 - 44, 73]);
      poly(c, [x1 - 30, 24, x1 - 24, 18, x1 - 26.6, 25.4]);
      pen.part(c, 'wood');
      const spike = P();
      poly(spike, [x1 - 26.5, 24, x1 - 21, 26, x1 - 26, 27]);
      pen.part(spike, 'metal');
      const ropes = P();
      seg(ropes, x1 - 45, 20, x1 - 28, 24);
      seg(ropes, x1 - 45, 20, x1 - 60, 74);
      pen.line(ropes, { w: 0.3, alpha: 0.7 });
    }
    const sh = P();
    for (let x = x0 + 30; x < x1 - 50; x += 7) sh.rect(x, 68, 5, 6);
    pen.part(sh, 'cloak');
  },
};

const liburnian: KitArt = {
  id: 'liburnian',
  kind: 'ship',
  h: 10,
  aspect: 3.2,
  anchor: [0.5, 1],
  poses: { still: 1, row: 8 },
  options: { sail: [false, true] },
  about: "a liburnian: a light, fast galley with two banks of oars, Agrippa's ship at Actium",
  draw(pen, o) {
    const sail = opt(o, 'sail', [false, true]);
    const x0 = 16;
    const x1 = 300;
    if (sail) squareSail(pen, 160, 14, 60, 40, 6);
    hull(pen, { x0, x1, deck: 80, stern: 54, ram: true });
    oars(pen, o, x0 + 40, x1 - 44, 84, 18, 22, 'wood', undefined, 0.35);
    oars(pen, o, x0 + 36, x1 - 40, 88.5, 20, 20, 'wood', undefined, 0);
  },
};

const merchant: KitArt = {
  id: 'merchant',
  kind: 'ship',
  h: 20,
  aspect: 1.45,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  about: 'a merchant ship, a corbita: a round hull, one great square sail, the small foresail leaning over the bow, a swan-neck sternpost',
  draw(pen, o) {
    const b = o.pose === 'sway' ? Math.sin((o.frame / o.frames) * TAU) * 2 : 0;
    const p = P();
    p.moveTo(18, 74);
    p.quadraticCurveTo(26, 100, 70, 100);
    p.quadraticCurveTo(118, 100, 132, 72);
    p.lineTo(122, 74);
    p.lineTo(30, 74);
    p.closePath();
    // the swan's neck curling back at the stern
    p.moveTo(18, 74);
    p.quadraticCurveTo(10, 60, 16, 52);
    p.quadraticCurveTo(22, 48, 24, 54);
    p.quadraticCurveTo(18, 54, 20, 62);
    p.quadraticCurveTo(22, 70, 28, 74);
    p.closePath();
    pen.part(p, 'wood');
    const hl = P();
    for (let y = 78; y < 98; y += 3.4) seg(hl, 26 + (y - 74) * 0.6, y, 128 - (y - 74) * 0.7, y);
    detail(pen, hl, 3.4, 0.3, 0.5);
    shade(pen, p, [10, 48, 132, 100], 0.12);
    squareSail(pen, 70, 12, 66, 48, 8 + b);
    // the foresail on its leaning mast
    const am = P();
    poly(am, [118, 74, 138, 40, 139.6, 41, 120, 75]);
    pen.part(am, 'wood');
    const fs = P();
    poly(fs, [126, 52, 141, 46, 144 + b * 0.5, 58, 130, 63]);
    pen.part(fs, 'sail');
    const cabin = P();
    cabin.rect(26, 66, 18, 8);
    poly(cabin, [24, 66.5, 35, 61, 46, 66.5]);
    pen.part(cabin, 'wood');
  },
};

const barge: KitArt = {
  id: 'barge',
  kind: 'ship',
  h: 12,
  aspect: 2.8,
  anchor: [0.5, 1],
  poses: { still: 1, row: 8 },
  about: "Cleopatra's barge on the Cydnus, as Plutarch tells it: a gilded stern, purple sails, oars of silver, a canopy of gold over the queen's couch",
  draw(pen, o) {
    const x0 = 14;
    const x1 = 266;
    squareSail(pen, 168, 14, 58, 40, 6, 'imperial-purple');
    const p = P();
    p.moveTo(x0 + 18, 94);
    p.quadraticCurveTo(x0 + 2, 92, x0 + 2, 70);
    // a lotus stern, curling high
    p.quadraticCurveTo(x0 - 4, 40, x0 + 10, 34);
    p.quadraticCurveTo(x0 + 18, 32, x0 + 16, 42);
    p.quadraticCurveTo(x0 + 10, 44, x0 + 12, 56);
    p.quadraticCurveTo(x0 + 14, 74, x0 + 26, 78);
    p.lineTo(x1 - 16, 78);
    p.quadraticCurveTo(x1 - 4, 74, x1, 62);
    p.quadraticCurveTo(x1 + 2, 80, x1 - 18, 94);
    p.closePath();
    pen.part(p, 'gold');
    const band = P();
    band.rect(x0 + 20, 80, x1 - x0 - 40, 4);
    pen.part(band, 'cloth', { pigment: 'imperial-purple' });
    const deco = P();
    for (let x = x0 + 24; x < x1 - 22; x += 5) seg(deco, x, 85, x + 2.5, 90);
    detail(pen, deco, 5, 0.35, 0.6);
    shade(pen, p, [x0, 30, x1, 100], 0.12);
    // the canopy of gold cloth on its posts, the couch under it
    const can = P();
    for (const x of [44, 64, 84, 104]) can.rect(x, 54, 1.4, 24);
    pen.part(can, 'gold');
    const roof = P();
    roof.moveTo(40, 56);
    roof.quadraticCurveTo(74, 46, 108, 56);
    roof.lineTo(108, 58);
    roof.quadraticCurveTo(74, 50, 40, 58);
    roof.closePath();
    pen.part(roof, 'cloth', { pigment: 'gold' });
    const fringe = P();
    for (let x = 42; x < 108; x += 2.4) seg(fringe, x, 57, x, 60);
    detail(pen, fringe, 2.4, 0.3, 0.8);
    const couch = P();
    couch.rect(56, 70, 38, 4);
    couch.rect(56, 66, 6, 4);
    pen.part(couch, 'cloth', { pigment: 'tyrian' });
    oars(pen, o, x0 + 60, x1 - 40, 86, 16, 22, 'metal', 'silver', 0);
  },
};

const galleyOttoman: KitArt = {
  id: 'galley-ottoman',
  kind: 'ship',
  h: 18,
  aspect: 2.5,
  anchor: [0.5, 1],
  poses: { still: 1, row: 8 },
  about: "an Ottoman galley of 1453: a long low hull with one bank of oars, two lateen sails on long slanting yards, a beak at the bow, the stern's canopy and lantern",
  draw(pen, o) {
    const x0 = 14;
    const x1 = 236;
    // lateen sails: long yards slanting down to the bow
    for (const [mx, h] of [
      [150, 62],
      [86, 52],
    ] as const) {
      const m = P();
      m.rect(mx - 0.8, 100 - 14 - h, 1.6, h);
      pen.part(m, 'wood');
      const s = P();
      const top = 100 - 14 - h;
      poly(s, [mx - 40, top - 4, mx + 42, top + h * 0.7, mx + 4, top + h * 0.72]);
      pen.part(s, 'sail');
      const yd = P();
      poly(yd, [mx - 44, top - 6.2, mx + 46, top + h * 0.72, mx + 46, top + h * 0.72 + 1.4, mx - 44, top - 4.8]);
      pen.part(yd, 'wood');
    }
    const p = P();
    p.moveTo(x0 + 10, 94);
    p.quadraticCurveTo(x0, 90, x0 + 2, 74);
    p.lineTo(x0 + 26, 74);
    p.lineTo(x0 + 28, 82);
    p.lineTo(x1 - 22, 82);
    // the beak reaching forward above the water
    p.lineTo(x1 + 2, 78);
    p.lineTo(x1 + 2, 80);
    p.lineTo(x1 - 14, 86);
    p.quadraticCurveTo(x1 - 16, 92, x1 - 30, 94);
    p.closePath();
    pen.part(p, 'wood');
    const rail = P();
    for (let x = x0 + 30; x < x1 - 24; x += 5) seg(rail, x, 82, x, 78);
    seg(rail, x0 + 28, 78, x1 - 22, 78);
    for (let y = 86; y < 93; y += 3) seg(rail, x0 + 10, y, x1 - 22, y);
    detail(pen, rail, 4, 0.35, 0.6);
    shade(pen, p, [x0, 74, x1, 94], 0.15);
    oars(pen, o, x0 + 50, x1 - 40, 87, 22, 24, 'wood', undefined, 0);
    const can = P();
    can.moveTo(x0 + 2, 74);
    can.quadraticCurveTo(x0 + 14, 58, x0 + 28, 74);
    can.closePath();
    can.rect(x0 + 13, 54, 1.4, 6);
    pen.part(can, 'cloak');
    const lan = P();
    lan.rect(x0 + 11.4, 50, 4.6, 5);
    pen.part(lan, 'gold');
    const fl = P();
    poly(fl, [150, 100 - 14 - 62, 150, 100 - 14 - 70, 166, 100 - 14 - 66]);
    pen.part(fl, 'accent');
  },
};

const boat: KitArt = {
  id: 'boat',
  kind: 'ship',
  h: 1.8,
  aspect: 2.6,
  anchor: [0.5, 1],
  poses: { still: 1, row: 8 },
  about: 'a small rowing boat with a pair of oars',
  draw(pen, o) {
    const ph = o.pose === 'row' ? (o.frame / o.frames) * TAU : 1.2;
    const p = P();
    p.moveTo(14, 52);
    p.lineTo(246, 46);
    p.quadraticCurveTo(232, 96, 170, 100);
    p.lineTo(70, 100);
    p.quadraticCurveTo(20, 96, 14, 52);
    p.closePath();
    pen.part(p, 'wood');
    const l = P();
    seg(l, 20, 62, 238, 57);
    seg(l, 30, 76, 228, 72);
    detail(pen, l, 8, 0.6, 0.6);
    shade(pen, p, [14, 46, 246, 100], 0.15);
    const oar = P();
    const sweep = Math.sin(ph);
    const lift = Math.max(0, Math.cos(ph));
    const px = 128;
    const bx = px - 40 + sweep * 34;
    const by = 100 - lift * 14;
    poly(oar, [px, 48, px + 2.4, 49, bx + 2, by - 2, bx - 2, by]);
    poly(oar, [bx - 10, by - 6, bx + 2, by - 2.5, bx - 2, by + 0.5, bx - 12, by - 3]);
    pen.part(oar, 'wood');
  },
};

/* ------------------------------------------------------------------ engines */

const catapult: KitArt = {
  id: 'catapult',
  kind: 'engine',
  h: 3.6,
  aspect: 1.6,
  anchor: [0.5, 1],
  poses: { still: 1, fire: 4 },
  about: 'an onager, the one-armed stone-thrower: a heavy frame, the twisted rope spring, the arm and its sling; fire swings the arm up against the padded beam',
  draw(pen, o) {
    const k = o.pose === 'fire' ? o.frame : 0;
    const f = P();
    f.rect(10, 84, 140, 8);
    f.rect(16, 92, 10, 8);
    f.rect(130, 92, 10, 8);
    poly(f, [96, 84, 104, 40, 110, 40, 104, 84]);
    poly(f, [118, 84, 108, 40, 113, 40, 126, 84]);
    f.rect(100, 38, 16, 7);
    pen.part(f, 'wood');
    const pad = P();
    pad.rect(98, 33, 20, 6);
    pen.part(pad, 'leather');
    const spring = P();
    spring.ellipse(92, 80, 8, 7, 0, 0, TAU);
    pen.part(spring, 'rope');
    // the arm turns about the spring: cocked flat, rising, struck against the pad, settling
    const ang = [0.02, 0.9, 1.75, 1.62][k] ?? 0.02;
    const ctx = pen.ctx;
    ctx.save();
    ctx.translate(92, 80);
    ctx.rotate(ang);
    const arm = P();
    poly(arm, [0, -2.4, -70, -1.4, -70, 1.4, 0, 2.4]);
    pen.part(arm, 'wood');
    // the sling and its stone
    const sl = P();
    if (k === 0) {
      seg(sl, -70, 0, -74, -6);
      seg(sl, -70, 0, -77, -3);
    } else if (k === 1) {
      seg(sl, -70, 0, -80, 8);
    } else {
      seg(sl, -70, 0, -76, 10);
    }
    pen.line(sl, { w: 0.6 });
    if (k <= 1) {
      const st = P();
      circle(st, k === 0 ? -76 : -82, k === 0 ? -5 : 11, 4);
      pen.part(st, 'stone');
    }
    ctx.restore();
    if (k >= 2) {
      // the stone flies off over the top
      const st = P();
      circle(st, k === 2 ? 104 : 140, k === 2 ? 10 : 6, 4);
      pen.part(st, 'stone');
    }
    const wl = P();
    for (const x of [20, 135]) {
      wl.moveTo(x + 6, 94);
      wl.arc(x, 94, 6, 0, TAU);
    }
    detail(pen, wl, 3, 0.5, 0.7);
  },
};

const ballista: KitArt = {
  id: 'ballista',
  kind: 'engine',
  h: 2.4,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1, fire: 4 },
  about: 'a ballista: two arms in twisted sinew springs, a bowstring, a bolt on its slider, all on a stand; fire looses the bolt',
  draw(pen, o) {
    const k = o.pose === 'fire' ? o.frame : 0;
    const p = P();
    poly(p, [56, 100, 70, 58, 80, 58, 94, 100, 88, 100, 75, 64, 62, 100]);
    p.rect(30, 50, 110, 7);
    p.rect(88, 38, 14, 22);
    pen.part(p, 'wood');
    const spring = P();
    spring.rect(90, 34, 4, 30);
    spring.rect(96, 34, 4, 30);
    pen.part(spring, 'rope');
    // the arms spread back when drawn, forward when loosed
    const pull = [1, 1, 0.1, 0.25][k] ?? 1;
    const arms = P();
    const tipX = 96 - 12 - pull * 10;
    poly(arms, [94, 36, tipX, 18, tipX - 2, 20, 92, 40]);
    poly(arms, [94, 62, tipX, 80, tipX - 2, 78, 92, 58]);
    pen.part(arms, 'wood');
    const string = P();
    const sx = k <= 1 ? 40 : 90;
    seg(string, tipX - 1, 19, sx, 50);
    seg(string, tipX - 1, 79, sx, 54);
    pen.line(string, { w: 0.5 });
    const bolt = P();
    const bx = k <= 1 ? 40 : k === 2 ? 96 : 160;
    if (bx < 150) {
      bolt.rect(bx, 50.2, 46, 1.6);
      poly(bolt, [bx + 46, 49.4, bx + 52, 51, bx + 46, 52.6]);
      poly(bolt, [bx, 48.6, bx + 6, 50.2, bx + 6, 51.8, bx, 53.4]);
    }
    pen.part(bolt, 'metal');
  },
};

const siegeTower: KitArt = {
  id: 'siege-tower',
  kind: 'engine',
  h: 22,
  aspect: 0.62,
  anchor: [0.5, 1],
  poses: { still: 1, roll: 4 },
  options: { bridge: ['up', 'down'] },
  about: 'a siege tower: storeys of timber hung with wet hides, on big wheels, a drawbridge at the top (bridge up or down); roll turns the wheels',
  draw(pen, o) {
    const down = opt(o, 'bridge', ['up', 'down']) === 'down';
    const cx = 28;
    const p = P();
    poly(p, [cx - 20, 92, cx - 15, 8, cx + 15, 8, cx + 20, 92]);
    pen.part(p, 'leather');
    const lev = P();
    for (const y of [24, 42, 60, 78]) seg(lev, cx - 20 + (92 - y) * 0.06, y, cx + 20 - (92 - y) * 0.06, y);
    for (let k = -2; k <= 2; k++) seg(lev, cx + k * 7, 9, cx + k * 8.4, 92);
    detail(pen, lev, 4, 0.35, 0.6);
    const holes = P();
    for (const y of [30, 48, 66]) holes.rect(cx - 3, y, 6, 6);
    voids(pen, holes, 0.9);
    shade(pen, p, [cx - 20, 8, cx + 20, 92], 0.12);
    const br = P();
    if (down) poly(br, [cx + 15, 10, cx + 15, 16, cx + 34, 16, cx + 34, 12]);
    else br.rect(cx + 13.5, -4 + 4, 4, 16);
    pen.part(br, 'wood');
    const top = P();
    for (let x = cx - 15; x < cx + 14; x += 5) top.rect(x, 4.5, 3, 4);
    pen.part(top, 'wood');
    // the wheels
    const ph = o.pose === 'roll' ? (o.frame / o.frames) * (Math.PI / 2) : 0;
    const w = P();
    for (const x of [cx - 12, cx + 12]) circle(w, x, 92, 7.6);
    pen.part(w, 'wood');
    const sp = P();
    for (const x of [cx - 12, cx + 12]) for (let k = 0; k < 4; k++) {
      const a = ph + (k * Math.PI) / 4;
      seg(sp, x - Math.cos(a) * 7, 92 - Math.sin(a) * 7, x + Math.cos(a) * 7, 92 + Math.sin(a) * 7);
    }
    pen.line(sp, { w: 0.6, alpha: 0.8 });
  },
};

const ram: KitArt = {
  id: 'ram',
  kind: 'engine',
  h: 4,
  aspect: 1.9,
  anchor: [0.5, 1],
  poses: { still: 1, swing: 4 },
  about: "a battering ram under its roofed shed (the tortoise): the beam hung on ropes, its iron head shaped like a ram's; swing drives it forward",
  draw(pen, o) {
    const sw = (o.pose === 'swing' ? [0, 4, 9, 3][o.frame] ?? 0 : 0) - 8;
    const beam = P();
    beam.rect(20 + sw, 56, 150, 9);
    pen.part(beam, 'wood');
    const head = P();
    head.moveTo(170 + sw, 53);
    head.lineTo(182 + sw, 55);
    head.quadraticCurveTo(190 + sw, 60, 182 + sw, 66);
    head.lineTo(170 + sw, 68);
    head.closePath();
    // the curled horns
    head.moveTo(176 + sw, 54);
    head.quadraticCurveTo(170 + sw, 44, 180 + sw, 46);
    head.quadraticCurveTo(186 + sw, 50, 180 + sw, 56);
    head.closePath();
    pen.part(head, 'metal');
    const shed = P();
    poly(shed, [10, 46, 40, 20, 150, 20, 166, 46]);
    shed.rect(14, 46, 6, 42);
    shed.rect(150, 46, 6, 42);
    shed.rect(82, 46, 6, 42);
    pen.part(shed, 'leather');
    const hl = P();
    for (let x = 40; x < 150; x += 8) seg(hl, x, 21, x - 4, 45);
    detail(pen, hl, 8, 0.4, 0.6);
    shade(pen, shed, [10, 20, 166, 88], 0.12);
    const ropes = P();
    seg(ropes, 60, 46, 60 + sw, 56);
    seg(ropes, 120, 46, 120 + sw, 56);
    pen.line(ropes, { w: 0.6 });
    const wh = P();
    for (const x of [28, 88, 146]) circle(wh, x, 91, 9);
    pen.part(wh, 'wood');
  },
};

const bombard: KitArt = {
  id: 'bombard',
  kind: 'engine',
  h: 4,
  aspect: 3.4,
  anchor: [0.5, 1],
  poses: { still: 1, fire: 4 },
  about: "Orban's great bronze gun before Constantinople, 1453: a barrel eight metres long on its timber bed; fire flashes from the muzzle and smoke rolls out",
  draw(pen, o) {
    const k = o.pose === 'fire' ? o.frame : 0;
    const bed = P();
    poly(bed, [20, 100, 24, 84, 236, 84, 240, 100]);
    pen.part(bed, 'wood');
    const bl = P();
    for (let x = 36; x < 230; x += 16) seg(bl, x, 84, x, 100);
    detail(pen, bl, 6, 0.4, 0.6);
    const g = P();
    g.moveTo(30, 66);
    g.lineTo(84, 64);
    g.lineTo(90, 58);
    g.lineTo(246, 56);
    g.lineTo(250, 60);
    g.lineTo(250, 82);
    g.lineTo(246, 86);
    g.lineTo(90, 84);
    g.lineTo(84, 80);
    g.lineTo(30, 80);
    g.closePath();
    pen.part(g, 'metal', { pigment: 'bronze' });
    const rings = P();
    for (const x of [90, 120, 160, 200, 238]) seg(rings, x, 57, x, 85);
    detail(pen, rings, 8, 0.8, 0.8);
    const muzzle = P();
    muzzle.ellipse(250, 71, 3, 11, 0, 0, TAU);
    pen.part(muzzle, 'dark');
    const sh = P();
    sh.rect(30, 74, 220, 12);
    pen.ctx.save();
    pen.ctx.clip(g);
    shade(pen, sh, [30, 56, 250, 86], 0.3);
    pen.ctx.restore();
    if (k >= 1) {
      // smoke, rolling out and up
      const sm = P();
      const n = k === 1 ? 3 : k === 2 ? 6 : 9;
      const r = rng(o.seed, 60 + k);
      for (let i = 0; i < n; i++) {
        const t = i / Math.max(1, n - 1);
        circle(sm, 256 + t * (30 + k * 5), 70 - t * (26 + k * 6) + r() * 4, 5 + t * (4 + k * 2) + r() * 2);
      }
      pen.part(sm, 'dark', { pigment: 'smoke', alpha: k === 3 ? 0.7 : 0.9 });
    }
    if (k === 1 || k === 2) {
      flame(pen, 262, 80, 18, k === 1 ? 26 : 16, k / 4);
      glow(pen, 262, 70, k === 1 ? 50 : 30, 0.8);
    }
  },
};

export const SHIPS: readonly KitArt[] = [trireme, quinquereme, liburnian, merchant, barge, galleyOttoman, boat];
export const ENGINES: readonly KitArt[] = [catapult, ballista, siegeTower, ram, bombard];
