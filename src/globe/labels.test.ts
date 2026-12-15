import { describe, expect, it } from 'vitest';
import { besideLine } from './labels';

describe('a journey’s name beside its line', () => {
  const across = [
    { x: 0, y: 100 },
    { x: 300, y: 100 },
  ];

  it('stands above the middle of a level line, its foot clear of the line', () => {
    const at = besideLine(across, 100, 12, [])!;
    expect(at[0]).toBeCloseTo(150);
    expect(at[1] + 6).toBeLessThan(100);
  });

  it('goes below when a mark holds the upper side, and goes when both are held', () => {
    const above: [number, number, number, number] = [100, 70, 200, 99];
    const below: [number, number, number, number] = [100, 101, 200, 130];
    expect(besideLine(across, 100, 12, [above])![1]).toBeGreaterThan(100);
    expect(besideLine(across, 100, 12, [above, below])).toBeNull();
  });

  it('is not drawn on a line shorter than the name', () => {
    expect(besideLine([{ x: 0, y: 0 }, { x: 80, y: 0 }], 100, 12, [])).toBeNull();
  });

  it('stands to the side of an upright line', () => {
    const at = besideLine([{ x: 50, y: 0 }, { x: 50, y: 300 }], 100, 12, [])!;
    expect(Math.abs(at[0] - 50)).toBeGreaterThanOrEqual(55);
  });
});
