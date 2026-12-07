import type { KitArt } from '../types';
import { P, TAU, blob, circle, detail, ell, flame, glow, opt, poly, rng, seg, shade, voids } from './g';

/**
 * the things people hold, sit on, carry and burn, and the signs over the army: the standards,
 * the fasces, the labarum. small, so each keeps to a few strong shapes.
 */

const still = { still: 1 } as const;
const fr = (o: { frame: number; frames: number }) => o.frame / Math.max(1, o.frames);

/** a pole standing on the ground, x the centre */
function pole(x: number, top: number, w = 2.4): Path2D {
  const p = P();
  p.rect(x - w / 2, top, w, 100 - top);
  return p;
}

/** a cloth hanging from a crossbar, fluttering with phase f */
function cloth(x0: number, x1: number, top: number, h: number, f: number, k = 1): Path2D {
  const p = P();
  const w = x1 - x0;
  p.moveTo(x0, top);
  p.lineTo(x1, top);
  p.quadraticCurveTo(x1 + Math.sin(f * TAU) * 2 * k, top + h * 0.5, x1 + Math.sin(f * TAU + 1) * 1.5 * k, top + h);
  p.quadraticCurveTo(x0 + w / 2, top + h + Math.sin(f * TAU + 2) * 2 * k, x0 + Math.sin(f * TAU + 1.6) * 1.5 * k, top + h);
  p.quadraticCurveTo(x0 + Math.sin(f * TAU + 0.5) * 2 * k, top + h * 0.5, x0, top);
  p.closePath();
  return p;
}

const throne: KitArt = {
  id: 'throne',
  kind: 'prop',
  h: 1.7,
  aspect: 0.9,
  anchor: [0.5, 1],
  poses: still,
  about: 'a throne on its dais: a high back, arms ending in lions, a cushion, a footstool',
  draw(pen) {
    const p = P();
    p.rect(8, 90, 74, 10);
    p.rect(14, 84, 62, 6);
    pen.part(p, 'stone');
    const t = P();
    poly(t, [22, 84, 22, 8, 26, 4, 64, 4, 68, 8, 68, 84]);
    pen.part(t, 'gold');
    const back = P();
    back.rect(28, 12, 34, 40);
    pen.part(back, 'cloth', { pigment: 'imperial-purple' });
    const arms = P();
    for (const s of [-1, 1]) {
      const x = 45 + s * 26;
      arms.rect(x - 4, 50, 8, 34);
      circle(arms, x, 47, 5);
    }
    pen.part(arms, 'gold');
    const cush = P();
    blob(cush, [24, 60, 66, 60, 68, 66, 24, 66]);
    pen.part(cush, 'cloth', { pigment: 'tyrian' });
    const d = P();
    for (let y = 16; y < 50; y += 6) seg(d, 30, y, 60, y);
    seg(d, 45, 12, 45, 52);
    detail(pen, d, 6, 0.4, 0.4);
    shade(pen, t, [22, 4, 68, 84], 0.12);
  },
};

const curule: KitArt = {
  id: 'curule-chair',
  kind: 'prop',
  h: 0.9,
  aspect: 1.1,
  anchor: [0.5, 1],
  poses: still,
  about: "the curule chair of a magistrate: no back, curved legs crossed like an X, ivory",
  draw(pen) {
    const p = P();
    p.rect(10, 30, 90, 8);
    for (const s of [-1, 1]) {
      p.moveTo(55 - s * 40, 100);
      p.quadraticCurveTo(55 - s * 6, 70, 55 + s * 38, 38);
      p.lineTo(55 + s * 44, 38);
      p.quadraticCurveTo(55, 72, 55 - s * 32, 100);
      p.closePath();
    }
    pen.part(p, 'marble');
    const c = P();
    blob(c, [12, 30, 98, 30, 96, 22, 14, 22]);
    pen.part(c, 'cloth', { pigment: 'imperial-purple' });
    const f = P();
    circle(f, 55, 70, 4);
    pen.part(f, 'gold');
  },
};

const eagleStandard: KitArt = {
  id: 'eagle-standard',
  kind: 'prop',
  h: 2.9,
  aspect: 0.4,
  anchor: [0.5, 1],
  poses: still,
  about: "a legion's eagle, the aquila: a gold eagle with spread wings gripping a thunderbolt, on its pole",
  draw(pen) {
    const cx = 20;
    pen.part(pole(cx, 20, 2), 'wood');
    const p = P();
    // wings raised, head turned
    p.moveTo(cx - 2, 16);
    p.lineTo(cx - 14, 2);
    p.lineTo(cx - 16, 6);
    p.lineTo(cx - 10, 14);
    p.lineTo(cx - 15, 12);
    p.lineTo(cx - 6, 19);
    p.lineTo(cx - 3, 20);
    p.lineTo(cx + 3, 20);
    p.lineTo(cx + 6, 19);
    p.lineTo(cx + 15, 12);
    p.lineTo(cx + 10, 14);
    p.lineTo(cx + 16, 6);
    p.lineTo(cx + 14, 2);
    p.lineTo(cx + 2, 16);
    p.closePath();
    circle(p, cx + 1.4, 10, 2.4);
    poly(p, [cx + 3.4, 9.6, cx + 6, 11, cx + 3.4, 11.4]);
    // the thunderbolt in its claws
    poly(p, [cx - 6, 21, cx + 6, 21, cx + 4, 23, cx - 4, 23]);
    pen.part(p, 'gold');
    const d = P();
    for (let k = 0; k < 4; k++) {
      seg(d, cx - 4 - k * 2.6, 15 - k * 2.6, cx - 7 - k * 2.6, 10 - k * 2.6);
      seg(d, cx + 4 + k * 2.6, 15 - k * 2.6, cx + 7 + k * 2.6, 10 - k * 2.6);
    }
    detail(pen, d, 2.5, 0.3, 0.7);
    const g = P();
    g.rect(cx - 3, 40, 6, 3);
    g.rect(cx - 3, 60, 6, 3);
    poly(g, [cx - 1.4, 98, cx, 100, cx + 1.4, 98]);
    pen.part(g, 'metal');
  },
};

const draco: KitArt = {
  id: 'draco-standard',
  kind: 'prop',
  h: 3,
  aspect: 1.0,
  anchor: [0.15, 1],
  poses: { still: 1, fly: 4 },
  about: 'a draco: a metal dragon head with open jaws on a pole, its cloth body a windsock streaming behind; fly makes it ripple',
  draw(pen, o) {
    const f = o.pose === 'fly' ? fr(o) : 0.2;
    const x = 15;
    pen.part(pole(x, 22, 2), 'wood');
    const head = P();
    poly(head, [x - 6, 14, x + 4, 10, x + 12, 13, x + 6, 16, x + 12, 19, x + 3, 22, x - 6, 22]);
    circle(head, x - 2, 15, 1);
    pen.part(head, 'metal', { pigment: 'silver' });
    const body = P();
    const n = 12;
    const top: number[] = [];
    const bot: number[] = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const bx = x + 8 + t * 80;
      const wv = Math.sin(f * TAU - t * 6) * (2 + t * 7);
      const w = 5 * (1 - t * 0.7);
      top.push(bx, 18 + wv - w + t * 6);
      bot.push(bx, 18 + wv + w + t * 6);
    }
    body.moveTo(x - 6, 14);
    for (let i = 0; i < top.length; i += 2) body.lineTo(top[i], top[i + 1]);
    for (let i = bot.length - 2; i >= 0; i -= 2) body.lineTo(bot[i], bot[i + 1]);
    body.lineTo(x - 6, 22);
    body.closePath();
    pen.part(body, 'cloak');
    const sc = P();
    for (let i = 1; i < n; i += 2) seg(sc, top[i * 2], top[i * 2 + 1], bot[i * 2], bot[i * 2 + 1]);
    detail(pen, sc, 6, 0.4, 0.6);
  },
};

const vexillum: KitArt = {
  id: 'vexillum',
  kind: 'prop',
  h: 2.9,
  aspect: 0.45,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  about: 'a vexillum: a square red cloth hanging from a crossbar on a pole, fringed at its foot',
  draw(pen, o) {
    const f = o.pose === 'sway' ? fr(o) : 0;
    const cx = 22.5;
    pen.part(pole(cx, 6, 2), 'wood');
    const bar = P();
    bar.rect(cx - 16, 10, 32, 2);
    poly(bar, [cx - 2, 6, cx, 1, cx + 2, 6]);
    pen.part(bar, 'wood');
    pen.part(cloth(cx - 14, cx + 14, 12, 26, f), 'cloak');
    const fringe = P();
    for (let x = cx - 13; x <= cx + 13; x += 2) seg(fringe, x, 38, x + Math.sin(f * TAU + x) * 0.6, 41);
    detail(pen, fringe, 2, 0.4, 0.9);
    const l = P();
    seg(l, cx - 8, 22, cx + 8, 22);
    seg(l, cx - 6, 27, cx + 6, 27);
    detail(pen, l, 4, 0.8, 0.7);
  },
};

const labarum: KitArt = {
  id: 'labarum',
  kind: 'prop',
  h: 3,
  aspect: 0.5,
  anchor: [0.5, 1],
  poses: { still: 1, sway: 4 },
  about: "Constantine's labarum: the Chi-Rho in a gold wreath on top, a crossbar hung with a square banner of purple",
  draw(pen, o) {
    const f = o.pose === 'sway' ? fr(o) : 0;
    const cx = 25;
    pen.part(pole(cx, 14, 2), 'wood');
    const wr = P();
    circle(wr, cx, 8, 7);
    circle(wr, cx, 8, 5.2, true);
    pen.part(wr, 'gold');
    const x = P();
    seg(x, cx - 3.4, 4.6, cx + 3.4, 11.4);
    seg(x, cx + 3.4, 4.6, cx - 3.4, 11.4);
    seg(x, cx, 3, cx, 13);
    x.moveTo(cx, 3);
    x.quadraticCurveTo(cx + 3.6, 3.6, cx + 2.6, 6);
    x.quadraticCurveTo(cx + 1.6, 7.6, cx, 7);
    pen.line(x, { w: 1.1 });
    const bar = P();
    bar.rect(cx - 14, 17, 28, 2);
    pen.part(bar, 'gold');
    pen.part(cloth(cx - 12, cx + 12, 19, 22, f, 0.8), 'cloth', { pigment: 'imperial-purple' });
    const med = P();
    for (const dx of [-7, 0, 7]) circle(med, cx + dx, 27, 2.4);
    pen.part(med, 'gold');
  },
};

const banner: KitArt = {
  id: 'banner',
  kind: 'prop',
  h: 3.2,
  aspect: 0.9,
  anchor: [0.1, 1],
  poses: { still: 1, fly: 4 },
  about: 'a long swallow-tailed banner flying from a pole; fly makes it ripple',
  draw(pen, o) {
    const f = o.pose === 'fly' ? fr(o) : 0.15;
    const x = 9;
    pen.part(pole(x, 4, 2), 'wood');
    const p = P();
    const n = 10;
    const top: number[] = [];
    const bot: number[] = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const wv = Math.sin(f * TAU - t * 5) * (1 + t * 5);
      top.push(x + 1 + t * 76, 6 + wv + t * 3);
      bot.push(x + 1 + t * 76, 24 + wv - t * 4);
    }
    p.moveTo(x + 1, 6);
    for (let i = 0; i < top.length; i += 2) p.lineTo(top[i], top[i + 1]);
    // the swallowtail
    const ex = top[top.length - 2];
    const ey = (top[top.length - 1] + bot[bot.length - 1]) / 2;
    p.lineTo(ex - 12, ey);
    for (let i = bot.length - 2; i >= 0; i -= 2) p.lineTo(bot[i], bot[i + 1]);
    p.closePath();
    pen.part(p, 'cloak');
    const tip = P();
    poly(tip, [x - 2, 4, x, -0 + 0.5, x + 2, 4]);
    pen.part(tip, 'gold');
  },
};

const fasces: KitArt = {
  id: 'fasces',
  kind: 'prop',
  h: 1.5,
  aspect: 0.45,
  anchor: [0.5, 1],
  poses: still,
  about: 'the fasces: a bundle of rods bound with red straps, an axe blade standing out of it',
  draw(pen) {
    const cx = 22.5;
    const r = P();
    r.rect(cx - 7, 16, 14, 84);
    pen.part(r, 'wood');
    const rl = P();
    for (let k = -2; k <= 2; k++) seg(rl, cx + k * 2.8, 16, cx + k * 2.8, 100);
    detail(pen, rl, 2.8, 0.35, 0.7);
    const st = P();
    for (let y = 24; y < 96; y += 12) poly(st, [cx - 7.6, y, cx + 7.6, y + 4, cx + 7.6, y + 6.4, cx - 7.6, y + 2.4]);
    pen.part(st, 'cloak');
    const ax = P();
    ax.rect(cx - 1, 4, 2, 14);
    ax.moveTo(cx + 1, 6);
    ax.quadraticCurveTo(cx + 18, 2, cx + 20, 10);
    ax.quadraticCurveTo(cx + 18, 18, cx + 1, 14);
    ax.closePath();
    pen.part(ax, 'metal');
  },
};

const scroll: KitArt = {
  id: 'scroll',
  kind: 'prop',
  h: 0.32,
  aspect: 2.2,
  anchor: [0.5, 1],
  poses: still,
  options: { open: [true, false] },
  about: 'a papyrus scroll, open between its two rolls with lines of writing, or rolled shut',
  draw(pen, o) {
    const open = opt(o, 'open', [true, false]);
    if (!open) {
      const p = P();
      p.rect(30, 68, 160, 32);
      ell(p, 30, 84, 6, 16);
      pen.part(p, 'pale');
      const e = P();
      ell(e, 190, 84, 6, 16);
      pen.part(e, 'pale');
      const tie = P();
      tie.rect(104, 66, 8, 34);
      pen.part(tie, 'cloak');
      shade(pen, p, [24, 68, 196, 100], 0.15);
      return;
    }
    const sheet = P();
    sheet.rect(40, 20, 140, 72);
    pen.part(sheet, 'pale');
    const rolls = P();
    for (const x of [30, 190]) {
      rolls.rect(x - 10, 12, 20, 88);
      ell(rolls, x, 12, 10, 4);
    }
    pen.part(rolls, 'pale');
    shade(pen, rolls, [20, 8, 200, 100], 0.2);
    const t = P();
    const r = rng(o.seed, 70);
    for (const c0 of [48, 116]) {
      for (let y = 30; y < 86; y += 6) {
        let x = c0;
        while (x < c0 + 56) {
          const w = 3 + r() * 9;
          seg(t, x, y, Math.min(c0 + 56, x + w), y);
          x += w + 2;
        }
      }
    }
    detail(pen, t, 3, 0.8, 0.8);
  },
};

const waxTablet: KitArt = {
  id: 'wax-tablet',
  kind: 'prop',
  h: 0.2,
  aspect: 1.6,
  anchor: [0.5, 1],
  poses: still,
  about: 'a pair of wax tablets open on their hinge, the dark wax scratched with writing, a stylus beside',
  draw(pen, o) {
    const p = P();
    p.rect(6, 22, 70, 74);
    p.rect(84, 22, 70, 74);
    pen.part(p, 'wood');
    const w = P();
    w.rect(13, 29, 56, 60);
    w.rect(91, 29, 56, 60);
    pen.part(w, 'dark', { pigment: 'umber' });
    const t = P();
    const r = rng(o.seed, 71);
    for (const x0 of [17, 95]) {
      for (let y = 36; y < 84; y += 7) {
        let x = x0;
        while (x < x0 + 46) {
          const ww = 2 + r() * 7;
          seg(t, x, y, Math.min(x0 + 46, x + ww), y + (r() - 0.5));
          x += ww + 2;
        }
      }
    }
    pen.line(t, { w: 0.9, alpha: 0.5 });
    const h = P();
    h.rect(76, 40, 8, 4);
    h.rect(76, 70, 8, 4);
    pen.part(h, 'rope');
    const st = P();
    poly(st, [150, 6, 156, 6, 104, 100, 100, 98]);
    pen.part(st, 'metal');
  },
};

const lyre: KitArt = {
  id: 'lyre',
  kind: 'prop',
  h: 0.9,
  aspect: 0.85,
  anchor: [0.5, 1],
  poses: still,
  about: 'a kithara, the concert lyre Nero played: a wooden sound box, two arms curving up to the crossbar, seven strings',
  draw(pen) {
    const cx = 42.5;
    const p = P();
    p.moveTo(cx - 30, 100);
    p.lineTo(cx - 34, 62);
    p.quadraticCurveTo(cx - 44, 30, cx - 26, 10);
    p.lineTo(cx - 20, 14);
    p.quadraticCurveTo(cx - 30, 36, cx - 18, 62);
    p.lineTo(cx + 18, 62);
    p.quadraticCurveTo(cx + 30, 36, cx + 20, 14);
    p.lineTo(cx + 26, 10);
    p.quadraticCurveTo(cx + 44, 30, cx + 34, 62);
    p.lineTo(cx + 30, 100);
    p.closePath();
    pen.part(p, 'wood');
    const bar = P();
    bar.rect(cx - 30, 12, 60, 4);
    pen.part(bar, 'gold');
    const s = P();
    for (let k = -3; k <= 3; k++) seg(s, cx + k * 3.4, 16, cx + k * 4.2, 80);
    pen.line(s, { w: 0.5, alpha: 0.9 });
    const br = P();
    br.rect(cx - 16, 80, 32, 3);
    pen.part(br, 'gold');
    shade(pen, p, [cx - 44, 10, cx + 44, 100], 0.1);
  },
};

const amphora: KitArt = {
  id: 'amphora',
  kind: 'prop',
  h: 1.1,
  aspect: 0.45,
  anchor: [0.5, 1],
  poses: still,
  about: 'an amphora, the clay jar for wine and oil: two handles, a long neck, a pointed foot sunk in the ground',
  draw(pen, o) {
    const r = rng(o.seed, 72);
    const cx = 22.5;
    const w = 15 + r() * 3;
    const p = P();
    p.moveTo(cx - 3, 4);
    p.lineTo(cx + 3, 4);
    p.lineTo(cx + 3.6, 26);
    p.quadraticCurveTo(cx + w * 1.2, 32, cx + w * 0.9, 62);
    p.quadraticCurveTo(cx + w * 0.6, 86, cx + 2, 92);
    p.lineTo(cx + 1.2, 100);
    p.lineTo(cx - 1.2, 100);
    p.lineTo(cx - 2, 92);
    p.quadraticCurveTo(cx - w * 0.6, 86, cx - w * 0.9, 62);
    p.quadraticCurveTo(cx - w * 1.2, 32, cx - 3.6, 26);
    p.closePath();
    pen.part(p, 'earth');
    const h = P();
    for (const s of [-1, 1]) {
      h.moveTo(cx + s * 3, 8);
      h.quadraticCurveTo(cx + s * 13, 8, cx + s * 11, 30);
      h.lineTo(cx + s * 8.6, 30);
      h.quadraticCurveTo(cx + s * 10, 12, cx + s * 3, 12);
      h.closePath();
    }
    pen.part(h, 'earth');
    const sh = P();
    sh.rect(o.light > 0 ? cx - w * 1.2 : cx + 4, 20, w * 1.2 - 4, 76);
    pen.ctx.save();
    pen.ctx.clip(p);
    shade(pen, sh, [cx - w * 1.2, 20, cx + w * 1.2, 96], 0.25);
    pen.ctx.restore();
    const rim = P();
    rim.rect(cx - 4.4, 2.5, 8.8, 3);
    pen.part(rim, 'earth');
  },
};

const couch: KitArt = {
  id: 'couch',
  kind: 'prop',
  h: 1.2,
  aspect: 2.3,
  anchor: [0.5, 1],
  poses: still,
  about: 'a dining couch with its cushions and a little round three-legged table before it',
  draw(pen) {
    const p = P();
    p.rect(20, 50, 180, 12);
    p.rect(26, 62, 6, 38);
    p.rect(188, 62, 6, 38);
    p.moveTo(20, 50);
    p.quadraticCurveTo(10, 30, 26, 22);
    p.lineTo(32, 26);
    p.quadraticCurveTo(24, 34, 32, 50);
    p.closePath();
    pen.part(p, 'wood');
    const m = P();
    blob(m, [22, 50, 200, 50, 198, 40, 24, 40]);
    blob(m, [30, 42, 56, 30, 64, 40, 34, 46]);
    pen.part(m, 'cloth', { pigment: 'tyrian' });
    const cl = P();
    for (let x = 40; x < 196; x += 12) seg(cl, x, 41, x + 4, 49);
    detail(pen, cl, 6, 0.4, 0.4);
    const t = P();
    ell(t, 120, 70, 26, 3);
    t.rect(104, 71, 2.4, 29);
    t.rect(134, 71, 2.4, 29);
    t.rect(119, 71, 2.4, 29);
    pen.part(t, 'wood');
    const food = P();
    circle(food, 112, 66, 3.4);
    circle(food, 122, 65, 4);
    circle(food, 131, 66.4, 3);
    pen.part(food, 'accent');
  },
};

const cart: KitArt = {
  id: 'cart',
  kind: 'prop',
  h: 1.9,
  aspect: 1.9,
  anchor: [0.5, 1],
  poses: { still: 1, roll: 4 },
  about: 'an ox cart: a plank bed with slatted sides, the shaft forward, two wheels with spokes; roll turns them',
  draw(pen, o) {
    const ph = o.pose === 'roll' ? fr(o) * (Math.PI / 3) : 0;
    const p = P();
    p.rect(20, 46, 120, 10);
    for (let x = 22; x < 138; x += 10) p.rect(x, 26, 2.4, 20);
    p.rect(20, 24, 120, 3);
    poly(p, [138, 50, 188, 58, 188, 61, 138, 55]);
    pen.part(p, 'wood');
    const w = P();
    const sp = P();
    for (const x of [48, 112]) {
      circle(w, x, 78, 22);
      circle(w, x, 78, 18, true);
      circle(w, x, 78, 4);
      for (let k = 0; k < 6; k++) {
        const a = ph + (k * Math.PI) / 3;
        poly(sp, [x + Math.cos(a) * 4 - Math.sin(a) * 1.2, 78 + Math.sin(a) * 4 + Math.cos(a) * 1.2, x + Math.cos(a) * 19 - Math.sin(a) * 1.2, 78 + Math.sin(a) * 19 + Math.cos(a) * 1.2, x + Math.cos(a) * 19 + Math.sin(a) * 1.2, 78 + Math.sin(a) * 19 - Math.cos(a) * 1.2, x + Math.cos(a) * 4 + Math.sin(a) * 1.2, 78 + Math.sin(a) * 4 - Math.cos(a) * 1.2]);
      }
    }
    pen.part(w, 'wood');
    pen.part(sp, 'wood');
    shade(pen, p, [20, 24, 188, 61], 0.1);
  },
};

function fireProp(id: string, about: string, h: number, aspect: number, draw: KitArt['draw']): KitArt {
  return { id, kind: 'prop', h, aspect, anchor: [0.5, 1], poses: { burn: 4, still: 1 }, about, draw };
}

const campfire = fireProp('campfire', 'a campfire: crossed logs, flames that lick and lean in burn, light round it', 1.2, 1.3, (pen, o) => {
  const f = fr(o);
  const l = P();
  poly(l, [20, 96, 26, 90, 110, 98, 106, 100]);
  poly(l, [110, 96, 104, 90, 20, 98, 24, 100]);
  pen.part(l, 'wood');
  const st = P();
  for (let k = 0; k < 7; k++) ell(st, 14 + k * 17, 97, 8, 3.4);
  pen.part(st, 'stone');
  flame(pen, 65, 94, 34, 70, f);
  // the light stays inside the box: a glow wider than it was cut off square at the box's edges,
  // a pale box round the fire on a dark ground
  glow(pen, 65, 64, 35, 0.5);
});

const torch = fireProp('torch', 'a torch on its pole: pitch-soaked wrapping and a flame that streams in burn', 1.9, 0.4, (pen, o) => {
  const f = fr(o);
  const cx = 20;
  pen.part(pole(cx, 22, 2.4), 'wood');
  const head = P();
  poly(head, [cx - 4, 16, cx + 4, 16, cx + 3, 26, cx - 3, 26]);
  pen.part(head, 'rope');
  flame(pen, cx, 17, 8, 15, f);
  glow(pen, cx, 10, 18, 0.5);
});

const brazier = fireProp('brazier', 'a bronze brazier on three lion legs, coals glowing and flames over them in burn', 1.2, 0.8, (pen, o) => {
  const f = fr(o);
  const cx = 40;
  const p = P();
  p.moveTo(cx - 30, 38);
  p.lineTo(cx + 30, 38);
  p.quadraticCurveTo(cx + 26, 56, cx, 58);
  p.quadraticCurveTo(cx - 26, 56, cx - 30, 38);
  p.closePath();
  for (const s of [-1, 0, 1]) poly(p, [cx + s * 18 - 2, 52, cx + s * 24 - 2, 96, cx + s * 26, 100, cx + s * 24 + 2, 96, cx + s * 18 + 2, 52]);
  pen.part(p, 'metal', { pigment: 'bronze' });
  const coal = P();
  for (let k = 0; k < 6; k++) circle(coal, cx - 22 + k * 9, 38, 4);
  pen.part(coal, 'fire', { pigment: 'ember' });
  // flames and light kept inside the box: a tongue past its top was cut flat, and its outline
  // drew a dark line over the fire
  flame(pen, cx, 38, 30, 26, f);
  glow(pen, cx, 34, 32, 0.5);
});

const cabbage: KitArt = {
  id: 'cabbage',
  kind: 'prop',
  h: 0.35,
  aspect: 1.3,
  anchor: [0.5, 1],
  poses: still,
  about: "a cabbage, of the kind Diocletian grew at Split instead of coming back to rule",
  draw(pen, o) {
    const r = rng(o.seed, 73);
    const cx = 65;
    const out = P();
    for (let k = 0; k < 7; k++) {
      const a = Math.PI + (k / 6) * Math.PI;
      const x = cx + Math.cos(a) * 44;
      const y = 74 + Math.sin(a) * 36;
      blob(out, [cx, 96, x - 12, y + 10, x + Math.cos(a) * 14, y + Math.sin(a) * 14 - 4, x + 14, y + 6]);
    }
    out.rect(cx - 34, 90, 68, 10);
    pen.part(out, 'plant');
    shade(pen, out, [0, 20, 130, 100], 0.2);
    const head = P();
    circle(head, cx, 62, 30 + r() * 3);
    pen.part(head, 'plant');
    const v = P();
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI * 0.9 + k * 0.3;
      v.moveTo(cx, 62);
      v.quadraticCurveTo(cx + Math.cos(a) * 16, 62 + Math.sin(a) * 26, cx + Math.cos(a) * 28, 62 + Math.sin(a) * 26);
    }
    v.moveTo(cx - 26, 70);
    v.quadraticCurveTo(cx, 40, cx + 26, 72);
    detail(pen, v, 6, 0.8, 0.7);
  },
};

const roses: KitArt = {
  id: 'roses',
  kind: 'prop',
  h: 0.9,
  aspect: 2.6,
  anchor: [0.5, 1],
  poses: still,
  about: 'a heap of rose petals, as Elagabalus is said to have dropped on his guests until some smothered (the Augustan History, not to be trusted)',
  draw(pen, o) {
    const r = rng(o.seed, 74);
    const heap = P();
    heap.moveTo(4, 100);
    heap.quadraticCurveTo(60, 14, 130, 12);
    heap.quadraticCurveTo(200, 14, 256, 100);
    heap.closePath();
    pen.part(heap, 'accent', { pigment: 'rose' });
    const pet = P();
    for (let k = 0; k < 90; k++) {
      const x = 14 + r() * 232;
      const top = 100 - 86 * Math.sin((Math.PI * (x - 4)) / 252);
      const y = top + r() * (100 - top);
      const a = r() * TAU;
      ell(pet, x, Math.min(95, y + 2), 4.4, 2.6, a);
    }
    pen.part(pet, 'accent', { pigment: 'rose' });
    detail(pen, pet, 4, 0.4, 0.5);
    shade(pen, heap, [4, 12, 256, 100], 0.15);
  },
};

const mushroom: KitArt = {
  id: 'mushroom',
  kind: 'prop',
  h: 0.16,
  aspect: 1.1,
  anchor: [0.5, 1],
  poses: still,
  about: "an orange Caesar's mushroom, the kind Claudius loved and that Agrippina, the story goes, poisoned for him",
  draw(pen) {
    const st = P();
    poly(st, [46, 100, 48, 54, 62, 54, 64, 100]);
    pen.part(st, 'pale');
    const cap = P();
    cap.moveTo(10, 58);
    cap.quadraticCurveTo(12, 8, 55, 8);
    cap.quadraticCurveTo(98, 8, 100, 58);
    cap.quadraticCurveTo(55, 66, 10, 58);
    cap.closePath();
    pen.part(cap, 'accent', { pigment: 'saffron' });
    const g = P();
    for (let x = 16; x < 96; x += 5) seg(g, x, 59, 55 + (x - 55) * 0.5, 54);
    detail(pen, g, 5, 0.5, 0.6);
    const ring = P();
    ring.rect(44, 66, 22, 5);
    pen.part(ring, 'pale');
  },
};

const knot: KitArt = {
  id: 'knot',
  kind: 'prop',
  h: 1.2,
  aspect: 2.0,
  anchor: [0.5, 1],
  poses: { still: 1, cut: 2 },
  about: "the Gordian knot binding the yoke to the wagon's pole at Gordion; cut shows it as Alexander left it, in two",
  draw(pen, o) {
    const cut = o.pose === 'cut' && o.frame > 0;
    const p = P();
    p.rect(0, 52, 200, 8);
    p.rect(118, 30, 6, 70);
    p.rect(100, 26, 42, 6);
    pen.part(p, 'wood');
    const r = rng(o.seed, 75);
    const k = P();
    const cx = 120;
    if (!cut) {
      // a tangle of cornel bark with no end showing
      for (let i = 0; i < 26; i++) {
        const a = r() * TAU;
        const rx = 10 + r() * 14;
        const ry = 8 + r() * 12;
        k.moveTo(cx + Math.cos(a) * rx, 56 + Math.sin(a) * ry);
        k.ellipse(cx, 56, rx, ry, r() * Math.PI, a, a + Math.PI * (0.8 + r()));
      }
      const blobP = P();
      ell(blobP, cx, 56, 20, 16);
      pen.part(blobP, 'rope');
      pen.line(k, { w: 1.4, alpha: 0.9 });
      shade(pen, blobP, [cx - 20, 40, cx + 20, 72], 0.15);
    } else {
      // two halves fallen apart, loose ends hanging
      for (const s of [-1, 1]) {
        const h = P();
        h.moveTo(cx + s * 2, 40);
        h.quadraticCurveTo(cx + s * 22, 44, cx + s * 18, 68);
        h.quadraticCurveTo(cx + s * 6, 74, cx + s * 2, 70);
        h.closePath();
        pen.part(h, 'rope');
        const ends = P();
        for (let i = 0; i < 5; i++) {
          ends.moveTo(cx + s * (4 + i * 3), 68);
          ends.quadraticCurveTo(cx + s * (6 + i * 3), 80, cx + s * (2 + i * 4), 92 - i * 2);
        }
        pen.line(ends, { w: 1.2, alpha: 0.9 });
      }
    }
  },
};

const pithos: KitArt = {
  id: 'pithos',
  kind: 'prop',
  h: 1.6,
  aspect: 1.7,
  anchor: [0.5, 1],
  poses: still,
  about: 'a great clay storage jar lying on its side, the kind Diogenes lived in at Corinth, its mouth dark',
  draw(pen) {
    const p = P();
    p.moveTo(30, 54);
    p.quadraticCurveTo(40, 6, 100, 6);
    p.quadraticCurveTo(160, 6, 158, 54);
    p.quadraticCurveTo(160, 100, 100, 100);
    p.quadraticCurveTo(40, 100, 30, 54);
    p.closePath();
    p.rect(12, 30, 22, 48);
    pen.part(p, 'earth');
    const m = P();
    ell(m, 14, 54, 8, 22);
    voids(pen, m, 0.95);
    const bands = P();
    for (const x of [60, 90, 120]) {
      bands.moveTo(x, 8);
      bands.quadraticCurveTo(x + 12, 54, x, 99);
    }
    detail(pen, bands, 10, 1, 0.6);
    const sh = P();
    sh.rect(0, 62, 170, 40);
    pen.ctx.save();
    pen.ctx.clip(p);
    shade(pen, sh, [0, 62, 170, 100], 0.3);
    pen.ctx.restore();
  },
};

const blackStone: KitArt = {
  id: 'black-stone',
  kind: 'prop',
  h: 2.6,
  aspect: 1.4,
  anchor: [0.5, 1],
  poses: { still: 1, roll: 4 },
  about: "the black stone of Emesa, Elagabalus's god: a cone of dark rock on a gilded chariot, as he brought it to Rome; roll turns the wheels",
  draw(pen, o) {
    const ph = o.pose === 'roll' ? fr(o) * (Math.PI / 4) : 0;
    const c = P();
    poly(c, [20, 66, 24, 46, 120, 46, 124, 66]);
    pen.part(c, 'gold');
    const d = P();
    for (let x = 30; x < 120; x += 8) circle(d, x, 56, 2.4);
    detail(pen, d, 8, 0.4, 0.7);
    const st = P();
    st.moveTo(42, 46);
    st.quadraticCurveTo(50, 20, 70, 6);
    st.quadraticCurveTo(76, 4, 82, 8);
    st.quadraticCurveTo(98, 22, 104, 46);
    st.closePath();
    pen.part(st, 'dark', { pigment: 'black-glaze' });
    const sh = P();
    seg(sh, 64, 14, 58, 40);
    seg(sh, 78, 12, 86, 38);
    pen.line(sh, { w: 0.6, alpha: 0.5 });
    const w = P();
    const sp = P();
    for (const x of [44, 100]) {
      circle(w, x, 80, 19);
      circle(w, x, 80, 15.5, true);
      for (let k = 0; k < 4; k++) {
        const a = ph + (k * Math.PI) / 4;
        seg(sp, x - Math.cos(a) * 15, 80 - Math.sin(a) * 15, x + Math.cos(a) * 15, 80 + Math.sin(a) * 15);
      }
    }
    pen.part(w, 'gold');
    pen.line(sp, { w: 1.6 });
    const pole2 = P();
    poly(pole2, [122, 60, 138, 70, 138, 73, 122, 64]);
    pen.part(pole2, 'wood');
  },
};

const coinPile: KitArt = {
  id: 'coin-pile',
  kind: 'prop',
  h: 0.35,
  aspect: 2.0,
  anchor: [0.5, 1],
  poses: still,
  about: 'a heap of gold coins with a few stacks and strays',
  draw(pen, o) {
    const r = rng(o.seed, 76);
    const heap = P();
    heap.moveTo(14, 100);
    heap.quadraticCurveTo(70, 26, 100, 26);
    heap.quadraticCurveTo(130, 26, 186, 100);
    heap.closePath();
    pen.part(heap, 'gold');
    const c = P();
    for (let k = 0; k < 40; k++) {
      const x = 24 + r() * 152;
      const top = 100 - 74 * Math.sin((Math.PI * (x - 14)) / 172);
      ell(c, x, top + r() * (100 - top) * 0.7 + 3, 6, 2.2);
    }
    for (const x of [10, 186]) for (let k = 0; k < 4; k++) ell(c, x, 96 - k * 4, 7, 2.4);
    pen.part(c, 'gold');
    detail(pen, c, 3, 0.4, 0.6);
    shade(pen, heap, [14, 26, 186, 100], 0.15);
  },
};

const crown: KitArt = {
  id: 'crown',
  kind: 'prop',
  h: 0.2,
  aspect: 1.6,
  anchor: [0.5, 1],
  poses: still,
  about: 'a gold crown set with jewels, its band rising in points',
  draw(pen) {
    const p = P();
    p.moveTo(14, 100);
    p.lineTo(146, 100);
    p.lineTo(150, 30);
    p.lineTo(128, 56);
    p.lineTo(104, 14);
    p.lineTo(80, 50);
    p.lineTo(56, 14);
    p.lineTo(32, 56);
    p.lineTo(10, 30);
    p.closePath();
    pen.part(p, 'gold');
    const j = P();
    for (const x of [40, 80, 120]) circle(j, x, 80, 6);
    for (const x of [10, 56, 104, 150]) circle(j, x, 28, 4);
    pen.part(j, 'accent');
    const b = P();
    seg(b, 14, 68, 146, 68);
    pen.line(b, { w: 1.2, alpha: 0.7 });
    shade(pen, p, [10, 14, 150, 100], 0.12);
  },
};

const laurel: KitArt = {
  id: 'laurel',
  kind: 'prop',
  h: 0.25,
  aspect: 1.2,
  anchor: [0.5, 1],
  poses: still,
  about: 'a laurel wreath, the triumphing general\'s, open at the front, ribbons hanging',
  draw(pen) {
    const cx = 60;
    const p = P();
    for (const s of [-1, 1]) {
      for (let k = 0; k < 9; k++) {
        const a = Math.PI / 2 + s * (0.35 + k * 0.29);
        const x = cx + Math.cos(a) * 38;
        const y = 50 + Math.sin(a) * 38;
        ell(p, x, y, 8, 3.4, a + s * 0.9);
      }
    }
    pen.part(p, 'plant');
    const rb = P();
    for (const s of [-1, 1]) poly(rb, [cx + s * 6, 86, cx + s * 16, 100, cx + s * 12, 100, cx + s * 4, 90]);
    pen.part(rb, 'cloak');
  },
};

const sword: KitArt = {
  id: 'sword',
  kind: 'prop',
  h: 0.75,
  aspect: 0.3,
  anchor: [0.5, 1],
  poses: still,
  about: 'a gladius planted point down: a short broad blade, a ribbed grip, a round pommel',
  draw(pen) {
    const cx = 15;
    const b = P();
    poly(b, [cx - 4, 34, cx + 4, 34, cx + 4, 88, cx, 100, cx - 4, 88]);
    pen.part(b, 'metal');
    const l = P();
    seg(l, cx, 36, cx, 94);
    pen.line(l, { w: 0.6, alpha: 0.6 });
    const h = P();
    h.rect(cx - 9, 30, 18, 4);
    h.rect(cx - 2.6, 10, 5.2, 20);
    circle(h, cx, 8, 5);
    pen.part(h, 'wood');
    const g = P();
    for (let y = 14; y < 30; y += 4) seg(g, cx - 2.6, y, cx + 2.6, y);
    detail(pen, g, 4, 0.5, 0.7);
  },
};

const spears: KitArt = {
  id: 'spears',
  kind: 'prop',
  h: 2.4,
  aspect: 0.8,
  anchor: [0.5, 1],
  poses: still,
  about: 'a stack of spears leaned together, points up, as a unit leaves them in camp',
  draw(pen) {
    const p = P();
    const tips = P();
    for (let k = 0; k < 7; k++) {
      const bx = 8 + k * 10.6;
      const tx = 34 + k * 2;
      const a = Math.atan2(4 - 100, tx - bx);
      const nx = -Math.sin(a) * 0.8;
      const ny = Math.cos(a) * 0.8;
      poly(p, [bx + nx, 100 + ny, tx + nx, 8 + ny, tx - nx, 8 - ny, bx - nx, 100 - ny]);
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      poly(tips, [tx + nx * 2, 8 + ny * 2, tx + ux * 8, 8 + uy * 8, tx - nx * 2, 8 - ny * 2]);
    }
    pen.part(p, 'wood');
    pen.part(tips, 'metal');
    const tie = P();
    tie.rect(32, 34, 16, 4);
    pen.part(tie, 'rope');
  },
};

const chest: KitArt = {
  id: 'chest',
  kind: 'prop',
  h: 0.7,
  aspect: 1.6,
  anchor: [0.5, 1],
  poses: still,
  options: { open: [false, true] },
  about: 'a wooden chest bound with iron; open shows the gold inside',
  draw(pen, o) {
    const open = opt(o, 'open', [false, true]);
    const b = P();
    b.rect(14, 44, 132, 56);
    pen.part(b, 'wood');
    if (open) {
      const gold = P();
      gold.moveTo(16, 46);
      gold.quadraticCurveTo(80, 26, 144, 46);
      gold.closePath();
      pen.part(gold, 'gold');
      glow(pen, 80, 40, 30, 0.3);
      const lid = P();
      poly(lid, [14, 44, 2, 6, 132, 6, 146, 44, 138, 44, 126, 12, 10, 12, 22, 44]);
      pen.part(lid, 'wood');
    } else {
      const lid = P();
      lid.moveTo(12, 46);
      lid.quadraticCurveTo(80, 10, 148, 46);
      lid.closePath();
      pen.part(lid, 'wood');
    }
    const bands = P();
    for (const x of [30, 128]) bands.rect(x, open ? 44 : 20, 5, open ? 56 : 80);
    bands.rect(74, 56, 12, 12);
    pen.part(bands, 'metal');
    shade(pen, b, [14, 44, 146, 100], 0.15);
  },
};

const cage: KitArt = {
  id: 'cage',
  kind: 'prop',
  h: 1.8,
  aspect: 1.3,
  anchor: [0.5, 1],
  poses: still,
  about: 'a wooden cage on a low sledge, for the beasts of the arena, its bars and its sliding door',
  draw(pen) {
    const p = P();
    p.rect(8, 88, 114, 12);
    p.rect(8, 10, 114, 8);
    for (let x = 10; x < 122; x += 11) p.rect(x, 18, 3.4, 70);
    pen.part(p, 'wood');
    const d = P();
    d.rect(10, 18, 112, 70);
    voids(pen, d, pen.paint.mode === 'silhouette' ? 0.25 : 0.35);
    const iron = P();
    for (const y of [40, 64]) iron.rect(8, y, 114, 2.4);
    pen.part(iron, 'metal');
  },
};

const well: KitArt = {
  id: 'well',
  kind: 'prop',
  h: 2.4,
  aspect: 0.9,
  anchor: [0.5, 1],
  poses: still,
  about: 'a well: a round stone curb, a timber frame with its pulley, rope and bucket',
  draw(pen) {
    const cx = 45;
    const c = P();
    c.rect(cx - 30, 66, 60, 34);
    ell(c, cx, 66, 30, 5);
    pen.part(c, 'stone');
    const cl = P();
    for (let y = 72; y < 100; y += 6) seg(cl, cx - 30, y, cx + 30, y);
    detail(pen, cl, 6, 0.5, 0.5);
    const f = P();
    f.rect(cx - 28, 14, 4, 54);
    f.rect(cx + 24, 14, 4, 54);
    f.rect(cx - 32, 10, 64, 5);
    circle(f, cx, 20, 5);
    pen.part(f, 'wood');
    const r = P();
    seg(r, cx, 20, cx, 50);
    pen.line(r, { w: 0.8 });
    const b = P();
    poly(b, [cx - 7, 50, cx + 7, 50, cx + 5.4, 62, cx - 5.4, 62]);
    pen.part(b, 'wood');
    shade(pen, c, [cx - 30, 60, cx + 30, 100], 0.15);
  },
};

/* ------------------------------------------------------------------ emblems */

const chiRho: KitArt = {
  id: 'chi-rho',
  kind: 'emblem',
  h: 1,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: still,
  about: 'the Chi-Rho, the first two letters of Christ in Greek, in a ring: the sign Constantine is said to have seen',
  draw(pen) {
    const ring = P();
    circle(ring, 50, 50, 46);
    circle(ring, 50, 50, 39, true);
    pen.part(ring, 'gold');
    const p = P();
    // the chi: two crossing strokes
    const w = 5;
    for (const s of [-1, 1]) {
      const a = Math.atan2(68, s * 46);
      const nx = -Math.sin(a) * w;
      const ny = Math.cos(a) * w;
      poly(p, [50 - s * 23 + nx, 16 + ny, 50 + s * 23 + nx, 84 + ny, 50 + s * 23 - nx, 84 - ny, 50 - s * 23 - nx, 16 - ny]);
    }
    // the rho: a stem with its bowl
    p.rect(46, 12, 8, 76);
    p.moveTo(54, 12);
    p.quadraticCurveTo(78, 12, 76, 28);
    p.quadraticCurveTo(74, 44, 54, 44);
    p.lineTo(54, 37);
    p.quadraticCurveTo(68, 37, 68, 28);
    p.quadraticCurveTo(68, 19, 54, 19);
    p.closePath();
    pen.part(p, 'gold');
  },
};

const sunDisc: KitArt = {
  id: 'sun-disc',
  kind: 'emblem',
  h: 1,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: { still: 1, turn: 4 },
  about: 'the sun disc of Sol Invictus, the Unconquered Sun: a round disc in a crown of long and short rays; turn spins them slowly',
  draw(pen, o) {
    const a0 = o.pose === 'turn' ? fr(o) * (TAU / 24) : 0;
    const p = P();
    for (let k = 0; k < 24; k++) {
      const a = a0 + (k / 24) * TAU;
      const r1 = k % 2 ? 40 : 48;
      const w = 0.07;
      poly(p, [50 + Math.cos(a - w) * 26, 50 + Math.sin(a - w) * 26, 50 + Math.cos(a) * r1, 50 + Math.sin(a) * r1, 50 + Math.cos(a + w) * 26, 50 + Math.sin(a + w) * 26]);
    }
    pen.part(p, 'gold');
    const d = P();
    circle(d, 50, 50, 26);
    pen.part(d, 'fire', { pigment: 'gold' });
    const ring = P();
    circle(ring, 50, 50, 20);
    pen.line(ring, { w: 1, alpha: 0.6 });
    glow(pen, 50, 50, 50, 0.4);
  },
};

const eagleEmblem: KitArt = {
  id: 'eagle-emblem',
  kind: 'emblem',
  h: 1,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: still,
  about: "Rome's eagle with spread wings inside a laurel wreath",
  draw(pen) {
    const w = P();
    for (const s of [-1, 1]) {
      for (let k = 0; k < 12; k++) {
        const a = Math.PI / 2 + s * (0.3 + k * 0.22);
        ell(w, 50 + Math.cos(a) * 42, 50 + Math.sin(a) * 42, 6, 2.6, a + s * 1.1);
      }
    }
    pen.part(w, 'plant');
    const e = P();
    e.moveTo(50, 28);
    e.lineTo(46, 40);
    e.lineTo(22, 26);
    e.lineTo(20, 32);
    e.lineTo(30, 42);
    e.lineTo(22, 42);
    e.lineTo(36, 52);
    e.lineTo(42, 56);
    e.lineTo(40, 72);
    e.lineTo(50, 66);
    e.lineTo(60, 72);
    e.lineTo(58, 56);
    e.lineTo(64, 52);
    e.lineTo(78, 42);
    e.lineTo(70, 42);
    e.lineTo(80, 32);
    e.lineTo(78, 26);
    e.lineTo(54, 40);
    e.closePath();
    circle(e, 51, 30, 5);
    poly(e, [55, 29, 61, 32, 55, 34]);
    pen.part(e, 'gold');
    const f = P();
    for (let k = 0; k < 4; k++) {
      seg(f, 44 - k * 5, 44 - k * 3, 40 - k * 5, 38 - k * 3);
      seg(f, 56 + k * 5, 44 - k * 3, 60 + k * 5, 38 - k * 3);
    }
    detail(pen, f, 4, 0.8, 0.8);
  },
};

const seal: KitArt = {
  id: 'seal',
  kind: 'emblem',
  h: 1,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: still,
  options: { device: ['sphinx', 'head'] },
  about: "a wax seal: a sphinx, the device Augustus first sealed with (sphinx), or a portrait head (head)",
  draw(pen, o) {
    const dev = opt(o, 'device', ['sphinx', 'head']);
    const r = rng(o.seed, 77);
    const pts: number[] = [];
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * TAU;
      const rr = 44 + r() * 5;
      pts.push(50 + Math.cos(a) * rr, 50 + Math.sin(a) * rr);
    }
    const w = P();
    blob(w, pts);
    pen.part(w, 'accent');
    const rim = P();
    circle(rim, 50, 50, 34);
    pen.line(rim, { w: 1.4, alpha: 0.7 });
    const d = P();
    if (dev === 'sphinx') {
      d.moveTo(26, 66);
      d.lineTo(30, 52);
      d.quadraticCurveTo(44, 46, 58, 50);
      d.lineTo(62, 36);
      d.quadraticCurveTo(66, 28, 72, 34);
      d.lineTo(72, 46);
      d.lineTo(66, 48);
      d.lineTo(68, 66);
      d.lineTo(62, 66);
      d.lineTo(60, 56);
      d.lineTo(36, 58);
      d.lineTo(34, 66);
      d.closePath();
      poly(d, [44, 50, 48, 36, 56, 40, 58, 50]);
    } else {
      d.moveTo(36, 70);
      d.quadraticCurveTo(34, 54, 40, 46);
      d.quadraticCurveTo(36, 30, 52, 26);
      d.quadraticCurveTo(66, 26, 66, 40);
      d.lineTo(70, 46);
      d.lineTo(66, 48);
      d.quadraticCurveTo(66, 56, 58, 58);
      d.lineTo(60, 70);
      d.closePath();
    }
    pen.part(d, 'accent');
    shade(pen, d, [20, 20, 80, 80], 0.3);
  },
};

export const PROPS: readonly KitArt[] = [
  throne,
  curule,
  eagleStandard,
  draco,
  vexillum,
  labarum,
  banner,
  fasces,
  scroll,
  waxTablet,
  lyre,
  amphora,
  couch,
  cart,
  campfire,
  torch,
  brazier,
  cabbage,
  roses,
  mushroom,
  knot,
  pithos,
  blackStone,
  coinPile,
  crown,
  laurel,
  sword,
  spears,
  chest,
  cage,
  well,
];

export const EMBLEMS: readonly KitArt[] = [chiRho, sunDisc, eagleEmblem, seal];
