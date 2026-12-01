// piecewise-linear scale: event density is wildly uneven, so each segment gets an
// explicit share of the axis. shares are relative weights, they need not sum to 100.

export interface ScaleSegment {
  start: number;
  end: number;
  share: number;
}

// starting weights, rebalanceSegments re-derives them from the corpus
export const TIMELINE_SEGMENTS: ScaleSegment[] = [
  { start: -1000, end: -509, share: 6 },
  { start: -509, end: -264, share: 11 },
  { start: -264, end: -133, share: 14 },
  { start: -133, end: -44, share: 17 },
  { start: -44, end: 14, share: 10 },
  { start: 14, end: 180, share: 13 },
  { start: 180, end: 284, share: 10 },
  { start: 284, end: 395, share: 10 },
  { start: 395, end: 476, share: 9 },
  // epilogue is deliberately squashed, the density ruler makes the warp visible
  { start: 476, end: 1453, share: 3 },
];

export interface TimelineScale {
  /** year to t in [0, 1], clamped to the domain */
  toT(year: number): number;
  toYear(t: number): number;
  domain: [number, number];
  /** with [t0, t1] extents, for the density ruler */
  segments: (ScaleSegment & { t0: number; t1: number })[];
}

export function makeTimelineScale(segments: ScaleSegment[] = TIMELINE_SEGMENTS): TimelineScale {
  if (segments.length === 0) throw new Error('makeTimelineScale: no segments');
  const total = segments.reduce((s, seg) => s + seg.share, 0);
  let acc = 0;
  const segs = segments.map((seg) => {
    const t0 = acc / total;
    acc += seg.share;
    const t1 = acc / total;
    return { ...seg, t0, t1 };
  });
  const domain: [number, number] = [segs[0].start, segs[segs.length - 1].end];

  // both ways, what is not a number (0 / 0, from a bar with no width) lands at the start, as
  // anything before the start does. it used to find no segment and throw
  function toT(year: number): number {
    if (!(year > domain[0])) return 0;
    if (year >= domain[1]) return 1;
    const seg = segs.find((s) => year >= s.start && year <= s.end)!;
    return seg.t0 + ((year - seg.start) / (seg.end - seg.start)) * (seg.t1 - seg.t0);
  }

  function toYear(t: number): number {
    if (!(t > 0)) return domain[0];
    if (t >= 1) return domain[1];
    const seg = segs.find((s) => t >= s.t0 && t <= s.t1)!;
    return seg.start + ((t - seg.t0) / (seg.t1 - seg.t0)) * (seg.end - seg.start);
  }

  return { toT, toYear, domain, segments: segs };
}

// share proportional to event count, clamped to [lo, hi] x uniform so sparse
// centuries keep a visible presence. share is the axis length, so this is density.
export function rebalanceSegments(
  segments: ScaleSegment[],
  eventYears: number[],
  lo = 0.6,
  hi = 1.6
): ScaleSegment[] {
  const counts = segments.map(
    (s) => eventYears.filter((y) => y >= s.start && y < s.end).length
  );
  const totalEvents = counts.reduce((a, b) => a + b, 0);
  if (totalEvents === 0) return segments;
  const avgShare = 100 / segments.length;
  return segments.map((s, i) => {
    const ideal = (counts[i] / totalEvents) * 100;
    const share = Math.min(Math.max(ideal, avgShare * lo), avgShare * hi);
    return { ...s, share };
  });
}

/** a stretch of the scale, in t: what the timeline's strip shows */
export interface ScaleWindow {
  v0: number;
  v1: number;
}

/**
 * a span of years on the scale, end to end, widened to hold `year` if that falls outside it.
 * the timeline opens an era up with it: an era's events don't all keep to its dates (the
 * epilogue's interleave with the collapse's), and the open event must be inside what is opened.
 * no air either side: the stretch opened up is the era's own, so its edges are its band's edges
 */
export function spanWindow(scale: TimelineScale, start: number, end: number, year?: number): ScaleWindow {
  let t0 = scale.toT(Math.max(start, scale.domain[0]));
  let t1 = scale.toT(Math.min(end, scale.domain[1]));
  if (year != null) {
    const t = scale.toT(year);
    t0 = Math.min(t0, t);
    t1 = Math.max(t1, t);
  }
  return { v0: t0, v1: t1 };
}

/** the stretch that holds all of these years (a path's stops), or null when they are too close
 * together, or too few, to be worth a view of their own */
export function yearsWindow(scale: TimelineScale, years: number[]): ScaleWindow | null {
  if (years.length < 2) return null;
  const ts = years.map((y) => scale.toT(y));
  const t0 = Math.min(...ts);
  const t1 = Math.max(...ts);
  if (t1 - t0 < 0.02) return null;
  const air = (t1 - t0) * 0.05;
  return { v0: Math.max(0, t0 - air), v1: Math.min(1, t1 + air) };
}

/**
 * the scale with a stretch of it opened up, as the timeline bar draws it: the stretch v0..v1 gets
 * the share f of the bar's length, and what lies either side shares the rest, each side by how
 * much of the scale it holds. one mapping for the whole bar, so everything drawn on it (events,
 * eras, the playhead) agrees about where a year is. with the whole scale in view it is the scale
 */
export interface ScaleView extends ScaleWindow {
  f: number;
}

export const WHOLE_VIEW: ScaleView = { v0: 0, v1: 1, f: 1 };

/** where the opened stretch sits along the bar, as fractions of its length */
export function viewEdges(v: ScaleView): { a: number; b: number } {
  const side = v.v0 + (1 - v.v1);
  const a = side > 1e-9 ? (Math.max(0, 1 - v.f) * v.v0) / side : 0;
  return { a, b: Math.min(1, a + v.f) };
}

/** a place on the scale (t, 0 to 1) to a place along the bar (0 to 1) */
export function viewToBar(v: ScaleView, t: number, edges = viewEdges(v)): number {
  const { a, b } = edges;
  if (t <= v.v0) return v.v0 > 1e-9 ? (Math.max(0, t) / v.v0) * a : 0;
  if (t >= v.v1) return 1 - v.v1 > 1e-9 ? b + ((Math.min(1, t) - v.v1) / (1 - v.v1)) * (1 - b) : 1;
  return a + ((t - v.v0) / (v.v1 - v.v0)) * (b - a);
}

/** and back: a place along the bar to a place on the scale. a side with no length on the bar
 * stands for the edge of the opened stretch next to it */
export function barToView(v: ScaleView, u: number, edges = viewEdges(v)): number {
  const { a, b } = edges;
  const c = Math.max(0, Math.min(1, u));
  if (c <= a) return a > 1e-9 ? (c / a) * v.v0 : v.v0;
  if (c >= b) return 1 - b > 1e-9 ? v.v1 + ((c - b) / (1 - b)) * (1 - v.v1) : v.v1;
  return v.v0 + ((c - a) / (b - a)) * (v.v1 - v.v0);
}
