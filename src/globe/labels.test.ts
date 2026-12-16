import { describe, expect, it, vi } from 'vitest';
import { besideLine } from './labels';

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
