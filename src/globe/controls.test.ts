import { describe, expect, it } from 'vitest';
import { ARC_COAST, ARC_SPIN_MS, BAND, BAND_GIVE, arcRate, arcSpinRate, bandFrom, coastArc, give, inBand } from './controls';

// one quick flick across a phone from far out (280 px in 80 ms at the whole world's distance)
// carried the globe from Europe to Brazil: its coast is held to a sensible arc
describe("a thumb's flick from far out", () => {
  it('coasts at most about twelve degrees once the thumb lifts, however fast the flick', () => {
    const deg = (r: number) => (r * 180) / Math.PI;
    // 280 px in 80 ms at about 2.3 mrad a px (the whole world on a phone)
    const fast = (280 * 0.0023) / 80;
    expect(deg(coastArc(arcSpinRate(fast), ARC_SPIN_MS))).toBeLessThanOrEqual(12.001);
    expect(deg(coastArc(arcSpinRate(fast * 10), ARC_SPIN_MS))).toBeLessThanOrEqual(12.001);
    expect(deg(ARC_COAST)).toBeLessThanOrEqual(15);
  });

  it('turns the globe a sensible arc for the drag itself from the whole world out, and as before from nearer', () => {
    const deg = (r: number) => (r * 180) / Math.PI;
    // an iPhone, 393 by 852: the camera's focal length in px for its 32 degree view
    const focal = 426 / Math.tan((16 * Math.PI) / 180);
    // the whole world (7 radii out): 280 px of drag and the most it can coast, together under 60 degrees
    expect(deg(280 * arcRate(7, focal, 393) + ARC_COAST)).toBeLessThan(60);
    expect(deg(393 * arcRate(7, focal, 393))).toBeCloseTo(60, 5);
    // a province's distance keeps the middle's own rate
    expect(arcRate(1.2, focal, 393)).toBeCloseTo(1.2 / focal, 9);
  });

  it('still coasts a slow flick in proportion to the hand', () => {
    const slow = 0.0002;
    expect(arcSpinRate(slow)).toBeCloseTo(slow * 0.8, 9);
    expect(arcSpinRate(slow * 2)).toBeGreaterThan(arcSpinRate(slow));
  });
});

// a thumb's drag from far out is held to the lands this history is about, with a give past them
describe('the band a phone drag is held to', () => {
  it('leaves the view where the thumb took it inside the band', () => {
    expect(inBand(12, 41, BAND)).toEqual([12, 41]);
    expect(inBand(BAND.lon0, BAND.lat1, BAND)).toEqual([BAND.lon0, BAND.lat1]);
  });

  it('gives a little past it, never more than the give, and more for a longer drag', () => {
    const a = give(BAND.lat1 + 5, BAND.lat0, BAND.lat1);
    const b = give(BAND.lat1 + 40, BAND.lat0, BAND.lat1);
    const c = give(BAND.lat1 + 1000, BAND.lat0, BAND.lat1);
    expect(a).toBeGreaterThan(BAND.lat1);
    expect(a).toBeLessThan(BAND.lat1 + 5);
    expect(b).toBeGreaterThan(a);
    expect(c).toBeLessThanOrEqual(BAND.lat1 + BAND_GIVE);
    expect(give(BAND.lat0 - 30, BAND.lat0, BAND.lat1)).toBeGreaterThanOrEqual(BAND.lat0 - BAND_GIVE);
  });

  it('takes in a view the app flew outside it, so a touch does not pull it back', () => {
    const b = bandFrom(30, 78);
    expect(b.lat1).toBe(78);
    expect(inBand(30, 78, b)).toEqual([30, 78]);
    expect(bandFrom(12, 41)).toEqual(BAND);
  });
});
