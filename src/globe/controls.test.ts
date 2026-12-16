import { describe, expect, it } from 'vitest';
import { BAND, BAND_GIVE, bandFrom, give, inBand } from './controls';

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
