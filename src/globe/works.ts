// the works and the rivers as the globe asks about them: which stand in a year, how each is
// drawn, and which line a pointer is on. no DOM, so it is tested in node; geo.ts brings three's
// vectors with it, so the shell must not import this (Legend.tsx has its own 'stands')

import type { LineWork, SiteWork, Work } from '../data/works/types';
import { boxOf, type Box, type LonLat } from './geo';

/** how a line is drawn: Rome's own warm, anyone else's cool; a route broken into dashes, a wall a row of stones */
export type WorkLook = 'road' | 'roadOther' | 'route' | 'wall' | 'wallOther';

export const WORK_LOOKS: WorkLook[] = ['road', 'roadOther', 'route', 'wall', 'wallOther'];

/** one stretch of a road, a route or a wall, ready to draw and to be pointed at */
export interface WorkPart {
  /** the work's id and the stretch's place in it: stable, so its buffers are built once */
  key: string;
  work: LineWork;
  look: WorkLook;
  from: number;
  to: number | undefined;
  line: LonLat[];
  box: Box;
}

export function lookOf(w: LineWork): WorkLook {
  if (w.kind === 'route') return 'route';
  if (w.kind === 'wall') return w.rome ? 'wall' : 'wallOther';
  return w.rome ? 'road' : 'roadOther';
}

export function partsOf(works: readonly Work[]): WorkPart[] {
  const out: WorkPart[] = [];
  for (const w of works) {
    if (w.kind === 'site') continue;
    w.stretches.forEach((s, i) => {
      const line = s.path.map(([lon, lat]): LonLat => [lon, lat]);
      out.push({ key: `${w.id}#${i}`, work: w, look: lookOf(w), from: s.from, to: s.to, line, box: boxOf([line]) });
    });
  }
  return out;
}

/** there in this year: from its first to its last, or to the story's end where it has no last */
export const stands = (from: number, to: number | undefined, year: number) => from <= year && (to == null || year <= to);

/** the single works standing in a year: those with a mark of their own, and those a city's dot carries, by the city's id */
export function sitesIn(works: readonly Work[], year: number): { own: SiteWork[]; inPlace: Map<string, SiteWork[]> } {
  const own: SiteWork[] = [];
  const inPlace = new Map<string, SiteWork[]>();
  for (const w of works) {
    if (w.kind !== 'site' || !stands(w.from, w.to, year)) continue;
    if (w.in == null) own.push(w);
    else inPlace.set(w.in, [...(inPlace.get(w.in) ?? []), w]);
  }
  // the best known first: a card with room for one line says the Colosseum, not the drain
  for (const list of inPlace.values()) list.sort((a, b) => a.rank - b.rank || b.from - a.from);
  return { own, inPlace };
}

/**
 * where a line's name stands in a year: where its author put it, if the stretch under that point
 * is built by then, else the middle waypoint of the first stretch that is
 */
export function labelOf(w: LineWork, year: number): LonLat | null {
  const built = w.stretches.filter((s) => stands(s.from, s.to, year));
  if (!built.length) return null;
  const at = w.label;
  if (at && built.some((s) => offLine([at[0], at[1]], s.path) < 0.3)) return [at[0], at[1]];
  const p = built[0].path;
  const [lon, lat] = p[Math.floor(p.length / 2)];
  return [lon, lat];
}

/**
 * how far a point is from a line, in degrees of arc. measured flat about the point (longitude
 * narrowed by its latitude), which is exact enough over the few pixels a pointer's reach is
 */
export function offLine(at: LonLat, line: readonly LonLat[]): number {
  const k = Math.cos((at[1] * Math.PI) / 180);
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const ax = (line[i - 1][0] - at[0]) * k;
    const ay = line[i - 1][1] - at[1];
    const bx = (line[i][0] - at[0]) * k;
    const by = line[i][1] - at[1];
    const dx = bx - ax;
    const dy = by - ay;
    const len = dx * dx + dy * dy;
    // the nearest point of the segment to the origin, which is where the pointer is
    const t = len > 0 ? Math.min(1, Math.max(0, -(ax * dx + ay * dy) / len)) : 0;
    const d = Math.hypot(ax + dx * t, ay + dy * t);
    if (d < best) best = d;
  }
  return best;
}

/**
 * where a line's name stands from its point so that the line's own stroke does not run through
 * it, as [across, up] in halves of the name's box: above a line that runs across the screen, to
 * the right of one that runs up it, and above and to the side a slanting line leans away from.
 * by the nearest stretch of the line, north up
 */
export function besideOf(at: LonLat, lines: Iterable<readonly LonLat[]>): readonly [number, number] {
  const k = Math.cos((at[1] * Math.PI) / 180);
  let best = Infinity;
  let east = 1;
  let north = 0;
  for (const line of lines) {
    for (let i = 1; i < line.length; i++) {
      const d = offLine(at, [line[i - 1], line[i]]);
      if (d >= best) continue;
      best = d;
      east = (line[i][0] - line[i - 1][0]) * k;
      north = line[i][1] - line[i - 1][1];
    }
  }
  const steep = Math.atan2(Math.abs(north), Math.abs(east)) * (180 / Math.PI);
  // straight above only a line that is all but level: one ten degrees off rises through the
  // gap under the name within a few letters
  if (steep < 6) return [0, -1];
  if (steep > 65) return [1, 0];
  // rising to the east, the stroke passes up and to the right of the point: the name goes up and left
  return east * north > 0 ? [-1, -1] : [1, -1];
}

/** the line of these nearest a point, if one is within `reach` degrees of it */
export function nearestLine<T extends { line: readonly LonLat[]; box: Box }>(at: LonLat, parts: Iterable<T>, reach: number): T | null {
  let best: T | null = null;
  let d = reach;
  const rx = reach / Math.max(0.2, Math.cos((at[1] * Math.PI) / 180));
  for (const p of parts) {
    const b = p.box;
    if (at[0] < b.lonMin - rx || at[0] > b.lonMax + rx || at[1] < b.latMin - reach || at[1] > b.latMax + reach) continue;
    const off = offLine(at, p.line);
    if (off <= d) {
      d = off;
      best = p;
    }
  }
  return best;
}
