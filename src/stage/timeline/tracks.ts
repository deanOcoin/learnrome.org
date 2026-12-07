import type { CameraKey, Key, Track, Vec2, Vec3 } from '../script';
import { ease } from './ease';

/**
 * a track is a value fixed for the scene or keys over it. between two keys the value travels by
 * the later key's ease; before the first key it holds the first, after the last the last.
 */

/** whether a track is keyed (a list of keys) rather than one fixed value */
export function isKeyed<T>(track: Track<T> | undefined): track is readonly Key<T>[] {
  if (!Array.isArray(track)) return false;
  if (track.length === 0) return true;
  const first = track[0] as unknown;
  return typeof first === 'object' && first !== null && !Array.isArray(first) && 't' in first && 'v' in first;
}

/** the keys of a track, or none for a fixed value */
export function keysOf<T>(track: Track<T> | undefined): readonly Key<T>[] {
  return isKeyed(track) ? track : [];
}

export type Lerp<T> = (a: T, b: T, u: number) => T;

/**
 * the value of a track at scene time t. `lerp` mixes two values (u may pass 0..1 for the eases
 * that overshoot); a track with no keys gives `fallback`
 */
export function evalTrack<T>(track: Track<T> | undefined, t: number, lerp: Lerp<T>, fallback: T): T {
  if (track === undefined) return fallback;
  if (!isKeyed(track)) return track as T;
  const keys = track;
  const n = keys.length;
  if (n === 0) return fallback;
  if (t <= keys[0].t) return keys[0].v;
  if (t >= keys[n - 1].t) return keys[n - 1].v;
  // a binary search: crowds of keys in a long camera move are common
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (keys[mid].t <= t) lo = mid;
    else hi = mid;
  }
  const a = keys[lo];
  const b = keys[hi];
  const span = b.t - a.t;
  if (span <= 0) return b.v;
  return lerp(a.v, b.v, ease(b.ease, (t - a.t) / span));
}

export const lerpNumber: Lerp<number> = (a, b, u) => a + (b - a) * u;
export const lerpVec2: Lerp<Vec2> = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
export const lerpVec3: Lerp<Vec3> = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
// a word (a pose) can't be mixed: it holds until the key's own time, then switches
export const holdString: Lerp<string> = (a, b, u) => (u >= 1 ? b : a);

/** the default field of view, degrees at 16:9 */
export const DEFAULT_FOV = 40;

export const lerpCamera: Lerp<CameraKey> = (a, b, u) => ({
  pos: lerpVec3(a.pos, b.pos, u),
  look: lerpVec3(a.look, b.look, u),
  fov: lerpNumber(a.fov ?? DEFAULT_FOV, b.fov ?? DEFAULT_FOV, u),
  roll: lerpNumber(a.roll ?? 0, b.roll ?? 0, u),
});

export function numberAt(track: Track<number> | undefined, t: number, fallback: number): number {
  return evalTrack(track, t, lerpNumber, fallback);
}

export function vec2At(track: Track<Vec2> | undefined, t: number, fallback: Vec2): Vec2 {
  return evalTrack(track, t, lerpVec2, fallback);
}

export function vec3At(track: Track<Vec3> | undefined, t: number, fallback: Vec3): Vec3 {
  return evalTrack(track, t, lerpVec3, fallback);
}

export function stringAt(track: Track<string> | undefined, t: number, fallback: string): string {
  // a pose key switches at its own time whatever ease it names
  if (track === undefined) return fallback;
  if (!isKeyed(track)) return track as string;
  let v = fallback;
  let first = true;
  for (const k of track) {
    if (first || k.t <= t) v = k.v;
    first = false;
    if (k.t > t) break;
  }
  return v;
}

/**
 * when the word a string track holds at t came in: the time of the key that switched it to that
 * word, or -Infinity for a fixed value or the first key's (which holds from before the scene). a
 * pose's frames count from here, so a fall plays once from its first frame
 */
export function stringSince(track: Track<string> | undefined, t: number): number {
  if (track === undefined || !isKeyed(track) || track.length === 0) return -Infinity;
  let v = track[0].v;
  let since = -Infinity;
  for (let i = 1; i < track.length; i++) {
    const k = track[i];
    if (k.t > t) break;
    if (k.v !== v) since = k.t;
    v = k.v;
  }
  return since;
}

export function cameraAt(keys: readonly Key<CameraKey>[], t: number): Required<CameraKey> {
  const k = evalTrack<CameraKey>(keys, t, lerpCamera, { pos: [0, 1.6, 10], look: [0, 1.6, 0] });
  return { pos: k.pos, look: k.look, fov: k.fov ?? DEFAULT_FOV, roll: k.roll ?? 0 };
}

/** every distinct value a string track can take (the poses a cast needs drawn) */
export function stringsOf(track: Track<string> | undefined): string[] {
  if (track === undefined) return [];
  if (!isKeyed(track)) return [track as string];
  return [...new Set(track.map((k) => k.v))];
}
