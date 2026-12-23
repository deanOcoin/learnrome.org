// the globe's arithmetic: projections, framing, flights, precession, the world layer's
// questions by year. none of it needs a GPU

import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { Vector3 } from 'three';
import { angleBetween, capOf, densify, inPolygon, toLonLat, toVec, boxOf, inBox } from './geo';
import { GlobeCamera, bringTo, planFlight, stepFlight, viewAt, MIN_DISTANCE, MAX_DISTANCE } from './camera';
import { Controls } from './controls';
import { skyMatrix } from './stars';
import { fillGeometry, joinLines, lineBuffers, lineGeometry } from './mesh';
import { World, drawOrder, type CompiledWorld } from './world';
import { TileSource, validManifest } from './tiles';
import earth from '../lib/earth.gen.json';
import { tileUrl } from '../lib/earlyEarth';
import { OverlayLayer } from './overlay';
import { isGlyph } from './labels';
import { KEEP_PARTS } from './lines';
import raw from '../data/world/generated/world.gen.json';
import regionsGlobe from '../data/regions-globe.json';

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

  it('a flight whose room changes on the way lands at the new distance, with no jump and no stop', () => {
    const to = viewAt(31, 30, 0.4);
    const plain = planFlight(viewAt(12, 42, 0.3), to, 0, false);
    const f = planFlight(viewAt(12, 42, 0.3), to, 0, false);
    const v = viewAt(0, 0, 1);
    const w = viewAt(0, 0, 1);
    const step = f.duration / 400;
    let last = 0;
    let biggest = 0;
    for (let i = 0; i < 400; i++) {
      // as it leaves, and again halfway: a phone turned, then its bar measured
      if (i === 4) bringTo(f, 0.9, i * step);
      if (i === 200) bringTo(f, 0.65, i * step);
      stepFlight(f, i * step, v);
      stepFlight(plain, i * step, w);
      // over the ground it keeps to the path it was on
      expect(angleBetween(v.target, w.target)).toBeLessThan(1e-9);
      if (i) biggest = Math.max(biggest, Math.abs(Math.log(v.distance / last)));
      last = v.distance;
    }
    expect(biggest).toBeLessThan(0.02);
    expect(stepFlight(f, f.duration, v)).toBe(true);
    expect(v.distance).toBe(0.65);
    expect(Math.abs(Math.log(v.distance / last))).toBeLessThan(0.02);
    expect(angleBetween(v.target, to.target)).toBeLessThan(1e-9);
  });

  it('reduced motion means no flight at all', () => {
    const f = planFlight(viewAt(0, 0, 1), viewAt(90, 0, 1), 0, true);
    expect(f.duration).toBe(0);
  });
});

describe('the controls', () => {
  // an element as far as the controls use one, and a camera over Italy
  function rig() {
    const handlers = new Map<string, (e: unknown) => void>();
    const el = {
      addEventListener: (type: string, f: (e: unknown) => void) => handlers.set(type, f),
      removeEventListener: () => {},
      getBoundingClientRect: () => ({ left: 0, top: 0 }),
      setPointerCapture: () => {},
      releasePointerCapture: () => {},
    } as unknown as HTMLElement;
    const cam = new GlobeCamera();
    cam.setSize(800, 600);
    cam.view = viewAt(12, 42, 2);
    cam.update();
    const seen = { taps: 0, doubles: 0 };
    const controls = new Controls(el, cam, { change: () => {}, interact: () => {}, hover: () => {}, leave: () => {}, tap: () => seen.taps++, doubleTap: () => seen.doubles++ });
    const fire = (type: string, e: object) => handlers.get(type)!({ preventDefault() {}, pointerId: 1, button: 0, pointerType: 'touch', clientX: 400, clientY: 300, ...e });
    return { cam, controls, fire, seen };
  }
  beforeAll(() => vi.stubGlobal('window', globalThis));

  it('a mouse wheel notch is paid out over a few frames and lands where it always did', () => {
    const { cam, controls, fire } = rig();
    fire('wheel', { deltaY: 100, deltaMode: 0 });
    expect(cam.view.distance).toBe(2);
    expect(controls.step(16)).toBe(true);
    expect(cam.view.distance).toBeGreaterThan(2);
    expect(cam.view.distance).toBeLessThan(2 * Math.exp(0.16));
    let frames = 1;
    while (controls.step(16)) frames++;
    expect(close(cam.view.distance, 2 * Math.exp(0.16), 1e-9)).toBe(true);
    expect(frames).toBeGreaterThan(6);
    expect(frames).toBeLessThan(40);
    controls.dispose();
  });

  it('a trackpad step, and any step under reduced motion, applies at once', () => {
    const a = rig();
    a.fire('wheel', { deltaY: 4, deltaMode: 0 });
    expect(close(a.cam.view.distance, 2 * Math.exp(4 * 0.0016), 1e-9)).toBe(true);
    expect(a.controls.step(16)).toBe(false);
    const b = rig();
    b.controls.glide = false;
    b.fire('wheel', { deltaY: 100, deltaMode: 0 });
    expect(close(b.cam.view.distance, 2 * Math.exp(0.16), 1e-9)).toBe(true);
  });

  it('a second tap held and slid zooms under one thumb; lifted where it landed it is a double tap', () => {
    const { cam, controls, fire, seen } = rig();
    const under = controls.hit(402, 300)!;
    fire('pointerdown', {});
    fire('pointerup', {});
    fire('pointerdown', { clientX: 402 });
    fire('pointermove', { clientX: 402, clientY: 440 });
    // 140 px down the screen is e times closer, and the point tapped has stayed where it was
    expect(close(cam.view.distance, 2 / Math.E, 1e-9)).toBe(true);
    cam.update();
    expect(controls.hit(402, 300)!.angleTo(under)).toBeLessThan(1e-6);
    fire('pointerup', { clientX: 402, clientY: 440 });
    expect(seen.doubles).toBe(0);
    controls.dispose();

    const again = rig();
    again.fire('pointerdown', {});
    again.fire('pointerup', {});
    again.fire('pointerdown', {});
    again.fire('pointerup', {});
    expect(again.seen.doubles).toBe(1);
    expect(again.cam.view.distance).toBe(2);
    again.controls.dispose();
  });

  it('a key pushes the globe the way asked and it coasts to rest', () => {
    const { cam, controls } = rig();
    const from = cam.view.target.clone();
    controls.push(1, 0);
    let ms = 0;
    while (controls.step(16)) ms += 16;
    const [lon] = toLonLat(cam.view.target);
    expect(lon).toBeGreaterThan(12);
    // a sixth of the window's height over the ground, give or take what 16 ms steps add
    const reach = (600 / 6 / cam.focalPx()) * 2;
    expect(cam.view.target.angleTo(from)).toBeGreaterThan(reach * 0.95);
    expect(cam.view.target.angleTo(from)).toBeLessThan(reach * 1.03);
    expect(ms).toBeLessThan(5000);
    controls.dispose();
  });

  it('a wheel notch or a key during a drag lands at once, and nothing is left to play when the hand lifts', () => {
    const { cam, controls, fire } = rig();
    fire('pointerdown', { pointerType: 'mouse' });
    fire('wheel', { deltaY: 100, deltaMode: 0 });
    expect(close(cam.view.distance, 2 * Math.exp(0.16), 1e-9)).toBe(true);
    const from = cam.view.target.clone();
    controls.push(1, 0);
    const turned = cam.view.target.angleTo(from);
    expect(turned).toBeGreaterThan(0.01);
    // the drag goes on from where the key left the globe, not from where the hand first took it
    fire('pointermove', { pointerType: 'mouse', clientX: 401 });
    expect(cam.view.target.angleTo(from)).toBeGreaterThan(turned * 0.9);
    const at = cam.view.target.clone();
    fire('pointerup', { pointerType: 'mouse', clientX: 401 });
    expect(controls.step(16)).toBe(false);
    expect(cam.view.distance).toBeCloseTo(2 * Math.exp(0.16), 9);
    expect(cam.view.target.angleTo(at)).toBe(0);
    controls.dispose();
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
  it('fills follow the curve: no triangle edge long enough to sink under it', () => {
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
    expect(worst).toBeLessThan(6);
  });

  it('keeps a fill that crosses the horizon and brings it back after a turn', () => {
    const layer = new OverlayLayer({}, { latium: [[[[57, -1], [66, -1], [66, 1], [57, 1], [57, -1]]]] });
    layer.glow(new Set(['latium']));
    const mesh = layer.scene.children[0];
    layer.cull(toVec(180, 0, undefined, 2));
    expect(mesh.visible).toBe(false);
    // at two radii the horizon lies sixty degrees away
    layer.cull(toVec(0, 0, undefined, 2));
    expect(mesh.visible).toBe(true);
    layer.cull(toVec(60, 0, undefined, 2));
    expect(mesh.visible).toBe(true);
    layer.dispose();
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
          { from: -200, to: -101, fill: [[100, 30, 110, 30, 110, 40, 100, 40, 100, 30]], label: [105, 35], areaKm2: 1 },
          { from: -100, to: 100, fill: [[100, 30, 120, 30, 120, 40, 100, 40, 100, 30]], label: [110, 35], areaKm2: 2 },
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

  it('keeps a few years at once, each with its own answer', () => {
    const now = w.active(50);
    const then = w.active(-150);
    // the time lens asks for the two in turn: neither puts the other away
    expect(w.active(50)).toBe(now);
    expect(w.active(-150)).toBe(then);
    expect(w.polityAt([105, 35], -150)).toBe(then[0]);
    expect(w.polityAt([105, 35], 50)).toBe(now[0]);
    // a year put away since is worked out again, the same
    for (const y of [1, 2, 3, 4, 5]) w.active(y);
    expect(w.active(50)).not.toBe(now);
    expect(w.polityAt([115, 35], 50)?.index).toBe(1);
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

describe('the parts a line set keeps', () => {
  it('has room for every arc of Rome’s borders and every lost land, so none is built twice', () => {
    expect(regionsGlobe.arcs.length + 80).toBeLessThan(KEEP_PARTS);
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
        // a box round each ring, asked first: a bent border has hundreds of points
        .map((l) => ({ ...l, rings: l.rings.map((r) => ({ r, box: boxOf([r]) })) }))
        .sort((x, y) => x.order - y.order);
      for (let lon = -20; lon <= 140; lon += 2.5) {
        for (let lat = -10; lat <= 60; lat += 2.5) {
          const pt: [number, number] = [lon, lat];
          const top = layers.find((l) => l.rings.some(({ r, box }) => inBox(pt, box) && inPolygon(pt, [r])))?.a ?? null;
          expect(w.polityAt(pt, year)?.polity.id ?? null, `${year} at ${lon},${lat}`).toBe(top?.polity.id ?? null);
        }
      }
    }
  });
});

describe('a manifest the engine can honour', () => {
  const ok = { rev: '0123abcd', tile: 512, slopeK: 20, color: { global: 4, boxes: [] }, terrain: { global: 4, boxes: [] } };
  const box = (level: number, x1 = 1, y1 = 1) => ({ ...ok, color: { global: 4, boxes: [{ level, x0: 0, x1, y0: 0, y1 }] } });

  it('accepts the one the build wrote', () => {
    expect(validManifest(earth)).toBe(true);
    expect(validManifest(ok)).toBe(true);
    expect(validManifest(box(6, 127, 63))).toBe(true);
  });

  it('refuses what is malformed', () => {
    const bad: [string, unknown][] = [
      ['null', null],
      ['a string', 'x'],
      ['an array', []],
      ['a number', 5],
      ['tile "512"', { ...ok, tile: '512' }],
      ['tile 513', { ...ok, tile: 513 }],
      ['tile NaN', { ...ok, tile: NaN }],
      ['slopeK NaN', { ...ok, slopeK: NaN }],
      ['slopeK "20"', { ...ok, slopeK: '20' }],
      ['slopeK Infinity', { ...ok, slopeK: Infinity }],
      ['global -1', { ...ok, color: { global: -1, boxes: [] } }],
      ['global 4.5', { ...ok, color: { global: 4.5, boxes: [] } }],
      ['global "4"', { ...ok, color: { global: '4', boxes: [] } }],
      ['boxes not an array', { ...ok, color: { global: 4, boxes: {} } }],
      ['65 boxes', { ...ok, color: { global: 4, boxes: Array(65).fill({ level: 5, x0: 0, x1: 1, y0: 0, y1: 1 }) } }],
      ['box level 11', box(11)],
      ['box x1 < x0', { ...ok, color: { global: 4, boxes: [{ level: 5, x0: 5, x1: 4, y0: 0, y1: 1 }] } }],
      ['box x "../"', { ...ok, color: { global: 4, boxes: [{ level: 5, x0: '../', x1: 4, y0: 0, y1: 1 }] } }],
      ['box past the edge of its level', box(5, 64, 1)],
      ['box null', { ...ok, color: { global: 4, boxes: [null] } }],
      ['terrain missing', { rev: ok.rev, tile: 512, slopeK: 20, color: ok.color }],
      ['no name for the set', { ...ok, rev: undefined }],
      ['a name that would change the address', { ...ok, rev: '../x&y=1' }],
      ['slopes of another size', { ...ok, terrain: { global: 4, boxes: [{ level: 5, x0: 0, x1: 1, y0: 0, y1: 1, slope: 300 }] } }],
    ];
    for (const [name, m] of bad) expect(validManifest(m), name).toBe(false);
  });

  it('refuses what parses but asks for more than there is', () => {
    const tooMuch: [string, unknown][] = [
      // every real tile would be the wrong size
      ['tile 256', { ...ok, tile: 256 }],
      ['tile 1024', { ...ok, tile: 1024 }],
      // the shader's relief scale: the build writes 20
      ['slopeK -1e308', { ...ok, slopeK: -1e308 }],
      ['slopeK 0', { ...ok, slopeK: 0 }],
      ['slopeK 201', { ...ok, slopeK: 201 }],
      // levels nobody built: each one a request that can only fail
      ['global 7', { ...ok, color: { global: 7, boxes: [] } }],
      ['global 8', { ...ok, terrain: { global: 8, boxes: [] } }],
      ['global 9', { ...ok, color: { global: 9, boxes: [] } }],
      // level 10 has x up to 2047, and the tile geometry's key holds ten bits of x
      ['box level 10, the whole world', box(10, 2047, 1023)],
    ];
    for (const [name, m] of tooMuch) expect(validManifest(m), name).toBe(false);
    expect(validManifest(box(9, 1023, 511))).toBe(true);
    expect(validManifest({ ...ok, slopeK: 1 })).toBe(true);
    expect(validManifest({ ...ok, slopeK: 200 })).toBe(true);
  });

  it('a manifest with __proto__ in it changes nothing for anyone else', () => {
    const m: unknown = JSON.parse('{"rev":"0123abcd","tile":512,"slopeK":20,"__proto__":{"x":1},"color":{"global":4,"boxes":[]},"terrain":{"global":4,"boxes":[]}}');
    expect(validManifest(m)).toBe(true);
    expect(({} as { x?: number }).x).toBeUndefined();
  });
});

describe('marker glyphs', () => {
  it('only the shapes drawn here are glyphs, not the names every object answers to', () => {
    for (const name of ['dot', 'battle', 'political', 'founding', 'disaster', 'arrow']) expect(isGlyph(name), name).toBe(true);
    for (const name of ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'valueOf', 'isPrototypeOf', '', 'Battle']) expect(isGlyph(name), name).toBe(false);
  });
});

// a tile source with the network stubbed: what it asks for when tiles fail, frame after frame,
// with the cache trimmed between frames as the engine trims it
describe('a tile source when tiles fail', () => {
  let real: Uint8Array;
  let asked: Map<string, number>;
  beforeAll(async () => {
    const [fs, url] = ['node:fs', 'node:url'];
    const { readFileSync } = (await import(/* @vite-ignore */ fs)) as { readFileSync: (p: string) => Uint8Array };
    const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
    real = new Uint8Array(readFileSync(fileURLToPath(new URL('../../public/earth/c/0/0/0.webp', import.meta.url))));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const levelOf = (url: string) => Number(url.split('/')[4]);
  // node's own, left running while the page's clock and timers are faked
  const tick = () => new Promise<void>((r) => (globalThis as unknown as { setImmediate: (fn: () => void) => void }).setImmediate(r));

  function start(answer: (url: string) => Response | Promise<Response>) {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    asked = new Map();
    vi.stubGlobal('fetch', async (url: string) => {
      asked.set(url, (asked.get(url) ?? 0) + 1);
      return answer(url);
    });
    vi.stubGlobal('createImageBitmap', async () => ({ width: 512, height: 512, close() {} }));
    // a small cache, so tiles out of view are dropped as they are on a phone
    return new TileSource({ global: 5, boxes: [] }, 'color', 1, 8, 4);
  }

  // one frame every 100 ms. the view sits over one place for a second, then over another, and
  // back: 25 tiles at level 5 each, with the levels above them
  async function fly(src: TileSource, frames: number, still = false) {
    for (let f = 1; f <= frames; f++) {
      src.begin(f);
      const there = !still && Math.floor(f / 10) % 2 === 1;
      for (let i = 0; i < 25; i++) src.want(5, (there ? 40 : 4) + (i % 5), 4 + Math.floor(i / 5), i);
      src.pump();
      src.trim();
      await tick();
      await vi.advanceTimersByTimeAsync(100);
      await tick();
    }
  }
  const count = (pick: (url: string) => boolean) => [...asked].filter(([u]) => pick(u)).reduce((s, [, n]) => s + n, 0);
  const most = (pick: (url: string) => boolean) => Math.max(0, ...[...asked].filter(([u]) => pick(u)).map(([, n]) => n));
  const ok = () => new Response(real as Uint8Array<ArrayBuffer>);
  // every other tile of the deepest level, so failures never come twenty in a row
  const odd = (url: string) => levelOf(url) === 5 && Number(url.split('/')[5]) % 2 === 1;

  it('a healthy source asks for each tile once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const src = start(ok);
    await fly(src, 50, true);
    expect(asked.size).toBeGreaterThanOrEqual(25);
    expect(most(() => true)).toBe(1);
    for (let i = 0; i < 25; i++) expect(src.ready(5, 4 + (i % 5), 4 + Math.floor(i / 5))).toBe(true);
    expect(warn).not.toHaveBeenCalled();
  });

  it('a tile that is not there is asked for once, however often the view comes back', async () => {
    const src = start((url) => (odd(url) ? new Response('no', { status: 404 }) : ok()));
    await fly(src, 300);
    expect(count(odd)).toBeGreaterThanOrEqual(20);
    expect(most(odd)).toBe(1);
  });

  it('nor is an error page sent with a 200, and no second request is made for it as an image', async () => {
    const page = '<!doctype html><title>Sign in</title>';
    const src = start((url) => (odd(url) ? new Response(page, { status: 200, headers: { 'content-type': 'text/html' } }) : ok()));
    await fly(src, 300);
    expect(count(odd)).toBeGreaterThanOrEqual(20);
    expect(most(odd)).toBe(1);
  });

  it('a tile the server is too busy for gets five tries in all, not five each time it comes back into view', async () => {
    const src = start((url) => (odd(url) ? new Response('busy', { status: 503 }) : ok()));
    // 1.5 + 3 + 6 + 12 seconds of waiting, seen for a second in every two
    await fly(src, 600);
    expect(most(odd)).toBe(5);
    expect(src.gaveUp(5, 5, 4)).toBe(false); // dropped from the cache, but remembered:
    const before = count(odd);
    await fly(src, 100);
    expect(count(odd)).toBe(before);
  });

  it('a source that fails every time is left alone after twenty failures, and says so once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const deep = (url: string) => levelOf(url) >= 2;
    const src = start((url) => (deep(url) ? new Response('busy', { status: 503 }) : ok()));
    await fly(src, 250, true);
    // twenty in a row (the first few have the two coarsest tiles landing between them), and
    // what was already on its way when the twentieth came back
    const first = count(deep);
    expect(first).toBeGreaterThanOrEqual(20);
    expect(first).toBeLessThanOrEqual(34);
    // then one request every 30 seconds to see whether it is back
    await fly(src, 700, true);
    expect(count(deep)).toBeGreaterThan(first);
    expect(count(deep)).toBeLessThanOrEqual(first + 4);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('and opens again when a tile lands', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    let down = true;
    const deep = (url: string) => levelOf(url) >= 2;
    const src = start((url) => (deep(url) && down ? new Response('busy', { status: 503 }) : ok()));
    await fly(src, 100, true);
    expect(src.ready(5, 4, 4)).toBe(false);
    down = false;
    await fly(src, 600, true);
    for (let i = 0; i < 25; i++) expect(src.ready(5, 4 + (i % 5), 4 + Math.floor(i / 5)), `tile ${i}`).toBe(true);
  });

  it('the whole-planet tiles are still tried five times and given up on while the rest is paused', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const src = start(() => new Response('busy', { status: 503 }));
    src.want(0, 0, 0, 0, undefined, true);
    await fly(src, 220, true);
    expect(src.gaveUp(0, 0, 0)).toBe(false);
    await fly(src, 20, true);
    expect(src.gaveUp(0, 0, 0)).toBe(true);
    expect(asked.get(tileUrl('c', 0, 0, 0))).toBe(5);
    // the rest of the view, in the same 24 seconds: twenty or so, not five each
    expect(count((u) => levelOf(u) > 0)).toBeLessThanOrEqual(34);
  });

  it('a tile that never answers is a failed try after 20 seconds, and frees its place', async () => {
    const src = start(ok);
    // answers nothing, and fails the way a browser does when the request is aborted
    vi.stubGlobal('fetch', (url: string, init?: RequestInit) => {
      asked.set(url, (asked.get(url) ?? 0) + 1);
      return new Promise<Response>((_, no) => init?.signal?.addEventListener('abort', () => no(new DOMException('aborted', 'AbortError'))));
    });
    src.want(0, 0, 0, 0, undefined, true);
    await fly(src, 190, true);
    // ten places, all held by answers that haven't come
    expect(count(() => true)).toBe(10);
    await fly(src, 30, true);
    expect(count(() => true)).toBeGreaterThan(10);
  });
});
