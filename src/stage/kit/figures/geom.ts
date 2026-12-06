/**
 * small geometry for the figure drawers. the drawers work in centimetres from the feet: x
 * forward (the way the figure faces), y down, so a head is at about y = -180.
 *
 * angles of limbs are degrees from straight down, positive toward the front: 0 hangs, 90
 * points ahead, 180 points up, -90 points back. turns of rigid frames (a torso, a head) are
 * canvas turns: positive is clockwise on the screen, which tips a torso forward.
 */
export type P = readonly [number, number];
/** a point on an outline; a third value of 1 makes it a corner */
export type Q = readonly [number, number] | readonly [number, number, number];

const D = Math.PI / 180;

/** a direction from a limb angle */
export function dir(a: number): P {
  return [Math.sin(a * D), Math.cos(a * D)];
}

/** the point len along a limb angle from p */
export function at(p: P, a: number, len: number): P {
  return [p[0] + Math.sin(a * D) * len, p[1] + Math.cos(a * D) * len];
}

/** the limb angle from p toward q */
export function angleTo(p: P, q: P): number {
  return Math.atan2(q[0] - p[0], q[1] - p[1]) / D;
}

export function dist(p: P, q: P): number {
  return Math.hypot(q[0] - p[0], q[1] - p[1]);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function mix(p: P, q: P, t: number): P {
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
}

export function clamp(x: number, lo: number, hi: number): number {
  return x < lo ? lo : x > hi ? hi : x;
}

/** a point in a frame turned by deg (clockwise on screen) about o and scaled */
export function tp(o: P, deg: number, s: number, x: number, y: number): P {
  const c = Math.cos(deg * D);
  const n = Math.sin(deg * D);
  return [o[0] + (x * c - y * n) * s, o[1] + (x * n + y * c) * s];
}

/** points from a local frame (x forward, y down) placed at o, turned by deg, scaled */
export function place(pts: readonly Q[], o: P, deg: number, s = 1): Q[] {
  const c = Math.cos(deg * D);
  const n = Math.sin(deg * D);
  return pts.map((q) => {
    const x = q[0] * s;
    const y = q[1] * s;
    const px = o[0] + x * c - y * n;
    const py = o[1] + x * n + y * c;
    return q.length > 2 ? ([px, py, q[2] as number] as const) : ([px, py] as const);
  });
}

/** a limb's local frame: points drawn hanging (y along the limb, x to its front) set along angle a */
export function onLimb(pts: readonly Q[], o: P, a: number, s = 1): Q[] {
  return place(pts, o, -a, s);
}

/**
 * a smooth curve through points (catmull-rom as beziers), closed unless told. a point with a
 * third value of 1 is a corner
 */
export function smooth(pts: readonly Q[], closed = true, path: Path2D = new Path2D(), k = 1): Path2D {
  const n = pts.length;
  if (n < 2) return path;
  const get = (i: number): Q => (closed ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  path.moveTo(pts[0][0], pts[0][1]);
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    const s1 = p1[2] === 1 ? 0 : k / 6;
    const s2 = p2[2] === 1 ? 0 : k / 6;
    path.bezierCurveTo(
      p1[0] + (p2[0] - p0[0]) * s1,
      p1[1] + (p2[1] - p0[1]) * s1,
      p2[0] - (p3[0] - p1[0]) * s2,
      p2[1] - (p3[1] - p1[1]) * s2,
      p2[0],
      p2[1],
    );
  }
  if (closed) path.closePath();
  return path;
}

/** straight segments through points */
export function poly(pts: readonly Q[], closed = true, path: Path2D = new Path2D()): Path2D {
  if (!pts.length) return path;
  path.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) path.lineTo(pts[i][0], pts[i][1]);
  if (closed) path.closePath();
  return path;
}

/** a joint of a limb: where it is, and how far its outline stands out in front and behind */
export type Bone = readonly [number, number, number, number];

/**
 * a limb as one smooth outline through its joints, so a leg is one shape from hip to ankle
 * rather than sticks: front is the side ahead of the limb when it hangs, back the other
 */
export function limb(pts: readonly Bone[], path: Path2D = new Path2D(), capEnd = 0.75, capStart = 0.75): Path2D {
  const n = pts.length;
  if (n < 2) return path;
  const front: Q[] = [];
  const back: Q[] = [];
  let d0: P = [0, 1];
  let d1: P = [0, 1];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    dx /= l;
    dy /= l;
    if (i === 0) d0 = [dx, dy];
    if (i === n - 1) d1 = [dx, dy];
    front.push([pts[i][0] + dy * pts[i][2], pts[i][1] - dx * pts[i][2]]);
    back.push([pts[i][0] - dy * pts[i][3], pts[i][1] + dx * pts[i][3]]);
  }
  const e = pts[n - 1];
  const s = pts[0];
  const re = ((e[2] + e[3]) / 2) * capEnd;
  const rs = ((s[2] + s[3]) / 2) * capStart;
  const ring: Q[] = [...front, [e[0] + d1[0] * re, e[1] + d1[1] * re], ...back.reverse(), [s[0] - d0[0] * rs, s[1] - d0[1] * rs]];
  return smooth(ring, true, path);
}

/** a tapered strip along a polyline: a strap, a plume, a tail. w per point (full width) */
export function strip(pts: readonly P[], w: readonly number[], path: Path2D = new Path2D(), round = true): Path2D {
  const bones: Bone[] = pts.map((p, i) => [p[0], p[1], w[Math.min(i, w.length - 1)] / 2, w[Math.min(i, w.length - 1)] / 2]);
  return round ? limb(bones, path, 0.6, 0.6) : limb(bones, path, 0.05, 0.05);
}

/** an ellipse */
export function oval(x: number, y: number, rx: number, ry: number, rot = 0, path: Path2D = new Path2D()): Path2D {
  path.moveTo(x + rx * Math.cos(rot * D), y + rx * Math.sin(rot * D));
  path.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot * D, 0, Math.PI * 2);
  path.closePath();
  return path;
}

export function circle(x: number, y: number, r: number, path: Path2D = new Path2D()): Path2D {
  path.moveTo(x + r, y);
  path.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2);
  path.closePath();
  return path;
}

/** a line from p to q (for detail lines) */
export function seg(p: P, q: P, path: Path2D = new Path2D()): Path2D {
  path.moveTo(p[0], p[1]);
  path.lineTo(q[0], q[1]);
  return path;
}

/** a smooth open line through points (for detail lines) */
export function curve(pts: readonly Q[], path: Path2D = new Path2D()): Path2D {
  return smooth(pts, false, path);
}

/** a seeded random source, the same numbers for the same seed */
export function rng(seed: number): () => number {
  let a = (Math.floor(seed) ^ 0x2f6b9d3) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** a periodic curve through evenly spaced keys (catmull-rom), at phase 0 to 1 */
export function cyc(keys: readonly number[], phase: number): number {
  const n = keys.length;
  const x = (((phase % 1) + 1) % 1) * n;
  const i = Math.floor(x);
  const t = x - i;
  const p0 = keys[(i - 1 + n) % n];
  const p1 = keys[i % n];
  const p2 = keys[(i + 1) % n];
  const p3 = keys[(i + 2) % n];
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
}

/** a value through keys at frames (not periodic): frame 0..n-1 of a pose with n keys */
export function keyed(keys: readonly number[], f: number): number {
  const n = keys.length;
  if (n === 1) return keys[0];
  const x = clamp(f, 0, n - 1);
  const i = Math.min(n - 2, Math.floor(x));
  return lerp(keys[i], keys[i + 1], x - i);
}

/** the convex hull of points (monotone chain), for robes that hang across both legs */
export function hull(pts: readonly P[]): P[] {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (s.length < 3) return s;
  const cross = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: P[] = [];
  for (const p of s) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  const hi: P[] = [];
  for (let i = s.length - 1; i >= 0; i--) {
    const p = s[i];
    while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop();
    hi.push(p);
  }
  hi.pop();
  lo.pop();
  return [...lo, ...hi];
}

/** points round a circle, for hulls of limbs */
export function ring(c: P, r: number, n = 8): P[] {
  const out: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    out.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]);
  }
  return out;
}
