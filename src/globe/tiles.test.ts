// the tile loader over a pretend server and clock, with frames asked for the way the engine's are:
// a view at rest, a flight, a flight cut short, a server that fails, a slow zoom, another screen.
// what one source does with failed and damaged tiles is in globe.test.ts

import { afterEach, describe, expect, it, vi } from 'vitest';
import { GlobeCamera, planFlight, stepFlight, viewAt, type Flight } from './camera';
import { webpSize } from './fetching';
import { TileLayer, type TileSource } from './tiles';
import earth from '../lib/earth.gen.json';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** the first 30 bytes of a WebP of this size, which is all the loader reads of one */
function webp(w: number, h: number) {
  const b = new Uint8Array(30);
  b.set(new TextEncoder().encode('RIFF    WEBPVP8L'));
  b[20] = 0x2f;
  new DataView(b.buffer).setUint32(21, (w - 1) | ((h - 1) << 14), true);
  return b;
}

interface Asked {
  kind: 'c' | 't';
  tile: string;
  level: number;
  /** of each kind on their way as this one left, itself included */
  out: { c: number; t: number };
}

function globe(lon: number, lat: number, distance: number, { dpr = 2, w = 1440, h = 900, small = false } = {}) {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  vi.stubGlobal('devicePixelRatio', dpr);
  vi.stubGlobal('Blob', class { constructor(readonly parts: Uint8Array[]) {} });
  vi.stubGlobal('createImageBitmap', async (b: { parts: Uint8Array[] }) => {
    const [width, height] = webpSize(b.parts[0])!;
    return { width, height, close() {} };
  });
  const out = { c: 0, t: 0 };
  const server = { ms: 60, down: false, asked: [] as Asked[] };
  vi.stubGlobal('fetch', (url: string) => {
    const [, kind, tile] = /\/([ct])\/(\d+\/\d+\/\d+)\.webp$/.exec(url) as unknown as [string, 'c' | 't', string];
    const [L, x, y] = tile.split('/').map(Number);
    out[kind]++;
    server.asked.push({ kind, tile, level: L, out: { ...out } });
    const { down } = server;
    return new Promise((ok) =>
      setTimeout(() => {
        out[kind]--;
        const body = webp(512, kind === 'c' ? 512 : layer.terrain.fine(L, x, y) ? 1536 : 768);
        ok({ ok: !down, status: down ? 503 : 200, headers: { get: () => null }, body: null, arrayBuffer: async () => body.buffer });
      }, server.ms)
    );
  });

  const cam = new GlobeCamera();
  cam.setSize(w, h);
  cam.view = viewAt(lon, lat, distance);
  let dirty = true;
  let flight: Flight | null = null;
  const layer = new TileLayer(earth, {}, 8, () => (dirty = true), small);
  layer.preload();

  return {
    server,
    cam,
    layer,
    wake: () => (dirty = true),
    /** frames for this long, each only if something asked for it; move stands for a hand on the globe */
    async run(ms: number, move?: (frame: number) => void) {
      for (let f = 1; f <= ms / 16; f++) {
        vi.advanceTimersByTime(16);
        // every promise that can go on by itself has
        for (let i = 0; i < 30; i++) await null;
        move?.(f);
        const flying = !!flight;
        if (flight && stepFlight(flight, performance.now(), cam.view)) flight = null;
        if (!dirty && !move && !flying) continue;
        cam.update();
        dirty = layer.update(cam, !!flight);
      }
    },
    /** engine.flyTo; ahead says whether the tiles where it lands are asked for as it leaves */
    fly(lon: number, lat: number, distance: number, ahead = true) {
      const to = viewAt(lon, lat, distance);
      flight = planFlight(cam.view, to, performance.now(), false);
      const dest = new GlobeCamera();
      dest.setSize(w, h);
      dest.view = to;
      dest.update();
      if (ahead) layer.prefetch(dest, performance.now() + flight.duration + 1500);
      const held = [...layer.color['cache']].filter(([, e]) => e.seen > performance.now()).map(([tile]) => tile);
      return { ms: flight.duration, held: new Set(held) };
    },
    /** a hand on the globe stops the flight where it is */
    press() {
      flight = null;
      layer.release();
    },
    wants: () => wants(cam),
    missing: () => wants(cam).filter((t) => !t.here),
  };

  /** the tiles a view should end up drawn with: the finest there is of each kind under every patch */
  function wants(of: GlobeCamera) {
    const all = new Map<string, { kind: 'c' | 't'; tile: string; here: boolean }>();
    const add = (kind: 'c' | 't', src: TileSource, L: number, x: number, y: number) => {
      while (!src.has(L, x, y)) [L, x, y] = [L - 1, x >> 1, y >> 1];
      all.set(`${kind}/${L}/${x}/${y}`, { kind, tile: `${L}/${x}/${y}`, here: src.ready(L, x, y) });
    };
    for (const [L, x, y, tL] of layer['select'](of)) {
      add('c', layer.color, L, x, y);
      add('t', layer.terrain, tL, x >> (L - tL), y >> (L - tL));
    }
    return [...all.values()];
  }
}

describe('a view at rest', () => {
  it.each([
    ['Italy on a dense screen', 16, 41, 0.12, {}],
    ['the edge of the old world on a plain one', 105, 34, 0.5, { dpr: 1, w: 1920, h: 1080 }],
    ['Egypt on a phone', 31, 30, 0.08, { dpr: 3, w: 393, h: 852, small: true }],
  ] as const)('gets every tile it wants, each asked for once: %s', async (_, lon, lat, d, o) => {
    const g = globe(lon, lat, d, o);
    await g.run(4000);
    expect(g.missing()).toEqual([]);
    expect(g.layer.color.waiting + g.layer.terrain.waiting).toBe(0);
    expect(new Set(g.server.asked.map((a) => a.kind + a.tile)).size).toBe(g.server.asked.length);
    expect(Math.max(...g.server.asked.map((a) => Math.max(a.out.c, a.out.t)))).toBe(10);
  });

  it('keeps sharp tiles just outside the window without drawing them', async () => {
    const g = globe(16, 41, 0.12);
    await g.run(4000);
    const waiting = g.layer['select'](g.cam);
    expect(g.missing()).toEqual([]);
    expect(g.layer.meshes.length).toBeGreaterThan(0);
    expect(g.layer.meshes.length).toBeLessThan(waiting.length / 2);
    const first = g.layer.meshes[0];
    g.cam.view = viewAt(16.4, 41, 0.12);
    g.wake();
    await g.run(16);
    expect(g.layer.meshes[0]).toBe(first);
  });

  it('is sent its color first: relief goes three at a time until the color is in', async () => {
    const g = globe(16, 41, 0.12);
    await g.run(4000);
    // the ten whole-planet tiles go regardless
    const relief = g.server.asked.filter((a) => a.kind === 't' && a.level > 1);
    expect(relief.length).toBeGreaterThan(40);
    expect(Math.max(...relief.filter((a) => a.out.c > 0).map((a) => a.out.t))).toBe(3);
    expect(Math.max(...relief.map((a) => a.out.t))).toBe(10);
  });

  it('hands over the two whole-planet pictures once each, both here by the second', async () => {
    const g = globe(16, 41, 0.12);
    const seen: [number, boolean][] = [];
    g.layer.color.onBase = (x) => seen.push([x, g.layer.baseReady()]);
    await g.run(2000);
    expect(seen).toEqual([[0, false], [1, true]]);
  });
});

describe('a flight', () => {
  it('asks for where it lands before what it passes, ten at a time and not four', async () => {
    const g = globe(-3, 40, 0.12);
    await g.run(4000);
    g.server.asked = [];
    g.server.ms = 200;
    const { ms, held } = g.fly(35, 33, 0.12);
    await g.run(ms);
    const color = g.server.asked.filter((a) => a.kind === 'c');
    expect(held.size).toBeGreaterThan(60);
    expect(color.slice(0, 60).filter((a) => !held.has(a.tile))).toEqual([]);
    // the first ten left with the flight, before a frame of it was drawn
    expect(Math.max(...color.slice(10, 60).map((a) => a.out.c))).toBe(10);
    // the same flight with nothing held: all it asks for is what it passes
    const h = globe(-3, 40, 0.12);
    await h.run(4000);
    h.server.asked = [];
    h.server.ms = 200;
    await h.run(h.fly(35, 33, 0.12, false).ms - 32);
    expect(Math.max(...h.server.asked.map((a) => a.out.c))).toBe(4);
  });

  it('cut short, lets go of the tiles it held', async () => {
    const g = globe(16, 41, 0.12);
    await g.run(4000);
    const before = new Set(g.server.asked.map((a) => a.kind + a.tile));
    g.server.asked = [];
    g.server.ms = 300;
    // over new ground, stopped soon after it left and brought back to where it was
    const { held } = g.fly(35, 33, 0.12);
    await g.run(200);
    g.press();
    g.cam.view = viewAt(16, 41, 0.12);
    g.wake();
    await g.run(4000, () => {});
    const over = g.server.asked.filter((a) => a.kind === 'c' && !before.has(a.kind + a.tile));
    expect(held.size).toBeGreaterThan(60);
    expect(over.length).toBeLessThan(held.size / 3);
    expect(g.layer.color.waiting + g.layer.terrain.waiting).toBe(0);
    expect(g.missing()).toEqual([]);
  });
});

it('a server that fails is left alone, and the view is whole once it is back, with nobody touching the globe', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const g = globe(16, 41, 0.12);
  await g.run(60);
  g.server.down = true;
  await g.run(90_000);
  // some hundred and seventy tiles are wanted, and a minute and a half of asking for each would be hundreds
  expect(g.missing().length).toBeGreaterThan(100);
  expect(g.server.asked.length).toBeLessThan(80);
  expect(warn).toHaveBeenCalledTimes(2);
  g.server.down = false;
  await g.run(60_000);
  expect(g.missing()).toEqual([]);
});

describe('relief', () => {
  /** the level each patch's relief is drawn at, by the patch's place */
  const drawn = (layer: TileLayer) =>
    layer.meshes.map((m) => {
      const { uRect, uTerrainUV } = (m.material as unknown as { uniforms: Record<string, { value: number[] }> }).uniforms;
      const L = Math.round(Math.log2(Math.PI / uRect.value[2]));
      return [uRect.value.join(), L + Math.log2(uTerrainUV.value[2])] as const;
    });

  it('once drawn fine stays so through a slow zoom in and out, and nothing is asked for twice', async () => {
    const g = globe(16, 41, 0.2, { dpr: 1 });
    await g.run(4000);
    const at = new Map<string, number>();
    const softer = new Set<string>();
    await g.run(16 * 520, (f) => {
      g.cam.view = viewAt(16, 41, 0.2 * (1 + 0.25 * Math.sin(f / 40)));
      for (const [place, level] of drawn(g.layer)) {
        if (level < (at.get(place) ?? 0)) softer.add(place);
        at.set(place, level);
      }
    });
    expect([...softer]).toEqual([]);
    expect(new Set(g.server.asked.map((a) => a.kind + a.tile)).size).toBe(g.server.asked.length);
  });

  it('and color are let go of once the views they were for are well behind', async () => {
    const g = globe(16, 41, 0.15, { dpr: 1 });
    for (const [lon, lat] of [[-3, 40], [35, 33], [31, 30], [10, 50], [22, 38], [2, 47], [36, 36], [12, 42]]) {
      g.cam.view = viewAt(lon, lat, 0.15);
      g.wake();
      await g.run(2000);
    }
    // the view's own, and 48 and 64 beside them
    expect(g.layer.terrain['cache'].size).toBeLessThan(160);
    expect(g.layer.color['cache'].size).toBeLessThan(180);
  });

  it('comes finer when the window is dragged to a denser screen', async () => {
    const g = globe(16, 41, 0.2, { dpr: 1 });
    await g.run(4000);
    const levels = () => drawn(g.layer).reduce((s, [, level]) => s + level, 0);
    const plain = levels();
    vi.stubGlobal('devicePixelRatio', 2);
    g.wake();
    await g.run(4000);
    expect(levels()).toBeGreaterThan(plain);
    expect(g.missing()).toEqual([]);
  });
});
