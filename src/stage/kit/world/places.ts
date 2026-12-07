import type { KitArt, Pen } from '../types';
import { P, TAU, arch, blob, boxed, circle, detail, ell, glow, lightThrough, opt, poly, porch, rng, seg, shade, voids } from './g';
import { strip } from '../figures/geom';
import { column, entablature } from './orders';
import { ashlar, merlons, roundShade } from './rome';
import { crane, cypress, mast, pine, rooflineStatues, statueOf } from './skyline';

/**
 * houses, camps, bridges and the wonders beyond Rome: Egypt, Persia, Babylon, Constantinople.
 */

function tiles(pen: Pen, x0: number, x1: number, y0: number, y1: number, gap = 2.2): void {
  const t = P();
  for (let x = x0 + gap / 2; x < x1; x += gap) seg(t, x, y0 + 0.3, x, y1 - 0.2);
  detail(pen, t, gap, 0.28, 0.55);
}

/** a pitched roof seen from the long side: a band of tiles under the ridge */
function roof(pen: Pen, x0: number, x1: number, ridge: number, eave: number, hip = 0): void {
  const r = P();
  poly(r, [x0 - 1, eave, x0 + hip, ridge, x1 - hip, ridge, x1 + 1, eave]);
  pen.part(r, 'earth');
  tiles(pen, x0, x1, ridge, eave);
  const s = P();
  s.rect(x0 - 1, eave - (eave - ridge) * 0.25, x1 - x0 + 2, (eave - ridge) * 0.25);
  shade(pen, s, [x0, ridge, x1, eave], 0.12);
}

function windows(pen: Pen, xs: readonly number[], y: number, w: number, h: number, arched = false): void {
  const p = P();
  for (const x of xs) {
    if (arched) arch(p, x - w / 2, w, y + w / 2, y + h);
    else p.rect(x - w / 2, y, w, h);
  }
  voids(pen, p, 0.9);
}

const palace: KitArt = {
  id: 'palace',
  kind: 'building',
  h: 32,
  aspect: 2.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'an imperial palace on its height: arched substructures, a long colonnaded front, halls with tiled roofs',
  draw(pen, o) {
    const W = 220;
    // umbrella pines in the gardens behind, over the roofs: the Palatine's skyline
    pine(pen, 17, 64, 60, 1);
    pine(pen, 203, 64, 56, -1);
    const sub = P();
    sub.rect(6, 62, W - 12, 38);
    pen.part(sub, 'earth');
    const sa = P();
    for (let i = 0; i < 12; i++) arch(sa, 12 + i * 17.3, 9, 76, 100);
    voids(pen, sa, 0.92);
    const sl = P();
    for (let y = 65; y < 100; y += 2) seg(sl, 6, y, W - 6, y);
    detail(pen, sl, 2, 0.22, 0.35);
    // the hall block and the colonnade along the front
    const hall = P();
    hall.rect(30, 22, W - 60, 40);
    pen.part(hall, 'marble');
    windows(pen, [50, 74, 98, 122, 146, 170], 28, 6, 10, true);
    roof(pen, 28, W - 28, 8, 22.5, 10);
    const pr = P();
    pr.rect(10, 40, W - 20, 22);
    porch(pen, pr);
    const axes: number[] = [];
    for (let i = 0; i < 20; i++) axes.push(13 + i * ((W - 26) / 19));
    for (const ax of axes) column(pen, { x: ax, foot: 62, top: 41, d: 2.3, order: 'corinthian', light: o.light });
    entablature(pen, { x0: 10, x1: W - 10, y: 41.2, h: 4.4, order: 'corinthian' });
    const bal = P();
    bal.rect(8, 60, W - 16, 2.6);
    pen.part(bal, 'marble');
    // the hall's pediment over its middle, a figure on its peak; statues at the colonnade's ends;
    // a belvedere tower with an open loggia
    const ped = P();
    ped.rect(W / 2 - 26, 20, 52, 3);
    ped.moveTo(W / 2 - 27, 20.4);
    ped.lineTo(W / 2, 7.5);
    ped.lineTo(W / 2 + 27, 20.4);
    ped.closePath();
    pen.part(ped, 'marble');
    const pl = P();
    poly(pl, [W / 2 - 21, 19, W / 2, 9.6, W / 2 + 21, 19], true);
    pen.line(pl, { w: 0.35, alpha: 0.6 });
    rooflineStatues(pen, [W / 2], 7.6, 8, o);
    rooflineStatues(pen, [14, 22, W - 22, W - 14], 36.8, 8, o);
    const tw = P();
    tw.rect(38, 4, 18, 19);
    poly(tw, [36.5, 4.4, 47, -0.2 + 0.5, 57.5, 4.4]);
    pen.part(tw, 'marble');
    const twl = P();
    for (const x of [40.5, 47, 53.5]) arch(twl, x - 2.2, 4.4, 9.4, 16);
    voids(pen, twl, pen.paint.mode === 'silhouette' ? 0.45 : 0.9);
    // a domed hall to one side
    const dx = W * 0.72;
    const d = P();
    d.moveTo(dx - 16, 22.5);
    d.arc(dx, 22.5, 16, Math.PI, TAU);
    d.closePath();
    pen.part(d, 'metal');
    const dsh = P();
    dsh.rect(o.light > 0 ? dx - 16 : dx + 4, 6, 12, 17);
    pen.ctx.save();
    pen.ctx.clip(d);
    shade(pen, dsh, [dx - 16, 6, dx + 16, 23], 0.25);
    pen.ctx.restore();
    if (pen.paint.mode === 'silhouette') {
      // in one colour the long front is a wall: let light between the columns and under the
      // arches of the substructure, as the basilica's arcades do, so the colonnade reads
      const cut = P();
      for (let i = 0; i < axes.length - 1; i++) cut.rect(axes[i] + 2.2, 47, axes[i + 1] - axes[i] - 4.4, 12.4);
      for (let i = 0; i < 12; i++) arch(cut, 12 + i * 17.3 + 1.6, 5.8, 80, 97);
      lightThrough(pen, cut, 0.55);
    }
  },
};

const villa: KitArt = {
  id: 'villa',
  kind: 'building',
  h: 13,
  aspect: 2.3,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a country villa: a porticoed front on a terrace, tiled roofs at two heights, a tower room for the view',
  draw(pen, o) {
    const W = 230;
    const ter = P();
    ter.rect(4, 86, W - 8, 14);
    pen.part(ter, 'stone');
    ashlar(pen, 4, W - 4, 86, 100, 3.5, 9, 0.4);
    const main = P();
    main.rect(30, 46, 140, 40);
    main.rect(166, 32, 44, 54);
    main.rect(118, 18, 30, 28);
    pen.part(main, 'cloth');
    windows(pen, [186, 198], 42, 5, 8);
    windows(pen, [126, 140], 26, 4.5, 8, true);
    windows(pen, [178, 196], 62, 6, 12);
    roof(pen, 28, 172, 34, 46.5, 6);
    roof(pen, 164, 212, 22, 32.5, 4);
    roof(pen, 116, 150, 8, 18.5, 5);
    const pr = P();
    pr.rect(36, 56, 124, 30);
    porch(pen, pr);
    for (let i = 0; i < 10; i++) column(pen, { x: 38 + i * 13.3, foot: 86, top: 57, d: 3, order: 'tuscan', light: o.light });
    const ar = P();
    ar.rect(34, 53, 130, 4);
    pen.part(ar, 'cloth');
    const door = P();
    door.rect(91, 66, 10, 20);
    pen.part(door, 'wood');
    const s = P();
    s.rect(o.light > 0 ? 166 : 200, 32, 10, 54);
    shade(pen, s, [166, 32, 210, 86], 0.2);
  },
};

const insula: KitArt = {
  id: 'insula',
  kind: 'building',
  h: 20,
  aspect: 1.0,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'an apartment block of five storeys: shops at the street, a wooden balcony, windows growing smaller toward the cheap rooms at the top',
  draw(pen, o) {
    const b = P();
    b.rect(8, 12, 84, 88);
    pen.part(b, 'earth');
    const br = P();
    for (let y = 14; y < 100; y += 1.8) seg(br, 8, y, 92, y);
    detail(pen, br, 1.8, 0.2, 0.3);
    roof(pen, 6, 94, 4, 12.5, 3);
    // shops: wide openings with timber lintels
    const sh = P();
    for (const x of [11, 39, 67]) sh.rect(x, 80, 22, 20);
    voids(pen, sh, 0.9);
    const lin = P();
    for (const x of [11, 39, 67]) lin.rect(x - 0.6, 78.5, 23.2, 2);
    pen.part(lin, 'wood');
    const floors = [62, 46, 32, 20];
    floors.forEach((y, k) => {
      const w = 7 - k;
      const h = 9 - k * 1.2;
      windows(pen, [20, 38, 56, 74, 88 - 2].map((x) => x - 2), y, w, h);
      const sill = P();
      sill.rect(8, y + h + 1.2, 84, 0.8);
      pen.line(sill, { w: 0.3, alpha: 0.5 });
    });
    // a wooden balcony along the first floor
    const bal = P();
    bal.rect(6, 72, 88, 2.2);
    for (let x = 8; x < 92; x += 3.5) bal.rect(x, 66.5, 0.7, 5.6);
    bal.rect(6, 66, 88, 1.2);
    pen.part(bal, 'wood');
    const s = P();
    s.rect(o.light > 0 ? 8 : 70, 12, 22, 88);
    shade(pen, s, [8, 12, 92, 100], 0.12);
  },
};

const houseGreek: KitArt = {
  id: 'house-greek',
  kind: 'building',
  h: 7,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a Greek house: whitewashed walls round a courtyard, a low tiled roof, one door to the street, a small high window',
  draw(pen, o) {
    const w = P();
    w.rect(14, 38, 92, 62);
    w.rect(100, 56, 42, 44);
    pen.part(w, 'pale');
    roof(pen, 12, 108, 22, 38.5, 4);
    const cw = P();
    cw.rect(100, 54, 42, 3);
    pen.part(cw, 'earth');
    const d = P();
    d.rect(46, 66, 14, 34);
    pen.part(d, 'wood');
    windows(pen, [80], 48, 6, 6);
    // the courtyard's tree shows over the wall
    const t = P();
    blob(t, [112, 56, 108, 44, 116, 36, 126, 34, 136, 40, 138, 50, 132, 56]);
    t.rect(122, 50, 2.4, 6);
    pen.part(t, 'plant');
    const s = P();
    s.rect(o.light > 0 ? 14 : 84, 38, 22, 62);
    shade(pen, s, [14, 38, 106, 100], 0.12);
  },
};

/* ------------------------------------------------------------------ the army's shelter */

const tent: KitArt = {
  id: 'tent',
  kind: 'building',
  h: 4.5,
  aspect: 1.6,
  anchor: [0.5, 1],
  poses: { still: 1, flap: 4 },
  options: { kind: ['plain', 'command'] },
  about: "a leather tent for eight men (plain) or the general's tent with its awning and standards (command); flap stirs its door",
  draw(pen, o) {
    const command = opt(o, 'kind', ['plain', 'command']) === 'command';
    const f = o.pose === 'flap' ? Math.sin((o.frame / o.frames) * TAU) : 0;
    const cx = 80;
    if (!command) {
      // about two metres high: the ridge at 55 units
      const t = P();
      poly(t, [cx - 46, 100, cx - 40, 58, cx - 30, 55, cx + 30, 55, cx + 40, 58, cx + 46, 100]);
      pen.part(t, 'leather');
      const seams = P();
      for (let k = -2; k <= 2; k++) seg(seams, cx + k * 14, 55.5, cx + k * 17, 100);
      detail(pen, seams, 6, 0.3, 0.6);
      const door = P();
      poly(door, [cx - 8, 100, cx, 66, cx + 8 + f * 2, 100]);
      voids(pen, door, 0.9);
      const flap = P();
      poly(flap, [cx, 66, cx + 8 + f * 2, 100, cx + 15 + f * 4, 98]);
      pen.part(flap, 'leather');
      const ropes = P();
      seg(ropes, cx - 40, 58, cx - 56, 100);
      seg(ropes, cx + 40, 58, cx + 56, 100);
      pen.line(ropes, { w: 0.4 });
      const s = P();
      poly(s, [cx - 46, 100, cx - 40, 58, cx - 22, 56, cx - 26, 100]);
      if (o.light < 0) poly(s, [cx + 46, 100, cx + 40, 58, cx + 22, 56, cx + 26, 100]);
      shade(pen, s, [cx - 46, 55, cx + 46, 100], 0.15);
      return;
    }
    const t = P();
    poly(t, [cx - 60, 100, cx - 56, 40, cx - 20, 18, cx + 20, 18, cx + 56, 40, cx + 60, 100]);
    pen.part(t, 'cloth');
    const band = P();
    poly(band, [cx - 57, 44, cx - 56, 40, cx - 20, 18, cx + 20, 18, cx + 56, 40, cx + 57, 44, cx + 20, 22, cx - 20, 22]);
    pen.part(band, 'cloak');
    // the awning on poles before the door
    const aw = P();
    poly(aw, [cx - 34, 50, cx + 34, 50, cx + 38 + f * 1.5, 58, cx - 38 + f * 1.5, 58]);
    pen.part(aw, 'cloak');
    const poles = P();
    poles.rect(cx - 37, 56, 1.4, 44);
    poles.rect(cx + 35.6, 56, 1.4, 44);
    pen.part(poles, 'wood');
    const door = P();
    door.rect(cx - 12, 60, 24, 40);
    voids(pen, door, 0.92);
    const flap = P();
    poly(flap, [cx - 12, 60, cx - 4 + f * 3, 60, cx - 12, 100]);
    pen.part(flap, 'cloth');
    const fringe = P();
    for (let x = cx - 37; x < cx + 37; x += 2.4) seg(fringe, x, 58, x + f * 0.4, 61);
    detail(pen, fringe, 2.4, 0.3, 0.8);
    const s = P();
    s.rect(o.light > 0 ? cx - 60 : cx + 30, 18, 30, 82);
    pen.ctx.save();
    pen.ctx.clip(t);
    shade(pen, s, [cx - 60, 18, cx + 60, 100], 0.15);
    pen.ctx.restore();
    // a finial on the ridge
    const fin = P();
    circle(fin, cx, 15, 2.6);
    fin.rect(cx - 0.5, 15, 1, 4);
    pen.part(fin, 'gold');
  },
};

const camp: KitArt = {
  id: 'camp',
  kind: 'building',
  h: 6,
  aspect: 4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "a marching camp's side: the ditch's bank of earth, a palisade of stakes, tents in rows beyond and a gate tower. tiles side to side",
  draw(pen, o) {
    const W = 400;
    const r = rng(o.seed, 5);
    // tents beyond, in rows, their ridges over the palisade
    const tents = P();
    for (let row = 0; row < 2; row++) {
      for (let x = (row ? 14 : 2) + r() * 3; x < W - 20; x += 30 + r() * 4) {
        const y = row ? 44 : 50;
        poly(tents, [x, y + 14, x + 3, y, x + 20, y, x + 23, y + 14]);
      }
    }
    pen.part(tents, 'leather');
    shade(pen, tents, [0, 40, W, 70], 0.2);
    // the bank and the stakes
    const bank = P();
    poly(bank, [0, 100, 0, 76, W, 76, W, 100]);
    pen.part(bank, 'earth');
    const stakes = P();
    for (let x = 0.4; x < W; x += 2.2) {
      const h = 18 + ((x * 7.3) % 3);
      poly(stakes, [x, 77, x, 77 - h + 2, x + 0.8, 77 - h, x + 1.6, 77 - h + 2, x + 1.6, 77]);
    }
    pen.part(stakes, 'wood');
    const rail = P();
    seg(rail, 0, 64, W, 64);
    seg(rail, 0, 70, W, 70);
    pen.line(rail, { w: 0.5, alpha: 0.8 });
    const sod = P();
    for (let y = 80; y < 100; y += 4) seg(sod, 0, y, W, y);
    for (let x = 6; x < W; x += 12) seg(sod, x, 76, x, 100);
    detail(pen, sod, 4, 0.25, 0.4);
    // a timber gate tower
    const gx = W * 0.55;
    const t = P();
    t.rect(gx - 12, 26, 24, 50);
    poly(t, [gx - 15, 28, gx, 16, gx + 15, 28]);
    pen.part(t, 'wood');
    const gp = P();
    gp.rect(gx - 7, 54, 14, 22);
    gp.rect(gx - 8, 32, 16, 7);
    voids(pen, gp, 0.9);
    const tl = P();
    for (let y = 30; y < 76; y += 3) seg(tl, gx - 12, y, gx + 12, y);
    detail(pen, tl, 3, 0.25, 0.4);
  },
};

const BRIDGES = ['stone', 'danube', 'pontoon'] as const;

const bridge: KitArt = {
  id: 'bridge',
  kind: 'building',
  h: 16,
  aspect: 4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { kind: BRIDGES },
  about: "a bridge over water, its feet in the river: stone arches like the Milvian, Trajan's timber arches on stone piers over the Danube, or boats under a plank road (pontoon)",
  draw(pen, o) {
    const kind = opt(o, 'kind', BRIDGES);
    const W = 400;
    if (kind === 'pontoon') {
      const boats = P();
      for (let x = 6; x < W; x += 26) {
        boats.moveTo(x, 84);
        boats.lineTo(x + 20, 84);
        boats.quadraticCurveTo(x + 19, 98, x + 10, 100);
        boats.quadraticCurveTo(x + 1, 98, x, 84);
        boats.closePath();
      }
      pen.part(boats, 'wood');
      const deck = P();
      deck.rect(0, 78, W, 6);
      for (let x = 2; x < W; x += 13) deck.rect(x, 70, 1.2, 8);
      deck.rect(0, 70, W, 1.2);
      pen.part(deck, 'wood');
      const pl = P();
      for (let x = 0; x < W; x += 3) seg(pl, x, 78.5, x, 83.5);
      detail(pen, pl, 3, 0.25, 0.5);
      const ropes = P();
      for (let x = 16; x < W; x += 26) seg(ropes, x, 90, x + 8, 100);
      pen.line(ropes, { w: 0.35, alpha: 0.7 });
      return;
    }
    const deckY = kind === 'stone' ? 30 : 22;
    const b = P();
    b.rect(0, deckY, W, 100 - deckY);
    const n = kind === 'stone' ? 5 : 4;
    const bw = W / n;
    const op = P();
    for (let i = 0; i < n; i++) {
      const pierW = kind === 'stone' ? bw * 0.26 : bw * 0.3;
      const x = i * bw + pierW / 2;
      const w = bw - pierW;
      if (kind === 'stone') {
        arch(b, x, w, 100 - w * 0.12, 100.5, true);
      } else {
        // the timber arches span between the piers
        b.moveTo(x, 100.5);
        b.lineTo(x + w, 100.5);
        b.lineTo(x + w, deckY + 14);
        b.lineTo(x, deckY + 14);
        b.closePath();
      }
      if (kind === 'stone') arch(op, x, w, 100 - w * 0.12, 100.5);
    }
    pen.part(b, 'stone');
    if (kind === 'stone') {
      const vs = P();
      for (let i = 0; i < n; i++) {
        const pierW = bw * 0.26;
        const x = i * bw + pierW / 2;
        const w = bw - pierW;
        const cx = x + w / 2;
        const cy = 100 - w * 0.12;
        for (let v = 0; v <= 12; v++) {
          const a = Math.PI + (v / 12) * Math.PI;
          seg(vs, cx + Math.cos(a) * w * 0.5, cy + Math.sin(a) * w * 0.5, cx + Math.cos(a) * w * 0.6, cy + Math.sin(a) * w * 0.6);
        }
        // a flood opening over each pier
        arch(vs, i * bw - 3, 6, deckY + 26, deckY + 36);
      }
      detail(pen, vs, 3, 0.3, 0.7);
      const par = P();
      par.rect(0, deckY - 6, W, 6);
      pen.part(par, 'stone');
      ashlar(pen, 0, W, deckY - 6, 100, 4, 10, 0.35);
    } else {
      const ar = P();
      const tl = P();
      for (let i = 0; i < n; i++) {
        const pierW = bw * 0.3;
        const x = i * bw + pierW / 2;
        const w = bw - pierW;
        for (const k of [0, 1, 2]) {
          const yy = deckY + 14 + k * 5;
          ar.moveTo(x, yy + 30);
          ar.quadraticCurveTo(x + w / 2, yy - 6, x + w, yy + 30);
          ar.lineTo(x + w, yy + 33);
          ar.quadraticCurveTo(x + w / 2, yy - 2, x, yy + 33);
          ar.closePath();
        }
        for (let s = 1; s < 10; s++) seg(tl, x + (w * s) / 10, deckY + 14, x + (w * s) / 10, deckY + 30 + Math.abs(s - 5) * 2);
      }
      pen.part(ar, 'wood');
      detail(pen, tl, 4, 0.35, 0.7);
      const deck = P();
      deck.rect(0, deckY - 4, W, 18);
      for (let x = 0; x < W; x += 6) deck.rect(x, deckY - 10, 1, 6);
      deck.rect(0, deckY - 10, W, 1.2);
      pen.part(deck, 'wood');
      const x2 = P();
      for (let x = 0; x < W; x += 12) {
        seg(x2, x, deckY - 4, x + 12, deckY + 14);
        seg(x2, x + 12, deckY - 4, x, deckY + 14);
      }
      detail(pen, x2, 6, 0.3, 0.6);
      ashlar(pen, 0, W, deckY + 30, 100, 4, 10, 0.3);
    }
    const s = P();
    for (let i = 0; i <= n; i++) s.rect(i * bw - bw * 0.13 + (o.light > 0 ? 0 : bw * 0.13), deckY, bw * 0.13, 100 - deckY);
    shade(pen, s, [0, deckY, W, 100], 0.15);
  },
};

/* ------------------------------------------------------------------ Egypt */

const pyramid: KitArt = {
  id: 'pyramid',
  kind: 'building',
  h: 150,
  aspect: 2.1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { casing: [true, false] },
  about: 'the Great Pyramid seen corner-on, two faces, one in shade; in Roman times its white casing was still on it (casing false shows the steps of the core)',
  draw(pen, o) {
    const casing = opt(o, 'casing', [true, false]);
    const W = 210;
    const ax = W * 0.47;
    const top = 3;
    const fx = W * 0.56;
    const lit = P();
    const dark = P();
    poly(lit, [3, 100, ax, top, fx, 100]);
    poly(dark, [fx, 100, ax, top, W - 3, 100]);
    pen.part(lit, 'stone');
    pen.part(dark, 'stone');
    shade(pen, o.light > 0 ? lit : dark, o.light > 0 ? [3, top, fx, 100] : [fx, top, W - 3, 100], 0.4);
    const L = P();
    const rows = casing ? 0 : 40;
    for (let k = 1; k < rows; k++) {
      const y = top + ((100 - top) * k) / rows;
      const t = (y - top) / (100 - top);
      seg(L, ax + (3 - ax) * t, y, ax + (fx - ax) * t, y);
      seg(L, ax + (fx - ax) * t, y, ax + (W - 3 - ax) * t, y);
    }
    seg(L, ax, top, fx, 100);
    detail(pen, L, (100 - top) / 40, 0.3, 0.6);
    if (casing) {
      // the capstone, gilded
      const c = P();
      poly(c, [ax - 2.2, top + 4.6, ax, top, ax + 0.9, top + 4.6]);
      pen.part(c, 'gold');
    }
  },
};

const obelisk: KitArt = {
  id: 'obelisk',
  kind: 'building',
  h: 32,
  aspect: 0.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'an obelisk on its pedestal: one stone, a column of hieroglyphs down each face, a gilded pyramidion',
  draw(pen, o) {
    const cx = 10;
    const b = P();
    b.rect(cx - 6.5, 88, 13, 12);
    b.rect(cx - 7.5, 86, 15, 2.4);
    pen.part(b, 'marble');
    const s = P();
    poly(s, [cx - 4, 86, cx - 2.6, 7, cx + 2.6, 7, cx + 4, 86]);
    pen.part(s, 'stone');
    const top = P();
    poly(top, [cx - 2.6, 7.2, cx, 1.2, cx + 2.6, 7.2]);
    pen.part(top, 'gold');
    const h = P();
    for (let y = 11; y < 82; y += 2.2) {
      seg(h, cx - 0.9, y, cx + 0.9, y);
      if ((y * 3) % 2 < 1) seg(h, cx, y + 0.4, cx, y + 1.5);
    }
    detail(pen, h, 1.1, 0.3, 0.7);
    const sh = P();
    poly(sh, o.light > 0 ? [cx - 4, 86, cx - 2.6, 7, cx - 0.9, 7, cx - 1.4, 86] : [cx + 4, 86, cx + 2.6, 7, cx + 0.9, 7, cx + 1.4, 86]);
    shade(pen, sh, [cx - 4, 7, cx + 4, 86], 0.25);
  },
};

const pharos: KitArt = {
  id: 'pharos',
  kind: 'building',
  h: 110,
  aspect: 0.5,
  anchor: [0.5, 1],
  poses: { still: 1, burn: 4 },
  about: 'the lighthouse of Alexandria: a square tower, an octagon, a round lantern with its fire and a statue on top, on its walled island base',
  draw(pen, o) {
    const cx = 25;
    const f = o.frame / Math.max(1, o.frames);
    const base = P();
    base.rect(2, 90, 46, 10);
    merlons(base, 2, 48, 90, 1.6, 1.6);
    pen.part(base, 'stone');
    // the square tower, tapering, with windows up it
    const t1 = P();
    poly(t1, [cx - 15, 90, cx - 12, 40, cx + 12, 40, cx + 15, 90]);
    pen.part(t1, 'marble');
    const w = P();
    for (let y = 46; y < 86; y += 6) {
      w.rect(cx - 5.5, y, 1.4, 3);
      w.rect(cx + 4.1, y, 1.4, 3);
      w.rect(cx - 0.7, y + 2, 1.4, 3);
    }
    voids(pen, w, 0.85);
    const cor = P();
    cor.rect(cx - 13.5, 38, 27, 2.6);
    merlons(cor, cx - 13.5, cx + 13.5, 38, 1.4, 1.3);
    // tritons blowing conches at the corners
    for (const sx of [-1, 1]) {
      const x = cx + sx * 12;
      cor.moveTo(x - 1, 38);
      cor.lineTo(x - 0.8, 34);
      cor.arc(x, 33.4, 0.9, Math.PI, TAU * 1.5);
      cor.lineTo(x + 1, 38);
      cor.closePath();
      seg(cor, x, 34.5, x + sx * 2.2, 32.2);
    }
    pen.part(cor, 'marble');
    // the octagon
    const t2 = P();
    poly(t2, [cx - 8, 38, cx - 7, 18, cx + 7, 18, cx + 8, 38]);
    pen.part(t2, 'marble');
    const l2 = P();
    seg(l2, cx - 2.6, 38, cx - 2.3, 18);
    seg(l2, cx + 2.6, 38, cx + 2.3, 18);
    pen.line(l2, { w: 0.3, alpha: 0.6 });
    const c2 = P();
    c2.rect(cx - 8.4, 16.8, 16.8, 1.6);
    pen.part(c2, 'marble');
    // the round lantern, open, the fire inside
    const t3 = P();
    t3.rect(cx - 4.6, 9, 9.2, 8);
    pen.part(t3, 'marble');
    const op = P();
    for (const x of [cx - 3.2, cx - 0.6, cx + 2]) op.rect(x, 10, 1.4, 5.5);
    voids(pen, op, 0.6);
    const fire = P();
    const fl = 1 + Math.sin(f * TAU) * 0.15;
    fire.moveTo(cx - 3, 15.5);
    fire.quadraticCurveTo(cx - 2.6, 11 - fl, cx - 0.4 + Math.sin(f * TAU * 2) * 0.4, 9.6 - fl * 2);
    fire.quadraticCurveTo(cx + 0.4, 11.5, cx + 1.2, 10 - fl);
    fire.quadraticCurveTo(cx + 2.8, 12, cx + 3, 15.5);
    fire.closePath();
    pen.part(fire, 'fire');
    glow(pen, cx, 12.5, 9 + Math.sin(f * TAU) * 1.2, 0.55);
    glow(pen, cx, 12.5, 3.5, 0.8);
    const dome = P();
    dome.moveTo(cx - 4.8, 9.2);
    dome.quadraticCurveTo(cx, 5.2, cx + 4.8, 9.2);
    dome.closePath();
    pen.part(dome, 'metal', { pigment: 'bronze' });
    // Zeus the saviour on top, bearded, his sceptre in his hand, cast in bronze
    statueOf(pen, 'philosopher', { x: cx, y: 6.6, h: 7.6, pose: 'stand', seed: 2 }, o, 'metal', 'bronze');
    const s = P();
    poly(s, o.light > 0 ? [cx - 15, 90, cx - 12, 40, cx - 5, 40, cx - 6, 90] : [cx + 15, 90, cx + 12, 40, cx + 5, 40, cx + 6, 90]);
    shade(pen, s, [cx - 15, 40, cx + 15, 90], 0.25);
    const s2 = P();
    poly(s2, o.light > 0 ? [cx - 8, 38, cx - 7, 18, cx - 2.3, 18, cx - 2.6, 38] : [cx + 8, 38, cx + 7, 18, cx + 2.3, 18, cx + 2.6, 38]);
    shade(pen, s2, [cx - 8, 18, cx + 8, 38], 0.25);
    ashlar(pen, cx - 14, cx + 14, 41, 90, 3, 7, 0.3);
  },
};

const egyptianPalace: KitArt = {
  id: 'egyptian-palace',
  kind: 'building',
  h: 24,
  aspect: 1.7,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'an Egyptian pylon gateway: two sloping towers with flagstaffs, the winged sun over the door, a hall of papyrus columns behind',
  draw(pen, o) {
    const cx = 85;
    // the hall of papyrus columns behind
    const hall = P();
    hall.rect(cx - 70, 40, 140, 60);
    porch(pen, hall);
    for (let i = 0; i < 8; i++) {
      const x = cx - 63 + i * 18;
      if (Math.abs(x - cx) < 28) continue;
      const c = P();
      poly(c, [x - 3.4, 100, x - 2.8, 52, x - 5, 47, x - 5.2, 44, x + 5.2, 44, x + 5, 47, x + 2.8, 52, x + 3.4, 100]);
      pen.part(c, 'stone');
      const b = P();
      for (let y = 56; y < 98; y += 8) seg(b, x - 3, y, x + 3, y);
      detail(pen, b, 4, 0.3, 0.6);
    }
    const ab = P();
    ab.rect(cx - 72, 36, 144, 8);
    pen.part(ab, 'stone');
    // two towers with battered sides and the gorge cornice
    for (const sx of [-1, 1]) {
      const x0 = cx + sx * 9;
      const x1 = cx + sx * 46;
      const t = P();
      poly(t, [x0, 100, x0 + sx * 1.5, 14, x1 - sx * 4, 14, x1, 100]);
      pen.part(t, 'stone');
      const g = P();
      poly(g, [x0 + sx * 1.2, 14, x0 + sx * 0.6, 8, x1 - sx * 3, 8, x1 - sx * 4.4, 14]);
      pen.part(g, 'stone');
      const gl = P();
      for (let x = Math.min(x0, x1) + 2; x < Math.max(x0, x1) - 2; x += 1.6) seg(gl, x, 8.6, x, 13);
      detail(pen, gl, 1.6, 0.25, 0.6);
      // flagstaffs in their niches, pennants out
      const fs = P();
      for (const k of [0.3, 0.7]) {
        const fx = x0 + (x1 - x0) * k;
        fs.rect(fx - 0.6, 0.5, 1.2, 99);
        poly(fs, [fx, 2, fx + 7, 3.4, fx, 5]);
      }
      pen.part(fs, 'wood');
      // a pharaoh smiting, as on every pylon, in lines
      const rel = P();
      const rx = x0 + (x1 - x0) * 0.5;
      rel.moveTo(rx - 4, 80);
      rel.lineTo(rx - 3, 58);
      rel.lineTo(rx + 2, 56);
      rel.lineTo(rx + 7, 50);
      rel.moveTo(rx - 1, 56);
      rel.arc(rx - 1, 53, 3, Math.PI / 2, Math.PI * 2.5);
      rel.moveTo(rx + 4, 80);
      rel.lineTo(rx + 1, 64);
      detail(pen, rel, 3, 0.45, 0.8);
      const sh = P();
      poly(sh, [x1, 100, x1 - sx * 4, 14, x1 - sx * 12, 14, x1 - sx * 9, 100]);
      if ((sx > 0) === o.light > 0) shade(pen, sh, [cx - 46, 14, cx + 46, 100], 0.0);
      else shade(pen, sh, [cx - 46, 14, cx + 46, 100], 0.22);
    }
    // the gate between and the winged sun over it
    const gt = P();
    gt.rect(cx - 9, 30, 18, 70);
    pen.part(gt, 'stone');
    const door = P();
    door.rect(cx - 5, 56, 10, 44);
    voids(pen, door, 0.95);
    const sun = P();
    circle(sun, cx, 40, 2.2);
    poly(sun, [cx - 2, 39, cx - 8.5, 37.5, cx - 7, 41.5, cx - 2, 41.2]);
    poly(sun, [cx + 2, 39, cx + 8.5, 37.5, cx + 7, 41.5, cx + 2, 41.2]);
    pen.part(sun, 'gold');
    const gg = P();
    poly(gg, [cx - 9.5, 30, cx - 10, 26, cx + 10, 26, cx + 9.5, 30]);
    pen.part(gg, 'stone');
  },
};

const persepolis: KitArt = {
  id: 'persepolis',
  kind: 'building',
  h: 30,
  aspect: 2.0,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { ruined: [false, true] },
  about: "the Apadana at Persepolis: its terrace and double stair carved with the tribute bearers, columns twenty metres high under capitals of two bulls back to back; ruined after Alexander's fire",
  draw(pen, o) {
    const ruined = opt(o, 'ruined', [false, true]);
    const W = 200;
    // the terrace and its stair
    const ter = P();
    ter.rect(0, 80, W, 20);
    pen.part(ter, 'stone');
    ashlar(pen, 0, W, 80, 100, 4, 14, 0.35);
    const st = P();
    poly(st, [70, 100, 88, 80, 112, 80, 130, 100]);
    pen.part(st, 'stone');
    const procession = P();
    for (const y of [86, 92]) for (let x = 6; x < W - 6; x += 2.6) if (x < 66 || x > 134) seg(procession, x, y, x, y + 3.4);
    for (let i = 1; i < 10; i++) {
      seg(procession, 70 + i * 2, 100 - i * 2.2, 88 + i * 0.4, 100 - i * 2.2);
      seg(procession, 130 - i * 2, 100 - i * 2.2, 112 - i * 0.4, 100 - i * 2.2);
    }
    detail(pen, procession, 2.4, 0.3, 0.7);
    // the columns and their double-bull capitals
    const n = 9;
    const top = 20;
    const cols: number[] = [];
    for (let i = 0; i < n; i++) cols.push(14 + (i * (W - 28)) / (n - 1));
    if (!ruined) {
      const hall = P();
      hall.rect(8, top, W - 16, 60);
      porch(pen, hall);
    }
    const keep = [0, 2, 3, 6, 8];
    cols.forEach((x, i) => {
      const standing = !ruined || keep.includes(i);
      const c = P();
      const ct = standing ? top + 7 : 70 - (i % 3) * 6;
      c.rect(x - 1.5, ct, 3, 80 - ct);
      c.rect(x - 3, 77.5, 6, 2.5);
      pen.part(c, 'stone');
      const fl = P();
      seg(fl, x - 0.6, ct + 2, x - 0.6, 77);
      seg(fl, x + 0.6, ct + 2, x + 0.6, 77);
      detail(pen, fl, 1.2, 0.25, 0.6);
      if (!standing) return;
      const cap = P();
      cap.rect(x - 2.2, top + 3, 4.4, 4.5);
      // two bulls' foreparts, back to back: heads, horns and bent forelegs
      for (const s of [-1, 1]) {
        cap.moveTo(x, top + 3);
        cap.lineTo(x + s * 6, top + 1.4);
        cap.quadraticCurveTo(x + s * 8.4, top + 1, x + s * 8.6, top + 3);
        cap.lineTo(x + s * 7.4, top + 5.4);
        cap.lineTo(x + s * 6.6, top + 7.2);
        cap.lineTo(x + s * 5.8, top + 5.4);
        cap.lineTo(x + s * 3, top + 5.6);
        cap.lineTo(x + s * 2.6, top + 7.2);
        cap.lineTo(x, top + 6);
        cap.closePath();
        seg(cap, x + s * 7.4, top + 1.6, x + s * 8.6, top - 0.6);
      }
      pen.part(cap, 'stone');
    });
    if (!ruined) {
      const beam = P();
      beam.rect(4, top - 4, W - 8, 4.2);
      beam.rect(2, top - 7, W - 4, 3.2);
      // the stepped crenellations of Persian walls
      for (let x = 3; x < W - 3; x += 5) poly(beam, [x, top - 7, x, top - 9, x + 1, top - 9, x + 1, top - 10.5, x + 2.6, top - 10.5, x + 2.6, top - 9, x + 3.6, top - 9, x + 3.6, top - 7]);
      pen.part(beam, 'wood');
      const s = P();
      s.rect(4, top, W - 8, 3);
      shade(pen, s, [4, top, W - 4, top + 3], 0.3);
    }
  },
};

const ziggurat: KitArt = {
  id: 'ziggurat',
  kind: 'building',
  h: 90,
  aspect: 1.1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'the ziggurat of Babylon, Etemenanki: seven stages of mud brick, the great stair up the front, the temple on top',
  draw(pen, o) {
    const cx = 55;
    const stages = [
      [50, 100, 70],
      [42, 70, 54],
      [35, 54, 42],
      [28.5, 42, 32],
      [22.5, 32, 24],
      [17, 24, 17],
    ];
    for (const [hw, b, t] of stages) {
      const s = P();
      poly(s, [cx - hw, b, cx - hw + 1.6, t, cx + hw - 1.6, t, cx + hw, b]);
      pen.part(s, 'earth');
      const rec = P();
      for (let x = cx - hw + 4; x < cx + hw - 2; x += 3.6) seg(rec, x, t + 1.2, x, b - 0.6);
      detail(pen, rec, 3.6, 0.3, 0.5);
      const sh = P();
      poly(sh, [cx - hw, b, cx - hw + 1.6, t, cx + hw - 1.6, t, cx + hw, b]);
      const half = P();
      half.rect(o.light > 0 ? cx - hw : cx + hw * 0.45, t, hw * 0.55, b - t);
      pen.ctx.save();
      pen.ctx.clip(sh);
      shade(pen, half, [cx - hw, t, cx + hw, b], 0.22);
      pen.ctx.restore();
    }
    const temple = P();
    temple.rect(cx - 12, 5, 24, 12.2);
    pen.part(temple, 'earth', { pigment: 'lapis' });
    const td = P();
    td.rect(cx - 2.4, 9, 4.8, 8.2);
    voids(pen, td, 0.9);
    const hornsP = P();
    for (let x = cx - 11; x < cx + 11; x += 4) poly(hornsP, [x, 5.2, x + 1, 2.8, x + 2, 5.2]);
    pen.part(hornsP, 'gold');
    // the great stair
    const stair = P();
    poly(stair, [cx - 7, 100, cx - 4.4, 54, cx + 4.4, 54, cx + 7, 100]);
    pen.part(stair, 'earth');
    const sl = P();
    for (let y = 56; y < 100; y += 1.6) {
      const t = (y - 54) / 46;
      seg(sl, cx - 4.4 - 2.6 * t, y, cx + 4.4 + 2.6 * t, y);
    }
    detail(pen, sl, 1.6, 0.25, 0.7);
  },
};

const ishtarGate: KitArt = {
  id: 'ishtar-gate',
  kind: 'building',
  h: 16,
  aspect: 1.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "Babylon's Ishtar Gate: glazed blue brick, rows of bulls and dragons in yellow, crenellated towers flanking the arch",
  draw(pen, o) {
    const cx = 75;
    const g = P();
    g.rect(cx - 24, 14, 48, 86);
    g.rect(cx - 66, 30, 36, 70);
    g.rect(cx + 30, 30, 36, 70);
    g.rect(cx - 32, 22, 10, 78);
    g.rect(cx + 22, 22, 10, 78);
    for (const [a, b, y] of [
      [cx - 24, cx + 24, 14],
      [cx - 66, cx - 30, 30],
      [cx + 30, cx + 66, 30],
      [cx - 32, cx - 22, 22],
      [cx + 22, cx + 32, 22],
    ])
      for (let x = a; x < b - 1; x += 4) poly(g, [x, y, x, y - 3, x + 1, y - 3, x + 1, y - 4.6, x + 3, y - 4.6, x + 3, y - 3, x + 4, y - 3, x + 4, y]);
    arch(g, cx - 10, 20, 64, 100.5, true);
    pen.part(g, 'stone', { pigment: 'lapis' });
    const op = P();
    arch(op, cx - 10, 20, 64, 100.5);
    voids(pen, op, 0.9);
    // the beasts, in rows: bulls and the dragon of Marduk
    const beasts = P();
    const rows = [36, 52, 68, 84];
    rows.forEach((y, ri) => {
      for (let x = cx - 62 + (ri % 2) * 5; x < cx + 58; x += 13) {
        if (Math.abs(x + 4 - cx) < 15 && y > 52) continue;
        const dragon = ri % 2 === 1;
        beasts.moveTo(x, y);
        beasts.lineTo(x + 0.6, y - 3.5);
        beasts.quadraticCurveTo(x + 4, y - 4.6, x + 7.4, y - 3.8);
        beasts.lineTo(x + 8.6, y - (dragon ? 7.4 : 5.6));
        beasts.lineTo(x + 9.6, y - (dragon ? 7 : 5));
        beasts.lineTo(x + 8.2, y - 2.8);
        beasts.lineTo(x + 7.6, y);
        beasts.lineTo(x + 6.6, y);
        beasts.lineTo(x + 6.4, y - 2);
        beasts.lineTo(x + 1.8, y - 2);
        beasts.lineTo(x + 1.4, y);
        beasts.closePath();
        if (!dragon) seg(beasts, x + 8.6, y - 5.4, x + 9.8, y - 7.2);
      }
    });
    pen.part(beasts, 'gold', { pigment: 'pompeii-yellow' });
    const band = P();
    for (const y of [28, 44, 60, 76, 92]) seg(band, cx - 66, y, cx + 66, y);
    const ro = P();
    for (let x = cx - 64; x < cx + 66; x += 3.4) {
      ro.moveTo(x + 0.9, 30.5);
      ro.arc(x, 30.5, 0.9, 0, TAU);
    }
    detail(pen, ro, 3.4, 0.3, 0.6);
    detail(pen, band, 4, 0.3, 0.5);
    const s = P();
    s.rect(o.light > 0 ? cx - 32 : cx + 22, 22, 10, 78);
    shade(pen, s, [cx - 32, 22, cx + 32, 100], 0.25);
  },
};

/* ------------------------------------------------------------------ the Christian empire */

const church: KitArt = {
  id: 'church',
  kind: 'building',
  h: 24,
  aspect: 2.1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { cross: [true, false] },
  about: 'an early church from the side: the tall nave with its clerestory windows, a lower aisle, the round apse at the east end, a cross on the gable; cross false for a church before Constantine',
  draw(pen, o) {
    const cross = opt(o, 'cross', [true, false]);
    const nave = P();
    nave.rect(26, 20, 150, 80);
    pen.part(nave, 'earth');
    roof(pen, 24, 178, 8, 20.5, 0);
    const gable = P();
    poly(gable, [24, 20.5, 24, 8, 12, 20.5]);
    pen.part(gable, 'earth');
    const aisle = P();
    aisle.rect(30, 56, 142, 44);
    pen.part(aisle, 'earth');
    const lean = P();
    poly(lean, [28, 57, 28, 50, 174, 50, 174, 57]);
    pen.part(lean, 'earth');
    tiles(pen, 28, 174, 50, 57);
    windows(pen, [40, 58, 76, 94, 112, 130, 148, 166], 26, 7, 14, true);
    windows(pen, [46, 70, 94, 118, 142, 162], 66, 6, 12, true);
    // the apse, a half-drum with a half-cone roof
    const ap = P();
    ap.rect(176, 40, 22, 60);
    pen.part(ap, 'earth');
    const ar = P();
    poly(ar, [174, 41, 186, 30, 199, 41]);
    pen.part(ar, 'earth');
    windows(pen, [187], 52, 5, 12, true);
    roundShade(pen, 176, 198, 40, 100, o.light, 0.5);
    // the narthex porch at the west end
    const nx = P();
    nx.rect(4, 62, 26, 38);
    pen.part(nx, 'earth');
    const na = P();
    for (const x of [7, 17]) arch(na, x, 7, 74, 100);
    voids(pen, na, 0.9);
    roof(pen, 3, 31, 56, 62.5, 0);
    // the cross on the gable only once the church may show one: a church of 303 had none
    if (cross) {
      const cr = P();
      cr.rect(17.4, -0.5 + 1, 1.4, 9);
      cr.rect(14.6, 2.4, 7, 1.4);
      pen.part(cr, 'gold');
    }
    const br = P();
    for (let y = 22; y < 100; y += 2) seg(br, 26, y, 176, y);
    detail(pen, br, 2, 0.2, 0.3);
  },
};

const hagiaSophia: KitArt = {
  id: 'hagia-sophia',
  kind: 'building',
  h: 58,
  aspect: 1.8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "Justinian's Hagia Sophia from the south: the great low dome on its ring of forty windows, half-domes stepping down east and west, the buttress towers, no minarets",
  draw(pen, o) {
    const cx = 90;
    const m = 100 / 58;
    const g = 100;
    const L = o.light;
    // the lower masses: aisles and galleries, the narthex
    const low = P();
    low.rect(cx - 50 * m, g - 24 * m, 100 * m, 24 * m);
    low.rect(cx - 51 * m, g - 18 * m, 6 * m, 18 * m);
    pen.part(low, 'stone');
    windows(pen, [-40, -32, -24, -16, 16, 24, 32, 40].map((k) => cx + k * m), g - 20 * m, 2.2 * m, 5 * m, true);
    windows(pen, [-40, -32, -24, -16, 16, 24, 32, 40].map((k) => cx + k * m), g - 11 * m, 2.2 * m, 5 * m, true);
    // the exedrae and half-domes, east and west, stepping up toward the centre
    const hd = P();
    for (const s of [-1, 1]) {
      const x1 = cx + s * 46 * m;
      hd.moveTo(cx + s * 22 * m, g - 24 * m);
      hd.lineTo(x1, g - 24 * m);
      hd.quadraticCurveTo(x1 - s * 2 * m, g - 31 * m, cx + s * 36 * m, g - 32 * m);
      hd.quadraticCurveTo(cx + s * 31 * m, g - 37.5 * m, cx + s * 18 * m, g - 38 * m);
      hd.lineTo(cx + s * 16 * m, g - 24 * m);
      hd.closePath();
    }
    pen.part(hd, 'metal');
    const hdl = P();
    for (const s of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const x = cx + s * (20 + k * 2.6) * m;
        seg(hdl, x, g - 37.5 * m + k * 0.8 * m, x + s * 1.2 * m, g - 32 * m + k * 0.5);
      }
    }
    detail(pen, hdl, 2 * m, 0.3, 0.5);
    // the buttress towers rising through the roofs, north and south of the dome
    const bt = P();
    for (const s of [-1, 1]) {
      bt.rect(cx + s * 19.5 * m - (s > 0 ? 0 : 7 * m), g - 43 * m, 7 * m, 43 * m);
      poly(bt, [cx + s * 19.5 * m - (s > 0 ? 0 : 7 * m) - 0.5, g - 43 * m, cx + s * 23 * m, g - 46 * m, cx + s * 19.5 * m + (s > 0 ? 7 * m : 0) + 0.5, g - 43 * m]);
    }
    pen.part(bt, 'stone');
    // the tympanum wall under the great arch, its rows of windows
    const ty = P();
    ty.rect(cx - 16 * m, g - 42 * m, 32 * m, 18 * m);
    ty.moveTo(cx - 16 * m, g - 42 * m);
    ty.arc(cx, g - 42 * m, 16 * m, Math.PI, TAU);
    ty.closePath();
    pen.part(ty, 'stone');
    const tw = P();
    for (let k = -3; k <= 3; k++) tw.rect(cx + k * 4 * m - 0.9 * m, g - 40 * m, 1.8 * m, 5 * m);
    for (let k = -2; k <= 2; k++) arch(tw, cx + k * 4.6 * m - 1 * m, 2 * m, g - 49 * m, g - 45 * m);
    voids(pen, tw, 0.88);
    const ab = P();
    ab.moveTo(cx - 16 * m, g - 42 * m);
    ab.arc(cx, g - 42 * m, 16 * m, Math.PI, TAU);
    pen.line(ab, { w: 0.6, alpha: 0.8 });
    // the dome: thirty-one metres across, low, ribbed, on a ring of forty windows between buttresses
    const ringY = g - 47.5 * m;
    const ring = P();
    ring.rect(cx - 16.5 * m, ringY, 33 * m, 3.2 * m);
    for (let k = -9; k <= 9; k++) {
      const x = cx + Math.sin((k / 10) * (Math.PI / 2)) * 16.5 * m;
      ring.rect(x - 0.45 * m, ringY - 0.6, 0.9 * m, 3.8 * m);
    }
    pen.part(ring, 'stone');
    const rw = P();
    for (let k = -9; k < 9; k++) {
      const xa = cx + Math.sin((k / 10) * (Math.PI / 2)) * 16.5 * m;
      const xb = cx + Math.sin(((k + 1) / 10) * (Math.PI / 2)) * 16.5 * m;
      if (xb - xa - 0.9 * m > 0.4) arch(rw, xa + 0.45 * m, xb - xa - 0.9 * m, ringY + 1.1 * m, ringY + 2.8 * m);
    }
    voids(pen, rw, 0.85);
    const dome = P();
    const a = 16 * m;
    const dh = 8.2 * m;
    const R = (a * a + dh * dh) / (2 * dh);
    const half = Math.asin(Math.min(1, a / R));
    dome.moveTo(cx - a, ringY + 0.2);
    dome.arc(cx, ringY - dh + R, R, -Math.PI / 2 - half, -Math.PI / 2 + half);
    dome.closePath();
    pen.part(dome, 'metal');
    const ribs = P();
    for (let k = -8; k <= 8; k++) {
      const t = Math.sin((k / 9) * (Math.PI / 2));
      const xb = cx + t * a;
      const xt = cx + t * a * 0.18;
      ribs.moveTo(xb, ringY);
      ribs.quadraticCurveTo(cx + t * a * 0.8, ringY - dh * 0.85, xt, ringY - dh + 0.4);
    }
    detail(pen, ribs, (a / 9) * 0.8, 0.28, 0.6);
    const cross = P();
    cross.rect(cx - 0.35 * m, ringY - dh - 3 * m, 0.7 * m, 3 * m);
    cross.rect(cx - 1.1 * m, ringY - dh - 2.3 * m, 2.2 * m, 0.6 * m);
    pen.part(cross, 'gold');
    const sh = P();
    sh.rect(L > 0 ? cx - a : cx + a * 0.25, ringY - dh, a * 0.75, dh + 1);
    pen.ctx.save();
    pen.ctx.clip(dome);
    shade(pen, sh, [cx - a, ringY - dh, cx + a, ringY], 0.25);
    pen.ctx.restore();
    const bs = P();
    bs.rect(L > 0 ? cx - 50 * m : cx + 40 * m, g - 24 * m, 10 * m, 24 * m);
    shade(pen, bs, [cx - 50 * m, g - 24 * m, cx + 50 * m, g], 0.15);
  },
};

/* ------------------------------------------------------------------ monuments and rooms */

const STATUES = ['emperor', 'god', 'horseman'] as const;

const statue: KitArt = {
  id: 'statue',
  kind: 'building',
  h: 6,
  aspect: 1.25,
  anchor: [0.3, 1],
  poses: { still: 1, topple: 4 },
  options: { kind: STATUES },
  about: 'a statue on its pedestal: an emperor in armour with his arm raised, a god with a sceptre and eagle, or a bronze horseman; topple brings it down to the right',
  draw(pen, o) {
    const kind = opt(o, 'kind', STATUES);
    const px = 37.5;
    const ped = P();
    ped.rect(px - 11, 56, 22, 44);
    ped.rect(px - 13, 53, 26, 3.4);
    ped.rect(px - 13, 96, 26, 4);
    pen.part(ped, 'marble');
    const ins = P();
    for (let k = 0; k < 4; k++) seg(ins, px - 7, 64 + k * 4, px + 7 - (k === 3 ? 6 : 0), 64 + k * 4);
    detail(pen, ins, 4, 0.4, 0.7);
    shade(pen, ped, [px - 13, 53, px + 13, 100], 0.08);
    const k = o.pose === 'topple' ? o.frame : 0;
    // the figure turns about the pedestal's right front edge, then lies broken on the ground
    const ang = [0, 0.22, 0.85, Math.PI / 2][Math.min(3, k)];
    const role = kind === 'horseman' ? 'metal' : 'marble';
    const pig = kind === 'horseman' ? 'bronze' : undefined;
    const ctx = pen.ctx;
    ctx.save();
    if (k === 3) {
      // the pivot sits high enough that the fallen figure rests on the ground, not under it
      ctx.translate(px + 11, kind === 'horseman' ? 92.5 : 95);
      ctx.rotate(ang);
      ctx.translate(-(px + 11), -53);
    } else if (k > 0) {
      ctx.translate(px + 11, 53);
      ctx.rotate(ang);
      ctx.translate(-(px + 11), -53);
    }
    // the figure is the kit's own, cast: an emperor in armour with his arm raised, a bearded god
    // with his sceptre and eagle, or the Capitoline horseman in bronze
    const by = 53;
    if (kind === 'horseman') statueOf(pen, 'rider-emperor', { x: px + 1, y: by, h: 38, pose: 'walk', frame: 2, seed: 1 }, o, role, pig);
    else if (kind === 'emperor') statueOf(pen, 'emperor', { x: px, y: by, h: 58, v: { dress: 'cuirass', crown: 'laurel' }, pose: 'raise', seed: 1 }, o, role);
    else {
      statueOf(pen, 'philosopher', { x: px + 1, y: by, h: 58, pose: 'stand', seed: 5 }, o, role);
      statueOf(pen, 'eagle', { x: px - 8.5, y: by, h: 11, pose: 'perch' }, o, role);
    }
    ctx.restore();
    if (k === 3) {
      // the head has rolled away
      const hd = P();
      circle(hd, px + 63, 96.6, 3.4);
      pen.part(hd, role, { pigment: pig });
    }
  },
};

const altar: KitArt = {
  id: 'altar',
  kind: 'building',
  h: 1.6,
  aspect: 1.1,
  anchor: [0.5, 1],
  poses: { still: 1, burn: 4 },
  about: 'a Roman altar: a moulded block, the bolsters at its top corners with a low gable between, an inscription on its face; burn lights an offering on it',
  draw(pen, o) {
    const cx = 55;
    // base, die and cornice, each moulding stepped out from the die
    const b = P();
    b.rect(cx - 30, 93, 60, 7);
    b.rect(cx - 27, 89, 54, 4.5);
    b.rect(cx - 23, 52, 46, 37.5);
    b.rect(cx - 27, 47, 54, 5.5);
    b.rect(cx - 30, 41, 60, 6.5);
    pen.part(b, 'marble');
    // the top: the bolsters seen end on at its corners and a gable between them, standing higher,
    // so the two round ends read as a roof's ends and never as a pair of eyes over a mouth
    const top = P();
    top.rect(cx - 27, 35, 54, 6.5);
    for (const s of [-1, 1]) circle(top, cx + s * 24, 35.5, 5.5);
    poly(top, [cx - 17, 36, cx, 24, cx + 17, 36]);
    pen.part(top, 'marble');
    // the inscription: a sunk panel with its lines of letters, cut in words, and no curve anywhere
    const ins = P();
    ins.rect(cx - 18, 56, 36, 29);
    const rows: readonly (readonly number[])[] = [[9, 7, 10], [12, 9], [6, 8, 7, 4], [10, 6]];
    rows.forEach((words, i) => {
      const gap = 2.6;
      const w = words.reduce((a, n) => a + n, 0) + gap * (words.length - 1);
      let x = cx - w / 2;
      const y = 62 + i * 6.2;
      for (const n of words) {
        ins.moveTo(x, y);
        ins.lineTo(x + n, y);
        x += n + gap;
      }
    });
    pen.line(ins, { w: 1.1, alpha: 0.75 });
    const mould = P();
    mould.moveTo(cx - 27, 47);
    mould.lineTo(cx + 27, 47);
    mould.moveTo(cx - 27, 89);
    mould.lineTo(cx + 27, 89);
    pen.line(mould, { w: 0.8, alpha: 0.6 });
    shade(pen, b, [cx - 30, 24, cx + 30, 100], 0.08);
    if (o.pose === 'burn') {
      const f = o.frame / o.frames;
      const fl = P();
      const h = 18 + Math.sin(f * TAU) * 4;
      const y0 = 29;
      fl.moveTo(cx - 12, y0);
      fl.quadraticCurveTo(cx - 10, y0 - 10, cx - 4 + Math.sin(f * TAU * 2) * 2, y0 - h);
      fl.quadraticCurveTo(cx, y0 - 6, cx + 3, y0 - h * 0.7);
      fl.quadraticCurveTo(cx + 9, y0 - 8, cx + 12, y0);
      fl.closePath();
      pen.part(fl, 'fire');
      glow(pen, cx, y0 - 6, 24, 0.5);
    }
  },
};

const mausoleum: KitArt = {
  id: 'mausoleum',
  kind: 'building',
  h: 45,
  aspect: 1.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { kind: ['augustus', 'hadrian'] },
  about: "an emperor's tomb: Augustus's great drum heaped with earth and cypresses under his bronze statue, or Hadrian's square base, drum and chariot (now Castel Sant'Angelo)",
  draw(pen, o) {
    const hadrian = opt(o, 'kind', ['augustus', 'hadrian']) === 'hadrian';
    const cx = 80;
    if (hadrian) {
      const base = P();
      base.rect(cx - 72, 74, 144, 26);
      pen.part(base, 'marble');
      ashlar(pen, cx - 72, cx + 72, 74, 100, 3.5, 10, 0.35);
      const drum = P();
      drum.rect(cx - 46, 36, 92, 38);
      pen.part(drum, 'marble');
      roundShade(pen, cx - 46, cx + 46, 36, 74, o.light, 0.6);
      const pil = P();
      for (let k = -5; k <= 5; k++) seg(pil, cx + Math.sin((k / 6) * (Math.PI / 2)) * 46, 38, cx + Math.sin((k / 6) * (Math.PI / 2)) * 46, 72);
      detail(pen, pil, 4, 0.35, 0.6);
      const top = P();
      top.rect(cx - 24, 20, 48, 16);
      pen.part(top, 'marble');
      const tr = P();
      poly(tr, [cx - 24, 20.5, cx - 18, 14, cx + 18, 14, cx + 24, 20.5]);
      pen.part(tr, 'plant');
      const q = P();
      q.rect(cx - 8, 10, 16, 4);
      for (let k = 0; k < 4; k++) poly(q, [cx - 7 + k * 3.5, 10, cx - 6 + k * 3.5, 3.5, cx - 3 + k * 3.5, 1.5, cx - 2.6 + k * 3.5, 4, cx - 4 + k * 3.5, 10]);
      circle(q, cx - 6, 3.4, 1.6);
      pen.part(q, 'metal', { pigment: 'bronze' });
      return;
    }
    const drum = P();
    drum.rect(cx - 72, 64, 144, 36);
    pen.part(drum, 'marble');
    roundShade(pen, cx - 72, cx + 72, 64, 100, o.light, 0.6);
    const door = P();
    door.rect(cx - 6, 78, 12, 22);
    voids(pen, door, 0.95);
    const obel = P();
    for (const s of [-1, 1]) poly(obel, [cx + s * 16 - 1.6, 100, cx + s * 16 - 1, 66, cx + s * 16, 63, cx + s * 16 + 1, 66, cx + s * 16 + 1.6, 100]);
    pen.part(obel, 'stone');
    // the earth mound in terraces, planted with cypresses
    const mound = P();
    poly(mound, [cx - 70, 64.5, cx - 56, 46, cx - 30, 40, cx - 18, 26, cx + 18, 26, cx + 30, 40, cx + 56, 46, cx + 70, 64.5]);
    pen.part(mound, 'plant');
    const cyp = P();
    for (const [x, y, h] of [
      [-60, 56, 16],
      [-46, 47, 18],
      [-34, 43, 17],
      [34, 43, 17],
      [46, 47, 18],
      [60, 56, 16],
      [-24, 32, 18],
      [24, 32, 18],
    ]) {
      cyp.moveTo(cx + x - 2.2, y);
      cyp.quadraticCurveTo(cx + x - 2.6, y - h * 0.6, cx + x, y - h);
      cyp.quadraticCurveTo(cx + x + 2.6, y - h * 0.6, cx + x + 2.2, y);
      cyp.closePath();
    }
    pen.part(cyp, 'plant');
    shade(pen, cyp, [cx - 72, 14, cx + 72, 64], 0.3);
    const top = P();
    top.rect(cx - 9, 16, 18, 10);
    pen.part(top, 'marble');
    const st = P();
    st.moveTo(cx - 2.6, 16);
    st.lineTo(cx - 2, 6);
    st.arc(cx, 4.4, 1.7, Math.PI, TAU * 1.5);
    st.lineTo(cx + 2.6, 16);
    st.closePath();
    poly(st, [cx + 2, 8, cx + 6, 3, cx + 6.8, 3.8, cx + 2.6, 10]);
    pen.part(st, 'metal', { pigment: 'bronze' });
  },
};

const library: KitArt = {
  id: 'library',
  kind: 'building',
  h: 6,
  aspect: 2.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'a wall of the library at Alexandria: niches of shelves stacked with scrolls, their tags hanging, between columns; in the silhouette looks, busts and a pediment over the cornice and the goddess in a lit niche give it a skyline',
  draw(pen, o) {
    const W = 220;
    const bays = 5;
    const bw = W / bays;
    // only a silhouette needs a skyline: the other paints show the shelves by colour and keep the
    // wall whole to the top of the box, as the stories that frame it (Claudius's study, Trajan's
    // libraries by his column) were made with. in relief and ink the busts read as keyholes
    const sil = pen.paint.mode === 'silhouette';
    if (sil) {
      // over the cornice, portraits of the authors on their pedestals, and a pediment over the
      // middle bay, where the goddess of wisdom stands in her niche: a library's skyline
      const busts = P();
      for (let i = 0; i <= bays; i++) {
        if (i === 2 || i === 3) continue;
        const bx = Math.min(W - 6, Math.max(6, i * bw));
        busts.rect(bx - 2.6, 9, 5.2, 7.2);
        busts.moveTo(bx - 4.4, 9.2);
        busts.quadraticCurveTo(bx - 4.2, 4.6, bx, 4.4);
        busts.quadraticCurveTo(bx + 4.2, 4.6, bx + 4.4, 9.2);
        busts.closePath();
        busts.moveTo(bx + 2.3, 2.6);
        busts.arc(bx, 2.6, 2.3, 0, TAU);
      }
      pen.part(busts, 'marble');
      const pd = P();
      pd.moveTo(2 * bw - 3, 16.4);
      pd.lineTo(2.5 * bw, 1);
      pd.lineTo(3 * bw + 3, 16.4);
      pd.closePath();
      pen.part(pd, 'marble');
      const pdl = P();
      poly(pdl, [2 * bw + 3, 14.6, 2.5 * bw, 4.4, 3 * bw - 3, 14.6]);
      pen.line(pdl, { w: 0.35, alpha: 0.6 });
      // the shelves and columns beneath, as they were, in the lower part of the box
      pen.ctx.save();
      pen.ctx.translate(0, 16);
      pen.ctx.scale(1, 0.84);
    }
    const wall = P();
    wall.rect(0, 6, W, 94);
    pen.part(wall, 'marble');
    const r = rng(o.seed, 2);
    for (let i = 0; i < bays; i++) {
      const x0 = i * bw + 9;
      const x1 = (i + 1) * bw - 9;
      if (sil && i === 2) {
        const ni = P();
        arch(ni, x0 + 4, x1 - x0 - 8, 30, 90);
        voids(pen, ni, 0.9);
        // in a silhouette the goddess stands dark against a lit niche
        lightThrough(pen, ni, 0.6);
        pen.ctx.save();
        pen.ctx.scale(1, 1 / 0.84);
        statueOf(pen, 'woman', { x: (x0 + x1) / 2, y: 90 * 0.84, h: 62, pose: 'raise', seed: 4 }, o, 'marble');
        pen.ctx.restore();
        continue;
      }
      const niche = P();
      niche.rect(x0, 18, x1 - x0, 72);
      pen.part(niche, 'wood');
      const shelves = P();
      for (let y = 18; y <= 90; y += 14.4) shelves.rect(x0, y - 0.8, x1 - x0, 1.6);
      pen.part(shelves, 'wood');
      shade(pen, niche, [x0, 18, x1, 90], 0.35);
      // the scrolls lie end-on, a stack in every pigeonhole
      const ends = P();
      const tags = P();
      for (let y = 18; y < 90; y += 14.4) {
        for (let row = 0; row < 3; row++) {
          for (let x = x0 + 2.4; x < x1 - 2; x += 4.4) {
            if (r() < 0.12) continue;
            const cy = y + 12.4 - row * 4 - (r() * 0.6);
            const cxx = x + (row % 2) * 2.2;
            if (cxx > x1 - 2.2) continue;
            circle(ends, cxx, cy, 1.9);
            if (r() < 0.3) seg(tags, cxx, cy + 1.4, cxx + 0.6, cy + 4.4);
          }
        }
      }
      pen.part(ends, 'pale');
      detail(pen, ends, 2, 0.25, 0.6);
      detail(pen, tags, 2, 0.4, 0.8);
      // and the ends of the rolls catch the light in a honeycomb
      lightThrough(pen, ends, 0.32);
    }
    for (let i = 0; i <= bays; i++) column(pen, { x: Math.min(W - 3.5, Math.max(3.5, i * bw)), foot: 100, top: 8, d: 6.4, order: 'ionic', light: o.light });
    const ent = P();
    ent.rect(0, 0, W, 8);
    pen.part(ent, 'marble');
    const el = P();
    seg(el, 0, 3, W, 3);
    seg(el, 0, 5.6, W, 5.6);
    pen.line(el, { w: 0.35, alpha: 0.7 });
    if (sil) pen.ctx.restore();
  },
};

const theatreGreek: KitArt = {
  id: 'theatre-greek',
  kind: 'building',
  h: 26,
  aspect: 2.4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a Greek theatre set into its hill, as at Epidaurus: the rows of seats rising round the circle of the orchestra, the stage building low in front',
  draw(pen, o) {
    const W = 240;
    const cx = W / 2;
    const hill = P();
    hill.moveTo(0, 100);
    hill.lineTo(0, 40);
    hill.quadraticCurveTo(cx * 0.4, 6, cx, 4);
    hill.quadraticCurveTo(cx * 1.6, 6, W, 40);
    hill.lineTo(W, 100);
    hill.closePath();
    pen.part(hill, 'plant');
    // cypresses along the hill's brow: what tells a theatre's hill from any other
    for (const [x, foot, h] of [
      [9, 40, 30],
      [24, 31, 28],
      [W - 24, 31, 27],
      [W - 9, 40, 31],
      [36, 25, 22],
      [W - 37, 25, 20],
    ] as const)
      cypress(pen, x, foot, h);
    // the cavea: a fan of stone rows seen from in front and above
    const cav = P();
    cav.moveTo(cx - 106, 86);
    cav.quadraticCurveTo(cx - 100, 12, cx, 10);
    cav.quadraticCurveTo(cx + 100, 12, cx + 106, 86);
    cav.closePath();
    pen.part(cav, 'stone');
    const rows = P();
    for (let k = 0; k < 26; k++) {
      const t = k / 26;
      const hw = 104 - t * 78;
      const top = 10 + t * 64;
      rows.moveTo(cx - hw, 86 - t * 4);
      rows.quadraticCurveTo(cx - hw * 0.95, top, cx, top);
      rows.quadraticCurveTo(cx + hw * 0.95, top, cx + hw, 86 - t * 4);
    }
    detail(pen, rows, 2.6, 0.3, 0.65);
    const aisles = P();
    for (let k = -4; k <= 4; k++) seg(aisles, cx + k * 22, 12 + Math.abs(k) * 5, cx + k * 6, 74);
    detail(pen, aisles, 6, 0.4, 0.7);
    const sh = P();
    sh.rect(o.light > 0 ? cx - 106 : cx + 40, 10, 66, 80);
    pen.ctx.save();
    pen.ctx.clip(cav);
    shade(pen, sh, [cx - 106, 10, cx + 106, 90], 0.15);
    pen.ctx.restore();
    if (pen.paint.mode === 'silhouette') {
      // in one colour the rows of seats vanish and the fan reads as a dome: cut the two walkways
      // and the stairs through it, so light shows in lines across the fan as through cut paper
      const cut = P();
      const quad = (a: readonly [number, number], c: readonly [number, number], b: readonly [number, number]) => {
        const out: [number, number][] = [];
        for (let i = 0; i <= 12; i++) {
          const t = i / 12;
          out.push([(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]]);
        }
        return out;
      };
      for (const t of [0.3, 0.62]) {
        const hw = 104 - t * 78;
        const top = 10 + t * 64;
        const pts = [...quad([cx - hw, 86 - t * 4], [cx - hw * 0.95, top], [cx, top]), ...quad([cx, top], [cx + hw * 0.95, top], [cx + hw, 86 - t * 4]).slice(1)];
        strip(pts, pts.map(() => 1.5), cut);
      }
      for (let k = -4; k <= 4; k++) strip([[cx + k * 22, 13 + Math.abs(k) * 5], [cx + k * 6, 74]], [1.2, 0.7], cut);
      lightThrough(pen, cut, 0.62);
    }
    // the orchestra and the stage building with its colonnaded front
    const orch = P();
    ell(orch, cx, 82, 26, 5);
    pen.part(orch, 'earth');
    const sk = P();
    sk.rect(cx - 60, 84, 120, 16);
    pen.part(sk, 'stone');
    const pr = P();
    pr.rect(cx - 56, 86, 112, 10);
    porch(pen, pr);
    for (let i = 0; i < 15; i++) column(pen, { x: cx - 54 + i * (108 / 14), foot: 96, top: 86, d: 1.8, order: 'ionic', light: o.light, flutes: false });
    const sl = P();
    sl.rect(cx - 60, 84, 120, 2);
    sl.rect(cx - 62, 96, 124, 4);
    pen.part(sl, 'stone');
    // the stage building's upper storey in the middle, its three doors and a low pediment
    const up = P();
    up.rect(cx - 26, 74, 52, 10.4);
    poly(up, [cx - 28, 74.4, cx, 66.4, cx + 28, 74.4]);
    pen.part(up, 'stone');
    const dr = P();
    for (const x of [cx - 15, cx, cx + 15]) dr.rect(x - 3.4, 76.4, 6.8, 8);
    voids(pen, dr, pen.paint.mode === 'silhouette' ? 0.5 : 0.9);
  },
};

const harbour: KitArt = {
  id: 'harbour',
  kind: 'building',
  h: 14,
  aspect: 3,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a harbour front: the quay of big stones with its mooring rings and steps to the water, warehouses with arched doors behind, a heap of jars',
  draw(pen) {
    const W = 300;
    // masts of the ships moored beyond, over the roofs
    mast(pen, 92, 40, 39, 1);
    mast(pen, 126, 40, 33, 4);
    mast(pen, 196, 40, 36, 2);
    const wh = P();
    wh.rect(10, 34, 280, 46);
    pen.part(wh, 'earth');
    const doors = P();
    for (let x = 22; x < 280; x += 26) arch(doors, x, 13, 58, 80);
    voids(pen, doors, 0.92);
    windows(pen, [35, 61, 87, 113, 139, 165, 191, 217, 243, 269], 40, 4, 6);
    roof(pen, 8, 292, 22, 34.5, 6);
    const quay = P();
    quay.rect(0, 80, W, 20);
    pen.part(quay, 'stone');
    ashlar(pen, 0, W, 80, 100, 5, 14, 0.45);
    const st = P();
    poly(st, [120, 80, 150, 80, 162, 100, 132, 100]);
    pen.part(st, 'stone');
    const stl = P();
    for (let k = 1; k < 7; k++) seg(stl, 120 + k * 2, 80 + k * 2.86, 150 + k * 2, 80 + k * 2.86);
    detail(pen, stl, 2.8, 0.3, 0.8);
    const rings = P();
    for (let x = 30; x < W; x += 55) {
      rings.moveTo(x + 1.8, 90);
      rings.arc(x, 90, 1.8, 0, TAU);
    }
    pen.line(rings, { w: 0.6 });
    // jars heaped on the quay
    const jars = P();
    for (const [x, y] of [
      [200, 80],
      [206, 80],
      [212, 80],
      [203, 74],
      [209, 74],
      [60, 80],
      [66, 80],
    ]) {
      jars.moveTo(x - 1, y);
      jars.quadraticCurveTo(x - 3.4, y - 3, x - 0.6, y - 6.2);
      jars.lineTo(x - 0.6, y - 7.4);
      jars.lineTo(x + 0.6, y - 7.4);
      jars.lineTo(x + 0.6, y - 6.2);
      jars.quadraticCurveTo(x + 3.4, y - 3, x + 1, y);
      jars.closePath();
    }
    pen.part(jars, 'earth');
    const s = P();
    s.rect(10, 34, 280, 6);
    shade(pen, s, [10, 34, 290, 40], 0.2);
    // the warehouses' gable ends over the long roof, and a treadwheel crane on the quay
    const gb = P();
    for (const gx of [40, 160, 268]) poly(gb, [gx - 18, 35, gx, 15, gx + 18, 35]);
    pen.part(gb, 'earth');
    const gl = P();
    for (const gx of [40, 160, 268]) {
      seg(gl, gx - 14, 33, gx + 14, 33);
      gl.moveTo(gx + 2, 25);
      gl.arc(gx, 25, 2, 0, TAU);
    }
    pen.line(gl, { w: 0.35, alpha: 0.6 });
    // in a silhouette the warehouses are one wall: let a little light through their doors, as
    // through the basilica's arcades, so the row of arches along the quay reads
    const lit = P();
    for (let x = 22; x < 280; x += 26) arch(lit, x + 1.6, 9.8, 60, 78.6);
    lightThrough(pen, lit, 0.45);
    crane(pen, 226, 80, 72, 1);
  },
};

export const PLACES: readonly KitArt[] = [
  palace,
  villa,
  insula,
  houseGreek,
  tent,
  boxed(camp),
  boxed(bridge),
  pyramid,
  obelisk,
  pharos,
  egyptianPalace,
  persepolis,
  ziggurat,
  ishtarGate,
  church,
  hagiaSophia,
  statue,
  altar,
  mausoleum,
  library,
  theatreGreek,
  harbour,
];

export { roof, tiles, windows };
