// how a change of the map spreads out from the entry's place, and how fast the lens's year comes in

import { describe, expect, it, vi } from 'vitest';
import type { ControlStatus, RegionId } from '../types';
import { OverlayLayer, LENS_DISSOLVE_S, RIPPLE_MS, rippleDelays } from './overlay';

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

it('lets arriving lands overlap, clears them on Skip and parks the settled fills', () => {
  vi.stubGlobal('document', { documentElement: {} });
  vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: () => '' }));
  try {
    const layers = new OverlayLayer({}, { latium: [[[[12, 41], [13, 41], [13, 42], [12, 42], [12, 41]]]] });
    const land = layers['roman'].get('latium')!;
    const state = { latium: 'core' } as Record<RegionId, ControlStatus>;
    layers.setRoman(state, new Set(), false, 0, null, true);
    layers.animate(0.08);
    expect(land.pulse).toBe(0);
    expect(land.sweep).toBeDefined();
    expect(land.strength).toBeLessThan(land.target);
    const began = land.sweep!.began;
    layers.setRoman(state, new Set(), false, 0, null, true);
    layers.animate(0.08);
    expect(land.sweep!.began).toBe(began);
    layers.setRoman(state, new Set(), true);
    layers.animate(0.01);
    expect(land.sweep).toBeUndefined();
    expect(land.strength).toBe(land.target);
    const stamp = layers.revision;
    expect(layers.animate(0.04)).toBe(false);
    expect(layers.revision).toBe(stamp);
    // the next scrub step can leave this region unchanged while its flash dies away
    layers.glow(new Set(['latium']));
    layers.animate(0.016);
    const pulse = land.pulse;
    layers.setRoman(state, new Set(), true);
    layers.animate(0.016);
    expect(land.pulse).toBeGreaterThan(0);
    expect(land.pulse).toBeLessThan(pulse);
    layers.dispose();
  } finally {
    vi.unstubAllGlobals();
  }
});
