// the globe's arithmetic: projections, framing, flights, precession, the world layer's
// questions by year. none of it needs a GPU

import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { angleBetween, capOf, densify, inPolygon, toLonLat, toVec } from './geo';
import { GlobeCamera, planFlight, stepFlight, viewAt, MIN_DISTANCE, MAX_DISTANCE } from './camera';
import { skyMatrix } from './stars';
import { fillGeometry, joinLines, lineBuffers, lineGeometry } from './mesh';
import { World, drawOrder, type CompiledWorld } from './world';
import raw from '../data/world/generated/world.gen.json';

const close = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;

describe('geo', () => {
  it('lon/lat survive a round trip through the sphere', () => {
    for (const [lon, lat] of [
      [0, 0],
      [12.48, 41.89],
      [-73.9, 40.7],
      [151.2, -33.9],
      [179.9, 1],
    ]) {
      const [lo, la] = toLonLat(toVec(lon, lat));
      expect(close(lo, lon, 1e-9) && close(la, lat, 1e-9)).toBe(true);
    }
  });

  it('puts east on the right of north-up: lon 90 is +x, lon 0 is +z', () => {
    const e = toVec(90, 0);
    const z = toVec(0, 0);
    expect(close(e.x, 1) && close(z.z, 1)).toBe(true);
  });

  it('a cap holds every point it was built from', () => {
    const pts: [number, number][] = [
      [-0.98, 37.6],
      [4.64, 43.68],
      [9.6, 45.05],
      [15.9, 41.3],
    ];
    const cap = capOf(pts)!;
    for (const [lo, la] of pts) expect(angleBetween(cap.center, toVec(lo, la))).toBeLessThanOrEqual(cap.radius + 1e-9);
  });

  it('densify never leaves a gap longer than asked', () => {
    const d = densify(
      [
        [0, 0],
        [10, 0],
        [10, 10],
      ],
      0.5
    );
    for (let i = 1; i < d.length; i++) expect(Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1])).toBeLessThanOrEqual(0.5 + 1e-9);
  });

  it('point in polygon respects holes', () => {
    const poly: [number, number][][] = [
      [
        [0, 0],
        [10, 0],
        [10, 10],
        [0, 10],
        [0, 0],
      ],
      [
        [4, 4],
        [6, 4],
        [6, 6],
        [4, 6],
        [4, 4],
      ],
    ];
    expect(inPolygon([2, 2], poly)).toBe(true);
    expect(inPolygon([5, 5], poly)).toBe(false);
  });
});

describe('camera', () => {
  const cam = new GlobeCamera();
  cam.setSize(1200, 800);

  it('the planet fits the free area at the distance it asks for', () => {
    const d = cam.globeDistance();
    // the limb subtends asin(1 / (1 + d)) and must sit inside the half-height's view angle
    const limb = Math.asin(1 / (1 + d));
    const halfView = Math.atan(400 / cam.focalPx());
    expect(limb).toBeLessThan(halfView);
    expect(limb).toBeGreaterThan(halfView * 0.7);
  });

  it('a wider cap needs a further camera, within the limits', () => {
    const small = cam.distanceToFit(0.02);
    const big = cam.distanceToFit(0.4);
    expect(big).toBeGreaterThan(small);
    expect(small).toBeGreaterThanOrEqual(MIN_DISTANCE);
    expect(big).toBeLessThanOrEqual(MAX_DISTANCE);
  });

  it('insets move the target into the middle of the free area', () => {
    cam.view = viewAt(16, 40, 0.6);
    cam.insets = { top: 0, right: 400, bottom: 0, left: 0 };
    cam.update();
    const out = { x: 0, y: 0, front: false, facing: 0 };
    cam.project(cam.view.target, out);
    expect(Math.abs(out.x - 400)).toBeLessThan(1);
    expect(Math.abs(out.y - 400)).toBeLessThan(1);
    cam.insets = { top: 0, right: 0, bottom: 0, left: 0 };
  });

  it('the point under the camera faces it, the far side does not', () => {
    cam.view = viewAt(0, 0, 1);
    cam.update();
    const out = { x: 0, y: 0, front: false, facing: 0 };
    expect(cam.project(toVec(0, 0), out).front).toBe(true);
    expect(cam.project(toVec(180, 0), out).front).toBe(false);
  });

  it('a flight ends exactly where it was sent, and rises on a long hop', () => {
    const from = viewAt(12, 42, 0.3);
    const to = viewAt(108.9, 34.3, 0.3);
    const f = planFlight(from, to, 0, false);
    const v = viewAt(0, 0, 1);
    let peak = 0;
    for (let t = 0; t <= f.duration; t += f.duration / 20) {
      stepFlight(f, t, v);
      peak = Math.max(peak, v.distance);
    }
    stepFlight(f, f.duration + 1, v);
    expect(angleBetween(v.target, to.target)).toBeLessThan(1e-9);
    expect(close(v.distance, 0.3)).toBe(true);
    expect(peak).toBeGreaterThan(0.6);
  });

  it('reduced motion means no flight at all', () => {
    const f = planFlight(viewAt(0, 0, 1), viewAt(90, 0, 1), 0, true);
    expect(f.duration).toBe(0);
  });
});

describe('the sky of the year', () => {
  const pole = (year: number) => {
    // the celestial pole of that year, expressed in J2000 coordinates
    const m = skyMatrix(year).clone().transpose();
    return new Vector3(0, 1, 0).applyMatrix3(m);
  };

  it('in 2000 the pole is where the catalogue says', () => {
    expect(angleBetween(pole(2000), new Vector3(0, 1, 0))).toBeLessThan(1e-6);
  });

  it('two thousand years of precession moves the pole about eleven degrees', () => {
    const deg = (angleBetween(pole(1), new Vector3(0, 1, 0)) * 180) / Math.PI;
    expect(deg).toBeGreaterThan(10);
    expect(deg).toBeLessThan(12.5);
  });
});

describe('meshes', () => {
  it('fills follow the curve: no triangle edge longer than the split length', () => {
    const g = fillGeometry([
      [
        [
          [0, 30],
          [20, 30],
          [20, 45],
          [0, 45],
          [0, 30],
        ],
      ],
    ])!;
    const pos = g.attributes.position;
    const idx = g.index!;
    let worst = 0;
    for (let i = 0; i < idx.count; i += 3) {
      for (const [a, b] of [
        [0, 1],
        [1, 2],
        [2, 0],
      ]) {
        const p = new Vector3().fromBufferAttribute(pos, idx.getX(i + a));
        const q = new Vector3().fromBufferAttribute(pos, idx.getX(i + b));
        worst = Math.max(worst, (angleBetween(p.normalize(), q.normalize()) * 180) / Math.PI);
      }
    }
    expect(worst).toBeLessThan(1.8);
  });

  it('lines get two vertices per point and a running length', () => {
    const built = lineGeometry([
      [
        [0, 0],
        [1, 0],
      ],
    ])!;
    const n = built.geom.attributes.position.count;
    expect(n % 2).toBe(0);
    expect(close(built.length, Math.PI / 180, 1e-4)).toBe(true);
  });
});

describe('world by year', () => {
  const data: CompiledWorld = {
    hash: 'x',
    polities: [
      {
        id: 'p',
        name: 'Test Kingdom',
        family: 'chinese',
        kind: 'kingdom',
        rank: 1,
        knownFrom: -50,
        summary: 'A kingdom for testing.',
        sources: ['none'],
        phases: [
          { from: -200, to: -101, fill: [[100, 30, 110, 30, 110, 40, 100, 40, 100, 30]], border: [], label: [105, 35], areaKm2: 1 },
          { from: -100, to: 100, fill: [[100, 30, 120, 30, 120, 40, 100, 40, 100, 30]], border: [], label: [110, 35], areaKm2: 2 },
        ],
      },
    ],
    places: [
      { id: 'b', at: [29, 41], rank: 1, names: [{ name: 'Byzantium' }, { name: 'Constantinople', from: 330, note: 'refounded' }] },
      { id: 'c', at: [10.3, 36.9], rank: 1, names: [{ name: 'Carthage' }], spans: [[-814, -146], [-44, null]] },
    ],
    zones: [{ id: 'z', name: 'Serica', gloss: 'test', knownFrom: -50, rings: [[95, 25, 125, 25, 125, 45, 95, 45, 95, 25]] }],
  };
  const w = new World(data);

  it('finds the phase standing in a given year, and nothing outside its life', () => {
    expect(w.active(-150)[0].index).toBe(0);
    expect(w.active(50)[0].index).toBe(1);
    expect(w.active(200)).toHaveLength(0);
  });

  it('knows who held a point', () => {
    expect(w.polityAt([115, 35], 50)?.polity.id).toBe('p');
    expect(w.polityAt([115, 35], -150)).toBeNull();
  });

  it('names a place for its year, and drops it while it lies in ruins', () => {
    const at = (y: number) => Object.fromEntries(w.places(y).map((p) => [p.place.id, p.name]));
    expect(at(300).b).toBe('Byzantium');
    expect(at(330).b).toBe('Constantinople');
    expect(at(-100).c).toBeUndefined();
    expect(at(-44).c).toBe('Carthage');
  });

  it('a zone becomes known in its year', () => {
    expect(w.isKnown([110, 35], -51)).toBe(false);
    expect(w.isKnown([110, 35], -50)).toBe(true);
    expect(w.active(-60)[0].known).toBe(false);
    expect(w.active(-40)[0].known).toBe(true);
  });
});

describe('world borders built from cached parts', () => {
  // the world's borders are joined from per-phase buffers kept between years; the joined
  // geometry has to be exactly what building every line at once would give
  it('joining parts equals building all the lines together', () => {
    const a: [number, number][][] = [
      [[10, 40], [14, 42], [18, 41]],
      [[20, 30], [21, 35]],
    ];
    const b: [number, number][][] = [[[100, 10], [104, 12], [108, 9], [110, 15]]];
    const joined = joinLines([lineBuffers(a)!, lineBuffers(b)!])!;
    const whole = lineGeometry([...a, ...b])!;
    expect(joined.length).toBeCloseTo(whole.length, 12);
    for (const name of ['position', 'prev', 'next', 'side', 'along']) {
      expect(Array.from(joined.geom.getAttribute(name).array as Float32Array)).toEqual(Array.from(whole.geom.getAttribute(name).array as Float32Array));
    }
    expect(Array.from(joined.geom.getIndex()!.array)).toEqual(Array.from(whole.geom.getIndex()!.array));
  });
});

describe('picking follows the draw order', () => {
  // the fills stack in drawOrder (first drawn wins); a click has to name the fill on top, so a
  // client kingdom drawn over its overlord's outer claim is the one that opens
  it('polityAt names the first fill in draw order that covers the point', () => {
    const w = new World(raw as unknown as CompiledWorld);
    for (const year of [-500, -216, -100, 117, 300, 476]) {
      const layers = w
        .active(year)
        .flatMap((a) => [
          { a, order: drawOrder(a), rings: a.rings },
          { a, order: drawOrder(a, true), rings: a.outer },
        ])
        .sort((x, y) => x.order - y.order);
      for (let lon = -20; lon <= 140; lon += 2.5) {
        for (let lat = -10; lat <= 60; lat += 2.5) {
          const pt: [number, number] = [lon, lat];
          const top = layers.find((l) => l.rings.some((r) => inPolygon(pt, [r])))?.a ?? null;
          expect(w.polityAt(pt, year)?.polity.id ?? null, `${year} at ${lon},${lat}`).toBe(top?.polity.id ?? null);
        }
      }
    }
  });
});
