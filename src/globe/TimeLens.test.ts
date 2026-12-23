import { describe, expect, it } from 'vitest';
import { asLine, boxOverGlass, freeRuns, insideLine, nearestIn, underGlass } from './LensStrip';
import { hintWords, noChange, phoneOnSide, relationOf, rimAngle, rimFraction, rimStops, stopFrom, stopRange } from './TimeLens';

describe('the rim spaced by the changes inside the circle', () => {
  const span: [number, number] = [-1000, 476];
  // a circle's ticks: two changes in 58 BCE, one each in 52 BCE, 27 BCE and 117 CE
  const ticks = [
    { index: 10, year: -58 },
    { index: 11, year: -58 },
    { index: 14, year: -52 },
    { index: 20, year: -27 },
    { index: 40, year: 117 },
  ];
  const stops = rimStops(ticks);

  it('has one stop a year, on its last change', () => {
    expect(stops.map((s) => s.index)).toEqual([11, 14, 20, 40]);
  });

  it('puts every stop one even step from the next, whatever the years between them', () => {
    const at = stops.map((s) => rimFraction(s.year, span, stops));
    const steps = at.slice(1).map((f, i) => f - at[i]);
    for (const d of steps) expect(d).toBeCloseTo(1 / 5);
    // the span's ends are a step beyond the first and the last stop
    expect(rimFraction(-1000, span, stops)).toBe(0);
    expect(rimFraction(476, span, stops)).toBe(1);
    expect(at[0]).toBeCloseTo(1 / 5);
  });

  it('places a year between two stops in proportion, so the glass keeps its place in the whole span', () => {
    const f = rimFraction(-40, span, stops);
    expect(f).toBeGreaterThan(rimFraction(-52, span, stops));
    expect(f).toBeLessThan(rimFraction(-27, span, stops));
    expect(rimFraction(-200, span, stops)).toBeLessThan(rimFraction(-58, span, stops));
    // a 60 degree turn of a thumb is now a few changes, not 270 years
    const perDegree = 1 / (360 - 28);
    expect(60 * perDegree * 5).toBeLessThan(1);
  });

  it('turns from a stop by whole changes, and from between two onto the nearer one in the direction turned', () => {
    expect(stopFrom(stops, -52, 1)?.year).toBe(-27);
    expect(stopFrom(stops, -52, -1)?.year).toBe(-58);
    expect(stopFrom(stops, -52, 2)?.year).toBe(117);
    // held at the ends
    expect(stopFrom(stops, -52, 9)?.year).toBe(117);
    expect(stopFrom(stops, -52, -9)?.year).toBe(-58);
    // between 52 and 27 BCE: the next later is 27, the next earlier 52
    expect(stopFrom(stops, -40, 1)?.year).toBe(-27);
    expect(stopFrom(stops, -40, -1)?.year).toBe(-52);
    // before the first and after the last
    expect(stopFrom(stops, -300, 1)?.year).toBe(-58);
    expect(stopFrom(stops, 300, -1)?.year).toBe(117);
    expect(stopFrom(stops, -52, 0)).toBeNull();
    expect(stopFrom([], -52, 1)).toBeNull();
  });

  it('counts how far a hand can turn either way', () => {
    expect(stopRange(stops, -52)).toEqual([-1, 2]);
    expect(stopRange(stops, -40)).toEqual([-2, 2]);
    expect(stopRange(stops, -300)).toEqual([0, 4]);
    expect(stopRange(stops, 300)).toEqual([-4, 0]);
  });

  it('keeps the rim running clockwise from its foot with stops, as without', () => {
    const along = (y: number) => (rimAngle(y, span, stops) - 194 + 360) % 360;
    expect(along(-58)).toBeLessThan(along(-52));
    expect(along(-27)).toBeLessThan(along(117));
  });
});

describe('the strip keeps clear of the glass', () => {
  it('tells a box that lies over the circle from one that does not', () => {
    const glass = { x: 438, y: 395, r: 258 };
    // the corner the strip took for Bar Kokhba: over the glass's lower left
    expect(boxOverGlass({ left: 8, top: 497, w: 340, h: 269 }, glass)).toBe(true);
    // beside it, on the right
    expect(boxOverGlass({ left: 710, top: 200, w: 180, h: 400 }, glass)).toBe(false);
  });
});

describe('the strip keeps clear of the chrome', () => {
  it('finds the stretches nothing covers, whatever order the cuts come in', () => {
    // 1440 wide, the year block at the left and the path bar beside it, overlapping cuts merged
    expect(freeRuns(8, 842, [[304, 855], [12, 292]])).toEqual([[8, 12], [292, 304]]);
    expect(freeRuns(8, 842, [[100, 200], [150, 260]])).toEqual([[8, 100], [260, 842]]);
    expect(freeRuns(8, 842, [])).toEqual([[8, 842]]);
    expect(freeRuns(8, 842, [[0, 900]])).toEqual([]);
  });

  it('stands a box as near as it can to where it wants to be, in a stretch long enough for it', () => {
    const runs: [number, number][] = [[8, 100], [260, 842]];
    expect(nearestIn(runs, 340, 300)).toBe(300);
    // pushed out of the cut to the nearest edge that holds it
    expect(nearestIn(runs, 340, 150)).toBe(260);
    // a stretch too short is passed over
    expect(nearestIn(runs, 600, 0)).toBeNull();
    expect(nearestIn(runs, 80, 0)).toBe(8);
  });
});

describe('the newcomer’s hint', () => {
  it('offers the double press only where it has somewhere to go, and names it where the globe says', () => {
    expect(hintWords(false, '85 CE, The Agri Decumates')).toEqual({ turn: 'Turn the rim to change the year.', press: 'Double-click', to: '85 CE, The Agri Decumates.' });
    expect(hintWords(true, '85 CE, The Agri Decumates')).toEqual({ turn: 'Turn the rim or twist two fingers.', press: 'Double-tap', to: '85 CE, The Agri Decumates.' });
    // nowhere to step: only how to turn the rim
    expect(hintWords(false, null)).toEqual({ turn: 'Turn the rim to change the year.', press: null, to: null });
    expect(hintWords(true, null).press).toBeNull();
    // the globe has not said: the step offered, unnamed
    expect(hintWords(false, undefined)).toEqual({ turn: 'Turn the rim to change the year.', press: 'Double-click', to: null });
    // a title's own stop is not doubled
    expect(hintWords(false, '476 CE, Did Rome Fall?').to).toBe('476 CE, Did Rome Fall?');
  });

  it('is dropped on a phone held on its side, kept on one held upright and on a desktop', () => {
    expect(phoneOnSide(true, { w: 852, h: 393 })).toBe(true);
    expect(phoneOnSide(true, { w: 667, h: 375 })).toBe(true);
    expect(phoneOnSide(true, { w: 393, h: 852 })).toBe(false);
    expect(phoneOnSide(false, { w: 1280, h: 400 })).toBe(false);
    // a tablet on its side has the room
    expect(phoneOnSide(true, { w: 1180, h: 820 })).toBe(false);
  });
});

describe('the line inside a phone’s glass', () => {
  it('keeps inside the circle: its lines above the rim’s band, as wide as the chord at the farthest of them', () => {
    // a phone on its side: a glass about 90 px across its radius, the readout's foot 72 px down
    for (const view of [{ x: 288, y: 152, r: 88 }, { x: 112, y: 160, r: 80 }, { x: 300, y: 200, r: 120 }]) {
      const s = insideLine(view, 72)!;
      expect(s.lines).toBeGreaterThanOrEqual(2);
      const bottom = s.top + s.lines * 16.875;
      expect(bottom).toBeLessThanOrEqual(view.y + view.r - 22);
      for (const [x, y] of [[s.left, s.top], [s.left + s.w, s.top], [s.left, bottom], [s.left + s.w, bottom]]) {
        expect(Math.hypot(x - view.x, y - view.y)).toBeLessThan(view.r);
      }
    }
  });

  it('has no line where not one fits under the readout', () => {
    expect(insideLine({ x: 200, y: 200, r: 60 }, 100)).toBeNull();
  });

  it('starts a row’s note on what changed with a capital, as a line of its own', () => {
    expect(asLine('four regions under Rome')).toBe('Four regions under Rome');
    expect(asLine('Arabia Petraea as a Roman province')).toBe('Arabia Petraea as a Roman province');
  });
});

describe('the time lens rim and its words', () => {
  const span: [number, number] = [-1000, 476];

  it('runs clockwise from just past its foot, the earliest years up the left, the empire down the right', () => {
    expect(rimAngle(-1000, span)).toBeCloseTo(194);
    expect(rimAngle(476, span)).toBeCloseTo(166);
    // the turn of the era is over the top, near the readout
    const turn = rimAngle(1, span);
    expect(turn).toBeGreaterThan(20);
    expect(turn).toBeLessThan(90);
    // earlier is always further back along the rim
    const along = (y: number) => (rimAngle(y, span) - 194 + 360) % 360;
    expect(along(-218)).toBeLessThan(along(-52));
    expect(along(-52)).toBeLessThan(along(117));
    // a year past either end stands at that end
    expect(rimAngle(1453, span)).toBeCloseTo(rimAngle(476, span));
  });

  it('says how far the lens is from the year on screen', () => {
    expect(relationOf({ index: 10, year: -60 }, -52, 12)).toBe('8 years earlier');
    expect(relationOf({ index: 12, year: -1 }, -2, 11)).toBe('a year later');
    // no year 0: 1 BCE to 1 CE is one year
    expect(relationOf({ index: 9, year: -1 }, 1, 10)).toBe('a year earlier');
    expect(relationOf({ index: 9, year: 117 }, 117, 10)).toBe('earlier the same year');
    expect(relationOf({ index: 11, year: 117 }, 117, 10)).toBe('later the same year');
  });

  it('says plainly when nothing differs, the earlier year first', () => {
    expect(noChange(-52, -60)).toBe('No change here between 60 and 52 BCE');
    expect(noChange(14, -27)).toBe('No change here between 27 BCE and 14 CE');
    // the globe's own year: a change here is why the rim stops on it, so it never says there was none
    expect(noChange(117, 117)).toBe('The same map inside and outside');
  });
});

describe('the strip under a glass that moves', () => {
  const edge = { l: 8, r: 900, b: 700 };
  const key = { left: 20, top: 560, w: 120, h: 40 };
  it('goes with the glass, centered under it, while that is clear', () => {
    expect(underGlass({ x: 500, y: 300, r: 120 }, 14, 340, 100, edge, [key])).toEqual({ left: 330, top: 434 });
  });
  it('is placed the long way at the map’s edges and over what floats on it', () => {
    // past the left, the right and the timeline
    expect(underGlass({ x: 170, y: 200, r: 120 }, 14, 340, 100, edge, [])).toBeNull();
    expect(underGlass({ x: 740, y: 200, r: 120 }, 14, 340, 100, edge, [])).toBeNull();
    expect(underGlass({ x: 500, y: 470, r: 120 }, 14, 340, 100, edge, [])).toBeNull();
    // over the folded key
    expect(underGlass({ x: 200, y: 400, r: 120 }, 14, 340, 100, edge, [key])).toBeNull();
  });
});
