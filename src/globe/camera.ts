// an orbit camera that always looks at a point on the surface. the view is described the way a
// person would: where you're looking, from how far, which way is up, how steeply.
// the projection is shifted so the target sits in the middle of whatever part of the screen
// the reading panel and timeline leave free, not the middle of the canvas

import { Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { angleBetween, capOf, frameAt, slerp, toVec, toLonLat, type LonLat } from './geo';

export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface ViewState {
  /** unit vector of the point looked at */
  target: Vector3;
  /** camera to target, earth radii */
  distance: number;
  /** bearing of screen-up, radians, 0 = north */
  heading: number;
  /** radians from straight down */
  tilt: number;
}

export const FOV = 32; // vertical, degrees
export const MIN_DISTANCE = 0.035; // ~220 km
export const MAX_DISTANCE = 7;
const MAX_TILT = (68 * Math.PI) / 180;

export function cloneView(v: ViewState): ViewState {
  return { target: v.target.clone(), distance: v.distance, heading: v.heading, tilt: v.tilt };
}

export function viewAt(lon: number, lat: number, distance: number): ViewState {
  return { target: toVec(lon, lat), distance, heading: 0, tilt: 0 };
}

export class GlobeCamera {
  readonly cam = new PerspectiveCamera(FOV, 1, 0.01, 20);
  view: ViewState = viewAt(16, 38, 2.4);
  width = 1;
  height = 1;
  insets: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
  readonly position = new Vector3();
  readonly forward = new Vector3();
  readonly right = new Vector3();
  readonly up = new Vector3();

  setSize(w: number, h: number) {
    this.width = Math.max(1, w);
    this.height = Math.max(1, h);
  }

  /** the free rectangle in css px */
  free() {
    const { top, right, bottom, left } = this.insets;
    const w = Math.max(80, this.width - left - right);
    const h = Math.max(80, this.height - top - bottom);
    return { x: left, y: top, w, h, cx: left + w / 2, cy: top + h / 2 };
  }

  /** pixels per radian of view angle */
  focalPx() {
    return this.height / 2 / Math.tan((FOV * Math.PI) / 360);
  }

  /** surface pixels per degree of arc at the target, how "zoomed in" the view is */
  pxPerDegree() {
    return (this.focalPx() / Math.max(1e-6, this.view.distance)) * (Math.PI / 180);
  }

  altitude() {
    return this.position.length() - 1;
  }

  update() {
    const v = this.view;
    v.distance = Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, v.distance));
    v.tilt = Math.min(this.maxTilt(), Math.max(0, v.tilt));
    const { up, east, north } = frameAt(v.target);
    // screen-up direction on the ground
    const fwd = north.clone().multiplyScalar(Math.cos(v.heading)).addScaledVector(east, Math.sin(v.heading));
    this.position
      .copy(v.target)
      .addScaledVector(up, Math.cos(v.tilt) * v.distance)
      .addScaledVector(fwd, -Math.sin(v.tilt) * v.distance);
    const camUp = fwd.clone().multiplyScalar(Math.cos(v.tilt)).addScaledVector(up, Math.sin(v.tilt));
    this.cam.position.copy(this.position);
    this.cam.up.copy(camUp);
    this.cam.lookAt(v.target);
    this.cam.updateMatrixWorld(true);
    this.cam.matrixWorldInverse.copy(this.cam.matrixWorld).invert();
    this.forward.set(0, 0, -1).transformDirection(this.cam.matrixWorld);
    this.right.set(1, 0, 0).transformDirection(this.cam.matrixWorld);
    this.up.set(0, 1, 0).transformDirection(this.cam.matrixWorld);

    // near and far hug the planet: close enough for precision, far enough for the limb
    const d = this.position.length();
    const horizon = Math.sqrt(Math.max(0, d * d - 1));
    const near = Math.max(0.0005, (d - 1.02) * 0.5);
    const far = horizon + 1.2;
    const f = this.free();
    const sx = (2 * f.cx) / this.width - 1;
    const sy = 1 - (2 * f.cy) / this.height;
    const top = near * Math.tan((FOV * Math.PI) / 360);
    const halfW = top * (this.width / this.height);
    const m = new Matrix4().makePerspective(-halfW - sx * halfW, halfW - sx * halfW, top - sy * top, -top - sy * top, near, far);
    this.cam.near = near;
    this.cam.far = far;
    this.cam.projectionMatrix.copy(m);
    this.cam.projectionMatrixInverse.copy(m).invert();
  }

  // steep tilt only makes sense close in; from orbit it would just hide the planet
  maxTilt() {
    const t = Math.min(1, Math.max(0, (0.9 - this.view.distance) / 0.75));
    return t * MAX_TILT;
  }

  /** world ray through a css pixel */
  ray(px: number, py: number) {
    const ndc = new Vector3((px / this.width) * 2 - 1, -(py / this.height) * 2 + 1, 0.5);
    const p = ndc.unproject(this.cam);
    const dir = p.sub(this.position).normalize();
    return { origin: this.position.clone(), dir };
  }

  private projected = new Vector3();

  /** css pixel of a world point, and whether it faces the camera */
  project(p: Vector3, out: { x: number; y: number; front: boolean; facing: number }) {
    // into a vector of its own: the names ask this for hundreds of points a pass, and a copy each was garbage
    const v = this.projected.copy(p).project(this.cam);
    out.x = ((v.x + 1) / 2) * this.width;
    out.y = ((1 - v.y) / 2) * this.height;
    // a surface point is in view when it's on the camera's side of the horizon plane
    // 0 at the horizon, 1 straight below the camera
    const facing = (p.dot(this.position) - 1) / Math.max(1e-6, this.position.length() - 1);
    out.facing = facing;
    out.front = v.z < 1 && facing > 0;
    return out;
  }

  /**
   * the distance that fits a cap of angular radius r (radians) into the free area with a margin,
   * looking straight down at its centre
   */
  distanceToFit(r: number, margin = 0.82) {
    const f = this.free();
    const half = Math.min(f.w, f.h) / 2;
    const beta = Math.atan((half * margin) / this.focalPx());
    // point on the cap edge seen at angle beta from a camera at height d over the centre:
    // tan(beta) = sin(r) / (d + 1 - cos(r))
    const d = Math.sin(r) / Math.tan(beta) - 1 + Math.cos(r);
    return Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE * 4, d));
  }

  /**
   * the distance at which a cap of angular radius r (radians), looked at straight down at its
   * centre, spans px pixels from its centre to its edge: what brings a time lens's circle under a
   * glass of that size
   */
  distanceForArc(r: number, px: number) {
    const tb = Math.max(1e-6, px) / this.focalPx();
    const d = Math.sin(r) / tb - 1 + Math.cos(r);
    return Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, d));
  }

  /** the distance at which the whole planet sits comfortably in the free area */
  globeDistance(margin = 0.86) {
    const f = this.free();
    const half = Math.min(f.w, f.h) / 2;
    const beta = Math.atan((half * margin) / this.focalPx());
    // the limb subtends asin(1 / D) from distance D to the centre
    return Math.min(MAX_DISTANCE, 1 / Math.sin(beta) - 1);
  }

  lonLat(): LonLat {
    return toLonLat(this.view.target);
  }
}

/** region outlines as regions.json has them: polygons of rings of [lon, lat] */
export interface RegionOutlines {
  features: { id: string; geometry: { coordinates: number[][][][] } }[];
}

/**
 * a few points on a region's edge for the camera to take in with its name: the far ends of its
 * largest part in eight directions, each drawn in toward the name by `pull` (1 at the edge itself).
 * a region's name stands near its middle, and framed by the names alone the far end of a long land
 * fell off the screen (Mesopotamia's to the head of the Persian Gulf, in 114)
 */
export function regionReach(id: string, shapes: RegionOutlines, anchor?: LonLat | readonly [number, number], pull = 1): LonLat[] {
  const f = shapes.features.find((x) => x.id === id);
  if (!f) return [];
  // the largest part by its points: an island off a coast is not what the region is
  let ring: number[][] = [];
  for (const poly of f.geometry.coordinates) if ((poly[0]?.length ?? 0) > ring.length) ring = poly[0];
  if (!ring.length) return [];
  const dirs: [number, number][] = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const out: LonLat[] = [];
  for (const [dx, dy] of dirs) {
    let best = ring[0];
    let bv = -Infinity;
    for (const q of ring) {
      const v = q[0] * dx + q[1] * dy;
      if (v > bv) {
        bv = v;
        best = q;
      }
    }
    const a = anchor ?? best;
    out.push([a[0] + (best[0] - a[0]) * pull, a[1] + (best[1] - a[1]) * pull]);
  }
  return out;
}

// a frame wider than this (radians) is about a broad change, not one place: only then is a changed
// land's far end worth taking in
const BROAD = (3 * Math.PI) / 180;

/**
 * the far ends of the lands an entry changed that its frame leaves out: for a frame about a broad
 * change, a changed region with a good part of itself (three of its eight far ends) well beyond the
 * frame (half again past its edge) brings those ends in, drawn toward its name as far as keeps the
 * frame within a third again of its size. a frame about one place, or a region already mostly in
 * view, is left as it was
 */
export function reachBeyond(points: LonLat[], changed: { id: string; anchor?: readonly [number, number] }[], shapes: RegionOutlines | null): LonLat[] {
  const cap = shapes && changed.length ? capOf(points) : null;
  if (!cap || cap.radius < BROAD) return [];
  const ends: { anchor: readonly [number, number]; at: LonLat }[] = [];
  for (const c of changed) {
    const all = regionReach(c.id, shapes!, c.anchor);
    const far = all.filter((q) => angleBetween(toVec(q[0], q[1]), cap.center) > cap.radius * 1.5);
    if (far.length >= 3) for (const q of far) ends.push({ anchor: c.anchor ?? q, at: q });
  }
  if (!ends.length) return [];
  const at = (k: number) => ends.map(({ anchor: a, at: q }): LonLat => [a[0] + (q[0] - a[0]) * k, a[1] + (q[1] - a[1]) * k]);
  // as far out as keeps the frame within a third again of its size
  let lo = 0;
  let hi = 1;
  if (capOf([...points, ...at(1)])!.radius > cap.radius * 1.35) {
    for (let n = 0; n < 12; n++) {
      const mid = (lo + hi) / 2;
      if (capOf([...points, ...at(mid)])!.radius > cap.radius * 1.35) hi = mid;
      else lo = mid;
    }
  } else lo = 1;
  return lo > 0.05 ? at(lo) : [];
}

// flights: van Wijk and Nuij's smooth zoom-and-pan, carried onto the sphere. long hops rise
// for the overview then come back down, short ones just glide
export interface Flight {
  from: ViewState;
  to: ViewState;
  start: number;
  duration: number;
  rho: number;
  S: number;
  u1: number;
  w0: number;
  w1: number;
  /** what the path's own distance is multiplied by from t of the way on, and at its end (bringTo) */
  trim?: { t: number; from: number; to: number };
}

const RHO = 1.35;
const VIEW_WIDTH = 2 * Math.tan((FOV * Math.PI) / 360);

export function planFlight(from: ViewState, to: ViewState, now: number, reduceMotion: boolean, speed = 1): Flight {
  const u1 = angleBetween(from.target, to.target); // radians of arc
  // a view's ground width, in the same units as the arc, is what the zoom part of the curve tracks
  const w0 = from.distance * VIEW_WIDTH;
  const w1 = to.distance * VIEW_WIDTH;
  let S: number;
  if (u1 < 1e-6) S = Math.log(w1 / w0) / RHO;
  else {
    const b0 = (w1 * w1 - w0 * w0 + RHO ** 4 * u1 * u1) / (2 * w0 * RHO * RHO * u1);
    const b1 = (w1 * w1 - w0 * w0 - RHO ** 4 * u1 * u1) / (2 * w1 * RHO * RHO * u1);
    const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
    const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
    S = (r1 - r0) / RHO;
  }
  const duration = reduceMotion ? 0 : Math.min(3200, Math.max(700, (Math.abs(S) * 1000) / (1.1 * speed)));
  return { from: cloneView(from), to: cloneView(to), start: now, duration, rho: RHO, S, u1, w0, w1 };
}

const flown = (f: Flight, now: number) => (f.duration <= 0 ? 1 : Math.min(1, Math.max(0, (now - f.start) / f.duration)));

export function stepFlight(f: Flight, now: number, out: ViewState): boolean {
  const t = flown(f, now);
  const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  pathAt(f, e, t >= 1, out);
  if (t < 1) out.distance = Math.min(MAX_DISTANCE, out.distance * trimAt(f, t));
  return t >= 1;
}

function trimAt({ trim }: Flight, t: number): number {
  if (!trim) return 1;
  const s = (t - trim.t) / (1 - trim.t);
  return trim.from * (trim.to / trim.from) ** (s * s * (3 - 2 * s));
}

/**
 * the same flight, landing at another distance: the room it was aimed into changed on its way. it
 * is eased there over what is left of the flight, so its pace never breaks
 */
export function bringTo(f: Flight, distance: number, now: number) {
  const t = flown(f, now);
  f.trim = { t, from: trimAt(f, t), to: (distance * VIEW_WIDTH) / f.w1 };
  f.to.distance = distance;
}

/**
 * the view a fraction u of the way along a flight's path, with no easing here: a story eases u
 * itself and scrubs the same curve the app flies
 */
export function flightAt(f: Flight, u: number, out: ViewState): void {
  pathAt(f, Math.min(1, Math.max(0, u)), u >= 1, out);
}

function pathAt(f: Flight, e: number, end: boolean, out: ViewState) {
  const s = e * f.S;
  let u: number;
  let w: number;
  if (f.u1 < 1e-6) {
    u = 0;
    w = f.w0 * Math.exp(f.rho * s);
  } else {
    const b0 = (f.w1 * f.w1 - f.w0 * f.w0 + f.rho ** 4 * f.u1 * f.u1) / (2 * f.w0 * f.rho * f.rho * f.u1);
    const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
    const coshr0 = Math.cosh(r0);
    u = ((f.w0 / (f.rho * f.rho)) * (coshr0 * Math.tanh(f.rho * s + r0) - Math.sinh(r0))) / f.u1;
    w = (f.w0 * coshr0) / Math.cosh(f.rho * s + r0);
  }
  if (!Number.isFinite(u) || !Number.isFinite(w)) {
    u = e;
    w = f.w0 + (f.w1 - f.w0) * e;
  }
  slerp(f.from.target, f.to.target, Math.min(1, Math.max(0, u)), out.target).normalize();
  out.distance = end ? f.to.distance : Math.min(MAX_DISTANCE, w / VIEW_WIDTH);
  out.heading = lerpAngle(f.from.heading, f.to.heading, e);
  out.tilt = f.from.tilt + (f.to.tilt - f.from.tilt) * e;
}

function lerpAngle(a: number, b: number, t: number) {
  let d = ((b - a + Math.PI) % (2 * Math.PI)) - Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return a + d * t;
}
