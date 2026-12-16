import { describe, expect, it } from 'vitest';
import { barToView, makeTimelineScale, rebalanceSegments, spanWindow, TIMELINE_SEGMENTS, viewEdges, viewToBar, WHOLE_VIEW, yearMarks, yearsWindow, type ScaleView } from './timelineScale';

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

  it('puts what is not a number at the start, where it used to throw', () => {
    // a bar with no width under the pointer is 0 / 0
    expect(scale.toYear(NaN)).toBe(scale.domain[0]);
    expect(scale.toT(NaN)).toBe(0);
    // the timeline's own sum, 36 px wide with the pointer on its left pad
    expect(Number.isFinite(Math.round(scale.toYear(barToView(WHOLE_VIEW, (18 - 18) / (36 - 36)))))).toBe(true);
    expect(yearsWindow(scale, [NaN, 100])).not.toBeNull();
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

  it('holds the span end to end, no wider', () => {
    // the stretch the timeline opens up is the era's own, so it ends where the era's band does
    const w = spanWindow(scale, -264, -133);
    expect(w.v0).toBe(scale.toT(-264));
    expect(w.v1).toBe(scale.toT(-133));
    // a year inside the span changes nothing
    expect(spanWindow(scale, -264, -133, -216)).toEqual(w);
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
    expect(w.v1).toBe(scale.toT(565));
    expect(w.v0).toBe(scale.toT(395));
    const before = spanWindow(scale, 395, 476, 380);
    expect(before.v0).toBe(scale.toT(380));
    expect(before.v1).toBe(scale.toT(476));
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

describe('a view of the scale with a stretch opened up', () => {
  // the Middle Republic, more or less, given 62% of the bar
  const mid: ScaleView = { v0: 0.2, v1: 0.3, f: 0.62 };
  const first: ScaleView = { v0: 0, v1: 0.1, f: 0.47 };
  const last: ScaleView = { v0: 0.9, v1: 1, f: 0.42 };
  const ts = Array.from({ length: 101 }, (_, k) => k / 100);

  it('is the scale itself when the whole of it is in view', () => {
    expect(viewEdges(WHOLE_VIEW)).toEqual({ a: 0, b: 1 });
    for (const t of ts) {
      expect(viewToBar(WHOLE_VIEW, t)).toBeCloseTo(t, 12);
      expect(barToView(WHOLE_VIEW, t)).toBeCloseTo(t, 12);
    }
  });

  it('gives the opened stretch its share, and the two sides the rest in proportion', () => {
    const { a, b } = viewEdges(mid);
    expect(b - a).toBeCloseTo(0.62, 12);
    // what is left, 38%, goes 0.2 : 0.7 to the stretches before and after
    expect(a / (1 - b)).toBeCloseTo(0.2 / 0.7, 12);
    expect(viewToBar(mid, 0.2)).toBeCloseTo(a, 12);
    expect(viewToBar(mid, 0.3)).toBeCloseTo(b, 12);
  });

  it('starts at the bar\'s edge when nothing lies before the stretch, and ends at it when nothing lies after', () => {
    expect(viewEdges(first).a).toBe(0);
    expect(viewEdges(first).b).toBeCloseTo(0.47, 12);
    expect(viewEdges(last).b).toBeCloseTo(1, 12);
    expect(viewEdges(last).a).toBeCloseTo(0.58, 12);
  });

  it('never puts a later moment to the left of an earlier one', () => {
    for (const v of [mid, first, last]) {
      let prev = -1;
      for (const t of ts) {
        const x = viewToBar(v, t);
        expect(x).toBeGreaterThanOrEqual(prev);
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(1);
        prev = x;
      }
      expect(viewToBar(v, 0)).toBe(0);
      expect(viewToBar(v, 1)).toBeCloseTo(1, 12);
    }
  });

  it('goes from the bar back to the same moment', () => {
    // what a pointer on the bar picks is what is drawn under it
    for (const v of [mid, first, last]) for (const t of ts) expect(barToView(v, viewToBar(v, t))).toBeCloseTo(t, 9);
  });

  it('keeps to the bar when asked about a point off it', () => {
    expect(barToView(mid, -0.5)).toBe(0);
    expect(barToView(mid, 1.5)).toBeCloseTo(1, 12);
    expect(viewToBar(mid, -1)).toBe(0);
    expect(viewToBar(mid, 2)).toBeCloseTo(1, 12);
  });

  it('stays in step between two views, as the bar glides from one to the other', () => {
    // halfway from the even view to an opened one is itself a view: the stretch still has its
    // share, and the mapping is still one to one
    const k = 0.5;
    const half: ScaleView = { v0: mid.v0 * k, v1: 1 + (mid.v1 - 1) * k, f: 1 + (mid.f - 1) * k };
    const { a, b } = viewEdges(half);
    expect(b - a).toBeCloseTo(half.f, 12);
    for (const t of ts) expect(barToView(half, viewToBar(half, t))).toBeCloseTo(t, 9);
  });
});

describe('yearMarks', () => {
  const scale = makeTimelineScale();
  const label = (y: number) => (y < 0 ? `${-y} BCE` : `${y} CE`);
  // a bar 1200px long, labels reckoned at 7px a character
  const marksFor = (view: ScaleView, finest: number, w = 1200, even = true) => {
    const x = (y: number) => 18 + viewToBar(view, scale.toT(y)) * (w - 36);
    const width = (y: number) => label(y).length * 7;
    return { x, width, marks: yearMarks({ from: -1000, to: 1453, finest, x, width, lo: 18, hi: w - 18, air: 30, even }) };
  };
  const apart = (m: { year: number; x: number }[], width: (y: number) => number, air: number) => {
    for (let i = 1; i < m.length; i++) {
      const gap = m[i].x - width(m[i].year) / 2 - (m[i - 1].x + width(m[i - 1].year) / 2);
      expect(gap).toBeGreaterThanOrEqual(air - 1e-6);
    }
  };

  it('never lets two labels meet, nor run off the bar', () => {
    for (const view of [WHOLE_VIEW, { v0: 0.4, v1: 0.6, f: 0.6 }, { v0: 0.05, v1: 0.2, f: 0.55 }]) {
      const { marks, width } = marksFor(view, view === WHOLE_VIEW ? 100 : 25);
      expect(marks.length).toBeGreaterThan(2);
      apart(marks, width, 30);
      for (const m of marks) {
        expect(m.x - width(m.year) / 2).toBeGreaterThanOrEqual(18);
        expect(m.x + width(m.year) / 2).toBeLessThanOrEqual(1182);
      }
    }
  });

  it('rules the whole story in centuries at the finest, and an era opened up in 25s or 50s', () => {
    const whole = marksFor(WHOLE_VIEW, 100).marks;
    expect(whole.every((m) => m.year === 1 || m.year % 100 === 0)).toBe(true);
    // the Principate opened up, as One era does
    const win = spanWindow(scale, -27, 180);
    const era = marksFor({ ...win, f: 0.64 }, 25).marks.filter((m) => m.year >= -27 && m.year <= 180);
    expect(era.length).toBeGreaterThanOrEqual(4);
    expect(era.every((m) => m.year === 1 || m.year % 25 === 0)).toBe(true);
    expect(era.some((m) => m.year % 100 !== 0 && m.year !== 1)).toBe(true);
  });

  it('names 1 CE where the count turns, never a year 0', () => {
    const { marks } = marksFor(WHOLE_VIEW, 100);
    expect(marks.some((m) => m.year === 0)).toBe(false);
    expect(marks.some((m) => m.year === 1)).toBe(true);
  });

  it('keeps clear of a held stretch', () => {
    const x = (y: number) => 18 + scale.toT(y) * 1164;
    const width = (y: number) => label(y).length * 7;
    const held: [number, number][] = [[x(1) - 40, x(1) + 40]];
    const marks = yearMarks({ from: -1000, to: 1453, finest: 100, x, width, lo: 18, hi: 1182, air: 30, held });
    for (const m of marks) expect(m.x + width(m.year) / 2 <= held[0][0] || m.x - width(m.year) / 2 >= held[0][1]).toBe(true);
  });

  it('still finds a few round years on a line too short to rule evenly', () => {
    const { marks, width } = marksFor(WHOLE_VIEW, 100, 300, false);
    expect(marks.length).toBeGreaterThanOrEqual(2);
    apart(marks, width, 30);
  });
});
