import { describe, expect, it, vi } from 'vitest';
import { GlobeCamera } from './camera';
import { toVec } from './geo';
import { besideLine, crosses, landHolds, landRoom, nearStretches, onSand } from './labels';

describe('the ground under a name', () => {
  it('knows the bright sand the finding measured, and not the green or the sea', () => {
    // Syria's desert, Egypt by Oxyrhynchus, Petra, Palmyra, the Arabian interior
    for (const at of [[38.5, 33.5], [30.5, 27.5], [35.44, 30.33], [38.27, 34.55], [45, 24]] as [number, number][]) expect(onSand(at), `${at}`).toBe(true);
    // Rome, Gaul, Anatolia, the Aegean, Britain
    for (const at of [[12.5, 41.9], [2.5, 46.5], [32.5, 39.5], [25, 38], [-1.5, 52.5]] as [number, number][]) expect(onSand(at), `${at}`).toBe(false);
  });
});

describe('a road through a name', () => {
  const name: [number, number, number, number] = [100, 100, 160, 112];
  it('is seen running through it, ending in it, or passing by', () => {
    expect(crosses(name, 80, 90, 180, 120)).toBe(true);
    expect(crosses(name, 120, 60, 130, 106)).toBe(true);
    expect(crosses(name, 80, 90, 180, 95)).toBe(false);
    expect(crosses(name, 170, 60, 200, 140)).toBe(false);
    // its bounds overlap the name's, but it runs past a corner
    expect(crosses(name, 150, 90, 175, 108)).toBe(false);
  });
});

describe('the roads a name asks about', () => {
  it('gives the same answer for every step as asking about every road', () => {
    // a small seeded walk, so a failure is the same one twice
    let n = 7;
    const rand = (to: number) => ((n = (n * 16807) % 2147483647) / 2147483647) * to;
    const roads: number[] = [];
    for (let i = 0; i < 400; i++) {
      const x = rand(900) - 50;
      const y = rand(700) - 50;
      roads.push(x, y, x + rand(120) - 60, y + rand(120) - 60);
    }
    const any = (q: [number, number, number, number], set: number[]) => {
      for (let i = 0; i < set.length; i += 4) if (crosses(q, set[i], set[i + 1], set[i + 2], set[i + 3])) return true;
      return false;
    };
    let hit = 0;
    for (let k = 0; k < 60; k++) {
      const x = rand(800);
      const y = rand(600);
      const w = 40 + rand(80);
      const near = nearStretches(roads, [x - 2 * w, y - 40, x + 3 * w, y + 52]);
      expect(near.length).toBeLessThan(roads.length);
      for (const dx of [-2 * w, 0, 2 * w]) {
        for (const dy of [-40, 0, 40]) {
          const q: [number, number, number, number] = [x + dx, y + dy, x + w + dx, y + 12 + dy];
          expect(any(q, near)).toBe(any(q, roads));
          if (any(q, roads)) hit++;
        }
      }
    }
    // and the walk met both answers
    expect(hit).toBeGreaterThan(0);
    expect(hit).toBeLessThan(540);
  });
});

describe('a region named from far out', () => {
  // Armenia, about 100,000 km2, from planetary distance on a laptop: about 25 px across
  const armenia = 1e5 / 6371 ** 2;
  it('goes where its land is smaller on screen than its name, and stays where it is as wide', () => {
    expect(landHolds(armenia, 1569 / 3.2, 60)).toBe(false);
    expect(landHolds(armenia, 1569 / 1.2, 60)).toBe(true);
  });

  it('steps a line aside only where its land has room for the step', () => {
    expect(landRoom(armenia, 1569 / 3.2, 13, 11)).toBe(false);
    expect(landRoom(armenia, 1569 / 0.6, 13, 11)).toBe(true);
  });
});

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

// a stand-in for the few element calls the layer makes, counting what is written to --gl-dim
class FakeEl {
  className = '';
  textContent = '';
  offsetWidth = 110;
  offsetHeight = 12;
  children: FakeEl[] = [];
  dims: (string | null)[] = [];
  style = {
    setProperty: (k: string, v: string) => k === '--gl-dim' && this.dims.push(v),
    removeProperty: (k: string) => k === '--gl-dim' && this.dims.push(null),
  } as unknown as CSSStyleDeclaration;
  classList = { toggle: () => true };
  setAttribute() {}
  appendChild(c: FakeEl) {
    this.children.push(c);
    return c;
  }
  remove() {}
  ownerDocument = { querySelector: () => null };
  getBoundingClientRect = () => ({ left: 0, top: 0, width: 0, height: 0 });
}

describe('a name stepped back for the reading', () => {
  it('has its dimming written while it shows, and a hidden one only as it comes into view', async () => {
    vi.stubGlobal('document', { createElement: () => new FakeEl() });
    try {
      const { LabelLayer } = await import('./labels');
      const layer = new LabelLayer(new FakeEl() as unknown as HTMLElement);
      const spec = (id: string, dim?: number) => ({ id, kind: 'place' as const, text: id, at: [12.5, 41.9] as [number, number], priority: 1, dim });
      layer.set([spec('Roma'), spec('Ostia')]);
      const inside = layer as unknown as { live: Map<string, { el: FakeEl; shown: boolean }>; build: (l: unknown) => void };
      const roma = inside.live.get('Roma')!;
      const ostia = inside.live.get('Ostia')!;
      // neither has been in view yet, so neither is in the page; both come into it as they stand now
      expect(roma.el ?? ostia.el).toBeUndefined();
      layer.set([spec('Roma'), spec('Ostia', 0.5)]);
      inside.build(roma);
      inside.build(ostia);
      expect(roma.el.dims).toEqual([null]);
      expect(ostia.el.dims).toEqual(['0.775']);
      roma.shown = true;
      const before = [roma.el.dims.length, ostia.el.dims.length];
      layer.set([spec('Roma', 0.3), spec('Ostia', 0.3)]);
      // the name on screen takes it at once; the hidden one is left alone (each write restyled it,
      // its text and its mark, and a scrub wrote hundreds of them a step)
      expect(roma.el.dims.length).toBe(before[0] + 1);
      expect(ostia.el.dims.length).toBe(before[1]);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('two events marked in one place', () => {
  it('keep their names off each other with the interface all round them, and step back only under it', async () => {
    vi.stubGlobal('document', { createElement: () => new FakeEl() });
    try {
      const { LabelLayer } = await import('./labels');
      const layer = new LabelLayer(new FakeEl() as unknown as HTMLElement);
      const cam = new GlobeCamera();
      cam.setSize(874, 292);
      cam.view = { ...cam.view, target: toVec(12.5, 41.9), distance: 0.3 };
      cam.update();
      const mark = (id: string, at: [number, number], priority: number) => ({ id, kind: 'marker' as const, text: id, at, priority, pinned: true });
      layer.set([mark('Battle of the Allia', [12.49, 41.98], 2), mark('Sack of Rome', [12.48, 41.89], 1)]);
      const inside = layer as unknown as { live: Map<string, { el: FakeEl; op: string }>; drawn: { id: string; rect: number[] }[] };
      const lie = () => {
        const [a, b] = inside.drawn.map((d) => d.rect);
        return a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
      };
      layer.avoid = [];
      layer.update(cam);
      expect(inside.drawn.map((d) => d.id).sort()).toEqual(['Battle of the Allia', 'Sack of Rome']);
      expect(lie()).toBe(false);
      expect([...inside.live.values()].map((l) => l.op)).toEqual(['1.00', '1.00']);
      // brushing the air round the buttons is not lying under them
      const right = Math.max(...inside.drawn.map((d) => d.rect[2]));
      layer.avoid = [[right - 3, 0, 874, 292]];
      layer.update(cam);
      expect([...inside.live.values()].map((l) => l.op)).toEqual(['1.00', '1.00']);
      // two marks a pixel or two apart: one line up or down still touches the other's name
      layer.avoid = [];
      layer.set([mark('Battle of the Allia', [12.49, 41.9], 2), mark('Sack of Rome', [12.48, 41.88], 1)]);
      layer.update(cam);
      expect(lie()).toBe(false);
      // a phone on its side: the year, the buttons and the timeline leave them nowhere clear
      layer.avoid = [[0, 0, 874, 292]];
      layer.update(cam);
      expect(lie()).toBe(false);
      expect([...inside.live.values()].map((l) => l.op)).toEqual(['0.30', '0.30']);
      // but the year's room is as wide as any year needs: a name in the empty part of it has
      // nothing over it (Cannae was the faintest name on the map, right of 216 BCE)
      layer.yearAt = 0;
      layer.avoid = [[0, 0, 874, 292]];
      layer.update(cam);
      expect([...inside.live.values()].map((l) => l.op)).toEqual(['1.00', '1.00']);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
