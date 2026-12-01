// how much of the map Rome held at each event, as shares of the most it ever held. shares only:
// the regions are schematic and their areas run high, so the shape is right and the numbers are
// not. nothing here may turn into square kilometres or a rank against anyone else

import type { ControlTimeline } from './resolveControl';
import { yearsBetween } from './timeWords';

export interface ExtentPoint {
  /** held outright (core, provincial), as a share of the peak */
  firm: number;
  /** held loosely (client, transient, contested) */
  loose: number;
  /** broken away (breakaway): Roman, and answering to someone else */
  apart: number;
  /** how many of the regions are in any of those six statuses: the plates' "N of 72 regions" */
  regions: number;
}

export interface Extent {
  points: ExtentPoint[];
  /** the event where the three together are largest */
  peak: number;
}

type Band = 'firm' | 'loose' | 'apart';

const BAND: Partial<Record<string, Band>> = {
  core: 'firm',
  provincial: 'firm',
  client: 'loose',
  transient: 'loose',
  contested: 'loose',
  breakaway: 'apart',
};

/** `area` is each region's area in any one unit; `count` is the number of events */
export function extentSeries(count: number, timeline: ControlTimeline, area: Readonly<Record<string, number>>): Extent {
  const raw: ExtentPoint[] = [];
  let peak = 0;
  let most = 0;
  for (let i = 0; i < count; i++) {
    const p: ExtentPoint = { firm: 0, loose: 0, apart: 0, regions: 0 };
    for (const [region, status] of Object.entries(timeline.stateAt(i))) {
      const band = BAND[status];
      if (!band) continue;
      p[band] += area[region] ?? 0;
      p.regions++;
    }
    const sum = p.firm + p.loose + p.apart;
    // strictly greater: a tie keeps the earlier event, so the peak never moves for nothing
    if (sum > most) {
      most = sum;
      peak = i;
    }
    raw.push(p);
  }
  const points = raw.map((p) =>
    most > 0 ? { firm: p.firm / most, loose: p.loose / most, apart: p.apart / most, regions: p.regions } : p
  );
  return { points, peak };
}

/** where a year stands between the first and last event's years, 0 to 1, in real years (there is no year 0) */
export function yearToX(year: number, first: number, last: number): number {
  const span = yearsBetween(first, last);
  return span > 0 ? yearsBetween(first, year) / span : 0;
}

/** the event the curve is drawing at a place on that line: the last one whose year is at or before
 *  the year there (the first event, left of them all) */
export function eventAt(years: readonly number[], x: number): number {
  const n = years.length;
  if (n === 0) return 0;
  const first = years[0];
  const last = years[n - 1];
  // compared on the line itself rather than turned back into a year, so a place worked out from
  // a year (yearToX) finds that year's event exactly, with no rounding either side of it
  const at = x + 1e-9;
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (yearToX(years[mid], first, last) <= at) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}
