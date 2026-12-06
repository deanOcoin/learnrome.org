import type { Pen, Role } from '../types';
import { DEG, P, detail, fade, poly, seg, shade } from './g';

/**
 * the classical orders, drawn true: a column's height in lower diameters (doric 5.5 in Greece,
 * the others nine to ten), its capital and base, the entablature over it and the pediment, whose
 * slope is twelve to fifteen degrees on a Greek or Roman temple.
 */
export type Order = 'doric' | 'ionic' | 'corinthian' | 'tuscan';

export interface ColumnSpec {
  readonly x: number;
  /** the ground the column stands on and the top of its capital */
  readonly foot: number;
  readonly top: number;
  /** lower diameter, units */
  readonly d: number;
  readonly order: Order;
  readonly role?: Role;
  readonly light: -1 | 1;
  readonly flutes?: boolean;
  /** a broken top for a ruin: the shaft stops this far up (0 to 1) and has no capital */
  readonly broken?: number;
}

export function capitalH(order: Order, d: number): number {
  return order === 'corinthian' ? d * 1.15 : order === 'ionic' ? d * 0.55 : d * 0.42;
}

export function column(pen: Pen, c: ColumnSpec): void {
  const { x, foot, top, d, order, light } = c;
  const role = c.role ?? 'marble';
  const capH = capitalH(order, d);
  const baseH = order === 'doric' ? 0 : d * 0.48;
  const shaftFoot = foot - baseH;
  // y grows downward: the capital hangs from top to top + capH, the shaft runs below it
  let shaftTop = top + capH;
  if (c.broken !== undefined) shaftTop = shaftFoot - (shaftFoot - shaftTop) * c.broken;
  const r0 = d / 2;
  const r1 = d * (order === 'doric' ? 0.39 : 0.42);
  const mid = (shaftFoot + shaftTop) / 2;
  const sw = (shaftFoot - shaftTop) * 0.12;

  // the shaft, swelling a little a third of the way up (entasis)
  const s = P();
  s.moveTo(x - r0, shaftFoot);
  s.quadraticCurveTo(x - r0 * 1.04, mid + sw, x - r1, shaftTop);
  if (c.broken !== undefined) {
    // a jagged break
    s.lineTo(x - r1 * 0.3, shaftTop - d * 0.25);
    s.lineTo(x + r1 * 0.2, shaftTop + d * 0.1);
    s.lineTo(x + r1 * 0.6, shaftTop - d * 0.15);
  }
  s.lineTo(x + r1, shaftTop);
  s.quadraticCurveTo(x + r0 * 1.04, mid + sw, x + r0, shaftFoot);
  s.closePath();
  pen.part(s, role);

  // the shaded half, as a cylinder turns from the light
  const L = light;
  const sh = P();
  sh.moveTo(x - L * r0 * 0.25, shaftFoot);
  sh.lineTo(x - L * r1 * 0.25, shaftTop);
  sh.lineTo(x - L * r1, shaftTop);
  sh.quadraticCurveTo(x - L * r0 * 1.04, mid + sw, x - L * r0, shaftFoot);
  sh.closePath();
  shade(pen, sh, [x - r0, shaftTop, x + r0, shaftFoot], 0.2);

  // fluting: every other flute of twenty-four, crowding toward the edges as the shaft turns away
  if (c.flutes !== false && order !== 'tuscan') {
    const f = P();
    const n = 5;
    for (let i = 1; i <= n; i++) {
      const a = Math.sin(((i / (n + 1)) * 2 - 1) * (Math.PI / 2) * 0.92);
      seg(f, x + a * r0 * 0.96, shaftFoot - d * 0.05, x + a * r1 * 0.96, shaftTop + d * 0.06);
    }
    detail(pen, f, (d * 0.5) / n, 0.32, 0.8);
  }

  // base: plinth and two tori
  if (baseH > 0) {
    const b = P();
    const w0 = d * 0.68;
    const w1 = d * 0.6;
    const w2 = d * 0.55;
    b.moveTo(x - w0, foot);
    b.lineTo(x - w0, foot - baseH * 0.3);
    b.quadraticCurveTo(x - w1 - d * 0.06, foot - baseH * 0.48, x - w1 + d * 0.02, foot - baseH * 0.6);
    b.lineTo(x - r0 * 0.98, foot - baseH * 0.66);
    b.quadraticCurveTo(x - w2, foot - baseH * 0.82, x - r0, foot - baseH);
    b.lineTo(x + r0, foot - baseH);
    b.quadraticCurveTo(x + w2, foot - baseH * 0.82, x + r0 * 0.98, foot - baseH * 0.66);
    b.lineTo(x + w1 - d * 0.02, foot - baseH * 0.6);
    b.quadraticCurveTo(x + w1 + d * 0.06, foot - baseH * 0.48, x + w0, foot - baseH * 0.3);
    b.lineTo(x + w0, foot);
    b.closePath();
    pen.part(b, role);
    const bl = P();
    seg(bl, x - w0, foot - baseH * 0.3, x + w0, foot - baseH * 0.3);
    seg(bl, x - r0 * 0.98, foot - baseH * 0.66, x + r0 * 0.98, foot - baseH * 0.66);
    detail(pen, bl, baseH * 0.3, 0.3, 0.7);
  }

  if (c.broken !== undefined) return;
  // yT the capital's top, yB its foot on the shaft
  const yT = top;
  const yB = top + capH;
  const cap = P();
  const lines = P();
  if (order === 'doric' || order === 'tuscan') {
    const ab = d * 0.2;
    const ew = d * 0.64;
    // echinus, a cushion flaring under the abacus
    cap.moveTo(x - r1, yB);
    cap.quadraticCurveTo(x - ew, yB - d * 0.02, x - ew, yT + ab);
    cap.lineTo(x - d * 0.66, yT + ab);
    cap.lineTo(x - d * 0.66, yT);
    cap.lineTo(x + d * 0.66, yT);
    cap.lineTo(x + d * 0.66, yT + ab);
    cap.lineTo(x + ew, yT + ab);
    cap.quadraticCurveTo(x + ew, yB - d * 0.02, x + r1, yB);
    cap.closePath();
    seg(lines, x - r1, yB - d * 0.05, x + r1, yB - d * 0.05);
    seg(lines, x - d * 0.66, yT + ab, x + d * 0.66, yT + ab);
  } else if (order === 'ionic') {
    // the scrolls hang either side of a cushion
    const vy = yT + capH * 0.55;
    const vr = d * 0.2;
    cap.moveTo(x - d * 0.66, yT);
    cap.lineTo(x + d * 0.66, yT);
    cap.lineTo(x + d * 0.66, vy - vr);
    cap.arc(x + d * 0.6, vy, vr, -Math.PI * 0.5, Math.PI * 0.75);
    cap.lineTo(x + r1, yB);
    cap.lineTo(x - r1, yB);
    cap.arc(x - d * 0.6, vy, vr, Math.PI * 0.25, Math.PI * 1.5);
    cap.closePath();
    for (const sx of [-1, 1]) {
      const cx = x + sx * d * 0.6;
      lines.moveTo(cx + vr * 0.7, vy);
      lines.arc(cx, vy, vr * 0.7, 0, Math.PI * 1.6);
      lines.moveTo(cx + vr * 0.3, vy);
      lines.arc(cx, vy, vr * 0.3, 0, Math.PI * 1.6);
    }
    seg(lines, x - d * 0.6, yT + d * 0.1, x + d * 0.6, yT + d * 0.1);
    seg(lines, x - r1 * 1.1, yB - d * 0.1, x + r1 * 1.1, yB - d * 0.1);
  } else {
    // corinthian: a bell of acanthus leaves in two rows, volutes at the corners, an abacus with hollow sides
    const ab = d * 0.16;
    const tw = d * 0.72;
    cap.moveTo(x - r1, yB);
    cap.quadraticCurveTo(x - r1 * 1.08, yB - capH * 0.55, x - tw, yT + ab);
    cap.quadraticCurveTo(x - d * 0.66, yT + ab * 0.5, x - d * 0.76, yT);
    cap.lineTo(x + d * 0.76, yT);
    cap.quadraticCurveTo(x + d * 0.66, yT + ab * 0.5, x + tw, yT + ab);
    cap.quadraticCurveTo(x + r1 * 1.08, yB - capH * 0.55, x + r1, yB);
    cap.closePath();
    // leaves: two rows of tips curling out
    for (const [row, k] of [
      [0.42, 4],
      [0.72, 3],
    ] as const) {
      const yy = yB - capH * row;
      for (let i = 0; i < k; i++) {
        const lx = x + (((i + 0.5) / k) * 2 - 1) * r1 * (row > 0.5 ? 1.15 : 0.95);
        lines.moveTo(lx, yB - capH * (row - 0.32));
        lines.quadraticCurveTo(lx - d * 0.02, yy + d * 0.05, lx + d * 0.07, yy);
      }
    }
    for (const sx of [-1, 1]) {
      const cx = x + sx * d * 0.6;
      const cy = yT + ab + d * 0.1;
      lines.moveTo(cx + d * 0.08, cy);
      lines.arc(cx, cy, d * 0.08, 0, Math.PI * 1.7);
    }
    seg(lines, x - d * 0.7, yT + ab, x + d * 0.7, yT + ab);
  }
  pen.part(cap, role);
  detail(pen, lines, d * 0.14, 0.3, 0.85);
}

export interface EntSpec {
  readonly x0: number;
  readonly x1: number;
  /** the underside of the architrave */
  readonly y: number;
  readonly h: number;
  readonly order: Order;
  readonly role?: Role;
  /** column axes, for triglyphs and the doric rhythm */
  readonly axes?: readonly number[];
  /** metopes with carving suggested in them (the Parthenon's) */
  readonly metopes?: boolean;
}

/** architrave, frieze and cornice; returns the top of the cornice */
export function entablature(pen: Pen, e: EntSpec): number {
  const { x0, x1, y, h, order } = e;
  const role = e.role ?? 'marble';
  const over = h * 0.16;
  const archH = h * 0.36;
  const friezeH = h * 0.36;
  const corH = h - archH - friezeH;
  const body = P();
  body.rect(x0, y - archH - friezeH, x1 - x0, archH + friezeH);
  // the cornice projects
  poly(body, [x0 - over, y - h, x1 + over, y - h, x1 + over * 0.6, y - archH - friezeH, x0 - over * 0.6, y - archH - friezeH]);
  pen.part(body, role);
  // the cornice's underside in shadow
  const sh = P();
  sh.rect(x0 - over * 0.6, y - archH - friezeH - corH * 0.35, x1 - x0 + over * 1.2, corH * 0.35);
  shade(pen, sh, [x0 - over, y - archH - friezeH - corH * 0.35, x1 + over, y - archH - friezeH], 0.25);

  const L = P();
  seg(L, x0, y - archH, x1, y - archH);
  seg(L, x0, y - archH - friezeH, x1, y - archH - friezeH);
  seg(L, x0 - over, y - h + corH * 0.3, x1 + over, y - h + corH * 0.3);
  pen.line(L, { w: 0.35, alpha: 0.8 });

  const fine = P();
  if (order === 'doric' || order === 'tuscan') {
    // triglyphs over each column and between, metopes in the gaps
    const axes = e.axes ?? [];
    const tw = Math.min(h * 0.32, (x1 - x0) / 24);
    const at: number[] = [];
    for (let i = 0; i < axes.length; i++) {
      at.push(axes[i]);
      if (i < axes.length - 1) at.push((axes[i] + axes[i + 1]) / 2);
    }
    // the corner triglyphs sit at the very corners, as the Greeks insisted
    if (at.length) {
      at[0] = x0 + tw / 2;
      at[at.length - 1] = x1 - tw / 2;
    }
    const tri = P();
    for (const tx of at) tri.rect(tx - tw / 2, y - archH - friezeH, tw, friezeH);
    pen.part(tri, role);
    for (const tx of at) {
      seg(fine, tx - tw / 6, y - archH - friezeH + friezeH * 0.12, tx - tw / 6, y - archH);
      seg(fine, tx + tw / 6, y - archH - friezeH + friezeH * 0.12, tx + tw / 6, y - archH);
      // guttae under the regula
      seg(fine, tx - tw / 2, y - archH + archH * 0.15, tx + tw / 2, y - archH + archH * 0.15);
    }
    shade(pen, tri, [x0, y - archH - friezeH, x1, y - archH], 0.1);
    if (e.metopes) {
      // a carved group in each metope, a struggle of two figures as a low rounded mass
      const carve = P();
      for (let i = 0; i < at.length - 1; i++) {
        const mx = (at[i] + at[i + 1]) / 2;
        const mw = at[i + 1] - at[i] - tw;
        const fy = y - archH - friezeH * 0.1;
        carve.moveTo(mx - mw * 0.36, fy);
        carve.quadraticCurveTo(mx - mw * 0.34, fy - friezeH * 0.7, mx - mw * 0.12, fy - friezeH * 0.78);
        carve.quadraticCurveTo(mx + mw * 0.05, fy - friezeH * 0.5, mx + mw * 0.2, fy - friezeH * 0.72);
        carve.quadraticCurveTo(mx + mw * 0.38, fy - friezeH * 0.6, mx + mw * 0.34, fy);
        carve.closePath();
      }
      pen.part(carve, role);
      shade(pen, carve, [x0, y - archH - friezeH, x1, y - archH], 0.14);
    }
    // mutules under the cornice
    for (const tx of at) seg(fine, tx - tw / 2, y - h + corH * 0.62, tx + tw / 2, y - h + corH * 0.62);
  } else {
    // fasciae on the architrave, dentils under the cornice
    seg(fine, x0, y - archH * 0.36, x1, y - archH * 0.36);
    seg(fine, x0, y - archH * 0.7, x1, y - archH * 0.7);
    const dg = Math.max(h * 0.09, 0.7);
    for (let dx = x0 - over * 0.5; dx < x1 + over * 0.5; dx += dg) seg(fine, dx, y - h + corH * 0.62, dx, y - h + corH * 0.95);
    if (order === 'corinthian') {
      for (let dx = x0 - over * 0.4; dx < x1 + over * 0.4; dx += dg * 3) seg(fine, dx, y - h + corH * 0.32, dx, y - h + corH * 0.58);
    }
  }
  detail(pen, fine, Math.max(h * 0.09, 0.7), 0.28, 0.75);
  return y - h;
}

export interface PedSpec {
  readonly x0: number;
  readonly x1: number;
  /** the pediment's base: the top of the cornice under it */
  readonly y: number;
  readonly deg: number;
  readonly role?: Role;
  /** sculpture in the tympanum, suggested */
  readonly figures?: boolean;
  readonly acroteria?: boolean;
  /** 0 to 1: how much of the right side is broken away (a ruin) */
  readonly broken?: number;
  readonly light: -1 | 1;
}

/** the gable: returns its apex y */
export function pediment(pen: Pen, e: PedSpec): number {
  const { x0, x1, y } = e;
  const role = e.role ?? 'marble';
  const mx = (x0 + x1) / 2;
  const rise = ((x1 - x0) / 2) * Math.tan(e.deg * DEG);
  const top = y - rise;
  const band = Math.max(rise * 0.2, 1);
  const t = P();
  const br = e.broken ?? 0;
  if (br > 0) {
    // the left slope stands, the apex and the right are gone
    const bx = mx - (x1 - x0) * 0.08;
    const by = y - rise * ((bx - x0) / (mx - x0));
    t.moveTo(x0, y);
    t.lineTo(bx, by);
    t.lineTo(bx + band * 0.6, by + band * 1.4);
    t.lineTo(bx + (x1 - bx) * 0.25, y - band * 0.9);
    t.lineTo(x1 - (x1 - x0) * 0.1 * br, y - band * 0.4);
    t.lineTo(x1, y);
    t.closePath();
  } else poly(t, [x0, y, mx, top, x1, y]);
  pen.part(t, role);

  // the tympanum, set back and in shadow
  const k = band / Math.sin(Math.max(e.deg, 5) * DEG);
  const ti = P();
  if (br > 0) {
    const bx = mx - (x1 - x0) * 0.08;
    const by = y - rise * ((bx - x0) / (mx - x0)) + band;
    poly(ti, [x0 + k, y - band * 0.4, bx - band, by, bx, y - band * 0.4]);
  } else poly(ti, [x0 + k, y - band * 0.4, mx, top + band, x1 - k, y - band * 0.4]);
  shade(pen, ti, [x0, top, x1, y], 0.18);
  const L = P();
  if (br === 0) {
    seg(L, x0 + k * 0.5, y - band * 0.2, mx, top + band * 0.5);
    seg(L, mx, top + band * 0.5, x1 - k * 0.5, y - band * 0.2);
  }
  pen.line(L, { w: 0.3, alpha: 0.6 });

  if (e.figures && br === 0) {
    // sculpture: standing figures in the middle, reclining toward the corners
    const fig = P();
    const n = 13;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const fx = x0 + k + (x1 - x0 - 2 * k) * u;
      const room = rise * (1 - Math.abs(u * 2 - 1)) - band * 1.4;
      if (room < 0.8) continue;
      const fh = room * (0.78 + ((i * 37) % 7) * 0.025);
      const fw = Math.max(0.7, (x1 - x0) / n / 2.6);
      const base = y - band * 0.4;
      fig.moveTo(fx - fw, base);
      fig.quadraticCurveTo(fx - fw * 1.1, base - fh * 0.6, fx - fw * 0.3, base - fh);
      fig.quadraticCurveTo(fx + fw * 0.4, base - fh * 1.05, fx + fw * 0.8, base - fh * 0.55);
      fig.lineTo(fx + fw, base);
      fig.closePath();
    }
    pen.part(fig, role);
    shade(pen, fig, [x0, top, x1, y], 0.08);
  }
  if (e.acroteria && br === 0) {
    const a = P();
    const s = rise * 0.32;
    // a palmette at the apex and a smaller one over each corner
    a.moveTo(mx - s * 0.45, top + 0.2);
    a.quadraticCurveTo(mx - s * 0.6, top - s * 0.7, mx, top - s);
    a.quadraticCurveTo(mx + s * 0.6, top - s * 0.7, mx + s * 0.45, top + 0.2);
    a.closePath();
    for (const cx of [x0 + s * 0.3, x1 - s * 0.3]) {
      a.moveTo(cx - s * 0.3, y);
      a.quadraticCurveTo(cx - s * 0.35, y - s * 0.55, cx, y - s * 0.7);
      a.quadraticCurveTo(cx + s * 0.35, y - s * 0.55, cx + s * 0.3, y);
      a.closePath();
    }
    pen.part(a, role);
  }
  return top;
}

/** a flight of steps across x0..x1 from y down to the ground: n treads, each wider by inset, one outline */
export function steps(pen: Pen, x0: number, x1: number, y: number, ground: number, n: number, role: Role = 'marble', inset = 0): void {
  const h = (ground - y) / n;
  const pts: number[] = [];
  for (let i = 0; i < n; i++) pts.push(x0 - i * inset, y + i * h, x0 - i * inset, y + (i + 1) * h);
  for (let i = n - 1; i >= 0; i--) pts.push(x1 + i * inset, y + (i + 1) * h, x1 + i * inset, y + i * h);
  pen.part(poly(P(), pts), role);
  const L = P();
  for (let i = 1; i < n; i++) seg(L, x0 - i * inset, y + i * h, x1 + i * inset, y + i * h);
  detail(pen, L, h, 0.3, 0.9);
  // the risers in shadow under each tread
  const s = P();
  for (let i = 0; i < n; i++) s.rect(x0 - i * inset, y + i * h + h * 0.55, x1 - x0 + 2 * i * inset, h * 0.45);
  shade(pen, s, [x0 - n * inset, y, x1 + n * inset, ground], fade(pen, h) * 0.18);
}
