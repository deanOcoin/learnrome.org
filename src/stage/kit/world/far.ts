import type { DrawOpts, KitArt, Pen } from '../types';
import { P, TAU, boxed, circle, detail, glow, loop, massPath, opt, place, poly, profile, rng, seg, shade } from './g';
import { NATURE } from './nature';
import { PLACES } from './places';
import { ROME, merlons } from './rome';

/**
 * the far layers: wide strips (aspect 6 to 10) a story stacks three or four deep, each paler in
 * the fog. each tiles: its left and right edges meet, and a seed makes two copies differ.
 */

const byId = (id: string): KitArt => {
  const a = [...ROME, ...PLACES, ...NATURE].find((x) => x.id === id);
  if (!a) throw new Error(`far: no ${id}`);
  return a;
};

/** a ridgeline mass; returns its heights */
function ridgeMass(pen: Pen, w: number, ys: readonly number[], role: 'plant' | 'stone' | 'earth', pigment?: string): Path2D {
  const p = massPath(ys, w);
  pen.part(p, role, pigment ? { pigment } : undefined);
  return p;
}

const farHills: KitArt = {
  id: 'far-hills',
  kind: 'far',
  h: 140,
  aspect: 8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'rolling hills with trees along the crest: Latium, Tuscany, Macedon',
  draw(pen, o) {
    const W = 800;
    const f = loop(o.seed, 40, 7, 1.5);
    const ys = profile(W, 4, (x) => 52 + f(x) * 22);
    const p = ridgeMass(pen, W, ys, 'plant');
    const r = rng(o.seed, 41);
    const trees = P();
    for (let i = 0; i < ys.length - 1; i++) {
      if (r() < 0.55) continue;
      const x = (i / (ys.length - 1)) * W;
      const y = ys[i] + 1.5;
      if (r() < 0.4) poly(trees, [x - 1.6, y, x, y - 9 - r() * 5, x + 1.6, y]);
      else circle(trees, x, y - 3, 2.6 + r() * 1.6);
    }
    pen.part(trees, 'plant');
    shade(pen, trees, [0, 0, W, 100], 0.35);
    const fields = P();
    for (let k = 0; k < 26; k++) {
      const x = r() * W;
      const i = Math.round((x / W) * (ys.length - 1));
      const y = ys[i] + 8 + r() * 20;
      seg(fields, x - 14, y, x + 14, y + (r() - 0.5) * 3);
    }
    pen.ctx.save();
    pen.ctx.clip(p);
    detail(pen, fields, 6, 0.6, 0.35);
    pen.ctx.restore();
  },
};

const farMountains: KitArt = {
  id: 'far-mountains',
  kind: 'far',
  h: 900,
  aspect: 8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a mountain range, its ridges and spurs lit on one side (the Apennines, the Taurus, the Zagros)',
  draw(pen, o) {
    const W = 800;
    const f = loop(o.seed, 42, 14, 1.15, true);
    const ys = profile(W, 3, (x) => 44 - f(x) * 28);
    const p = ridgeMass(pen, W, ys, 'stone');
    // spurs: lines running down from each peak, and the slope away from the light in shade
    const spurs = P();
    const sh = P();
    for (let i = 1; i < ys.length - 1; i++) {
      if (!(ys[i] < ys[i - 1] && ys[i] <= ys[i + 1])) continue;
      const x = (i / (ys.length - 1)) * W;
      const y = ys[i];
      for (const s of [-1, 1]) seg(spurs, x, y + 1, x + s * (10 + (i % 5) * 4), y + 22 + (i % 7) * 3);
      const dx = -o.light * 30;
      poly(sh, [x, y, x + dx, 100, x + dx * 0.2, 100]);
    }
    pen.ctx.save();
    pen.ctx.clip(p);
    shade(pen, sh, [0, 0, W, 100], 0.22);
    detail(pen, spurs, 8, 0.6, 0.5);
    pen.ctx.restore();
  },
};

const farAlps: KitArt = {
  id: 'far-alps',
  kind: 'far',
  h: 2200,
  aspect: 8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'the Alps: tall sharp peaks under snow, the snowline ragged down the gullies (Hannibal crossed them)',
  draw(pen, o) {
    const W = 800;
    const f = loop(o.seed, 43, 16, 1.05, true);
    const ys = profile(W, 3, (x) => 40 - f(x) * 34);
    const p = ridgeMass(pen, W, ys, 'stone');
    const g = loop(o.seed, 44, 20, 0.8);
    const snow = P();
    snow.moveTo(0, -2);
    snow.lineTo(W, -2);
    for (let x = W; x >= 0; x -= 4) snow.lineTo(x, 36 + g(x / W) * 14);
    snow.closePath();
    const sh = P();
    for (let i = 1; i < ys.length - 1; i++) {
      if (!(ys[i] < ys[i - 1] && ys[i] <= ys[i + 1])) continue;
      const x = (i / (ys.length - 1)) * W;
      poly(sh, [x, ys[i], x - o.light * 26, 100, x - o.light * 4, 100]);
    }
    pen.ctx.save();
    pen.ctx.clip(p);
    pen.part(snow, 'pale', { pigment: 'snow' });
    shade(pen, sh, [0, 0, W, 100], 0.25);
    const gul = P();
    for (let x = 6; x < W; x += 11) seg(gul, x, 30 + ((x * 7) % 13), x + ((x % 3) - 1) * 4, 52 + ((x * 3) % 11));
    detail(pen, gul, 8, 0.5, 0.45);
    pen.ctx.restore();
  },
};

const farDunes: KitArt = {
  id: 'far-dunes',
  kind: 'far',
  h: 40,
  aspect: 8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'desert dunes, smooth crests with their lee sides in shadow (Egypt, Siwa, the road to Gaugamela)',
  draw(pen, o) {
    const W = 800;
    const f = loop(o.seed, 45, 5, 1.8);
    const g = loop(o.seed, 46, 4, 1.6);
    const ys = profile(W, 4, (x) => 50 + f(x) * 20);
    const p = ridgeMass(pen, W, ys, 'earth', 'dune');
    const ys2 = profile(W, 4, (x) => 74 + g(x) * 12);
    const p2 = massPath(ys2, W);
    pen.part(p2, 'earth', { pigment: 'sand' });
    // the lee of each crest
    const sh = P();
    for (const [arr] of [[ys], [ys2]] as const) {
      for (let i = 1; i < arr.length - 1; i++) {
        if (!(arr[i] < arr[i - 1] && arr[i] <= arr[i + 1])) continue;
        const x = (i / (arr.length - 1)) * W;
        poly(sh, [x, arr[i], x - o.light * 40, arr[i] + 26, x - o.light * 6, arr[i] + 30]);
      }
    }
    pen.ctx.save();
    pen.ctx.clip(p);
    shade(pen, sh, [0, 0, W, 100], 0.2);
    pen.ctx.restore();
    const ripple = P();
    for (let k = 0; k < 30; k++) {
      const x = (k / 30) * W + 6;
      const y = 82 + (k % 4) * 4;
      ripple.moveTo(x, y);
      ripple.quadraticCurveTo(x + 8, y - 1.6, x + 16, y);
    }
    pen.ctx.save();
    pen.ctx.clip(p2);
    detail(pen, ripple, 4, 0.4, 0.4);
    pen.ctx.restore();
  },
};

const farSea: KitArt = {
  id: 'far-sea',
  kind: 'far',
  h: 24,
  aspect: 10,
  anchor: [0.5, 1],
  poses: { still: 1, roll: 4 },
  options: { sails: [false, true] },
  about: 'the open sea to the horizon, its swell in lines; sails puts distant ships on it',
  draw(pen, o) {
    const W = 1000;
    const sails = opt(o, 'sails', [false, true]);
    const p = P();
    p.rect(0, 40, W, 60);
    pen.part(p, 'water');
    const shift = o.pose === 'roll' ? (o.frame / o.frames) * 25 : 0;
    const lines = P();
    for (let k = 0; k < 12; k++) {
      const y = 44 + Math.pow(k / 12, 1.6) * 54;
      const gap = 18 + k * 8;
      for (let x = ((k * 37) % gap) - gap + shift * (1 + k * 0.2); x < W; x += gap) seg(lines, x, y, x + gap * 0.45, y);
    }
    detail(pen, lines, 5, 0.45, 0.6);
    const sh = P();
    sh.rect(0, 40, W, 5);
    shade(pen, sh, [0, 40, W, 45], 0.2);
    if (sails) {
      const r = rng(o.seed, 47);
      const s = P();
      for (let i = 0; i < 5; i++) {
        const x = 60 + r() * (W - 120);
        const h = 6 + r() * 7;
        s.rect(x - h * 0.45, 40 - h, h * 0.9, h * 0.75);
        s.rect(x - 0.3, 40 - h * 1.15, 0.6, h * 1.15);
        poly(s, [x - h * 0.8, 40 - h * 0.25, x + h * 0.8, 40 - h * 0.25, x + h * 0.6, 40.5, x - h * 0.6, 40.5]);
      }
      pen.part(s, 'sail');
    }
  },
};

const farForest: KitArt = {
  id: 'far-forest',
  kind: 'far',
  h: 30,
  aspect: 8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a forest edge, firs and broadleaf crowns in a ragged line (Germania, the Teutoburg)',
  draw(pen, o) {
    const W = 800;
    const r = rng(o.seed, 48);
    const f = loop(o.seed, 49, 4, 1.4);
    const p = P();
    p.moveTo(0, 100);
    p.lineTo(0, 46 + f(0) * 10);
    for (let x = 0; x < W; ) {
      const base = 46 + f(x / W) * 10;
      if (r() < 0.55) {
        const w = 6 + r() * 6;
        const h = 18 + r() * 24;
        p.lineTo(x + w / 2, base - h);
        p.lineTo(x + w, base);
        x += w * 0.8;
      } else {
        const w = 12 + r() * 12;
        p.quadraticCurveTo(x + w / 2, base - 18 - r() * 14, Math.min(W, x + w), base);
        x += w * 0.85;
      }
    }
    p.lineTo(W, 46 + f(0) * 10);
    p.lineTo(W, 100);
    p.closePath();
    pen.part(p, 'plant');
    const u = P();
    u.rect(0, 60, W, 40);
    pen.ctx.save();
    pen.ctx.clip(p);
    shade(pen, u, [0, 60, W, 100], 0.3);
    pen.ctx.restore();
  },
};

const CITIES = ['generic', 'rome', 'athens', 'alexandria', 'babylon', 'constantinople', 'carthage', 'jerusalem', 'persepolis'] as const;
type City = (typeof CITIES)[number];
// Rome's skyline by its age: all of it (from Hadrian on), the Flavians' (the Colosseum of 80 and
// Domitian's palace, before Trajan's Column and the dome), the republic's (temples and the arches
// of an aqueduct, none of the emperors' building), and the kings' and the early republic's
const ERAS = ['all', 'flavian', 'republic', 'early'] as const;

/** rows of houses: boxes with roofs and windows, seeded */
function houses(pen: Pen, x0: number, x1: number, base: number, hMin: number, hMax: number, r: () => number, flat = false, at?: (x: number) => number): void {
  const p = P();
  const roofs = P();
  const win = P();
  for (let x = x0; x < x1; ) {
    const w = 8 + r() * 12;
    const h = hMin + r() * (hMax - hMin);
    const xe = Math.min(x1, x + w);
    // on a slope each house stands on the ground under it, its foot sunk into the hill
    const b = at ? Math.max(at(x), at(xe)) : base;
    const top = (at ? Math.min(at(x), at(xe)) : base) - h;
    p.rect(x, top, xe - x, b - top);
    if (flat || r() < 0.25) roofs.rect(x - 0.4, top - 1, xe - x + 0.8, 1.2);
    else poly(roofs, [x - 0.6, top + 0.2, x + (xe - x) * 0.5, top - (xe - x) * 0.22, xe + 0.6, top + 0.2]);
    for (let wy = top + 3; wy < top + h - 3; wy += 4.5) for (let wx = x + 2; wx < xe - 2; wx += 4) if (r() < 0.5) win.rect(wx, wy, 1.2, 1.8);
    x = xe + (r() < 0.2 ? 2 : 0);
  }
  pen.part(p, 'stone');
  pen.part(roofs, 'earth');
  pen.part(win, 'dark', { alpha: 0.8 });
  shade(pen, p, [x0, 0, x1, base], 0.08);
}

/** the height of a hill drawn by hill() at x */
function hillAt(x0: number, x1: number, top: number): (x: number) => number {
  return (x: number) => {
    const t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
    // the quadratic halves of hill(), solved near enough by a raised sine
    return 100 - (100 - top) * Math.pow(Math.sin(Math.PI * t), 0.8);
  };
}

function hill(pen: Pen, x0: number, x1: number, top: number, role: 'earth' | 'stone' | 'plant' = 'earth'): Path2D {
  const p = P();
  p.moveTo(x0, 100);
  p.quadraticCurveTo(x0 + (x1 - x0) * 0.2, top, (x0 + x1) / 2, top);
  p.quadraticCurveTo(x0 + (x1 - x0) * 0.8, top, x1, 100);
  p.closePath();
  pen.part(p, role);
  return p;
}

function skyline(pen: Pen, city: City, o: DrawOpts): void {
  const W = 800;
  const r = rng(o.seed, 50);
  const at = (id: string, x: number, y: number, hm: number, v?: Record<string, string | number | boolean>, face: 1 | -1 = 1) =>
    place(pen, byId(id), { x, y, h: (byId(id).h / 80) * 100 * hm, v, face }, o);
  // the edges stay low houses so the strip tiles
  switch (city) {
    case 'rome': {
      const era = opt(o, 'era', ERAS);
      hill(pen, 260, 520, 62, 'plant');
      houses(pen, 0, W, 100, 8, 20, r);
      if (era !== 'early') at('aqueduct', 640, 96, 0.75, { tiers: 1 });
      if (era === 'all' || era === 'flavian') {
        at('colosseum', 190, 100, 0.8);
        at('palace', 390, 64, 0.62);
      } else {
        // the Forum's temples where the amphitheatre will stand, and houses on the Palatine
        at('temple-roman', 200, 100, 0.72, { columns: 4 });
        houses(pen, 330, 450, 66, 6, 12, r, false, hillAt(260, 520, 62));
      }
      at('temple-roman', 560, 100, 1.0, { columns: 6 });
      if (era === 'all') {
        at('pantheon', 730, 100, 0.8);
        at('column-trajan', 470, 100, 0.95);
      }
      for (const x of [110, 300, 350, 600, 680]) at('tree-pine', x, 100 - r() * 6, 1.1);
      for (const x of [90, 330, 495, 615]) at('tree-cypress', x, 100, 1.2);
      break;
    }
    case 'athens': {
      // the Acropolis rock with the Parthenon on it, Lycabettus behind
      hill(pen, 500, 760, 30, 'plant');
      const rock = P();
      poly(rock, [180, 100, 200, 64, 230, 56, 420, 54, 450, 60, 470, 100]);
      pen.part(rock, 'stone');
      shade(pen, rock, [180, 54, 470, 100], 0.15);
      at('temple-greek', 330, 56, 1.0);
      at('house-greek', 230, 57, 1.1);
      houses(pen, 0, 190, 100, 6, 14, r, true);
      houses(pen, 460, W, 100, 6, 14, r, true);
      for (const x of [140, 520, 580, 700]) at('tree-olive', x, 100, 1.4);
      break;
    }
    case 'alexandria': {
      houses(pen, 0, W, 100, 8, 22, r, true);
      at('pharos', 120, 100, 0.6);
      at('temple-greek', 420, 96, 0.9);
      at('egyptian-palace', 620, 100, 0.9);
      at('obelisk', 520, 100, 1.1);
      for (const x of [250, 300, 700, 760]) at('tree-palm', x, 100, 1.2);
      break;
    }
    case 'babylon': {
      houses(pen, 0, W, 100, 8, 16, r, true);
      at('ziggurat', 400, 100, 0.72);
      at('ishtar-gate', 160, 100, 1.4);
      at('wall', 640, 100, 1.0, { kind: 'greek' });
      for (const x of [260, 300, 540, 720]) at('tree-palm', x, 100, 1.2);
      break;
    }
    case 'constantinople': {
      houses(pen, 0, W, 100, 8, 22, r);
      if (opt(o, 'era', ERAS) !== 'all') {
        // Constantine's city, 330 to about 390: his column, a basilica, his plain stone wall. no
        // obelisk (390), no Theodosian walls (413), no great dome (537)
        at('church', 430, 100, 0.95, { cross: false });
        at('column-trajan', 250, 100, 0.9);
        at('wall', 120, 100, 0.9, { kind: 'greek' });
        for (const x of [560, 640, 720]) at('tree-cypress', x, 100, 1.2);
        break;
      }
      at('hagia-sophia', 420, 100, 0.95);
      at('church', 640, 100, 0.9);
      at('column-trajan', 250, 100, 0.9);
      at('obelisk', 300, 100, 1.0);
      at('wall', 120, 100, 0.9, { kind: 'theodosian' });
      for (const x of [560, 720]) at('tree-cypress', x, 100, 1.2);
      break;
    }
    case 'carthage': {
      hill(pen, 250, 560, 52, 'earth');
      houses(pen, 270, 540, 58, 8, 16, r, true, hillAt(250, 560, 52));
      houses(pen, 0, W, 100, 8, 20, r, true);
      at('temple-roman', 405, 54, 0.8, { columns: 4 });
      at('harbour', 650, 100, 0.9);
      for (const x of [200, 600]) at('tree-palm', x, 100, 1.2);
      break;
    }
    case 'jerusalem': {
      // the Temple Mount's great platform and Herod's temple, tall and white, the Antonia's towers
      houses(pen, 0, W, 100, 8, 18, r, true);
      const plat = P();
      plat.rect(260, 66, 300, 34);
      pen.part(plat, 'stone');
      const pl = P();
      for (let y = 70; y < 100; y += 3.6) seg(pl, 260, y, 560, y);
      detail(pen, pl, 3.6, 0.35, 0.5);
      const col = P();
      col.rect(262, 58, 296, 8);
      pen.part(col, 'marble');
      const t = P();
      t.rect(380, 22, 50, 44);
      t.rect(370, 40, 70, 26);
      pen.part(t, 'marble');
      const tg = P();
      tg.rect(397, 30, 16, 24);
      pen.part(tg, 'gold');
      at('tower', 590, 100, 1.4);
      at('tower', 620, 100, 1.1);
      for (const x of [180, 720]) at('tree-olive', x, 100, 1.6);
      break;
    }
    case 'persepolis': {
      const m = P();
      m.moveTo(0, 100);
      m.lineTo(0, 70);
      m.quadraticCurveTo(200, 30, 420, 26);
      m.quadraticCurveTo(620, 30, W, 70);
      m.lineTo(W, 100);
      m.closePath();
      pen.part(m, 'stone');
      shade(pen, m, [0, 26, W, 100], 0.1);
      at('persepolis', 400, 100, 1.2);
      at('persepolis', 160, 100, 0.9, { ruined: false });
      for (const x of [600, 660, 720]) at('tree-cypress', x, 100, 1.1);
      break;
    }
    default: {
      // a hill town: walls round a temple on the height
      hill(pen, 200, 620, 50, 'earth');
      houses(pen, 240, 580, 64, 6, 14, r, false, hillAt(200, 620, 50));
      at('temple-roman', 410, 52, 0.8, { columns: 4 });
      at('wall', 140, 100, 0.8, { kind: 'roman' });
      at('wall', 680, 100, 0.8, { kind: 'roman' });
      houses(pen, 0, 60, 100, 6, 12, r);
      houses(pen, 740, W, 100, 6, 12, r);
    }
  }
}

const farCity: KitArt = {
  id: 'far-city',
  kind: 'far',
  h: 80,
  aspect: 8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { city: CITIES, era: ERAS },
  about: "a city's skyline at a distance: rome, athens, alexandria, babylon, constantinople, carthage, jerusalem, persepolis or a generic hill town, each by its landmarks. era dates rome: all (as it stood from Hadrian on), flavian (the Colosseum and Domitian's palace, no column or dome yet), republic (temples and an aqueduct, none of the emperors' building), early (the city of the kings). for constantinople, all is Justinian's city (the great dome, the Theodosian walls, the obelisk) and any other era Constantine's (his column, a basilica, a plain wall)",
  draw(pen, o) {
    skyline(pen, opt(o, 'city', CITIES), o);
  },
};

const farWalls: KitArt = {
  id: 'far-walls',
  kind: 'far',
  h: 25,
  aspect: 8,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a long city wall with towers at even spacing, seen from outside (Constantinople, Rome, Alesia). tiles side to side',
  draw(pen, o) {
    const W = 800;
    const p = P();
    p.rect(0, 56, W, 44);
    merlons(p, 0, W, 56, 2.6, 2.4);
    const n = 8;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * (W / n);
      p.rect(x - 11, 30, 22, 70);
      merlons(p, x - 11, x + 11, 30, 2.8, 2.4);
    }
    pen.part(p, 'stone');
    const L = P();
    for (let y = 62; y < 100; y += 7) seg(L, 0, y, W, y);
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * (W / n);
      seg(L, x - 3, 38, x - 3, 44);
      seg(L, x + 3, 38, x + 3, 44);
    }
    detail(pen, L, 6, 0.5, 0.5);
    const sh = P();
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * (W / n);
      sh.rect(o.light > 0 ? x - 11 : x + 4, 30, 7, 70);
    }
    shade(pen, sh, [0, 30, W, 100], 0.25);
  },
};

const farCamp: KitArt = {
  id: 'far-camp',
  kind: 'far',
  h: 10,
  aspect: 8,
  anchor: [0.5, 1],
  poses: { still: 1, burn: 4 },
  about: "an army's camp at a distance: rows of tents and the fires between them, which flicker in burn",
  draw(pen, o) {
    const W = 800;
    const r = rng(o.seed, 51);
    const f = o.frame / Math.max(1, o.frames);
    const t = P();
    for (let row = 0; row < 3; row++) {
      const y = 58 + row * 12;
      for (let x = (row % 2) * 9 + r() * 4; x < W - 12; x += 18 + r() * 3) poly(t, [x, y + 12, x + 2.5, y, x + 12, y, x + 14.5, y + 12]);
    }
    const ground = P();
    ground.rect(0, 92, W, 8);
    pen.part(ground, 'earth');
    pen.part(t, 'leather');
    shade(pen, t, [0, 60, W, 100], 0.2);
    const fires = P();
    const pts: [number, number][] = [];
    for (let row = 0; row < 3; row++) {
      for (let x = 30 + row * 20 + r() * 20; x < W - 20; x += 70 + r() * 40) {
        const y = 71 + row * 12;
        pts.push([x, y]);
        const h = 4 + Math.sin(f * TAU + x) * 1.4;
        poly(fires, [x - 1.6, y, x + Math.sin(f * TAU * 2 + x) * 0.6, y - h, x + 1.6, y]);
      }
    }
    pen.part(fires, 'fire');
    for (const [x, y] of pts) glow(pen, x, y - 2, 10 + Math.sin(f * TAU + x) * 1.5, 0.45);
    const standards = P();
    for (let x = 100; x < W; x += 160) {
      standards.rect(x, 42, 0.8, 22);
      circle(standards, x + 0.4, 42, 1.6);
    }
    pen.part(standards, 'metal');
  },
};

export const FAR: readonly KitArt[] = [farHills, farMountains, farAlps, farDunes, farSea, farForest, farCity, farWalls, farCamp].map(boxed);
