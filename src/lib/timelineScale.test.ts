import { describe, expect, it } from 'vitest';
import { makeTimelineScale, rebalanceSegments, spanWindow, TIMELINE_SEGMENTS, yearsWindow } from './timelineScale';

describe('makeTimelineScale', () => {
  const scale = makeTimelineScale();

  it('maps the domain ends to 0 and 1', () => {
    expect(scale.toT(-1000)).toBe(0);
    expect(scale.toT(1453)).toBe(1);
  });

  it('clamps outside the domain', () => {
    expect(scale.toT(-2000)).toBe(0);
    expect(scale.toT(2000)).toBe(1);
  });

  it('is strictly monotonic across segment boundaries', () => {
    const years = [-1000, -800, -509, -400, -264, -216, -133, -100, -44, -1, 1, 14, 100, 180, 250, 284, 350, 395, 450, 476, 1000, 1453];
    for (let i = 1; i < years.length; i++) {
      expect(scale.toT(years[i])).toBeGreaterThan(scale.toT(years[i - 1]));
    }
  });

  it('gives each segment exactly its share of the axis', () => {
    const total = TIMELINE_SEGMENTS.reduce((s, x) => s + x.share, 0);
    // end of the first segment (509 BCE) sits at share/total
    expect(scale.toT(-509)).toBeCloseTo(6 / total, 10);
    // the dense 133-44 BCE stretch spans exactly 17/total of the axis
    expect(scale.toT(-44) - scale.toT(-133)).toBeCloseTo(17 / total, 10);
  });

  it('round-trips year → t → year', () => {
    for (const y of [-753, -509, -216, -44, 14, 212, 476, 800]) {
      expect(scale.toYear(scale.toT(y))).toBeCloseTo(y, 6);
    }
  });

  it('exposes segment t-extents that tile [0, 1]', () => {
    expect(scale.segments[0].t0).toBe(0);
    expect(scale.segments[scale.segments.length - 1].t1).toBeCloseTo(1, 10);
    for (let i = 1; i < scale.segments.length; i++) {
      expect(scale.segments[i].t0).toBeCloseTo(scale.segments[i - 1].t1, 10);
    }
  });
});

describe('rebalanceSegments', () => {
  it('gives denser segments more share, within clamps', () => {
    const segs = [
      { start: -1000, end: -500, share: 50 },
      { start: -500, end: 0, share: 50 },
    ];
    // 3 events early, 17 late
    const years = [-900, -800, -700, ...Array.from({ length: 17 }, (_, i) => -400 + i * 20)];
    const out = rebalanceSegments(segs, years);
    expect(out[1].share).toBeGreaterThan(out[0].share);
    // sparse segment is floored at 0.6x the average share so it stays visible
    expect(out[0].share).toBeGreaterThanOrEqual(0.6 * 50 - 1e-9);
  });

  it('returns input unchanged when there are no events', () => {
    const segs = [{ start: 0, end: 100, share: 10 }];
    expect(rebalanceSegments(segs, [])).toEqual(segs);
  });
});

describe('spanWindow', () => {
  const scale = makeTimelineScale();

  it('holds the span with a little air either side', () => {
    const w = spanWindow(scale, -264, -133);
    expect(w.v0).toBeLessThan(scale.toT(-264));
    expect(w.v1).toBeGreaterThan(scale.toT(-133));
    // air, not a different view: under a tenth of the span each side
    const span = scale.toT(-133) - scale.toT(-264);
    expect(scale.toT(-264) - w.v0).toBeLessThan(span * 0.1);
    expect(w.v1 - scale.toT(-133)).toBeLessThan(span * 0.1);
  });

  it('stays inside the scale at either end', () => {
    expect(spanWindow(scale, -1000, -509).v0).toBe(0);
    expect(spanWindow(scale, 476, 1453).v1).toBe(1);
    // a span that runs past the domain is cut to it
    expect(spanWindow(scale, -5000, 5000)).toEqual({ v0: 0, v1: 1 });
  });

  it('widens to hold a year outside the span', () => {
    // an event filed under the collapse but dated after it
    const w = spanWindow(scale, 395, 476, 565);
    expect(w.v1).toBeGreaterThan(scale.toT(565));
    expect(w.v0).toBeLessThan(scale.toT(395));
    const before = spanWindow(scale, 395, 476, 380);
    expect(before.v0).toBeLessThan(scale.toT(380));
  });

  it('gives even the shortest era a view with some width', () => {
    const w = spanWindow(scale, -44, -27);
    expect(w.v1 - w.v0).toBeGreaterThan(0.01);
  });
});

describe('yearsWindow', () => {
  const scale = makeTimelineScale();

  it('holds every year given, first to last', () => {
    const years = [-264, -241, -216, -202, -146];
    const w = yearsWindow(scale, years)!;
    for (const y of years) {
      expect(scale.toT(y)).toBeGreaterThan(w.v0);
      expect(scale.toT(y)).toBeLessThan(w.v1);
    }
  });

  it('does not depend on the order', () => {
    expect(yearsWindow(scale, [-146, -264, -216])).toEqual(yearsWindow(scale, [-264, -216, -146]));
  });

  it('is nothing for one year, or for years too close to need a view', () => {
    expect(yearsWindow(scale, [-216])).toBeNull();
    expect(yearsWindow(scale, [])).toBeNull();
    expect(yearsWindow(scale, [-216, -216])).toBeNull();
  });

  it('is the whole scale for a path that runs the whole story', () => {
    expect(yearsWindow(scale, [-1000, 1453])).toEqual({ v0: 0, v1: 1 });
  });
});
