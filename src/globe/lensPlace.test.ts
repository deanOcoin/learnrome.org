// where the time lens's glass goes and what the camera takes in: the free area's middle as insets
// move, the land a lens centers on, the circle a glass of some size shows, and a broad frame's reach
import { describe, expect, it } from 'vitest';
import { changedFit, settleShift, shiftedInsets } from './Globe';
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
  it('centers on the land that changed, never the sea between the coasts', () => {
    // the regions round the eastern Mediterranean, seen from Alexandria: their names' middle is at sea
    const ring = ['aegyptus', 'cyprus', 'judaea', 'syria', 'cilicia'].filter((r) => REGION_META[r as keyof typeof REGION_META]);
    const fit = changedFit([29.92, 31.2], 600, ring, shapes);
    expect(fit).not.toBeNull();
    expect(onLand(fit!.center)).toBe(true);
    expect(fit!.radiusKm).toBeGreaterThanOrEqual(260);
    expect(fit!.radiusKm).toBeLessThanOrEqual(1800);
  });
  it('fits nothing where none of the changed land is in the circle', () => {
    expect(changedFit([-30, 40], 300, ['dacia'], shapes)).toBeNull();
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
