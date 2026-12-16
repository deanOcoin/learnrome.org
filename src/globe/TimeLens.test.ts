import { describe, expect, it } from 'vitest';
import { noChange, relationOf, rimAngle } from './TimeLens';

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
    expect(noChange(117, 117)).toBe('No change here within 117 CE');
  });
});
