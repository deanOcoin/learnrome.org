import { describe, expect, it, vi } from 'vitest';
import { besideLine, crosses, landHolds, landRoom, onSand } from './labels';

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
}

describe('a name stepped back for the reading', () => {
  it('has its dimming written while it shows, and a hidden one only as it comes into view', async () => {
    vi.stubGlobal('document', { createElement: () => new FakeEl() });
    try {
      const { LabelLayer } = await import('./labels');
      const layer = new LabelLayer(new FakeEl() as unknown as HTMLElement);
      const spec = (id: string, dim?: number) => ({ id, kind: 'place' as const, text: id, at: [12.5, 41.9] as [number, number], priority: 1, dim });
      layer.set([spec('Roma'), spec('Ostia')]);
      const live = (layer as unknown as { live: Map<string, { el: FakeEl; shown: boolean }> }).live;
      const roma = live.get('Roma')!;
      const ostia = live.get('Ostia')!;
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
