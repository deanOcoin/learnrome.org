import type { GlobeInk, GlobeScene, Key, Shot, Track } from '../../stage/script';
import type { GlobeFrame, StoryLit, StoryMark, StoryRoute, StoryView } from '../../globe/storyTypes';
import { ease } from '../../stage/timeline/ease';
import { isKeyed } from '../../stage/timeline/tracks';

/**
 * a globe beat as the globe draws it: the scene's tracks evaluated at scene time u. pure and
 * three-free, so the player's chunk never pulls the globe in and the tests can read it.
 *
 * shots are flights between keys at the later key's ease; the year and Rome's lands hold at their
 * keys (there is no year 0); routes grow from their `from` to their `to`; marks and lit lands fade
 * in and out over a moment. under reduced motion the camera cuts to the key nearest and nothing
 * fades or pulses.
 */

/** seconds a mark takes to come and go */
export const MARK_FADE = 0.4;
/** seconds a lit land takes to come and go */
export const LIT_FADE = 0.7;
/** seconds of one breath of a lit land's pulse */
export const PULSE_PERIOD = 2.6;

export interface GlobeCast {
  readonly routes: readonly StoryRoute[];
  readonly marks: readonly StoryMark[];
  readonly lit: readonly StoryLit[];
}

export interface FrameOpts {
  /** cuts instead of flights, no fades, no pulse */
  readonly reduced?: boolean;
  /** Rome's lands for a beat that names none: the corpus event standing in that year */
  readonly romanFor?: (year: number) => string | null;
}

const clamp01 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x);

/** a lit land's id: the specs carry none, so their place in the scene names them */
export function litId(i: number): string {
  return `lit-${i}`;
}

/** what the scene puts on the globe, for the port's begin() */
export function globeCast(scene: GlobeScene): GlobeCast {
  return {
    routes: (scene.routes ?? []).map((r) => ({ id: r.id, path: r.path, ink: inkOf(r.ink), ...(r.dashed ? { dashed: true } : {}) })),
    marks: (scene.marks ?? []).map((m) => ({ id: m.id, at: m.at, ...(m.text ? { text: m.text } : {}), ...(m.glyph ? { glyph: m.glyph } : {}) })),
    lit: (scene.lit ?? []).map((l, i) => ({
      id: litId(i),
      target:
        'polity' in l.target
          ? { kind: 'polity' as const, id: l.target.polity }
          : 'region' in l.target
            ? { kind: 'region' as const, id: l.target.region }
            : { kind: 'area' as const, id: l.target.area.id, ring: l.target.area.ring, ...(l.target.area.border ? { border: l.target.area.border } : {}) },
      ink: inkOf(l.ink),
    })),
  };
}

function inkOf(ink: GlobeInk | undefined): string {
  return ink ?? 'accent';
}

/** a whole year that is never 0: a 0 steps to the side of zero the scene is on */
export function wholeYear(y: number, side = -1): number {
  const r = Math.round(Number.isFinite(y) ? y : -1);
  return r !== 0 ? r : side < 0 ? -1 : 1;
}

/** a held track's value at t: the last key at or before t (the first before any), or the fixed value */
export function heldAt<T>(track: Track<T> | undefined, t: number): T | undefined {
  if (track === undefined) return undefined;
  if (!isKeyed(track)) return track as T;
  const keys = track as readonly Key<T>[];
  if (!keys.length) return undefined;
  let v = keys[0].v;
  for (const k of keys) {
    if (k.t <= t) v = k.v;
    else break;
  }
  return v;
}

/** every year the beat shows, for the port's prewarm() */
export function globeYears(scene: GlobeScene): number[] {
  const ys = isKeyed(scene.year) ? (scene.year as readonly Key<number>[]).map((k) => k.v) : [scene.year as number];
  return [...new Set(ys.map((y) => wholeYear(y)))];
}

/** every view the beat stands at, for the port's prefetch() */
export function globeViews(scene: GlobeScene): StoryView[] {
  return scene.shots.map((k) => viewOf(k.v));
}

function viewOf(s: Shot): StoryView {
  return { at: s.at, d: s.d, ...(s.heading !== undefined ? { heading: s.heading } : {}), ...(s.tilt !== undefined ? { tilt: s.tilt } : {}) };
}

function sameShot(a: Shot, b: Shot): boolean {
  return a.at[0] === b.at[0] && a.at[1] === b.at[1] && a.d === b.d && (a.heading ?? 0) === (b.heading ?? 0) && (a.tilt ?? 0) === (b.tilt ?? 0);
}

/** the camera at scene time u: a view held, or a point along the flight between two keys */
export function viewAt(shots: readonly Key<Shot>[], u: number, reduced = false): GlobeFrame['view'] {
  const n = shots.length;
  if (!n) return { at: [12.5, 41.9], d: 2.6 };
  if (u <= shots[0].t || n === 1) return viewOf(shots[0].v);
  if (u >= shots[n - 1].t) return viewOf(shots[n - 1].v);
  let i = 0;
  while (i + 1 < n && shots[i + 1].t <= u) i++;
  const a = shots[i];
  const b = shots[i + 1];
  // under reduced motion the camera stands at the key nearest the moment: a scene is shown at its
  // still, and a still a second before the last key showed the view before it (Valerian's east,
  // its marks cut off at the top), not the one the flight arrives at
  if (reduced) return viewOf(b.t - u < u - a.t ? b.v : a.v);
  const span = b.t - a.t;
  if (span <= 0 || sameShot(a.v, b.v)) return viewOf(a.v);
  const e = clamp01(ease(b.ease, (u - a.t) / span));
  // the ends of a flight are the views themselves: nothing to plan
  if (e <= 0) return viewOf(a.v);
  if (e >= 1) return viewOf(b.v);
  return { from: viewOf(a.v), to: viewOf(b.v), u: e };
}

/** how far a route is drawn at u, 0 to 1: it grows evenly from its from to its to */
export function routeAt(from: number, to: number, u: number): number {
  // a route with no time to grow is drawn whole at its moment
  if (to <= from) return u >= from ? 1 : 0;
  if (u <= from) return 0;
  if (u >= to) return 1;
  return (u - from) / (to - from);
}

/** how much a thing that shows from `from` to `to` (or the scene's end) shows at u */
export function showAt(from: number, to: number | undefined, u: number, fade: number, reduced = false): number {
  if (u < from || (to !== undefined && u >= to)) return 0;
  if (reduced || fade <= 0) return 1;
  const a = clamp01((u - from) / fade);
  const b = to === undefined ? 1 : clamp01((to - u) / fade);
  return Math.min(a, b);
}

/** the whole globe picture at scene time u (negative while the beat is arriving) */
export function globeFrameAt(scene: GlobeScene, u: number, o: FrameOpts = {}): GlobeFrame {
  const reduced = !!o.reduced;
  const raw = heldAt(scene.year, u) ?? -1;
  const year = wholeYear(raw, firstSide(scene.year));
  const named = heldAt(scene.roman, u);
  const roman = named ?? o.romanFor?.(year) ?? null;
  const routes: Record<string, number> = {};
  for (const r of scene.routes ?? []) {
    const p = routeAt(r.from, r.to, u);
    if (p > 0) routes[r.id] = p;
  }
  const marks: Record<string, number> = {};
  for (const m of scene.marks ?? []) {
    const v = showAt(m.from, m.to, u, MARK_FADE, reduced);
    if (v > 0) marks[m.id] = v;
  }
  const lit: Record<string, { o: number; pulse: number }> = {};
  (scene.lit ?? []).forEach((l, i) => {
    const v = showAt(l.from, l.to, u, LIT_FADE, reduced);
    if (v <= 0) return;
    // a lit land lands bright and then breathes, slowly; never under reduced motion
    const pulse = l.pulse && !reduced ? 0.5 + 0.5 * Math.cos((2 * Math.PI * (u - l.from)) / PULSE_PERIOD) : 0;
    lit[litId(i)] = { o: v, pulse };
  });
  return { view: viewAt(scene.shots, u, reduced), year, roman, routes, marks, lit, names: scene.names ?? 'all' };
}

/**
 * one globe beat into the next, through the transition between them (p, 0 to 1). the globe has one
 * beat's cast at a time and changes beats half way, so a fade between two beats (the default, see
 * layout.ts) would show the first beat's marks vanish and the camera jump at that moment. instead
 * the first beat's marks, lit lands and routes fade out as it leaves, and the camera flies all through the
 * transition from where the first beat stood as it began (`leftAt`, its scene time then) to where
 * the next one begins
 */
export function crossBeats(side: 'leaving' | 'arriving', prev: GlobeScene, prevU: number, next: GlobeScene, nextU: number, p: number, leftAt: number, o: FrameOpts = {}): GlobeFrame {
  let f = globeFrameAt(side === 'leaving' ? prev : next, side === 'leaving' ? prevU : nextU, o);
  if (side === 'leaving') {
    const k = clamp01(1 - p * 2);
    const marks: Record<string, number> = {};
    for (const [id, v] of Object.entries(f.marks)) if (v * k > 0) marks[id] = v * k;
    const lit: Record<string, { o: number; pulse: number }> = {};
    for (const [id, v] of Object.entries(f.lit)) if (v.o * k > 0) lit[id] = { o: v.o * k, pulse: v.pulse };
    // its routes go the same way: they used to stand whole until the casts changed half way, then vanish
    f = { ...f, marks, lit, routesO: k };
  }
  if (o.reduced) return f;
  const a = viewAt(prev.shots, leftAt);
  const b = viewAt(next.shots, 0);
  const from = 'at' in a ? a : a.to;
  const to = 'at' in b ? b : b.from;
  if (from.at[0] === to.at[0] && from.at[1] === to.at[1] && from.d === to.d && (from.heading ?? 0) === (to.heading ?? 0) && (from.tilt ?? 0) === (to.tilt ?? 0)) return f;
  const u = clamp01(ease('inOut', p));
  return { ...f, view: u <= 0 ? from : u >= 1 ? to : { from, to, u } };
}

// the side of zero a scene's years lie on, for the rare 0 that slips through
function firstSide(track: Track<number>): number {
  const v = isKeyed(track) ? (track as readonly Key<number>[]).find((k) => k.v !== 0)?.v : (track as number);
  return v !== undefined && v > 0 ? 1 : -1;
}

/** the latest of a list of [year, id] (in year order) at or before a year, else the first */
export function standingAt(events: readonly (readonly [number, string])[], year: number): string | null {
  if (!events.length) return null;
  let lo = 0;
  let hi = events.length - 1;
  if (events[0][0] > year) return events[0][1];
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (events[mid][0] <= year) lo = mid;
    else hi = mid - 1;
  }
  return events[lo][1];
}
