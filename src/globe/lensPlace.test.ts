// where the time lens's glass goes and what the camera takes in: the free area's middle as insets
// move, the land a lens centers on, the circle a glass of some size shows, and a broad frame's reach
import { describe, expect, it } from 'vitest';
import { NOTHING_EARLIER, NO_EARLIER_CHANGE, besideCard, entryShift, fallbackState, lensWords, mapFollows, settleShift, shiftedInsets, yearBlock } from './lensPlace';
import { changedFit, fitsChanged } from '../lib/lens';
import { EVENTS } from '../data/events';
import { GlobeCamera, reachBeyond, regionReach } from './camera';
import { REGION_META } from '../data/regionMeta';
import regions from '../data/regions.json';
import type { RegionShapes } from '../lib/lens';
import { km } from '../lib/placeCandidates';
import { inPolygon, type LonLat } from './geo';

const shapes = regions as unknown as RegionShapes;
const onLand = (p: LonLat) => shapes.features.some((f) => f.geometry.coordinates.some((poly) => inPolygon(p, poly.map((r) => r.map((q): LonLat => [q[0], q[1]])))));

describe('the lens on a phone', () => {
  it('measures how far the ground still moves as a sheet drops to its peek', () => {
    // a sheet from 420 px to 150 px: the free area's middle moves down by half of that
    const s = settleShift({ top: 60, right: 0, bottom: 420, left: 0 }, { top: 60, right: 0, bottom: 150, left: 0 }, 393, 852);
    expect(s.x).toBe(0);
    expect(s.y).toBe(135);
  });
  it('moves the ground by a shift and keeps the free area as large', () => {
    const i = { top: 60, right: 0, bottom: 150, left: 0 };
    const s = shiftedInsets(i, { x: 10, y: -40 });
    expect(settleShift(i, s, 393, 852)).toEqual({ x: 10, y: -40 });
    expect(852 - s.top - s.bottom).toBe(852 - i.top - i.bottom);
    expect(shiftedInsets(i, undefined)).toBe(i);
  });
  it('brings the place of an entry stepped to under the glass on a phone, and leaves a wide map alone', () => {
    const i = { top: 60, right: 0, bottom: 150, left: 0 };
    const glass = { x: 200, y: 260 };
    const s = entryShift(glass, i, 392, 852, true)!;
    // the camera looks at the middle of the free area the shifted insets leave: the glass's own middle
    const to = shiftedInsets(i, s);
    expect(to.left + (392 - to.left - to.right) / 2).toBeCloseTo(glass.x, 0);
    expect(to.top + (852 - to.top - to.bottom) / 2).toBeCloseTo(glass.y, 0);
    expect(entryShift(glass, { top: 60, right: 480, bottom: 150, left: 0 }, 1440, 900, false)).toBeUndefined();
  });
  it('stands clear of the folded reading’s card with its close button, on a phone on its side', () => {
    // 740 by 360: Cannae's narrow card, then the long title of the entry after it
    const cannae = { l: 499, t: 52, r: 676, b: 142 };
    const capua = { l: 342, t: 52, r: 676, b: 142 };
    const glass = { x: 388, y: 157, r: 63 };
    expect(besideCard(glass, cannae, 179)).toEqual({ x: 388, r: 63 });
    const g = besideCard(glass, capua, 179);
    expect(g.x + g.r).toBeLessThanOrEqual(capua.l);
    // the close button's middle and its reach
    expect(g.x + (g.r + 38) * 0.7071 + 8).toBeLessThanOrEqual(capua.l);
    expect(g.x - g.r).toBeGreaterThanOrEqual(179);
    // and where the year leaves no room for both it is the smallest glass, not none
    expect(besideCard(glass, { ...capua, l: 250 }, 179).r).toBe(32);
  });
  it('centers on the land that changed, never the sea between the coasts', () => {
    // the regions round the eastern Mediterranean, seen from Alexandria: their names' middle is at sea
    const ring = ['aegyptus', 'cyprus', 'judaea', 'syria', 'cilicia'].filter((r) => REGION_META[r as keyof typeof REGION_META]);
    const fit = changedFit([29.92, 31.2], 600, ring, shapes);
    expect(fit).not.toBeNull();
    expect(onLand([fit!.center[0], fit!.center[1]])).toBe(true);
    expect(fit!.radiusKm).toBeGreaterThanOrEqual(260);
    expect(fit!.radiusKm).toBeLessThanOrEqual(1800);
  });
  it('fits nothing where none of the changed land is in the circle', () => {
    expect(changedFit([-30, 40], 300, ['dacia'], shapes)).toBeNull();
  });
  it('waits for a sheet at any width, and follows the glass under it', () => {
    // an upright tablet's map is 820 px wide: its sheet still drops as the lens opens (Dacia's glass went over the Baltic)
    expect(mapFollows(true, 820)).toBe(true);
    expect(mapFollows(true, 360)).toBe(true);
    // a phone on its side beside the reading, narrower than 600
    expect(mapFollows(false, 207)).toBe(true);
    // a wide map beside the reading is placed at once, as it was
    expect(mapFollows(false, 761)).toBe(false);
  });
  it('fits the glass to changed land, but never for a pair or a work', () => {
    expect(fitsChanged('own-change')).toBe(true);
    expect(fitsChanged('last-change-here')).toBe(true);
    expect(fitsChanged('authored')).toBe(false);
    expect(fitsChanged('built')).toBe(false);
  });
  it('says the line once, and the year only where nothing differs', () => {
    const line = 'Inside, 241 BCE: Sicilia as a Roman province. Outside, 215 BCE: Sicilia contested.';
    expect(lensWords(-241, { line, empty: null })).toBe(line);
    expect(lensWords(100, { line: '', empty: 'No change here between 100 and 101 CE' })).toBe('100 CE. No change here between 100 and 101 CE.');
  });
  it("keeps the glass clear of the whole year block on a small phone's side", () => {
    // 667x375: the year, its era and its ruler reach past the free area's middle
    const free = { l: 11, r: 218, t: 56, b: 246 };
    const b = yearBlock({ left: 20, top: 66, right: 160, bottom: 167, width: 140, height: 101 }, { left: 0, top: 0 }, free);
    expect(b).toEqual({ l: 12, t: 58, r: 168, b: 175 });
    // nothing to keep clear of where it is not seen, or hangs from the lower half
    expect(yearBlock(null, { left: 0, top: 0 }, free)).toBeNull();
    expect(yearBlock({ left: 20, top: 200, right: 160, bottom: 240, width: 140, height: 40 }, { left: 0, top: 0 }, free)).toBeNull();
  });
});

describe('the camera for a lens', () => {
  it('brings a circle of so many km to the size of the glass', () => {
    const cam = new GlobeCamera();
    cam.setSize(1440, 900);
    for (const [radiusKm, px] of [[600, 250], [300, 180], [1500, 300]] as const) {
      cam.view.distance = cam.distanceForArc(radiusKm / 6371, px);
      cam.update();
      // the ground radiusKm north of the target lands px from it on screen
      const c = cam.project(cam.view.target.clone(), { x: 0, y: 0, front: false, facing: 0 });
      const n = cam.view.target.clone();
      const axis = cam.right.clone();
      n.applyAxisAngle(axis, radiusKm / 6371);
      const q = cam.project(n, { x: 0, y: 0, front: false, facing: 0 });
      expect(Math.abs(Math.hypot(q.x - c.x, q.y - c.y) - px)).toBeLessThan(px * 0.03);
    }
  });
});

describe("an entry's frame", () => {
  it('reaches the head of the Persian Gulf for Trajan in 114, and leaves a frame about one place alone', () => {
    const trajan = ['armenia', 'mesopotamia', 'osroene', 'assyria', 'mesopotamia-north', 'corduene', 'middle-euphrates'];
    const pts: LonLat[] = [[44.58, 33.09], ...trajan.map((id) => REGION_META[id as keyof typeof REGION_META]!.labelAnchor as LonLat)];
    const extra = reachBeyond(pts, trajan.map((id) => ({ id, anchor: REGION_META[id as keyof typeof REGION_META]?.labelAnchor })), shapes);
    // something within 200 km of Charax, at the head of the gulf
    expect(extra.some((p) => km(p, [47.8, 30.5]) < 200)).toBe(true);
    // Teutoburg: one marker and Germania's name, a frame about a place
    expect(reachBeyond([[8.13, 52.41], REGION_META['germania-magna']!.labelAnchor as LonLat], [{ id: 'germania-magna', anchor: REGION_META['germania-magna']!.labelAnchor }], shapes)).toEqual([]);
  });
  it('finds a region by its largest part', () => {
    expect(regionReach('mesopotamia', shapes).length).toBe(8);
    expect(regionReach('no-such-region', shapes)).toEqual([]);
  });
});

describe('the lens where nothing chose a year', () => {
  const at = (id: string) => EVENTS.findIndex((e) => e.id === id);
  it('says there is nothing earlier at the map\'s first state, never a year before it', () => {
    // the first stop of the first path opened on 1100 BCE
    expect(fallbackState(0, EVENTS[0].year, [], false)).toBe(NOTHING_EARLIER);
    expect(fallbackState(0, EVENTS[0].year, [], true)).toBe(NOTHING_EARLIER);
  });
  it('goes about a century back, but not past 1000 BCE', () => {
    const i = at('rome-founding-753bce');
    const s = fallbackState(i, -753, [], false);
    expect(typeof s).toBe('object');
    if (typeof s === 'object') {
      expect(s.year).toBe(-853);
      expect(s.index).toBeLessThan(i);
    }
    const t = fallbackState(at('olympic-games-776bce'), -776, [], false);
    if (typeof t === 'object') expect(t.year).toBeGreaterThanOrEqual(-1000);
  });
  it('opens an entry with no place only on a real change inside the circle', () => {
    const i = at('antonine-plague-165ce');
    expect(fallbackState(i, 165, [], true)).toBe(NO_EARLIER_CHANGE);
    const s = fallbackState(i, 165, [{ index: i - 10 }, { index: i - 3 }], true);
    expect(s).toEqual({ index: i - 4, year: EVENTS[i - 4].year });
  });
});
