import type { KitArt, Pen, Role } from '../types';
import { P, TAU, arch, boxed, detail, lightThrough, opt, poly, porch, rng, seg, shade, voids } from './g';
import { column, entablature, pediment, steps, type Order } from './orders';
import { battlemented, rooflineStatues, statueOf } from './skyline';

/**
 * the city of Rome's own buildings, drawn as elevations true to the real ones: temples, the
 * Colosseum, the Pantheon, the aqueducts, the walls and the monuments of the Forum.
 */

/** an arcade of round-headed bays cut as holes in a wall band, with engaged columns between */
function arcade(
  pen: Pen,
  o: {
    x0: number;
    x1: number;
    top: number;
    bottom: number;
    bays: number;
    /** opening width as a share of the bay */
    open: number;
    /** springing line as a share of the band's height from the top */
    spring: number;
    role: Role;
    order?: Order;
    see?: number;
    light: -1 | 1;
    /** bay widths shrinking toward the ends, as a curved wall turns away: 0 straight */
    curve?: number;
    parapet?: boolean;
  },
): void {
  const { x0, x1, top, bottom, bays } = o;
  const w = x1 - x0;
  // bay edges, foreshortened when the wall curves away from the eye
  const edges: number[] = [];
  const c = o.curve ?? 0;
  for (let i = 0; i <= bays; i++) {
    const t = i / bays;
    const a = (t * 2 - 1) * (Math.PI / 2) * c;
    edges.push(c > 0 ? x0 + (w * (Math.sin(a) / Math.sin((Math.PI / 2) * c) + 1)) / 2 : x0 + w * t);
  }
  const wall = P();
  wall.rect(x0, top, w, bottom - top);
  const holes = P();
  const sp = top + (bottom - top) * o.spring;
  for (let i = 0; i < bays; i++) {
    const bw = edges[i + 1] - edges[i];
    const ow = bw * o.open;
    if (ow < 0.25) continue;
    const ox = edges[i] + (bw - ow) / 2;
    const bot = o.parapet ? bottom - (bottom - top) * 0.22 : bottom;
    arch(wall, ox, ow, Math.max(sp, top + ow / 2 + 0.3), bot, true);
    arch(holes, ox, ow, Math.max(sp, top + ow / 2 + 0.3), bot);
  }
  pen.part(wall, o.role);
  voids(pen, holes, o.see ?? 0.92);
  // engaged half-columns and the band's mouldings
  const L = P();
  for (let i = 0; i <= bays; i++) {
    const bw = i < bays ? edges[i + 1] - edges[i] : edges[i] - edges[i - 1];
    const cw = bw * 0.11;
    seg(L, edges[i] - cw, top + 0.6, edges[i] - cw, bottom);
    seg(L, edges[i] + cw, top + 0.6, edges[i] + cw, bottom);
  }
  seg(L, x0, top + 0.7, x1, top + 0.7);
  if (o.parapet) seg(L, x0, bottom - (bottom - top) * 0.22, x1, bottom - (bottom - top) * 0.22);
  detail(pen, L, w / bays / 3, 0.35, 0.8);
}

/** the curve of a round building's face: a darker band toward the side it turns from the light */
function roundShade(pen: Pen, x0: number, x1: number, top: number, bottom: number, light: -1 | 1, k = 0.3): void {
  const w = x1 - x0;
  for (let i = 0; i < 4; i++) {
    const f = 0.55 + i * 0.12;
    const s = P();
    if (light > 0) s.rect(x0, top, w * (1 - f), bottom - top);
    else s.rect(x0 + w * f, top, w * (1 - f), bottom - top);
    shade(pen, s, [x0, top, x1, bottom], k * 0.3);
  }
}

/* ------------------------------------------------------------------ temples */

const ORDERS = ['corinthian', 'ionic', 'doric'] as const;

const templeRoman: KitArt = {
  id: 'temple-roman',
  kind: 'building',
  h: 24,
  aspect: 1.3,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { columns: [6, 4, 8], order: ORDERS },
  about: 'a Roman temple seen from the front: a high podium, steps, a deep porch and a low pediment',
  draw(pen, o) {
    const n = opt(o, 'columns', [6, 4, 8]);
    const order = opt(o, 'order', ORDERS);
    const cx = 65;
    const D = 5.05;
    const colH = order === 'corinthian' ? 10 * D : order === 'ionic' ? 9.4 * D : 8 * D;
    const ic = 2 * D;
    const span = n * D + (n - 1) * ic;
    const x0 = cx - span / 2;
    const x1 = cx + span / 2;
    const podH = 3.3 * D;
    const podTop = 100 - podH;
    const colTop = podTop - colH;
    const entH = colH * 0.235;

    // the porch in shadow, the cella's great door
    const pr = P();
    pr.rect(x0, colTop, span, colH);
    porch(pen, pr);
    const door = P();
    const dw = Math.min(ic * 1.2, span * 0.22);
    door.rect(cx - dw / 2, podTop - colH * 0.66, dw, colH * 0.66);
    pen.part(door, 'metal', { alpha: 0.85 });
    const dl = P();
    seg(dl, cx, podTop - colH * 0.66, cx, podTop);
    for (let k = 1; k < 4; k++) seg(dl, cx - dw / 2, podTop - (colH * 0.66 * k) / 4, cx + dw / 2, podTop - (colH * 0.66 * k) / 4);
    detail(pen, dl, dw / 4, 0.3, 0.6);

    // the podium, with the steps cut into its front between the cheek walls
    const pod = P();
    pod.rect(x0 - 0.9 * D, podTop, span + 1.8 * D, podH);
    pen.part(pod, 'stone');
    const pl = P();
    seg(pl, x0 - 0.9 * D, podTop + D * 0.45, x1 + 0.9 * D, podTop + D * 0.45);
    seg(pl, x0 - 0.9 * D, 100 - D * 0.55, x1 + 0.9 * D, 100 - D * 0.55);
    pen.line(pl, { w: 0.35, alpha: 0.8 });
    const crown = P();
    crown.rect(x0 - 1.1 * D, podTop - 0.2, span + 2.2 * D, D * 0.45);
    crown.rect(x0 - 1.15 * D, 100 - D * 0.55, span + 2.3 * D, D * 0.55);
    pen.part(crown, 'stone');
    steps(pen, x0 + D * 0.55, x1 - D * 0.55, podTop + D * 0.45, 100, 12, 'marble');
    const sh = P();
    sh.rect(x0 + D * 0.55, podTop + D * 0.45, D * 0.4, podH - D * 0.45);
    shade(pen, sh, [x0, podTop, x1, 100], 0.3);
    const course = P();
    for (let y = podTop + D * 1.1; y < 100 - D * 0.6; y += D * 0.7) {
      seg(course, x0 - 0.9 * D, y, x0 + D * 0.55, y);
      seg(course, x1 - D * 0.55, y, x1 + 0.9 * D, y);
    }
    detail(pen, course, D * 0.7, 0.3, 0.6);

    const axes: number[] = [];
    for (let i = 0; i < n; i++) axes.push(x0 + D / 2 + i * (D + ic));
    for (const ax of axes) column(pen, { x: ax, foot: podTop + 0.2, top: colTop, d: D, order, light: o.light });
    const et = entablature(pen, { x0: x0 - D * 0.25, x1: x1 + D * 0.25, y: colTop + 0.2, h: entH, order, axes });
    pediment(pen, { x0: x0 - D * 0.65, x1: x1 + D * 0.65, y: et + 0.2, deg: 14, acroteria: true, light: o.light });
    // a wreath in the tympanum
    const wr = P();
    const wy = et - ((span / 2) * Math.tan((14 * Math.PI) / 180)) * 0.38;
    wr.moveTo(cx + D * 0.55, wy);
    wr.arc(cx, wy, D * 0.55, 0, TAU);
    detail(pen, wr, D * 0.4, 0.5, 0.9);
  },
};

const templeGreek: KitArt = {
  id: 'temple-greek',
  kind: 'building',
  h: 20,
  aspect: 1.75,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { ruined: [false, true] },
  about: 'the Parthenon from the west: eight Doric columns, the frieze of triglyphs and the sculpted pediment; ruined as it stands now',
  draw(pen, o) {
    const ruined = opt(o, 'ruined', [false, true]);
    const cx = 87.5;
    const m = 5; // units a metre
    const styW = 30.9 * m;
    const sx0 = cx - styW / 2;
    const sx1 = cx + styW / 2;
    const stepH = 1.6 * m;
    const sty = 100 - stepH;
    const D = 1.91 * m;
    const colH = 10.43 * m;
    const colTop = sty - colH;
    const axes: number[] = [];
    const a0 = sx0 + 0.75 * m + D / 2;
    const a1 = sx1 - 0.75 * m - D / 2;
    // the corner columns stand closer to their neighbours, as on the building
    const sp = (a1 - a0) / 6.7;
    for (let i = 0; i < 8; i++) axes.push(i === 0 ? a0 : i === 7 ? a1 : a0 + sp * (0.85 + (i - 1)));
    // the crepidoma, three tall steps
    steps(pen, sx0, sx1, sty, 100, 3, 'marble', 1.1);
    if (!ruined) {
      const pr = P();
      pr.rect(axes[0], colTop, axes[7] - axes[0], colH);
      porch(pen, pr);
      const door = P();
      door.rect(cx - 2.4 * m, sty - colH * 0.75, 4.8 * m, colH * 0.75);
      pen.part(door, 'wood', { alpha: 0.7 });
    }
    // the inner porch's six columns, a step back and in shade
    for (let i = 0; i < 6; i++) {
      const ix = axes[1] + ((axes[6] - axes[1]) * i) / 5;
      column(pen, { x: ix, foot: sty - 0.3 * m, top: colTop + 1.6 * m, d: D * 0.88, order: 'doric', light: o.light, broken: ruined && (i === 1 || i === 4) ? 0.55 : undefined });
      const s = P();
      s.rect(ix - D * 0.5, colTop + 1.6 * m, D, sty - 0.3 * m - (colTop + 1.6 * m));
      shade(pen, s, [ix - D, colTop, ix + D, sty], ruined ? 0.25 : 0.4);
    }
    for (const ax of axes) column(pen, { x: ax, foot: sty, top: colTop, d: D, order: 'doric', light: o.light });
    const et = entablature(pen, { x0: sx0 + 0.55 * m, x1: sx1 - 0.55 * m, y: colTop + 0.1, h: 3.3 * m, order: 'doric', axes, metopes: true });
    pediment(pen, {
      x0: sx0 + 0.2 * m,
      x1: sx1 - 0.2 * m,
      y: et + 0.1,
      deg: 13.5,
      figures: !ruined,
      acroteria: !ruined,
      broken: ruined ? 0.6 : 0,
      light: o.light,
    });
    if (ruined) {
      // the stone has gone the colour of honey and lost its edges
      const w = P();
      const r = rng(o.seed, 7);
      for (let i = 0; i < 18; i++) {
        const x = sx0 + r() * styW;
        const y = colTop + r() * colH;
        seg(w, x, y, x + (r() - 0.5) * 2, y + 1 + r() * 3);
      }
      detail(pen, w, 2, 0.3, 0.5);
    }
  },
};

/* ------------------------------------------------------------------ the forum */

const basilica: KitArt = {
  id: 'basilica',
  kind: 'building',
  h: 30,
  aspect: 2.4,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a basilica on the Forum from the long side: two storeys of arcades, the clerestory and the tiled roof',
  draw(pen, o) {
    const W = 240;
    const x0 = 8;
    const x1 = W - 8;
    const g1 = 100 - 4;
    steps(pen, x0 - 2, x1 + 2, g1, 100, 3, 'marble', 0.8);
    // the clerestory behind, and its roof
    const cl = P();
    cl.rect(x0 + 18, 20, x1 - x0 - 36, 30);
    pen.part(cl, 'stone');
    const win = P();
    for (let i = 0; i < 11; i++) {
      const wx = x0 + 26 + i * ((x1 - x0 - 52) / 10) - 3.5;
      arch(win, wx, 7, 30, 44);
    }
    voids(pen, win, 0.85, [x0, 20, x1, 46]);
    const roof = P();
    poly(roof, [x0 + 12, 21, x0 + 22, 9, x1 - 22, 9, x1 - 12, 21]);
    pen.part(roof, 'earth');
    const tl = P();
    for (let x = x0 + 16; x < x1 - 14; x += 2.4) seg(tl, x, 10, x + (x < W / 2 ? -1 : 1) * 0.4, 20.5);
    detail(pen, tl, 2.4, 0.3, 0.55);
    shade(pen, roof, [x0, 9, x1, 21], 0.12);
    // the lean-to roof over the aisles
    const lean = P();
    poly(lean, [x0 - 1, 52, x0 + 18, 46, x1 - 18, 46, x1 + 1, 52]);
    pen.part(lean, 'earth');
    // two storeys of arcades framed by engaged columns
    // in a silhouette the arcades let some sky through, so the two storeys of arches read
    const sil = pen.paint.mode === 'silhouette';
    arcade(pen, { x0, x1, top: 52, bottom: 74, bays: 11, open: 0.6, spring: 0.45, role: 'marble', light: o.light, parapet: true, see: sil ? 0.55 : 0.9 });
    entablature(pen, { x0, x1, y: 75.5, h: 3.5, order: 'ionic', role: 'marble' });
    arcade(pen, { x0, x1, top: 75.5, bottom: g1, bays: 11, open: 0.62, spring: 0.38, role: 'marble', light: o.light, see: sil ? 0.6 : 0.94 });
    const top = P();
    top.rect(x0 - 1.5, 50.5, x1 - x0 + 3, 2.4);
    pen.part(top, 'marble');
    // statues along the parapet where the clerestory doesn't hide them, and on the roof's ends
    // and middle: the line of figures a basilica on the Forum carried against the sky
    rooflineStatues(pen, [x0 + 3, x0 + 11, x1 - 11, x1 - 3], 50.5, 9, o);
    rooflineStatues(pen, [x0 + 24, W / 2, x1 - 24], 9.4, 8.5, o);
  },
};

const curia: KitArt = {
  id: 'curia',
  kind: 'building',
  h: 24,
  aspect: 1.0,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'the Curia Julia, the senate house: a tall brick front, its gable, three windows and the bronze doors up the steps',
  draw(pen, o) {
    const cx = 50;
    const hw = 34;
    const base = 100;
    const eave = 22;
    // corner piers stand a little proud of the front
    const body = P();
    body.rect(cx - hw, eave, hw * 2, base - eave);
    pen.part(body, 'earth');
    const gable = P();
    poly(gable, [cx - hw - 2, eave + 0.5, cx, eave - hw * 0.27, cx + hw + 2, eave + 0.5]);
    pen.part(gable, 'earth');
    const cor = P();
    poly(cor, [cx - hw - 3, eave + 2, cx - hw - 3, eave, cx, eave - hw * 0.27 - 1.6, cx + hw + 3, eave, cx + hw + 3, eave + 2, cx, eave - hw * 0.27 + 0.6]);
    pen.part(cor, 'marble');
    // the lower front faced in stucco cut to look like marble blocks
    const stucco = P();
    stucco.rect(cx - hw, 58, hw * 2, base - 58);
    pen.part(stucco, 'marble');
    const bl = P();
    for (let y = 62; y < base; y += 4) {
      seg(bl, cx - hw, y, cx + hw, y);
      const off = ((y - 62) / 4) % 2 ? 0 : 4;
      for (let x = cx - hw + off; x < cx + hw; x += 8) seg(bl, x, y, x, Math.min(base, y + 4));
    }
    detail(pen, bl, 4, 0.3, 0.6);
    const piers = P();
    piers.rect(cx - hw - 2.5, eave + 2, 5.5, base - eave - 2);
    piers.rect(cx + hw - 3, eave + 2, 5.5, base - eave - 2);
    pen.part(piers, 'earth');
    shade(pen, piers, [cx - hw - 3, eave, cx + hw + 3, base], 0.12);
    // three tall windows
    const w = P();
    for (const wx of [cx - 21, cx, cx + 21]) w.rect(wx - 5, 30, 10, 20);
    voids(pen, w, 0.9, [cx - 26, 30, cx + 26, 50]);
    const frames = P();
    for (const wx of [cx - 21, cx, cx + 21]) frames.rect(wx - 6, 29, 12, 22);
    pen.line(frames, { w: 0.4, alpha: 0.6 });
    // the doors up the steps, under a little pediment
    const door = P();
    door.rect(cx - 6.5, 68, 13, 24);
    pen.part(door, 'metal');
    const dl = P();
    seg(dl, cx, 68, cx, 92);
    for (let k = 1; k < 5; k++) seg(dl, cx - 6.5, 68 + k * 4.8, cx + 6.5, 68 + k * 4.8);
    detail(pen, dl, 4, 0.3, 0.7);
    pediment(pen, { x0: cx - 9.5, x1: cx + 9.5, y: 66.5, deg: 18, light: o.light });
    const lintel = P();
    lintel.rect(cx - 9, 66, 18, 2.2);
    pen.part(lintel, 'marble');
    steps(pen, cx - 12, cx + 12, 92, 100, 5, 'marble', 0.6);
    const br = P();
    for (let y = eave + 4; y < 58; y += 2.2) seg(br, cx - hw + 3, y, cx + hw - 3, y);
    detail(pen, br, 2.2, 0.25, 0.4);
    const g = P();
    g.rect(cx - hw, eave, hw * 2, 3);
    shade(pen, g, [cx - hw, eave, cx + hw, eave + 3], 0.25);
  },
};

/* ------------------------------------------------------------------ the Colosseum */

const colosseum: KitArt = {
  id: 'colosseum',
  kind: 'building',
  h: 50,
  aspect: 3.8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { section: ['whole', 'arc'] },
  about: 'the Flavian amphitheatre: three tiers of arches (Doric, Ionic, Corinthian) and the attic; arc is the stretch of outer wall that still stands, its ends buttressed',
  draw(pen, o) {
    const whole = opt(o, 'section', ['whole', 'arc']) === 'whole';
    const W = 380;
    // the outer wall is 48 m: tiers of 10.5, 11.9 and 11.6 m and an attic of 14
    const m = 100 / 50;
    const g = 100;
    const t1 = g - 10.5 * m;
    const t2 = t1 - 11.9 * m;
    const t3 = t2 - 11.6 * m;
    const t4 = t3 - 13.2 * m;
    const x0 = whole ? 4 : 30;
    const x1 = whole ? W - 4 : W - 30;
    const bays = whole ? 40 : 26;
    const curve = whole ? 0.985 : 0.55;
    arcade(pen, { x0, x1, top: t1, bottom: g, bays, open: 0.62, spring: 0.36, role: 'stone', light: o.light, curve, see: 0.95 });
    arcade(pen, { x0, x1, top: t2, bottom: t1, bays, open: 0.62, spring: 0.36, role: 'stone', light: o.light, curve, see: 0.82, parapet: true });
    arcade(pen, { x0, x1, top: t3, bottom: t2, bays, open: 0.62, spring: 0.36, role: 'stone', light: o.light, curve, see: 0.62, parapet: true });
    // the attic: a solid wall with pilasters, small windows in every other bay, the brackets for the awning's masts
    const att = P();
    att.rect(x0, t4, x1 - x0, t3 - t4);
    pen.part(att, 'stone');
    const edges: number[] = [];
    for (let i = 0; i <= bays; i++) {
      const a = ((i / bays) * 2 - 1) * (Math.PI / 2) * curve;
      edges.push(x0 + ((x1 - x0) * (Math.sin(a) / Math.sin((Math.PI / 2) * curve) + 1)) / 2);
    }
    const win = P();
    const pil = P();
    for (let i = 0; i < bays; i++) {
      const bw = edges[i + 1] - edges[i];
      if (i % 2 === 0 && bw > 1.2) win.rect(edges[i] + bw * 0.3, t3 - 9.5 * m, bw * 0.4, 2.6 * m);
      seg(pil, edges[i], t4 + 2, edges[i], t3);
      seg(pil, edges[i] + bw / 2, t4 + 1.2, edges[i] + bw / 2, t4 + 3.2);
    }
    voids(pen, win, 0.9);
    seg(pil, x0, t4 + 1.4, x1, t4 + 1.4);
    seg(pil, x0, t3 - 1.2, x1, t3 - 1.2);
    detail(pen, pil, (x1 - x0) / bays / 2, 0.35, 0.8);
    // the cornices between the tiers stand proud and throw a line of shadow
    const cap = P();
    cap.rect(x0 - 1, t4 - 1, x1 - x0 + 2, 2.2);
    for (const ty of [t1, t2, t3]) cap.rect(x0 - 0.8, ty - 1.6, x1 - x0 + 1.6, 1.9);
    pen.part(cap, 'stone');
    const cs = P();
    for (const ty of [t1, t2, t3]) cs.rect(x0, ty + 0.3, x1 - x0, 1.1);
    shade(pen, cs, [x0, t3, x1, t1 + 2], 0.3);
    // the masts for the awning, a few of them up
    const masts = P();
    for (let i = 2; i < bays; i += 4) masts.rect(edges[i] - 0.35, t4 - 7, 0.7, 7);
    pen.part(masts, 'wood');
    roundShade(pen, x0, x1, t4, g, o.light, whole ? 0.55 : 0.3);
    if (!whole) {
      // the brick buttresses that hold the broken ends
      const b = P();
      poly(b, [x0 + 2, t4 + 4, x0 + 2, g, x0 - 26, g, x0 - 10, t2]);
      poly(b, [x1 - 2, t3, x1 - 2, g, x1 + 24, g, x1 + 16, t2 + 6, x1 + 6, t2 - 4]);
      pen.part(b, 'earth');
      const bl = P();
      for (let y = t4 + 8; y < g; y += 3) {
        seg(bl, x0 - 26 + ((g - y) / (g - t2)) * 16, y, x0 + 2, y);
        seg(bl, x1 - 2, y, x1 + 24 - ((g - y) / (g - t2)) * 12, y);
      }
      detail(pen, bl, 3, 0.25, 0.45);
      shade(pen, b, [x0 - 26, t4, x1 + 24, g], 0.15);
    }
  },
};

const circus: KitArt = {
  id: 'circus',
  kind: 'building',
  h: 30,
  aspect: 5.5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'the Circus Maximus across the track: the stands rising to their arcade, the spina with its obelisk, the eggs and dolphins that counted laps, a turning post',
  draw(pen, o) {
    const W = 550;
    // the far stands, rising to a roofed gallery
    const st = P();
    poly(st, [0, 70, 0, 22, W, 22, W, 70]);
    pen.part(st, 'stone');
    const rows = P();
    for (let y = 26; y < 70; y += 2.6) seg(rows, 0, y, W, y);
    detail(pen, rows, 2.6, 0.3, 0.5);
    // the crowd, a speckle of heads along the rows
    const r = rng(o.seed, 3);
    const crowd = P();
    for (let y = 27.5; y < 68; y += 2.6) {
      for (let x = r() * 3; x < W; x += 1.6 + r() * 2.5) {
        if (r() < 0.25) continue;
        crowd.rect(x, y - 0.9, 0.9, 1.1);
      }
    }
    pen.part(crowd, 'cloth', { alpha: 0.55 });
    const gal = P();
    gal.rect(0, 10, W, 12);
    const gh = P();
    for (let x = 2; x < W - 4; x += 8) {
      arch(gal, x + 1.2, 5.6, 14, 21, true);
      arch(gh, x + 1.2, 5.6, 14, 21);
    }
    pen.part(gal, 'stone');
    voids(pen, gh, 0.8);
    const roof = P();
    poly(roof, [-1, 10.5, 4, 6, W - 4, 6, W + 1, 10.5]);
    pen.part(roof, 'earth');
    // the skyline: the starting gates' towers at one end, statues along the roof, the emperor's
    // box (the pulvinar) like a temple front, and the triple arch at the curved end
    battlemented(pen, 2, 20, 2.4, 22);
    battlemented(pen, 34, 48, 4, 22);
    const pul = P();
    pul.rect(140, 9, 30, 13);
    poly(pul, [138, 9.4, 155, 1.2, 172, 9.4]);
    pen.part(pul, 'marble');
    const pc = P();
    for (let x = 143; x < 169; x += 5) pc.rect(x, 10, 1.6, 12);
    voids(pen, pc, 0.5);
    rooflineStatues(pen, [70, 100, 200, 290, 330, 370, 410, 450], 6, 7.5, o);
    const ar = P();
    ar.rect(506, 9, 38, 13);
    ar.rect(504.5, 7.6, 41, 1.8);
    pen.part(ar, 'marble');
    statueOf(pen, 'chariot', { x: 525, y: 7.6, h: 7.4, v: { kind: 'triumph' }, pose: 'stand' }, o, 'metal', 'bronze');
    const wall = P();
    wall.rect(0, 70, W, 30);
    pen.part(wall, 'stone');
    const wl = P();
    seg(wl, 0, 73, W, 73);
    for (let x = 10; x < W; x += 22) seg(wl, x, 73, x, 100);
    detail(pen, wl, 6, 0.35, 0.7);
    shade(pen, wall, [0, 70, W, 100], 0.2);
    // the spina: a long low wall carrying the monuments
    const sp = P();
    sp.rect(40, 92, 430, 8);
    pen.part(sp, 'marble');
    const spl = P();
    seg(spl, 40, 93, 470, 93);
    detail(pen, spl, 4, 0.3, 0.7);
    // the obelisk Augustus brought from Heliopolis
    // it stands taller than the stands, so it shows over the far roof
    const ob = P();
    poly(ob, [243.6, 92, 245.4, 4, 247, 0.6, 248.6, 4, 250.4, 92]);
    ob.rect(240.5, 85, 13, 7);
    pen.part(ob, 'stone');
    const hl = P();
    for (let y = 8; y < 84; y += 3.2) seg(hl, 247, y, 247, y + 1.6);
    detail(pen, hl, 3, 0.3, 0.6);
    // the seven eggs and the seven dolphins
    for (const [fx, kind] of [
      [150, 'eggs'],
      [340, 'dolphins'],
    ] as const) {
      const fr = P();
      fr.rect(fx - 13, 76, 1.4, 16);
      fr.rect(fx + 11.6, 76, 1.4, 16);
      fr.rect(fx - 14, 75, 28, 1.6);
      pen.part(fr, 'marble');
      const items = P();
      for (let k = 0; k < 7; k++) {
        const ix = fx - 10.5 + k * 3.5;
        if (kind === 'eggs') items.ellipse(ix, 73.2, 1.1, 1.7, 0, 0, TAU);
        else {
          items.moveTo(ix - 1.4, 74.5);
          items.quadraticCurveTo(ix - 0.6, 70.5, ix + 1.3, 71.5);
          items.lineTo(ix + 0.5, 74.5);
          items.closePath();
        }
      }
      pen.part(items, 'metal');
    }
    // shrines and statues along the spina
    const sh = P();
    for (const sx of [80, 110, 200, 290, 380, 420]) {
      sh.rect(sx - 4, 84, 8, 8);
      poly(sh, [sx - 5, 84.2, sx, 80.6, sx + 5, 84.2]);
    }
    for (const sx of [128, 175, 225, 270, 315, 362, 400]) {
      sh.rect(sx - 1.2, 86, 2.4, 6);
      sh.ellipse(sx, 82.5, 1.2, 3.8, 0, 0, TAU);
    }
    pen.part(sh, 'marble');
    // the turning post: three cones on a curved base
    const meta = P();
    meta.rect(470, 88, 26, 12);
    for (const mx of [474.5, 483, 491.5]) poly(meta, [mx - 3, 88, mx, 64, mx + 3, 88]);
    pen.part(meta, 'gold');
    shade(pen, meta, [470, 64, 496, 100], 0.15);
    // in a silhouette the stands are one dark bank: let light through the walkways between their
    // tiers, and between the stands' wall and the spina, so the rake, the spina's monuments and the
    // turning post stand out (the obelisk and the emperor's box are left whole)
    const cut = P();
    for (const y of [34, 47, 60]) {
      cut.rect(0, y, 236, 1.3);
      cut.rect(258, y, W - 258, 1.3);
    }
    for (const [x0, x1] of [
      [0, 240],
      [254, 470],
    ] as const)
      cut.rect(x0, 70.6, x1 - x0, 1.4);
    lightThrough(pen, cut, 0.6);
  },
};

/* ------------------------------------------------------------------ the Pantheon */

const pantheon: KitArt = {
  id: 'pantheon',
  kind: 'building',
  h: 46,
  aspect: 1.36,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "Hadrian's Pantheon from the piazza: the portico of eight granite columns, the second pediment behind, the brick drum and the stepped dome",
  draw(pen, o) {
    const cx = 68;
    const m = 100 / 46;
    const g = 100;
    const drumHW = 28 * m;
    const drumTop = g - 29.5 * m;
    // the dome: step rings at its foot, then a low cap
    const dome = P();
    const domeH = 13.6 * m;
    // a segment of a great circle: the dome meets the drum at an angle, low, as it looks from the square
    const a = drumHW - 1.5;
    const R = (a * a + domeH * domeH) / (2 * domeH);
    const half = Math.asin(Math.min(1, a / R));
    dome.moveTo(cx - a, drumTop + 0.5);
    dome.arc(cx, drumTop - domeH + R, R, -Math.PI / 2 - half, -Math.PI / 2 + half);
    dome.closePath();
    pen.part(dome, 'metal');
    const ring = P();
    for (let k = 0; k < 5; k++) {
      const yy = drumTop - k * 2.2;
      const hw = drumHW - 1.5 - k * 3.6;
      ring.rect(cx - hw, yy - 2.2, hw * 2, 2.4);
    }
    pen.part(ring, 'stone');
    const rl = P();
    for (let k = 0; k < 5; k++) {
      const hw = drumHW - 1.5 - k * 3.6;
      seg(rl, cx - hw, drumTop - k * 2.2 - 2.2, cx + hw, drumTop - k * 2.2 - 2.2);
    }
    pen.line(rl, { w: 0.35, alpha: 0.7 });
    const oc = P();
    oc.rect(cx - 4.2, drumTop - domeH - 1.1, 8.4, 1.6);
    pen.part(oc, 'stone');

    const dsh = P();
    if (o.light > 0) dsh.rect(cx - drumHW, drumTop - domeH * 1.2, drumHW * 0.7, domeH * 1.25);
    else dsh.rect(cx + drumHW * 0.3, drumTop - domeH * 1.2, drumHW * 0.7, domeH * 1.25);
    pen.ctx.save();
    pen.ctx.clip(dome);
    shade(pen, dsh, [cx - drumHW, drumTop - domeH * 1.2, cx + drumHW, drumTop], 0.2);
    pen.ctx.restore();
    // the drum, brick, with its three cornices and the relieving arches showing in the brickwork
    const drum = P();
    drum.rect(cx - drumHW, drumTop, drumHW * 2, g - drumTop);
    pen.part(drum, 'earth');
    const dc = P();
    for (const y of [drumTop + 1, g - 12.4 * m, g - 23.6 * m]) dc.rect(cx - drumHW - 0.8, y - 1.2, drumHW * 2 + 1.6, 1.6);
    pen.part(dc, 'marble');
    const arches = P();
    for (let k = -3; k <= 3; k++) {
      const ax = cx + k * 9;
      arches.moveTo(ax + 4, g - 15 * m);
      arches.arc(ax, g - 15 * m, 4, 0, Math.PI, true);
      arches.moveTo(ax + 3.2, g - 25.5 * m);
      arches.arc(ax, g - 25.5 * m, 3.2, 0, Math.PI, true);
    }
    for (let y = drumTop + 3; y < g; y += 2.4) seg(arches, cx - drumHW, y, cx + drumHW, y);
    detail(pen, arches, 2.4, 0.3, 0.45);
    roundShade(pen, cx - drumHW, cx + drumHW, drumTop, g, o.light, 0.6);
    // the intermediate block and its higher pediment
    const pw = 17 * m;
    const blk = P();
    blk.rect(cx - pw * 0.98, g - 27.5 * m, pw * 1.96, 27.5 * m);
    pen.part(blk, 'marble');
    pediment(pen, { x0: cx - pw * 0.98, x1: cx + pw * 0.98, y: g - 27.3 * m, deg: 22, light: o.light });
    shade(pen, blk, [cx - pw, g - 28 * m, cx + pw, g], 0.15);
    // the portico: eight columns of grey granite with marble capitals, a dark porch, the bronze doors
    const colTop = g - 15.5 * m;
    const pr = P();
    pr.rect(cx - pw * 0.88, colTop, pw * 1.76, 15 * m);
    porch(pen, pr);
    const door = P();
    door.rect(cx - 3.6 * m, g - 12 * m, 7.2 * m, 11 * m);
    pen.part(door, 'metal', { alpha: 0.8 });
    const D = 1.5 * m;
    const axes: number[] = [];
    for (let i = 0; i < 8; i++) axes.push(cx - pw * 0.88 + D / 2 + (i * (pw * 1.76 - D)) / 7);
    for (const ax of axes) column(pen, { x: ax, foot: g - 1.3 * m, top: colTop, d: D, order: 'corinthian', role: 'stone', light: o.light, flutes: false });
    steps(pen, cx - pw * 0.95, cx + pw * 0.95, g - 1.3 * m, g, 3, 'marble', 0.4);
    const et = entablature(pen, { x0: cx - pw * 0.9, x1: cx + pw * 0.9, y: colTop + 0.1, h: 3.4 * m, order: 'corinthian', axes });
    pediment(pen, { x0: cx - pw * 0.95, x1: cx + pw * 0.95, y: et + 0.1, deg: 23, light: o.light });
    // the inscription: M AGRIPPA L F COS TERTIVM FECIT, as strokes
    const ins = P();
    const iy = et + 3.4 * m * 0.5;
    for (let i = 0; i < 26; i++) {
      const lx = cx - 13 * m * 0.9 + i * 0.9 * m;
      if (i === 8 || i === 12 || i === 16 || i === 24) continue;
      seg(ins, lx, iy - 0.9, lx, iy + 0.9);
    }
    detail(pen, ins, 0.9 * m, 0.4, 0.9);
  },
};

/* ------------------------------------------------------------------ water and walls */

const aqueduct: KitArt = {
  id: 'aqueduct',
  kind: 'building',
  h: 28,
  aspect: 2.0,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { tiers: [1, 2, 3] },
  about: 'an aqueduct: arches carrying the water channel; tiers 1 like the Aqua Claudia, 2 like Segovia, 3 like the Pont du Gard. tiles side to side',
  draw(pen, o) {
    const tiers = opt(o, 'tiers', [1, 2, 3]);
    const W = 200;
    const chan = 9;
    const bays = 6;
    const bw = W / bays;
    // tier tops from the channel down; each tier's arches are cut as holes the sky shows through
    const bands: [number, number, number][] =
      tiers === 1
        ? [[chan + 3, 100, 1]]
        : tiers === 2
          ? [
              [chan + 3, 44, 1],
              [44, 100, 1],
            ]
          : [
              [chan + 3, 24, 3],
              [24, 58, 1],
              [58, 100, 1],
            ];
    const wall = P();
    const lines = P();
    for (const [top, bot, k] of bands) {
      wall.rect(0, top, W, bot - top);
      const n = bays * k;
      const w = W / n;
      const ow = w * (k === 3 ? 0.62 : 0.66);
      const imp = top + (bot - top) * (k === 3 ? 0.42 : 0.22);
      const spring = Math.max(imp, top + ow / 2 + 2.4);
      for (let i = 0; i < n; i++) {
        const ox = i * w + (w - ow) / 2;
        // cut through: the sky shows under an aqueduct
        arch(wall, ox, ow, spring, bot, true);
        // the voussoirs round each arch
        for (let v = 0; v <= 8; v++) {
          const a = Math.PI + (v / 8) * Math.PI;
          seg(lines, ox + ow / 2 + Math.cos(a) * ow * 0.5, spring + Math.sin(a) * ow * 0.5, ox + ow / 2 + Math.cos(a) * ow * 0.68, spring + Math.sin(a) * ow * 0.68);
        }
        // the impost blocks the centring rested on
        seg(lines, ox - 0.6, spring, ox + 1.2, spring);
        seg(lines, ox + ow - 1.2, spring, ox + ow + 0.6, spring);
      }
      seg(lines, 0, top + 0.8, W, top + 0.8);
    }
    pen.part(wall, 'stone');
    // the channel on top, with its cover slabs
    const ch = P();
    ch.rect(0, chan - 3, W, 6 + 3);
    pen.part(ch, 'stone');
    seg(lines, 0, chan + 1, W, chan + 1);
    for (let x = 0; x < W; x += 6) seg(lines, x, chan - 3, x, chan + 1);
    for (let y = chan + 6; y < 100; y += 3.2) {
      // the courses of big blocks
      for (let i = 0; i < bays; i++) seg(lines, i * bw - bw * 0.17, y, i * bw + bw * 0.17, y);
    }
    detail(pen, lines, 2.6, 0.3, 0.6);
    // one side of each pier in shade
    const sh = P();
    for (let i = 0; i <= bays; i++) sh.rect(i * bw - (o.light > 0 ? bw * 0.17 : 0), chan + 3, bw * 0.17, 100 - chan - 3);
    shade(pen, sh, [0, chan, W, 100], 0.18);
  },
};

const WALLS = ['roman', 'greek', 'theodosian'] as const;

function merlons(p: Path2D, x0: number, x1: number, y: number, h: number, w: number): void {
  for (let x = x0; x < x1 - w * 0.4; x += w * 1.8) p.rect(x, y - h, Math.min(w, x1 - x), h + 0.2);
}

// a wall's face in a role its courses can be seen on. the coin strikes stone and brick in the same
// low metal as its lines, so there the face is struck high (marble) and only the shade stays low;
// every other look keeps the role it was given
function face(pen: Pen, role: Role): Role {
  return pen.paint.mode !== 'silhouette' && pen.colour(role) === pen.paint.ink ? 'marble' : role;
}

function ashlar(pen: Pen, x0: number, x1: number, y0: number, y1: number, ch: number, bw: number, a = 0.5): void {
  const L = P();
  let k = 0;
  for (let y = y0 + ch; y < y1 - 0.2; y += ch) {
    seg(L, x0, y, x1, y);
    const off = k++ % 2 ? bw / 2 : 0;
    for (let x = x0 + off; x < x1; x += bw) seg(L, x, y, x, Math.min(y + ch, y1));
  }
  detail(pen, L, ch, 0.28, a);
}

function brickBands(pen: Pen, x0: number, x1: number, y0: number, y1: number, every: number): void {
  // the Theodosian walls' red bands of brick between courses of limestone
  const b = P();
  for (let y = y0 + every; y < y1 - 2; y += every) b.rect(x0, y, x1 - x0, every * 0.28);
  pen.part(b, 'earth');
}

const wall: KitArt = {
  id: 'wall',
  kind: 'building',
  h: 24,
  aspect: 3.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { kind: WALLS },
  about: "a stretch of city wall that tiles side to side: Aurelian's brick (roman), cut stone (greek), or Constantinople's land walls: inner wall, outer wall and moat (theodosian)",
  draw(pen, o) {
    const kind = opt(o, 'kind', WALLS);
    const W = 320;
    const L = o.light;
    if (kind === 'theodosian') {
      // the inner wall and its great tower
      const iw = P();
      iw.rect(0, 48, W, 52);
      merlons(iw, 0, W, 48, 3.2, 3);
      iw.rect(W / 2 - 22, 16, 44, 84);
      merlons(iw, W / 2 - 22, W / 2 + 22, 16, 3.4, 3.2);
      pen.part(iw, face(pen, 'stone'));
      brickBands(pen, 0, W, 48, 100, 7);
      const tw = P();
      tw.rect(W / 2 - 22, 16, 44, 84);
      pen.ctx.save();
      pen.ctx.clip(tw);
      brickBands(pen, W / 2 - 22, W / 2 + 22, 16, 100, 7);
      pen.ctx.restore();
      const win = P();
      for (const wx of [W / 2 - 13, W / 2, W / 2 + 13]) arch(win, wx - 2.4, 4.8, 26, 34);
      voids(pen, win, 0.9);
      const ts = P();
      ts.rect(L > 0 ? W / 2 - 22 : W / 2 + 8, 16, 14, 84);
      shade(pen, ts, [W / 2 - 22, 16, W / 2 + 22, 100], 0.2);
      ashlar(pen, 0, W, 48, 100, 2.4, 6, 0.35);
      // the outer wall in front, lower, with towers at the ends of the stretch
      const ow = P();
      ow.rect(0, 66, W, 34);
      merlons(ow, 0, W, 66, 2.6, 2.6);
      ow.rect(-16, 52, 32, 48);
      ow.rect(W - 16, 52, 32, 48);
      merlons(ow, -16, 16, 52, 2.6, 2.6);
      merlons(ow, W - 16, W + 16, 52, 2.6, 2.6);
      pen.ctx.save();
      const cl = P();
      cl.rect(0, 0, W, 100);
      pen.ctx.clip(cl);
      pen.part(ow, face(pen, 'stone'));
      brickBands(pen, 0, W, 66, 100, 6);
      shade(pen, ow, [0, 52, W, 100], 0.1);
      pen.ctx.restore();
      const ol = P();
      seg(ol, 0, 66, W, 66);
      seg(ol, 16, 52, 16, 100);
      seg(ol, W - 16, 52, W - 16, 100);
      pen.line(ol, { w: 0.35, alpha: 0.6 });
      // the moat's breastwork
      const mo = P();
      mo.rect(0, 92, W, 8);
      merlons(mo, 0, W, 92, 1.6, 2);
      pen.part(mo, face(pen, 'stone'));
      const ml = P();
      seg(ml, 0, 92.5, W, 92.5);
      pen.line(ml, { w: 0.3, alpha: 0.5 });
      return;
    }
    const top = kind === 'roman' ? 62 : 66;
    const w = P();
    w.rect(0, top, W, 100 - top);
    merlons(w, 1, W, top, 3.4, 3);
    const tx = W / 2;
    const tw = kind === 'roman' ? 30 : 34;
    const tt = kind === 'roman' ? 40 : 38;
    w.rect(tx - tw / 2, tt, tw, 100 - tt);
    merlons(w, tx - tw / 2, tx + tw / 2, tt, 3.4, 3);
    pen.part(w, face(pen, kind === 'roman' ? 'earth' : 'stone'));
    if (kind === 'roman') {
      const br = P();
      for (let y = top + 2; y < 100; y += 1.6) seg(br, 0, y, W, y);
      for (let y = tt + 2; y < 100; y += 1.6) seg(br, tx - tw / 2, y, tx + tw / 2, y);
      detail(pen, br, 1.6, 0.22, 0.35);
      // the tower's chamber, with windows for the bolt-throwers
      const win = P();
      for (const wx of [tx - 8, tx + 8]) arch(win, wx - 2.6, 5.2, 48, 55);
      win.rect(tx - 4, 88, 8, 12);
      voids(pen, win, 0.9);
      const gallery = P();
      for (let x = 8; x < W; x += 16) {
        if (Math.abs(x - tx) < tw / 2 + 4) continue;
        arch(gallery, x, 3.4, 70, 75);
      }
      voids(pen, gallery, 0.85);
    } else {
      ashlar(pen, 0, W, top, 100, 3.6, 9, 0.6);
      ashlar(pen, tx - tw / 2, tx + tw / 2, tt, 100, 3.6, 9, 0.6);
      const win = P();
      for (const wx of [tx - 9, tx, tx + 9]) win.rect(wx - 1.6, 48, 3.2, 7);
      voids(pen, win, 0.9);
    }
    const ts = P();
    ts.rect(L > 0 ? tx - tw / 2 : tx + tw / 2 - tw * 0.3, tt, tw * 0.3, 100 - tt);
    shade(pen, ts, [tx - tw / 2, tt, tx + tw / 2, 100], 0.2);
  },
};

const tower: KitArt = {
  id: 'tower',
  kind: 'building',
  h: 20,
  aspect: 0.55,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a square stone tower: three storeys, arched windows, battlements',
  draw(pen, o) {
    const cx = 27.5;
    const hw = 17;
    const t = P();
    t.rect(cx - hw, 12, hw * 2, 88);
    merlons(t, cx - hw - 1.5, cx + hw + 1.5, 12, 4.5, 4.2);
    t.rect(cx - hw - 1.5, 11, hw * 2 + 3, 3);
    pen.part(t, face(pen, 'stone'));
    ashlar(pen, cx - hw, cx + hw, 14, 100, 3, 7, 0.5);
    const L = P();
    seg(L, cx - hw, 44, cx + hw, 44);
    seg(L, cx - hw, 72, cx + hw, 72);
    pen.line(L, { w: 0.4, alpha: 0.7 });
    const win = P();
    for (const wx of [cx - 8, cx + 8]) arch(win, wx - 3, 6, 24, 34);
    arch(win, cx - 3, 6, 54, 63);
    arch(win, cx - 5, 10, 86, 100);
    voids(pen, win, 0.92);
    const s = P();
    s.rect(o.light > 0 ? cx - hw : cx + hw * 0.4, 12, hw * 0.6, 88);
    shade(pen, s, [cx - hw, 12, cx + hw, 100], 0.2);
  },
};

const gate: KitArt = {
  id: 'gate',
  kind: 'building',
  h: 22,
  aspect: 1.35,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a city gate between two round-fronted towers, like the Porta Appia: the arch, a gallery of windows over it, battlements',
  draw(pen, o) {
    const cx = 67.5;
    const body = P();
    body.rect(cx - 30, 30, 60, 70);
    merlons(body, cx - 30, cx + 30, 30, 3.6, 3.4);
    pen.part(body, face(pen, 'stone'));
    ashlar(pen, cx - 30, cx + 30, 32, 100, 3.2, 8, 0.45);
    const op = P();
    arch(op, cx - 11, 22, 72, 100);
    voids(pen, op, 0.95, [cx - 11, 61, cx + 11, 100]);
    const vs = P();
    for (let v = 0; v <= 10; v++) {
      const a = Math.PI + (v / 10) * Math.PI;
      seg(vs, cx + Math.cos(a) * 11, 72 + Math.sin(a) * 11, cx + Math.cos(a) * 15, 72 + Math.sin(a) * 15);
    }
    pen.line(vs, { w: 0.35, alpha: 0.7 });
    const win = P();
    for (let k = -2; k <= 2; k++) arch(win, cx + k * 9 - 2.2, 4.4, 40, 47);
    for (let k = -2; k <= 2; k++) arch(win, cx + k * 9 - 2, 4, 52, 57);
    voids(pen, win, 0.9);
    for (const sx of [-1, 1]) {
      const tx = cx + sx * 40;
      const t = P();
      t.rect(tx - 15, 14, 30, 86);
      merlons(t, tx - 15, tx + 15, 14, 3.8, 3.4);
      pen.part(t, face(pen, 'stone'));
      ashlar(pen, tx - 15, tx + 15, 16, 100, 3.2, 8, 0.45);
      const tw = P();
      arch(tw, tx - 2.4, 4.8, 30, 37);
      arch(tw, tx - 2.4, 4.8, 54, 61);
      voids(pen, tw, 0.9);
      // the round front turns from the light
      const s = P();
      s.rect(o.light > 0 ? tx - 15 : tx + 5, 14, 10, 86);
      shade(pen, s, [tx - 15, 14, tx + 15, 100], 0.25);
      const s2 = P();
      s2.rect(o.light > 0 ? tx - 15 : tx + 11, 14, 4, 86);
      shade(pen, s2, [tx - 15, 14, tx + 15, 100], 0.15);
    }
  },
};

/* ------------------------------------------------------------------ monuments */

const triumphal: KitArt = {
  id: 'arch',
  kind: 'building',
  h: 28,
  aspect: 1.15,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { bays: [3, 1] },
  about: "a triumphal arch with its bronze four-horse chariot on top: three passages like Constantine's (bays 3) or one like Titus's (bays 1)",
  draw(pen, o) {
    const three = opt(o, 'bays', [3, 1]) === 3;
    const cx = 57.5;
    const m = 100 / 28;
    const hw = three ? 12.95 * m : 6.75 * m;
    const bodyTop = 100 - (three ? 15.2 : 11.2) * m;
    const atticTop = bodyTop - (three ? 5.8 : 4.4) * m;
    const b = P();
    b.rect(cx - hw, bodyTop, hw * 2, 100 - bodyTop);
    if (three) {
      arch(b, cx - 3.25 * m, 6.5 * m, 100 - 8.3 * m, 100, true);
      arch(b, cx - 9.1 * m, 3.4 * m, 100 - 5.7 * m, 100, true);
      arch(b, cx + 5.7 * m, 3.4 * m, 100 - 5.7 * m, 100, true);
    } else arch(b, cx - 2.65 * m, 5.3 * m, 100 - 5.6 * m, 100, true);
    pen.part(b, 'marble');
    const op = P();
    if (three) {
      arch(op, cx - 3.25 * m, 6.5 * m, 100 - 8.3 * m, 100);
      arch(op, cx - 9.1 * m, 3.4 * m, 100 - 5.7 * m, 100);
      arch(op, cx + 5.7 * m, 3.4 * m, 100 - 5.7 * m, 100);
    } else arch(op, cx - 2.65 * m, 5.3 * m, 100 - 5.6 * m, 100);
    voids(pen, op, 0.45);
    // columns on pedestals before the piers
    const axes = three ? [-11.4, -4.35, 4.35, 11.4] : [-5.4, -3.6, 3.6, 5.4];
    for (const a of axes) {
      const ax = cx + a * m;
      const ped = P();
      ped.rect(ax - 0.75 * m, 100 - 3.6 * m, 1.5 * m, 3.6 * m);
      pen.part(ped, 'marble');
      column(pen, { x: ax, foot: 100 - 3.6 * m, top: bodyTop + 2.2 * m, d: 0.85 * m, order: 'corinthian', light: o.light, role: three ? 'stone' : 'marble' });
      if (three) {
        // a captive Dacian on the attic over each column
        const f = P();
        f.rect(ax - 0.5 * m, atticTop - 0.2, 1 * m, 0.4 * m);
        f.moveTo(ax - 0.55 * m, atticTop);
        f.lineTo(ax - 0.45 * m, atticTop - 2.6 * m);
        f.quadraticCurveTo(ax, atticTop - 3.4 * m, ax + 0.45 * m, atticTop - 2.6 * m);
        f.lineTo(ax + 0.55 * m, atticTop);
        f.closePath();
        f.moveTo(ax + 0.42 * m, atticTop - 3.1 * m);
        f.arc(ax, atticTop - 3.1 * m, 0.42 * m, 0, TAU);
        pen.part(f, 'stone');
      }
    }
    entablature(pen, { x0: cx - hw - 0.4 * m, x1: cx + hw + 0.4 * m, y: bodyTop + 2.2 * m, h: 2.2 * m, order: 'corinthian' });
    // roundels and relief panels over the side passages, the spandrels' victories as lines
    const rl = P();
    if (three) {
      for (const sx of [-1, 1]) {
        const rx = cx + sx * 7.4 * m;
        rl.moveTo(rx + 1.6 * m, bodyTop + 6.6 * m);
        rl.arc(rx, bodyTop + 6.6 * m, 1.6 * m, 0, TAU);
        rl.rect(rx - 2.4 * m, 100 - 5.7 * m - 1.7 * m - 2.6 * m, 4.8 * m, 1.6 * m);
      }
    }
    rl.moveTo(cx - 3 * m, bodyTop + 6 * m);
    rl.quadraticCurveTo(cx - 2 * m, bodyTop + 4.6 * m, cx - 0.6 * m, bodyTop + 4.4 * m);
    rl.moveTo(cx + 3 * m, bodyTop + 6 * m);
    rl.quadraticCurveTo(cx + 2 * m, bodyTop + 4.6 * m, cx + 0.6 * m, bodyTop + 4.4 * m);
    detail(pen, rl, 1.2 * m, 0.35, 0.8);
    // the attic and its inscription
    const at = P();
    at.rect(cx - hw + 0.3 * m, atticTop, hw * 2 - 0.6 * m, bodyTop - atticTop);
    at.rect(cx - hw, atticTop - 0.6 * m, hw * 2, 0.8 * m);
    pen.part(at, 'marble');
    const ins = P();
    const iw = three ? 5.6 * m : 4 * m;
    ins.rect(cx - iw, atticTop + 0.8 * m, iw * 2, bodyTop - atticTop - 1.6 * m);
    pen.line(ins, { w: 0.4, alpha: 0.8 });
    const lt = P();
    const rows = 4;
    for (let r = 0; r < rows; r++) {
      const ly = atticTop + 1.4 * m + (r * (bodyTop - atticTop - 2.8 * m)) / (rows - 1);
      for (let x = cx - iw + 0.8 * m; x < cx + iw - 0.8 * m; x += 0.7 * m) if ((x * 7 + r * 3) % 5 > 0.7) seg(lt, x, ly - 0.35 * m, x, ly + 0.35 * m);
    }
    detail(pen, lt, 0.7 * m, 0.4, 0.9);
    // the bronze four-horse chariot: the kit's triumphal chariot, its general and team cast in bronze
    const qy = atticTop - 0.6 * m;
    statueOf(pen, 'chariot', { x: cx, y: qy, h: 6.4 * m, v: { kind: 'triumph' }, pose: 'stand', seed: 3 }, o, 'metal', 'bronze');
    shade(pen, b, [cx - hw, bodyTop, cx + hw, 100], 0.05);
  },
};

const columnTrajan: KitArt = {
  id: 'column-trajan',
  kind: 'building',
  h: 40,
  aspect: 0.28,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "Trajan's Column: the pedestal with its heaped arms and door, the laurel at the foot, the shaft with its frieze winding up twenty-three times, his statue on top",
  draw(pen, o) {
    const cx = 14;
    const m = 100 / 40;
    const g = 100;
    const pedTop = g - 5.4 * m;
    const ped = P();
    ped.rect(cx - 2.75 * m, pedTop, 5.5 * m, 5.4 * m);
    ped.rect(cx - 2.95 * m, pedTop - 0.5 * m, 5.9 * m, 0.6 * m);
    ped.rect(cx - 3 * m, g - 0.6 * m, 6 * m, 0.6 * m);
    pen.part(ped, 'marble');
    const pl = P();
    pl.rect(cx - 0.9 * m, g - 2.6 * m, 1.8 * m, 2.0 * m);
    pen.part(pl, 'dark');
    const ins = P();
    ins.rect(cx - 1.6 * m, pedTop + 0.6 * m, 3.2 * m, 1.6 * m);
    // heaped arms: shields and helmets as curls
    for (let k = 0; k < 7; k++) {
      const ax = cx - 2.4 * m + k * 0.8 * m;
      ins.moveTo(ax + 0.35 * m, g - 3.2 * m - (k % 2) * 0.4 * m);
      ins.arc(ax, g - 3.2 * m - (k % 2) * 0.4 * m, 0.35 * m, 0, TAU);
    }
    detail(pen, ins, 0.5 * m, 0.35, 0.8);
    // the shaft: a torus of laurel at its foot, then the drums
    const r0 = 1.85 * m;
    const r1 = 1.62 * m;
    const sb = pedTop - 0.5 * m;
    const st = g - 35 * m + 4.6 * m;
    const laurel = P();
    laurel.ellipse(cx, sb - 0.5 * m, r0 * 1.2, 0.7 * m, 0, 0, TAU);
    pen.part(laurel, 'marble');
    const sh = P();
    sh.moveTo(cx - r0, sb - 0.8 * m);
    sh.lineTo(cx - r1, st);
    sh.lineTo(cx + r1, st);
    sh.lineTo(cx + r0, sb - 0.8 * m);
    sh.closePath();
    pen.part(sh, 'marble');
    // the frieze: a band climbing the shaft, its edges seen as slanting lines across the front
    const turns = 23;
    const band = P();
    const len = sb - 0.8 * m - st;
    for (let k = 0; k <= turns; k++) {
      for (let j = 0; j <= 12; j++) {
        const a = (j / 12) * Math.PI - Math.PI / 2;
        const t = (k + (j / 12) * 0.5) / turns;
        if (t > 1) break;
        const y = sb - 0.8 * m - len * t;
        const r = r0 + (r1 - r0) * t;
        const x = cx + Math.sin(a) * r;
        if (j === 0) band.moveTo(x, y);
        else band.lineTo(x, y);
      }
    }
    detail(pen, band, len / turns, 0.32, 0.85);
    const figs = P();
    const rr = rng(o.seed, 11);
    for (let k = 0; k < turns; k++) {
      for (let j = 1; j < 10; j++) {
        if (rr() < 0.35) continue;
        const a = (j / 10) * Math.PI - Math.PI / 2;
        const t = (k + (j / 10) * 0.5 + 0.5) / turns;
        if (t > 1) continue;
        const y = sb - 0.8 * m - len * t;
        const r = r0 + (r1 - r0) * t;
        const x = cx + Math.sin(a) * r;
        seg(figs, x, y + (len / turns) * 0.15, x + 0.1, y + (len / turns) * 0.75);
      }
    }
    detail(pen, figs, len / turns / 2.2, 0.25, 0.6);
    const s2 = P();
    s2.rect(o.light > 0 ? cx - r0 : cx + r0 * 0.3, st, r0 * 0.7, sb - st);
    pen.ctx.save();
    pen.ctx.clip(sh);
    shade(pen, s2, [cx - r0, st, cx + r0, sb], 0.25);
    pen.ctx.restore();
    // the capital and the statue on its drum
    column(pen, { x: cx, foot: st + 0.3, top: st - 1.6 * m, d: r1 * 2, order: 'doric', light: o.light, flutes: false });
    const top = P();
    top.rect(cx - 1.4 * m, st - 3 * m, 2.8 * m, 1.4 * m);
    top.ellipse(cx, st - 3 * m, 1.4 * m, 0.6 * m, 0, Math.PI, TAU);
    // Trajan, in armour, with a spear
    const fy = st - 3.4 * m;
    top.moveTo(cx - 0.7 * m, fy);
    top.lineTo(cx - 0.55 * m, fy - 2.4 * m);
    top.lineTo(cx - 0.75 * m, fy - 2.5 * m);
    top.lineTo(cx - 0.5 * m, fy - 3.4 * m);
    top.lineTo(cx + 0.5 * m, fy - 3.4 * m);
    top.lineTo(cx + 0.7 * m, fy - 2.6 * m);
    top.lineTo(cx + 0.55 * m, fy - 2.4 * m);
    top.lineTo(cx + 0.7 * m, fy);
    top.closePath();
    top.moveTo(cx + 0.36 * m, fy - 3.75 * m);
    top.arc(cx, fy - 3.75 * m, 0.36 * m, 0, TAU);
    top.rect(cx + 0.95 * m, fy - 5 * m, 0.16 * m, 5 * m);
    pen.part(top, 'metal', { pigment: 'bronze' });
  },
};

const hadriansWall: KitArt = {
  id: 'hadrians-wall',
  kind: 'building',
  h: 14,
  aspect: 5,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: "Hadrian's Wall along the crags with a milecastle: its gate through the wall and the tower over it. tiles side to side",
  draw(pen, o) {
    const W = 500;
    // the crag, rising and falling, the same height at both ends so it tiles
    const crag = (x: number) => 72 + Math.sin((x / W) * TAU) * 9 + Math.sin((x / W) * TAU * 3 + 1.3) * 3;
    const ground = P();
    ground.moveTo(0, 100);
    for (let x = 0; x <= W; x += 5) ground.lineTo(x, crag(x) + 4);
    ground.lineTo(W, 100);
    ground.closePath();
    pen.part(ground, 'earth');
    const rocks = P();
    for (let x = 4; x < W - 8; x += 13) {
      const y = crag(x) + 6;
      seg(rocks, x, y, x + 3, y + 8 + ((x * 13) % 7));
      seg(rocks, x + 6, y + 2, x + 4, y + 10);
    }
    detail(pen, rocks, 6, 0.3, 0.6);
    // the wall: six metres of stone with a walk and a parapet
    const w = P();
    w.moveTo(0, crag(0) + 5);
    for (let x = 0; x <= W; x += 5) w.lineTo(x, crag(x) - 24);
    w.lineTo(W, crag(W) + 5);
    for (let x = W; x >= 0; x -= 5) w.lineTo(x, crag(x) + 5);
    w.closePath();
    const mer = P();
    for (let x = 1; x < W; x += 5.4) mer.rect(x, crag(x) - 27, 3, 3.2);
    pen.part(w, 'stone');
    pen.part(mer, 'stone');
    const c = P();
    for (let k = 1; k < 9; k++) {
      c.moveTo(0, crag(0) - 24 + k * 3.2);
      for (let x = 5; x <= W; x += 5) c.lineTo(x, crag(x) - 24 + k * 3.2);
    }
    detail(pen, c, 3.2, 0.25, 0.4);
    // the milecastle: a little walled fort against the wall, a gate north and a tower over it
    const mx = W * 0.62;
    const my = crag(mx);
    const mc = P();
    mc.rect(mx - 34, my - 30, 68, 34);
    mc.rect(mx - 12, my - 46, 24, 18);
    merlons(mc, mx - 34, mx + 34, my - 30, 3, 3);
    merlons(mc, mx - 12, mx + 12, my - 46, 3, 3);
    pen.part(mc, 'stone');
    const g = P();
    arch(g, mx - 5, 10, my - 16, my + 4);
    g.rect(mx - 3, my - 41, 6, 6);
    voids(pen, g, 0.92);
    ashlar(pen, mx - 34, mx + 34, my - 30, my + 4, 3.2, 8, 0.4);
    const s = P();
    s.rect(o.light > 0 ? mx - 34 : mx + 20, my - 30, 14, 34);
    shade(pen, s, [mx - 34, my - 30, mx + 34, my + 4], 0.2);
    // a turret a third of a mile on
    const tx = W * 0.15;
    const ty = crag(tx);
    const t = P();
    t.rect(tx - 9, ty - 38, 18, 38);
    merlons(t, tx - 9, tx + 9, ty - 38, 3, 2.8);
    pen.part(t, 'stone');
    const tw = P();
    tw.rect(tx - 2, ty - 32, 4, 5);
    voids(pen, tw, 0.9);
  },
};

export const ROME: readonly KitArt[] = [
  templeRoman,
  templeGreek,
  basilica,
  curia,
  colosseum,
  circus,
  pantheon,
  boxed(aqueduct),
  boxed(wall),
  tower,
  gate,
  triumphal,
  columnTrajan,
  boxed(hadriansWall),
];

// shared with the other drawers
export { merlons, ashlar, brickBands, arcade, roundShade };
