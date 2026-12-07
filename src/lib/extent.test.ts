import { describe, expect, it } from 'vitest';
import { geoArea, type GeoPermissibleObjects } from 'd3-geo';
import type { FeatureCollection } from 'geojson';
import { FULL_EVENTS as EVENTS } from '../data/events/full';
import regionsRaw from '../data/regions.json';
import { buildControlTimeline } from './resolveControl';
import { eventAt, extentSeries, yearToX } from './extent';

const regions = regionsRaw as unknown as FeatureCollection & { features: { id: string }[] };
const area: Record<string, number> = {};
for (const f of regions.features) area[f.id] = geoArea(f as GeoPermissibleObjects);

const tl = buildControlTimeline(EVENTS);
const { points, peak } = extentSeries(EVENTS.length, tl, area);
const idx = (id: string) => EVENTS.findIndex((e) => e.id === id);
const sum = (i: number) => points[i].firm + points[i].loose + points[i].apart;

/** the last event starting at or before y, as validate.test.ts reads a checkpoint */
function atYear(y: number): number {
  let i = 0;
  for (let k = 0; k < EVENTS.length; k++) if (EVENTS[k].year <= y) i = k;
  return i;
}

const BANDS = {
  firm: ['core', 'provincial'],
  loose: ['client', 'transient', 'contested'],
  apart: ['breakaway'],
} as const;

describe('extentSeries', () => {
  it('has one point per event', () => {
    expect(points).toHaveLength(EVENTS.length);
  });

  it('peaks at Trajan, and nowhere else comes close', () => {
    expect(EVENTS[peak].id).toBe('trajan-parthia-114ce');
    expect(sum(peak)).toBeCloseTo(1, 10);
    for (let i = 0; i < points.length; i++) if (i !== peak) expect(sum(i), EVENTS[i].id).toBeLessThanOrEqual(0.97);
  });

  it('counts the regions the plates count', () => {
    expect(points[idx('first-punic-264bce')].regions).toBe(10);
    // Trajan's east: Armenia, Babylonia, Assyria, Osroene, northern Mesopotamia, Corduene and Dura's Euphrates
    expect(points[idx('trajan-parthia-114ce')].regions).toBe(63);
    expect(points[idx('stilicho-395ce')].regions).toBe(57);
  });

  it('agrees with the resolved state at every checkpoint year', () => {
    for (const y of [-216, -200, -145, -50, 12, 116, 118, 268, 280, 380, 476, 540]) {
      const i = atYear(y);
      const state = Object.values(tl.stateAt(i));
      const all = Object.values(BANDS).flat() as string[];
      expect(points[i].regions, `regions in ${y}`).toBe(state.filter((s) => all.includes(s)).length);
      for (const [band, statuses] of Object.entries(BANDS) as [keyof typeof BANDS, readonly string[]][]) {
        const has = state.some((s) => statuses.includes(s));
        expect(points[i][band] > 0, `${band} in ${y}`).toBe(has);
      }
    }
  });

  it('draws the split of the 260s, the losses after Trajan and the west’s end', () => {
    expect(points[atYear(268)].apart).toBeGreaterThan(0.3);
    expect(points[atYear(280)].apart).toBe(0);
    expect(sum(atYear(118))).toBeLessThan(sum(atYear(116)));
    expect(sum(atYear(476))).toBeLessThan(0.5);
    expect(sum(atYear(540))).toBeGreaterThan(sum(atYear(476)));
    expect(points[0]).toEqual({ firm: 0, loose: 0, apart: 0, regions: 0 });
  });

  it('keeps every share between 0 and 1', () => {
    for (const p of points) for (const v of [p.firm, p.loose, p.apart]) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it('measures the regions the right way round', () => {
    // a guard on the geometry's winding, not a figure for anything on screen: a ring the wrong way
    // round measures the rest of the sphere
    let raw = 0;
    for (const [region, status] of Object.entries(tl.stateAt(peak)))
      if ((Object.values(BANDS).flat() as string[]).includes(status)) raw += area[region];
    const km2 = raw * 6371 * 6371;
    expect(km2).toBeGreaterThan(5e6);
    expect(km2).toBeLessThan(8e6);
  });

  it('is all zeros with nothing held', () => {
    const empty = extentSeries(2, { stateAt: () => ({}) } as never, area);
    expect(empty.points).toEqual([
      { firm: 0, loose: 0, apart: 0, regions: 0 },
      { firm: 0, loose: 0, apart: 0, regions: 0 },
    ]);
    expect(empty.peak).toBe(0);
  });
});

describe('yearToX and eventAt', () => {
  const years = EVENTS.map((e) => e.year);
  const first = years[0];
  const last = years[years.length - 1];

  it('runs from the first event to the last in real years', () => {
    expect(first).toBe(-1000);
    expect(last).toBe(565);
    expect(yearToX(-1000, first, last)).toBe(0);
    expect(yearToX(565, first, last)).toBe(1);
    expect(yearToX(1, first, last) - yearToX(-1, first, last)).toBeCloseTo(1 / 1564, 12);
  });

  it('finds the event drawn at a place', () => {
    expect(EVENTS[eventAt(years, yearToX(116, first, last))].id).toBe('trajan-parthia-114ce');
    expect(EVENTS[eventAt(years, yearToX(117, first, last))].id).toBe('hadrian-117ce');
    expect(eventAt(years, -0.5)).toBe(0);
    expect(eventAt(years, 0)).toBe(0);
    expect(eventAt(years, 1)).toBe(years.length - 1);
    expect(eventAt(years, 2)).toBe(years.length - 1);
  });

  it('lands on each event at its own year', () => {
    for (let i = 0; i < years.length; i++) {
      const j = eventAt(years, yearToX(years[i], first, last));
      // several events can share a year: the last of them is the one drawn there
      expect(years[j]).toBe(years[i]);
      expect(j).toBeGreaterThanOrEqual(i);
    }
  });
});
