import { curve, smooth, strip, type P as Pt } from '../figures/geom';
import type { KitArt, Pen } from '../types';
import { P, blob, circle, clamp, detail, flame, glow, poly, rng, seg } from '../world/g';

/**
 * drawings made for Titus's story: Vesuvius as it stood in 79 and the cloud that rose from it, as
 * Pliny the Younger saw it from Misenum; the foredeck of his uncle's warship, held, as the fleet
 * sails in under the ash; and the spoils of the Temple carried on their litters, as the Arch of
 * Titus carves them. the kit finds this file by its glob, so no shared file changes.
 */

/* ------------------------------------------------------------------ the cloud like a pine */

const PLUME: KitArt = {
  id: 'titus-plume',
  kind: 'nature',
  h: 4000,
  aspect: 1.3,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { lit: [false, true], fall: [true, false] },
  about:
    'the cloud over Vesuvius as Pliny the Younger saw it from Misenum (Letters 6.16): a trunk of billows rising from the vent and spreading at the top into branches, like an umbrella pine, wider downwind (to the right); lit puts the fire of the night under it, fall hangs veils of ash and pumice from its downwind side. anchored at the vent: stand it on the mountain, a little behind it, and let smoke rise in front for movement',
  draw(pen, o) {
    const W = 130;
    // one still: frames swapped on a cloud this size would jump, so the smoke in front moves instead
    const ph = 0;
    const r = rng(o.seed, 11);
    const vx = W / 2;
    const top = 42;
    // where the trunk is at height t (0 at the vent, 1 at the canopy's foot): it leans a little downwind
    const trunkX = (t: number) => vx + t * t * 5 + Math.sin(t * 5 + o.seed) * 0.8;
    const body = P();

    // the trunk: billows stacked up from the vent, swelling as they climb
    const n = 22;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const y = 100 - t * (100 - top);
      const rad = 1.8 + t * 7.2 + Math.sin(ph + i * 1.7) * (0.25 + t * 0.45);
      const wob = (r() - 0.5) * (1 + t * 2.2);
      circle(body, trunkX(t) + wob, y, rad);
      // a second, smaller billow beside it, so the edge is lumpy and not a string of beads
      circle(body, trunkX(t) + wob + (r() < 0.5 ? -1 : 1) * rad * 0.55, y + rad * 0.3, rad * 0.62);
    }

    // the canopy: a broad, flat-topped spread, reaching further downwind than up into the wind
    const cx = trunkX(1);
    const left = 15;
    const right = 126;
    const crown = (x: number): [number, number] => {
      // its top a low dome, its underside nearly flat, both drooping toward the ends
      const u = x < cx ? (cx - x) / (cx - left) : (x - cx) / (right - cx);
      const e = u * u;
      return [12 + e * 14, 33 + e * 5];
    };
    for (let x = left + 4; x <= right - 4; x += 4.2) {
      const [y0, y1] = crown(x);
      const mid = (y0 + y1) / 2;
      const half = (y1 - y0) / 2;
      const b = Math.sin(ph + x * 0.37) * 0.5;
      circle(body, x + (r() - 0.5) * 2, mid, half + 1.2 + b);
      // billows heaped along the top, and lobes hanging from the underside
      circle(body, x + (r() - 0.5) * 3, y0 + 2 + (r() - 0.5) * 2, 3.2 + r() * 2.6 + b * 0.6);
      if (r() < 0.6) circle(body, x + (r() - 0.5) * 3, y1 - 1 + r() * 2.5, 2.4 + r() * 2.2 - b * 0.4);
    }
    // the rounded ends of the spread
    circle(body, left + 4, crown(left + 4)[0] + 6, 6.5 + Math.sin(ph) * 0.4);
    circle(body, right - 5, crown(right - 5)[0] + 6.5, 7 + Math.sin(ph + 1) * 0.4);
    // where the trunk opens into the crown
    circle(body, cx, top - 2, 11 + Math.sin(ph + 2) * 0.4);
    circle(body, cx - 9, top - 6, 8);
    circle(body, cx + 10, top - 5, 8.5);
    pen.part(body, 'stone');
    // the underside in shadow, in the paints that show it
    if (pen.paint.mode !== 'silhouette') {
      const under = P();
      for (let x = left + 6; x <= right - 6; x += 6) circle(under, x, crown(x)[1] + 1, 4);
      pen.part(under, 'dark', { alpha: 0.25 });
    }

    // the fall: veils of ash and pumice raining from the downwind side of the crown to the ground
    if (o.v.fall !== false) {
      // each veil is a stack of thin wavering tongues hung from the crown, longer and fainter as
      // they go down, so the fall thins toward the ground instead of ending in a hard edge
      for (let i = 0; i < 7; i++) {
        const x0 = cx + 10 + i * 6.4 + (r() - 0.5) * 4;
        if (x0 > right - 8) break;
        const y0 = crown(x0)[1] - 1;
        const w = 4 + r() * 4;
        const slant = 0.14 + r() * 0.08;
        for (let j = 0; j < 5; j++) {
          const len = 22 + j * 13 + r() * 8;
          const ww = w * (1 - j * 0.12);
          const sway = (r() - 0.5) * 3;
          const tongue = smooth(
            [
              [x0 - ww / 2, y0],
              [x0 + ww / 2, y0],
              [x0 + ww * 0.42 + len * slant * 0.5 + sway, y0 + len * 0.5],
              [x0 + ww * 0.12 + len * slant, y0 + len],
              [x0 - ww * 0.12 + len * slant, y0 + len],
              [x0 - ww * 0.42 + len * slant * 0.5 + sway, y0 + len * 0.5],
            ],
            true,
          );
          pen.part(tongue, 'stone', { alpha: 0.075 });
        }
      }
      const streaks = P();
      for (let i = 0; i < 22; i++) {
        const x0 = cx + 10 + r() * (right - cx - 18);
        const y0 = crown(x0)[1] + 2 + r() * 8;
        const len = 18 + r() * 30;
        seg(streaks, x0, y0, x0 + len * 0.18, y0 + len);
      }
      detail(pen, streaks, 3, 0.3, 0.35);
    }

    // at night: the fire under it, lighting the trunk from below
    if (o.v.lit === true) {
      glow(pen, vx, 99, 16, 0.95);
      glow(pen, vx, 94, 9, 0.9);
      for (let i = 0; i < 7; i++) {
        const t = i / 7;
        glow(pen, trunkX(t), 100 - t * (100 - top), 7 + t * 6, 0.5 * (1 - t) + 0.08);
      }
      glow(pen, cx, top + 1, 16, 0.14);
    }
  },
};

/* ------------------------------------------------------------------ the mountain */

const VESUVIUS: KitArt = {
  id: 'titus-vesuvius',
  kind: 'nature',
  h: 1300,
  aspect: 4,
  anchor: [0.5, 1],
  poses: { still: 1, burn: 4 },
  options: { fire: [false, true] },
  about:
    'Vesuvius as it stood in 79, before the eruption cut it down: one broad mountain with a blunt summit (the vent, at its middle top, where titus-plume stands), its foot spreading into the plain; fire puts the sheets of flame Pliny saw blazing at several points on its sides at night (Letters 6.16.13), burn moves them',
  draw(pen, o) {
    const ph = o.frames > 1 ? o.frame / o.frames : 0;
    const m = smooth(
      [
        [-6, 101, 1],
        [0, 99],
        [40, 96],
        [92, 87],
        [132, 68],
        [160, 43],
        [181, 21],
        [193, 11],
        [199, 12.6],
        [205, 12],
        [214, 14.5],
        [233, 29],
        [262, 52],
        [298, 74],
        [348, 90],
        [404, 99],
        [406, 101, 1],
      ],
      true,
    );
    pen.part(m, 'earth');
    // gullies down its sides, and the line of the old crater's rim
    const g = P();
    const rr = rng(o.seed, 5);
    for (let i = 0; i < 12; i++) {
      const s = i < 6 ? -1 : 1;
      const k = (i % 6) / 6;
      const x0 = 199 + s * (10 + k * 26);
      const y0 = 16 + k * 22;
      g.moveTo(x0, y0);
      g.quadraticCurveTo(x0 + s * (14 + rr() * 10), y0 + 20, x0 + s * (26 + rr() * 22), y0 + 38 + rr() * 16);
    }
    detail(pen, g, 4, 0.35, 0.5);

    if (o.v.fire === true) {
      // the sheets of flame at several points on its sides, and the glare at the top
      const spots: readonly (readonly [number, number, number])[] = [
        [199, 12, 9],
        [174, 31, 5],
        [226, 26, 5.5],
        [151, 52, 4],
        [251, 47, 4.5],
        [132, 70, 3],
        [282, 66, 3.5],
      ];
      spots.forEach(([x, y, s], i) => {
        flame(pen, x, y + s * 0.35, s * 1.8, s * 1.7, (ph + i * 0.23) % 1, i * 1.3);
        glow(pen, x, y, s * 3.2, 0.55);
      });
    }
  },
};

/* ------------------------------------------------------------------ the foredeck, held */

// wider than the 16:9 held box, as the litter is, so the bulwarks run out past the edges of a
// film's wide picture instead of stopping at the box's side
const HW = 240;
// the box hangs this far below the picture's bottom edge (its anchor is this far up the box): the
// boat rig lifts what is held by up to about 5% at the top of each swell, and the sea under the
// box would show along the bottom
const SINK = 8;
// straight ahead: the middle of the picture, on the horizon (the box's middle less the sink)
const VP: Pt = [HW / 2, 50 - SINK];
// the lens the held frame is drawn for (the scene's 50 degrees): units of the box per metre at 1 m
const F = 50 / Math.tan((25 * Math.PI) / 180);
/** a point of the ship, metres from your eye: x right, y down, z ahead */
const pt = (x: number, y: number, z: number): Pt => [VP[0] + (x / z) * F, VP[1] + (y / z) * F];

// you stand on the foredeck right of the centreline; the bow narrows to the stem 7.5 m ahead,
// its post a little left of the middle so the cloud ahead stands clear of it
const MID = -1.5;
const STEM_Z = 7.5;
const halfAt = (z: number): number => 2.1 * Math.pow(clamp((STEM_Z - z) / 4.5), 0.7);
// the rail 55 cm under your eye, the deck under that, both rising a little toward the bow
const railAt = (z: number): number => 0.55 - 0.25 * clamp((z - 2) / (STEM_Z - 2));
const deckAt = (z: number): number => 1.6 - 0.3 * clamp((z - 2) / (STEM_Z - 2));
const ZS = [0.7, 0.9, 1.2, 1.6, 2.1, 2.7, 3.4, 4.2, 5.1, 6.1, 6.9, STEM_Z];

/** a fist round a rail, from below the frame: the sleeve, the back of the hand, the knuckles over */
function fist(pen: Pen, c: Pt, s: number, turn: number): void {
  const S = (x: number, y: number): Pt => [c[0] + (x * Math.cos(turn) - y * Math.sin(turn)) * s, c[1] + (x * Math.sin(turn) + y * Math.cos(turn)) * s];
  pen.part(strip([S(2, 44), S(0.5, 6)], [16 * s, 12 * s], undefined, false), 'cloth2');
  const hand = smooth([S(-7.6, 3), S(-8.4, -4), S(-6.2, -9), S(0, -10.6), S(6.6, -9.6), S(8.8, -4), S(7.8, 3), S(0, 5.4)]);
  pen.part(hand, 'skin');
  const k = new Path2D();
  for (let i = 0; i < 4; i++) curve([S(-6 + i * 3.9, -9.8), S(-5.6 + i * 3.9, -7)], k);
  curve([S(-7.2, -2.2), S(-1, -4.2), S(5.2, -3)], k);
  pen.line(k, { w: 0.45, alpha: 0.55 });
  pen.line(hand, { w: 0.5, alpha: 0.5 });
}

const HOLD_DECK: KitArt = {
  id: 'titus-hold-deck',
  kind: 'hold',
  h: 1,
  aspect: HW / 100,
  anchor: [0.5, 1 - SINK / 100],
  poses: { clear: 1, ash: 1 },
  about:
    "first person on the foredeck of one of the fleet's warships from Misenum, 79 (Pliny the Younger, Letters 6.16): the deck running forward between its rails to the stem post, a little left of the middle, and your hand on the right-hand rail; ash puts the pumice and blackened stones that fell on the ships on the deck and grey along the rails. drawn for a 50 degree lens, wider than the 16:9 box so the rails reach the edges of a wide picture, and anchored a little above its bottom so it hangs below the picture's edge and the swell never lifts it clear; it rocks with the boat rig",
  draw(pen, o) {
    const ash = o.pose === 'ash';
    const left = ZS.map((z) => pt(MID - halfAt(z), railAt(z), z));
    const right = ZS.map((z) => pt(MID + halfAt(z), railAt(z), z));
    const dl = ZS.map((z) => pt(MID - halfAt(z) * 0.94, deckAt(z), z));
    const dr = ZS.map((z) => pt(MID + halfAt(z) * 0.94, deckAt(z), z));
    const stemFoot = pt(MID, deckAt(STEM_Z), STEM_Z);

    // the bulwarks' inner faces, from the rail down to the deck, and the deck between them
    const railTip = pt(MID, railAt(STEM_Z), STEM_Z);
    const wallL = [...left, railTip, stemFoot, ...[...dl].reverse()];
    const wallR = [...right, railTip, stemFoot, ...[...dr].reverse()];
    const walls = new Path2D();
    smooth(wallL.map((p, i) => [p[0], p[1], i === 0 || i === wallL.length - 1 ? 1 : 0] as const), true, walls, 0.6);
    smooth(wallR.map((p, i) => [p[0], p[1], i === 0 || i === wallR.length - 1 ? 1 : 0] as const), true, walls, 0.6);
    pen.part(walls, 'wood');
    pen.part(walls, 'dark', { alpha: 0.4 });
    const deck = new Path2D();
    smooth([[-60, 160, 1], ...dl, stemFoot, ...[...dr].reverse(), [HW + 60, 160, 1]], true, deck, 0.6);
    pen.part(deck, 'wood');
    // the planks running forward to the stem, and the seams across them
    const planks = new Path2D();
    for (let i = -5; i <= 5; i++) {
      if (i === 0) continue;
      const f = i / 6;
      curve(ZS.slice(0, -1).map((z) => pt(MID + halfAt(z) * 0.94 * f, deckAt(z), z)).concat([stemFoot]), planks);
    }
    pen.line(planks, { w: 0.45, alpha: 0.45 });
    // the frames of the bulwarks, upright timbers at even steps
    const frames = new Path2D();
    for (const z of [1.2, 1.7, 2.3, 3, 3.8, 4.7, 5.7, 6.6]) {
      for (const s of [-1, 1]) {
        const a = pt(MID + s * halfAt(z), railAt(z), z);
        const b = pt(MID + s * halfAt(z) * 0.94, deckAt(z), z);
        frames.moveTo(a[0], a[1]);
        frames.lineTo(b[0], b[1]);
      }
    }
    pen.line(frames, { w: 0.6, alpha: 0.4 });

    // the rail caps, broad beside you and narrowing to the bow
    for (const side of [left, right]) {
      const rail = [...side, railTip];
      pen.part(strip(rail, rail.map((_, i) => Math.max(1.2, 9 - i * 0.85)), undefined, false), 'wood');
      // grey ash along their tops, or the last of the light
      pen.part(
        strip(
          rail.map((p, i) => [p[0], p[1] - Math.max(0.5, 3 - i * 0.28)] as Pt),
          rail.map((_, i) => Math.max(0.35, 2 - i * 0.17)),
          undefined,
          false,
        ),
        ash ? 'stone' : 'pale',
        { alpha: ash ? 0.85 : 0.35 },
      );
    }

    // the stem post rising high at the bow, leaning forward, its head curled back toward you
    const top = pt(MID + 0.1, -1.1, STEM_Z + 0.7);
    const post = smooth([
      [stemFoot[0] - 2.8, stemFoot[1] + 1.5],
      [stemFoot[0] - 2.4, top[1] + 16],
      [top[0] - 2.2, top[1] + 3],
      [top[0] - 1.6, top[1] - 2.4],
      [top[0] + 1.4, top[1] - 5],
      [top[0] + 4.6, top[1] - 4.4],
      [top[0] + 5.6, top[1] - 1.4],
      [top[0] + 4.2, top[1] + 1.4],
      [top[0] + 2.2, top[1] + 1.2],
      [top[0] + 1.6, top[1] + 3.6],
      [stemFoot[0] + 2.2, top[1] + 16],
      [stemFoot[0] + 2.8, stemFoot[1] + 1.5],
    ]);
    pen.part(post, 'wood');
    pen.line(post, { w: 0.45, alpha: 0.5 });
    const eye = new Path2D();
    curve([[top[0] + 1.2, top[1] - 1.6], [top[0] + 3.4, top[1] - 2.8], [top[0] + 4.4, top[1] - 0.8], [top[0] + 3, top[1] + 0.4]], eye);
    pen.line(eye, { w: 0.6, alpha: 0.7 });

    if (ash) {
      // pumice and blackened stones on the deck, bigger the nearer they lie, and grey drifts of ash
      const r = rng(o.seed, 9);
      const drift = new Path2D();
      const light = new Path2D();
      const dark = new Path2D();
      for (let i = 0; i < 34; i++) {
        const z = 1.1 + r() * r() * 5.4 + r() * 0.4;
        const x = MID + (r() - 0.5) * 2 * halfAt(z) * 0.8;
        const [sx, sy] = pt(x, deckAt(z) - 0.02, z);
        const s = ((0.05 + r() * 0.08) / z) * F;
        // a broken stone: five or six corners, flat underneath
        const n = 5 + Math.floor(r() * 2);
        const pts: number[] = [];
        for (let j = 0; j < n; j++) {
          const a = Math.PI + (j / (n - 1)) * Math.PI;
          const rad = s * (0.65 + r() * 0.5);
          pts.push(sx + Math.cos(a) * rad * 1.3, sy + Math.min(0.15 * s, Math.sin(a) * rad));
        }
        poly(i % 3 === 0 ? dark : light, pts);
        if (i % 4 === 0) {
          const w = s * (3 + r() * 3);
          blob(drift, [sx - w, sy + s * 0.15, sx - w * 0.3, sy - s * 0.35, sx + w * 0.4, sy - s * 0.3, sx + w, sy + s * 0.15]);
        }
      }
      pen.part(drift, 'stone', { alpha: 0.3 });
      pen.part(light, 'pale', { alpha: 0.9 });
      pen.part(dark, 'dark');
      pen.line(light, { w: 0.3, alpha: 0.45 });
    }

    // your hand on the right-hand rail
    const z = 1.9;
    const c = pt(MID + halfAt(z) - 0.04, railAt(z) - 0.02, z);
    fist(pen, c, 1.15, -0.5);
  },
};

/* ------------------------------------------------------------------ the Temple */

const TEMPLE: KitArt = {
  id: 'titus-temple',
  kind: 'building',
  h: 90,
  aspect: 2.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "Herod's Temple at Jerusalem as it stood in 70, seen from the Mount of Olives across the valley (Josephus, Jewish War 5.184-226): the great east wall of the Temple Mount with Solomon's Porch along its top, the inner court's wall and gate, and over them the sanctuary's tall front, a hundred cubits high and wide, its doorless porch open in the middle and gold spikes along its roof; the Antonia's towers at the right. the sanctuary's middle is the box's middle, 40 m up at natural size",
  draw(pen, o) {
    const W = 260;
    const r = rng(o.seed, 7);
    // the platform's east wall, its courses of great stones
    const wall = P();
    wall.rect(0, 64, W, 36);
    pen.part(wall, 'stone');
    const courses = P();
    for (let y = 67; y < 100; y += 3.2) seg(courses, 0, y, W, y);
    for (let y = 67; y < 100; y += 3.2) for (let x = (y * 7) % 11; x < W; x += 9 + r() * 6) seg(courses, x, y, x, y + 3.2);
    detail(pen, courses, 3.2, 0.3, 0.45);
    // Solomon's Porch along the top: a roof on a row of columns, the dark between them
    const porch = P();
    porch.rect(0, 55, W, 3);
    for (let x = 1.2; x < W; x += 4.6) porch.rect(x, 58, 1.5, 6);
    pen.part(porch, 'marble');
    const gaps = P();
    gaps.rect(0, 58, W, 6);
    pen.part(gaps, 'dark', { alpha: pen.paint.mode === 'silhouette' ? 0 : 0.5 });
    // the inner court's wall and the great gate in its middle
    const court = P();
    court.rect(68, 44, 124, 11.5);
    court.rect(119, 33, 22, 22.5);
    poly(court, [117, 33, 130, 29, 143, 33]);
    pen.part(court, 'stone');
    const gate = P();
    gate.rect(126, 40, 8, 15.5);
    pen.part(gate, 'dark', { alpha: 0.85 });
    // the sanctuary: a square front, its porch open the full height, a cornice and the gold spikes
    const front = P();
    front.rect(100, 6, 60, 38.5);
    front.rect(97.5, 4.2, 65, 2.6);
    pen.part(front, 'marble');
    const spikes = P();
    for (let x = 99; x <= 161; x += 2.6) poly(spikes, [x - 0.35, 4.3, x, 1.6, x + 0.35, 4.3]);
    pen.part(spikes, 'gold');
    const door = P();
    door.rect(122.5, 13, 15, 31.5);
    pen.part(door, 'dark', { alpha: 0.9 });
    // the golden vine over the door, its clusters hanging, and the lines of the front's stones
    const vine = P();
    vine.rect(121, 11, 18, 2);
    for (let x = 122.5; x < 138; x += 3.4) circle(vine, x, 14.2, 1.1);
    pen.part(vine, 'gold');
    const blocks = P();
    for (let y = 10; y < 44; y += 3.4) {
      seg(blocks, 100, y, 122.5, y);
      seg(blocks, 137.5, y, 160, y);
    }
    detail(pen, blocks, 3.4, 0.25, 0.4);
    // the Antonia, the fortress on the north corner, its four towers
    const fort = P();
    fort.rect(214, 30, 40, 34);
    fort.rect(212, 18, 9, 46);
    fort.rect(247, 18, 9, 46);
    fort.rect(229, 26, 8, 38);
    for (const x of [212, 247]) for (let k = 0; k < 3; k++) fort.rect(x + k * 3.2, 16, 2, 2.6);
    pen.part(fort, 'stone');
    // the roofs of the city beyond it on the left, lower than the Temple
    const city = P();
    let x = 0;
    while (x < 66) {
      const w = 5 + r() * 7;
      const h = 4 + r() * 7;
      city.rect(x, 64 - 9 - h, w, h + 9);
      x += w + r() * 1.5;
    }
    pen.part(city, 'stone');
  },
};

/* ------------------------------------------------------------------ Pliny on the shore */

const RESTING: KitArt = {
  id: 'titus-resting',
  kind: 'figure',
  h: 0.75,
  aspect: 3.6,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'Pliny the Elder lying on a sheet spread on the sand at Stabiae (Letters 6.16.18): a heavy old man on his back, his head to the left raised on a rolled cloak, a hand on his chest, the sheet rumpled under him and trailing off to the right',
  draw(pen) {
    // the sheet spread on the sand, its edge lifted in folds
    const sail = smooth([
      [4, 100, 1],
      [10, 90],
      [40, 86],
      [120, 88],
      [220, 85],
      [300, 87],
      [352, 92],
      [358, 100, 1],
    ]);
    pen.part(sail, 'sail');
    const folds = P();
    for (const x of [60, 130, 210, 290]) seg(folds, x, 88, x + 14, 99);
    detail(pen, folds, 4, 0.4, 0.5);
    // the rolled cloak under his head
    const roll = smooth([[30, 90], [34, 76], [62, 74], [70, 82], [66, 92]]);
    pen.part(roll, 'cloth2');
    // the body on its back: head, the broad chest and belly under the tunic, the legs, the feet up
    const body = smooth([
      [44, 86],
      [40, 70],
      [46, 58],
      [58, 54],
      [68, 60],
      [72, 66],
      [96, 58],
      [140, 48],
      [178, 50],
      [204, 60],
      [250, 68],
      [300, 70],
      [318, 62],
      [326, 54],
      [334, 56],
      [334, 74],
      [328, 88],
      [250, 90],
      [160, 92],
      [80, 90],
    ]);
    pen.part(body, 'cloth');
    // the hand on his chest
    const hand = smooth([[118, 52], [126, 45], [138, 44], [142, 50], [132, 56]]);
    pen.part(hand, 'skin');
    const lines = P();
    seg(lines, 72, 66, 160, 74);
    seg(lines, 200, 62, 300, 76);
    detail(pen, lines, 4, 0.4, 0.5);
  },
};

/* ------------------------------------------------------------------ the litter, held */

// the litter's frame is wider than the 16:9 held box, so a film's picture is curtained to its
// edges; a narrow screen keeps the window in the middle
const LW = 240;

const HOLD_LITTER: KitArt = {
  id: 'titus-hold-litter',
  kind: 'hold',
  h: 1,
  aspect: LW / 100,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    'first person lying in a litter, looking out at the sky (Suetonius, Titus 10): a curtain drawn back and gathered up to the left, the far post and its curtain at the right, the bolster under your arm and your hand on it at the bottom; the middle open to the sky. wider than the 16:9 box, so the curtains reach the edges of a wide picture; it sways with the walk rig',
  draw(pen) {
    // the curtain drawn back to the left, in heavy folds, gathered up into the top corner (no roof
    // edge across the top: on a tall screen the box's top is mid-picture, and the sky must go on)
    const left = smooth([
      [-6, -4, 1],
      [20, -4],
      [34, 20],
      [48, 40],
      [56, 62],
      [63, 82],
      [59, 104, 1],
      [-6, 104, 1],
    ]);
    pen.part(left, 'cloak');
    const folds = P();
    for (const k of [10, 22, 34, 46]) curve([[k * 0.45, 2], [k * 0.75, 40], [k + 2, 70], [k, 100]], folds);
    pen.line(folds, { w: 0.6, alpha: 0.45 });
    const cord = P();
    poly(cord, [41, 49.2, 53.5, 48.4, 54.2, 50.2, 41.6, 51]);
    pen.part(cord, 'gold');
    // the far post and its curtain, gathered the same way at the right
    const right = smooth([
      [LW + 6, -4, 1],
      [LW - 16, -4],
      [LW - 30, 24],
      [LW - 40, 50],
      [LW - 44, 76],
      [LW - 42, 104, 1],
      [LW + 6, 104, 1],
    ]);
    pen.part(right, 'cloak');
    const rfolds = P();
    for (const k of [12, 24, 36]) curve([[LW - k * 0.4, 2], [LW - k * 0.8, 40], [LW - k - 2, 70], [LW - k, 100]], rfolds);
    pen.line(rfolds, { w: 0.6, alpha: 0.45 });
    const post = P();
    poly(post, [LW - 56, 104, LW - 50, 104, LW - 47, -4, LW - 52, -4]);
    pen.part(post, 'wood');
    // the bolster you lean on, along the bottom, and your hand resting on it
    const bolster = smooth([
      [-6, 104, 1],
      [-6, 88],
      [61, 82],
      [121, 80],
      [181, 83],
      [LW + 6, 88],
      [LW + 6, 104, 1],
    ]);
    pen.part(bolster, 'cloth2');
    const seam = P();
    curve([[-4, 92], [91, 87], [161, 88], [LW + 4, 93]], seam);
    pen.line(seam, { w: 0.5, alpha: 0.45 });
    pen.part(strip([[181, 108], [155, 92]], [15, 12], undefined, false), 'cloth');
    // the hand lying on the bolster, its fingers reaching to the far edge: each finger its own part,
    // so it reads as a hand and not as a loaf (a plain oval did)
    pen.part(smooth([[146, 93], [145, 88.5], [148, 86], [156, 85.2], [162.5, 86.4], [163.5, 90], [158, 94]]), 'skin');
    for (let i = 0; i < 4; i++) {
      const k: Pt = [149 + i * 3.7, 86.3 - i * 0.2];
      const tip: Pt = [147.6 + i * 3.55, 81.4 + Math.abs(i - 1.5) * 0.7];
      pen.part(strip([k, [(k[0] + tip[0]) / 2 - 0.3, (k[1] + tip[1]) / 2], tip], [2.9, 2.6, 2.3]), 'skin');
    }
    pen.part(strip([[162.5, 89.5], [166, 86.5], [166.4, 84.6]], [3, 2.6, 2.3]), 'skin');
    const knuckles = P();
    curve([[147.5, 87.2], [153, 86.4], [160.5, 86.4]], knuckles);
    pen.line(knuckles, { w: 0.45, alpha: 0.5 });
  },
};

/* ------------------------------------------------------------------ small things */

const PILLOW: KitArt = {
  id: 'titus-pillow',
  kind: 'prop',
  h: 0.3,
  aspect: 1.7,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about:
    "a pillow tied on the head with a strip of cloth against the falling stones, as they went down to the shore at Stabiae (Pliny the Younger, Letters 6.16.16): set it on a figure's crown",
  draw(pen) {
    const p = smooth([[8, 92], [4, 70], [14, 40], [40, 28], [84, 24], [130, 30], [160, 46], [166, 72], [158, 94], [84, 100]]);
    pen.part(p, 'cloth');
    // the strip of cloth tying it on, down past the ears
    const tie = P();
    poly(tie, [70, 26, 84, 26, 90, 100, 76, 100]);
    pen.part(tie, 'cloth2');
    const seam = P();
    seg(seam, 14, 62, 160, 60);
    detail(pen, seam, 4, 0.4, 0.5);
  },
};

const DINNER: KitArt = {
  id: 'titus-dinner',
  kind: 'prop',
  h: 1.1,
  aspect: 1.1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  about: 'a little round three-legged table laid for dinner: a jug, two cups and a dish of bread and fruit',
  draw(pen) {
    const t = P();
    t.rect(10, 56, 90, 5);
    for (const x of [18, 53, 88]) poly(t, [x, 61, x + 4, 61, x + 6, 100, x - 2, 100]);
    pen.part(t, 'wood');
    const things = P();
    // the jug
    smooth([[26, 56], [22, 44], [26, 34], [30, 26], [28, 20], [36, 20], [34, 26], [38, 34], [42, 44], [38, 56]], true, things);
    // two cups on their feet
    for (const x of [52, 90]) poly(things, [x - 6, 44, x + 6, 44, x + 4, 50, x + 1, 51, x + 1, 56, x - 1, 56, x - 1, 51, x - 4, 50]);
    // the dish heaped with bread and fruit
    poly(things, [58, 56, 84, 56, 82, 52, 60, 52]);
    circle(things, 64, 49, 3.2);
    circle(things, 71, 47, 3.8);
    circle(things, 78, 49.5, 3);
    pen.part(things, 'metal');
  },
};

const TIER: KitArt = {
  id: 'titus-tier',
  kind: 'building',
  h: 4.5,
  aspect: 30,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { lit: [true, false] },
  about:
    "a long stretch of one tier of the amphitheatre's seating seen from the arena, wide enough for any view in one piece (copies side by side would show their lit edges): the wall rising from the tier below to a marble parapet, with doorways (the vomitoria) where the stairs come out. lit puts the evening's light on the lower half of the wall, so the crowd standing on the tier in front reads as dark figures against it. stand the crowd on the tier behind it, a metre down from its top, so the parapet hides their legs",
  draw(pen, o) {
    const W = 3000;
    const r = rng(o.seed, 3);
    const wall = P();
    wall.rect(0, 22, W, 78);
    pen.part(wall, 'stone');
    if (o.v.lit !== false) {
      // the last of the light on the wall, low down: in a silhouette look the people on the tier
      // in front have nothing else to stand out against, and read as lace of lit outlines
      const fire = pen.colour('fire');
      for (let x = 0; x <= W; x += 26) pen.glow(x + (r() - 0.5) * 8, 72 + (r() - 0.5) * 6, 30 + r() * 6, fire, 0.24 + r() * 0.08);
    }
    // the parapet's rail and its posts
    const rail = P();
    rail.rect(0, 14, W, 9);
    for (let x = 0; x < W; x += 50) rail.rect(x, 4, 7, 12);
    pen.part(rail, 'marble');
    // the doorways where the stairs come out, dark
    const doors = P();
    for (let x = 80 + r() * 40; x < W - 60; x += 220 + r() * 60) {
      doors.moveTo(x, 100);
      doors.lineTo(x, 58);
      doors.arc(x + 22, 58, 22, Math.PI, Math.PI * 2);
      doors.lineTo(x + 44, 100);
      doors.closePath();
    }
    pen.part(doors, 'dark', { alpha: 0.85 });
    const courses = P();
    for (let y = 34; y < 100; y += 11) seg(courses, 0, y, W, y);
    detail(pen, courses, 5, 0.35, 0.4);
  },
};

/* ------------------------------------------------------------------ a tenement against the fire */

/** a hole in a filled part: drawn the other way round, so the nonzero fill leaves it open */
function hole(p: Path2D, x: number, y: number, w: number, h: number): void {
  p.moveTo(x, y);
  p.lineTo(x, y + h);
  p.lineTo(x + w, y + h);
  p.lineTo(x + w, y);
  p.closePath();
}

const INSULA: KitArt = {
  id: 'titus-insula',
  kind: 'building',
  h: 16,
  aspect: 1.1,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { roof: ['tiles', 'terrace'] },
  about:
    "a tenement block of four or five storeys drawn to read in silhouette against a fire: a low tiled roof on its eaves (or a roof terrace with a vine on a pergola), a wooden balcony on beams along the first floor, and its windows and shop doors cut right through, so whatever burns behind it shows in them. the kit's insula is a plain box in the silhouette looks",
  draw(pen, o) {
    const r = rng(o.seed, 13);
    const W = 110;
    const floors = 4 + Math.floor(r() * 2);
    const L = 7 + r() * 5;
    const R = W - 7 - r() * 5;
    const terrace = o.v.roof === 'terrace';
    // the eaves, the shops' storey along the street, and the floors of rooms between them
    const E = terrace ? 12 : 15;
    const shop = 100 - (100 - E) * 0.24;
    const storey = (shop - E) / (floors - 1);
    const body = P();
    body.rect(L, E, R - L, 100 - E);
    if (terrace) {
      // the parapet round the terrace, and the pergola's posts and beams over it
      body.rect(L - 1, E - 3, R - L + 2, 3);
      for (const x of [L + 6, (L + R) / 2, R - 8]) body.rect(x, E - 11, 1.4, 8);
      body.rect(L + 4, E - 12, R - L - 10, 1.6);
      blob(body, [L + 8, E - 12, L + 16, E - 15, L + 26, E - 13, L + 34, E - 16, L + 40, E - 12]);
    } else {
      // a hipped roof of tiles on its eaves, low, as Roman roofs were
      poly(body, [L - 3.5, E + 0.6, L + 9, E - 8.5, R - 9, E - 8.5, R + 3.5, E + 0.6]);
    }
    // the balcony along the first floor: its floor on beams, a rail on posts
    const by = shop - 1.5;
    body.rect(L - 5, by, R - L + 10, 1.8);
    body.rect(L - 5, by - 6.5, R - L + 10, 1.1);
    for (let x = L - 4.5; x <= R + 4; x += 3.2) body.rect(x, by - 6.5, 0.7, 6.5);
    for (let x = L + 2; x < R; x += 9) body.rect(x, by + 1.8, 1.6, 1.4);
    // the windows, cut through, smaller toward the cheap rooms at the top
    const n = 4 + Math.floor(r() * 2);
    for (let f = 0; f < floors - 1; f++) {
      const top = E + f * storey;
      const k = 0.62 + 0.38 * (f / Math.max(1, floors - 2));
      // big enough to read as windows from across a burning city
      const ww = 7.4 * k;
      const wh = storey * 0.52 * k;
      for (let i = 0; i < n; i++) {
        // now and then a shutter closed, so the rows are not a grid of lit holes
        if (r() < 0.12) continue;
        const cx = L + ((i + 0.5) / n) * (R - L);
        hole(body, cx - ww / 2, top + storey * 0.32, ww, wh);
      }
    }
    // the shops' doorways along the street, arched
    const shops = 3 + Math.floor(r() * 2);
    for (let i = 0; i < shops; i++) {
      const cx = L + ((i + 0.5) / shops) * (R - L);
      // narrow, with wall between: wide ones stand the block on legs
      const w = ((R - L) / shops) * 0.44;
      const top = shop + 10;
      body.moveTo(cx - w / 2, 100);
      body.lineTo(cx + w / 2, 100);
      body.lineTo(cx + w / 2, top);
      body.arc(cx, top, w / 2, 0, Math.PI, true);
      body.closePath();
    }
    pen.part(body, 'stone');
    // the tiles' courses, the floors' lines, in the looks that show them
    const lines = P();
    if (!terrace) for (let y = E - 7; y < E; y += 2.2) seg(lines, L + 2, y, R - 2, y);
    for (let f = 1; f < floors; f++) seg(lines, L, E + f * storey, R, E + f * storey);
    detail(pen, lines, 2.2, 0.35, 0.5);
  },
};

/* ------------------------------------------------------------------ the spoils, carried */

const SPOILS: KitArt = {
  id: 'titus-spoils',
  kind: 'prop',
  h: 2.2,
  aspect: 2.2,
  anchor: [0.5, 1],
  poses: { still: 1 },
  options: { kind: ['menorah', 'table'] },
  about:
    "the spoils of the Temple carried in the triumph of 71, as the Arch of Titus carves them: the seven-branched lampstand on its two-stepped base (menorah), or the table with the two silver trumpets leaning across it (table), on a litter of planks with its carrying poles. anchored under the poles: set it at the bearers' shoulder height, about 1.5 m",
  draw(pen, o) {
    const W = 220;
    // the carrying poles and the litter's board, with the brackets between
    const poles = P();
    poles.moveTo(6, 95.5);
    poles.lineTo(W - 6, 95.5);
    poles.quadraticCurveTo(W - 2, 97.2, W - 6, 99);
    poles.lineTo(6, 99);
    poles.quadraticCurveTo(2, 97.2, 6, 95.5);
    poles.closePath();
    poles.rect(58, 86.5, 104, 6);
    poly(poles, [62, 92.5, 68, 92.5, 66, 95.6, 64, 95.6]);
    poly(poles, [152, 92.5, 158, 92.5, 156, 95.6, 154, 95.6]);
    pen.part(poles, 'wood');
    const mould = P();
    seg(mould, 58, 89.5, 162, 89.5);
    detail(pen, mould, 3, 0.35, 0.6);

    if (o.v.kind === 'table') {
      // the table of the showbread: a thick top, a frieze under it, turned legs
      const t = P();
      t.rect(70, 50, 80, 5);
      t.rect(73, 55, 74, 5);
      for (const x of [76, 140]) {
        t.rect(x, 60, 4, 26.5);
        circle(t, x + 2, 68, 2.6);
      }
      pen.part(t, 'gold');
      // two cups for the incense on it
      const cups = P();
      for (const x of [96, 124]) {
        poly(cups, [x - 4, 43, x + 4, 43, x + 2.4, 48, x + 1, 48.6, x + 1, 50, x - 1, 50, x - 1, 48.6, x - 2.4, 48]);
      }
      pen.part(cups, 'gold');
      // the two silver trumpets, long straight tubes flaring at the bell, leaning across it
      for (const [x0, y0, x1, y1] of [
        [62, 74, 128, 10],
        [158, 74, 92, 10],
      ] as const) {
        const d = Math.hypot(x1 - x0, y1 - y0);
        const ux = (x1 - x0) / d;
        const uy = (y1 - y0) / d;
        const tube = strip([[x0, y0], [x1 - ux * 8, y1 - uy * 8]], [1.8, 1.8], undefined, false);
        // the bell
        const nx = -uy;
        const ny = ux;
        poly(tube, [x1 - ux * 9 + nx * 0.9, y1 - uy * 9 + ny * 0.9, x1 + nx * 4.2, y1 + ny * 4.2, x1 - nx * 4.2, y1 - ny * 4.2, x1 - ux * 9 - nx * 0.9, y1 - uy * 9 - ny * 0.9]);
        pen.part(tube, 'metal');
        const bands = P();
        for (const f of [0.25, 0.5, 0.75]) {
          const cx = x0 + (x1 - x0) * f;
          const cy = y0 + (y1 - y0) * f;
          seg(bands, cx + nx * 1.6, cy + ny * 1.6, cx - nx * 1.6, cy - ny * 1.6);
        }
        detail(pen, bands, 2, 0.4, 0.7);
      }
      return;
    }

    // the menorah: its base of two stepped drums with panels carved on them
    const cx = W / 2;
    const base = P();
    base.rect(cx - 26, 70, 52, 16.5);
    base.rect(cx - 30, 84, 60, 2.5);
    base.rect(cx - 19, 60, 38, 10);
    base.rect(cx - 22, 68.5, 44, 2);
    pen.part(base, 'gold');
    const panels = P();
    for (let i = 0; i < 4; i++) panels.rect(cx - 24 + i * 12.3, 72.5, 10, 10.5);
    for (let i = 0; i < 3; i++) panels.rect(cx - 17 + i * 11.8, 62, 9.6, 5.5);
    detail(pen, panels, 3, 0.35, 0.7);

    // the stem and the six arms, three pairs of half circles round one centre, all seven lamps level
    const lampY = 14;
    const arms = P();
    strip([[cx, 61], [cx, lampY + 1]], [3.4, 3], arms, false);
    for (const rad of [13, 25, 37]) {
      const pts: Pt[] = [];
      for (let i = 0; i <= 18; i++) {
        const a = (i / 18) * Math.PI;
        pts.push([cx - Math.cos(a) * rad, lampY + Math.sin(a) * rad]);
      }
      strip(pts, pts.map(() => 2.8), arms, false);
    }
    pen.part(arms, 'gold');
    // the knops and flowers along every branch
    const knops = P();
    for (const rad of [13, 25, 37]) {
      for (const a of [0.18, 0.36, 0.64, 0.82]) {
        const x = cx - Math.cos(a * Math.PI) * rad;
        const y = lampY + Math.sin(a * Math.PI) * rad;
        circle(knops, x, y, 2.1);
      }
    }
    for (const y of [30, 44, 55]) circle(knops, cx, y, 2.4);
    pen.part(knops, 'gold');
    // the seven lamps on top
    const lamps = P();
    for (const x of [cx - 37, cx - 25, cx - 13, cx, cx + 13, cx + 25, cx + 37]) {
      poly(lamps, [x - 3.4, lampY - 0.5, x + 3.4, lampY - 0.5, x + 2.2, lampY - 4, x - 2.2, lampY - 4]);
      circle(lamps, x, lampY - 4.4, 1.1);
    }
    pen.part(lamps, 'gold');
  },
};

export const ARTS: readonly KitArt[] = [PLUME, VESUVIUS, HOLD_DECK, HOLD_LITTER, TEMPLE, RESTING, PILLOW, DINNER, TIER, INSULA, SPOILS];
