// sphere maths. the globe is a unit sphere, y is the north pole, lon 0 lat 0 faces +z,
// so with north up east runs to the right

import { Vector3 } from 'three';

export type LonLat = [number, number];

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

export function toVec(lon: number, lat: number, out = new Vector3(), r = 1): Vector3 {
  const la = lat * D2R;
  const lo = lon * D2R;
  const c = Math.cos(la);
  return out.set(c * Math.sin(lo) * r, Math.sin(la) * r, c * Math.cos(lo) * r);
}

export function toLonLat(v: Vector3): LonLat {
  const r = v.length() || 1;
  return [Math.atan2(v.x, v.z) * R2D, Math.asin(Math.max(-1, Math.min(1, v.y / r))) * R2D];
}

/** angle between two unit vectors, radians */
export function angleBetween(a: Vector3, b: Vector3): number {
  return Math.atan2(new Vector3().crossVectors(a, b).length(), a.dot(b));
}

/** spherical interpolation between unit vectors */
export function slerp(a: Vector3, b: Vector3, t: number, out = new Vector3()): Vector3 {
  const w = angleBetween(a, b);
  if (w < 1e-6) return out.copy(a).lerp(b, t).normalize();
  const s = Math.sin(w);
  const ka = Math.sin((1 - t) * w) / s;
  const kb = Math.sin(t * w) / s;
  return out.set(a.x * ka + b.x * kb, a.y * ka + b.y * kb, a.z * ka + b.z * kb);
}

/** local east, north and up at a point on the sphere */
export function frameAt(p: Vector3) {
  const up = p.clone().normalize();
  const east = new Vector3(0, 1, 0).cross(up);
  if (east.lengthSq() < 1e-10) east.set(1, 0, 0);
  east.normalize();
  const north = new Vector3().crossVectors(up, east).normalize();
  return { up, east, north };
}

/** ray from origin o along unit d against the unit sphere, nearest hit distance or -1 */
export function raySphere(o: Vector3, d: Vector3, r = 1): number {
  const b = o.dot(d);
  const c = o.lengthSq() - r * r;
  const disc = b * b - c;
  if (disc < 0) return -1;
  const s = Math.sqrt(disc);
  const t0 = -b - s;
  if (t0 > 0) return t0;
  const t1 = -b + s;
  return t1 > 0 ? t1 : -1;
}

/** points along a ring or line, no step longer than maxDeg (in lon/lat, which is how edges are drawn) */
export function densify(pts: LonLat[], maxDeg: number): LonLat[] {
  const out: LonLat[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / maxDeg));
    for (let k = 0; k < n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  if (pts.length) out.push(pts[pts.length - 1]);
  return out;
}

/** flat [lon, lat, lon, lat, ...] to pairs */
export function pairs(flat: number[]): LonLat[] {
  const out: LonLat[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push([flat[i], flat[i + 1]]);
  return out;
}

export function inRing(pt: LonLat, ring: LonLat[]): boolean {
  const [x, y] = pt;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function inPolygon(pt: LonLat, poly: LonLat[][]): boolean {
  if (!poly.length || !inRing(pt, poly[0])) return false;
  for (let h = 1; h < poly.length; h++) if (inRing(pt, poly[h])) return false;
  return true;
}

export interface Box {
  lonMin: number;
  latMin: number;
  lonMax: number;
  latMax: number;
}

export function boxOf(rings: LonLat[][]): Box {
  const b: Box = { lonMin: Infinity, latMin: Infinity, lonMax: -Infinity, latMax: -Infinity };
  for (const r of rings) {
    for (const [x, y] of r) {
      if (x < b.lonMin) b.lonMin = x;
      if (x > b.lonMax) b.lonMax = x;
      if (y < b.latMin) b.latMin = y;
      if (y > b.latMax) b.latMax = y;
    }
  }
  return b;
}

export const inBox = (pt: LonLat, b: Box) => pt[0] >= b.lonMin && pt[0] <= b.lonMax && pt[1] >= b.latMin && pt[1] <= b.latMax;

/** centre and angular radius (radians) of a small cap holding every point */
export function capOf(points: LonLat[]): { center: Vector3; radius: number } | null {
  if (!points.length) return null;
  const vs = points.map(([lo, la]) => toVec(lo, la));
  const c = vs.reduce((s, v) => s.add(v), new Vector3());
  if (c.lengthSq() < 1e-9) c.set(0, 0, 1);
  c.normalize();
  // two passes of the bounding-sphere nudge keep the cap tight around lopsided sets
  for (let pass = 0; pass < 2; pass++) {
    let far = vs[0];
    let fd = -1;
    for (const v of vs) {
      const d = angleBetween(c, v);
      if (d > fd) {
        fd = d;
        far = v;
      }
    }
    const r = fd;
    let rr = 0;
    for (const v of vs) rr = Math.max(rr, angleBetween(c, v));
    if (rr < 1e-6) break;
    slerp(c, far, Math.max(0, (r - rr * 0.75) / (2 * r)) * 0.5, c).normalize();
  }
  let radius = 0;
  for (const v of vs) radius = Math.max(radius, angleBetween(c, v));
  return { center: c, radius };
}

export { D2R, R2D };
