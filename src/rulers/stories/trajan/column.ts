import { k } from '../../../stage/dsl';
import type { CameraKey, CameraSpec, Ease, Key, Vec3 } from '../../../stage/script';

/**
 * the Column as a camera can climb it. these mirror the trajan-column effect's measures
 * (src/stage/fx/special/trajan-column.ts, COLUMN), copied rather than imported so a story stays
 * data and never pulls the engine into its chunk.
 */
export const R = 1.85;
export const FOOT = 6.7;
export const PITCH = 26 / 23;
export const TOP = FOOT + 26;

/** where the column stands in every scene that shows it */
export const AT: Vec3 = [0, 0, 0];

const TAU = Math.PI * 2;

function ease(u: number, e: Ease | 'none'): number {
  if (e === 'none' || e === 'linear') return u;
  if (e === 'in') return u * u * u;
  if (e === 'out') return 1 - Math.pow(1 - u, 3);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

/** the band's middle at winding w (w's fraction is the angle round the shaft) */
export function bandY(w: number): number {
  return FOOT + PITCH * (w + 0.55);
}

/** a point on the shaft's surface at winding w, raised by dy */
export function onShaft(w: number, dy = 0, out = R): Vec3 {
  const a = w * TAU;
  return [AT[0] + Math.sin(a) * out, bandY(w) + dy, AT[2] + Math.cos(a) * out];
}

/**
 * the camera climbing the band: from winding w0 to w1 (each a place on the frieze), standing
 * `dist` metres off the shaft and `rise` above the band's middle, always looking square at it.
 * the band glides past as it would past a visitor walking round the column, looking up
 */
export function climb(o: { w0: number; w1: number; t1: number; t0?: number; dist?: number | readonly [number, number]; rise?: number; lookUp?: number; fov?: number | readonly [number, number]; ease?: Ease | 'none'; keep?: readonly [number, number] }): CameraSpec {
  const t0 = o.t0 ?? 0;
  const steps = Math.max(6, Math.ceil(Math.abs(o.w1 - o.w0) * 36));
  const [d0, d1] = typeof o.dist === 'number' ? [o.dist, o.dist] : (o.dist ?? [4, 4]);
  const [f0, f1] = typeof o.fov === 'number' ? [o.fov, o.fov] : (o.fov ?? [38, 38]);
  const keys: Key<CameraKey>[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const e = ease(u, o.ease ?? 'inOut');
    const w = o.w0 + (o.w1 - o.w0) * e;
    const d = d0 + (d1 - d0) * e;
    const pos = onShaft(w, o.rise ?? 0.15, R + d);
    const look = onShaft(w, o.lookUp ?? 0, R);
    keys.push(k(t0 + (o.t1 - t0) * u, { pos, look, fov: f0 + (f1 - f0) * e }, i === 0 ? undefined : 'linear'));
  }
  return { keys, ...(o.keep ? { keep: o.keep } : {}) };
}

/**
 * the camera going round the column as it rises, its eye on the axis: the spiral turns past as
 * the shaft grows, the way the column is seen walking round it. angles in degrees, 0 facing +z
 */
export function orbitRise(o: { a: readonly [number, number]; r: readonly [number, number]; y: readonly [number, number]; look: readonly [number, number]; t1: number; t0?: number; fov?: readonly [number, number]; keep?: readonly [number, number] }): CameraSpec {
  const t0 = o.t0 ?? 0;
  const steps = 16;
  const keys: Key<CameraKey>[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const e = ease(u, 'inOut');
    const lerp = (p: readonly [number, number]) => p[0] + (p[1] - p[0]) * e;
    const a = (lerp(o.a) * Math.PI) / 180;
    const r = lerp(o.r);
    const pos: Vec3 = [AT[0] + Math.sin(a) * r, lerp(o.y), AT[2] + Math.cos(a) * r];
    const look: Vec3 = [AT[0], lerp(o.look), AT[2]];
    keys.push(k(t0 + (o.t1 - t0) * u, { pos, look, fov: o.fov ? lerp(o.fov) : 40 }, i === 0 ? undefined : 'linear'));
  }
  return { keys, ...(o.keep ? { keep: o.keep } : {}) };
}

/**
 * a climb that pauses on its way: points are [time, winding], each leg eased in and out, so the
 * camera can rest on an episode while its caption is up and then go on up the band
 */
export function climbPath(o: { points: readonly (readonly [number, number])[]; dist?: number; rise?: number; lookUp?: number; fov?: number; keep?: readonly [number, number] }): CameraSpec {
  const keys: Key<CameraKey>[] = [];
  const d = o.dist ?? 4;
  o.points.forEach(([t1, w1], i) => {
    if (i === 0) {
      keys.push(k(t1, { pos: onShaft(w1, o.rise ?? 0.15, R + d), look: onShaft(w1, o.lookUp ?? 0, R), fov: o.fov ?? 38 }));
      return;
    }
    const [t0, w0] = o.points[i - 1];
    const steps = Math.max(4, Math.ceil(Math.abs(w1 - w0) * 36));
    for (let j = 1; j <= steps; j++) {
      const u = j / steps;
      const w = w0 + (w1 - w0) * ease(u, 'inOut');
      keys.push(k(t0 + (t1 - t0) * u, { pos: onShaft(w, o.rise ?? 0.15, R + d), look: onShaft(w, o.lookUp ?? 0, R), fov: o.fov ?? 38 }, 'linear'));
    }
  });
  return { keys, ...(o.keep ? { keep: o.keep } : {}) };
}
