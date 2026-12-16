// how a change of the map spreads out from the entry's place, and how fast the lens's year comes in

import { describe, expect, it } from 'vitest';
import { LENS_DISSOLVE_S, RIPPLE_MS, rippleDelays } from './overlay';

describe('a change spreading out', () => {
  it('starts on the nearest land at once and reaches the farthest last, in proportion between', () => {
    const [far, near, mid] = rippleDelays([0.3, 0.1, 0.2]);
    expect(near).toBe(0);
    expect(far).toBeCloseTo(RIPPLE_MS, 6);
    expect(mid).toBeCloseTo(RIPPLE_MS / 2, 6);
  });

  it('is a few hundred ms across the whole change, however wide', () => {
    for (const d of rippleDelays([0, 0.01, 1.4])) expect(d).toBeLessThanOrEqual(RIPPLE_MS);
    expect(RIPPLE_MS).toBeGreaterThanOrEqual(250);
    expect(RIPPLE_MS).toBeLessThanOrEqual(600);
  });

  it('has nothing to wait for with one land, or none', () => {
    expect(rippleDelays([0.4])).toEqual([0]);
    expect(rippleDelays([])).toEqual([]);
  });
});

describe("the lens's other year", () => {
  it('dissolves in over about 400 ms', () => {
    expect(LENS_DISSOLVE_S).toBeCloseTo(0.4, 2);
  });
});
