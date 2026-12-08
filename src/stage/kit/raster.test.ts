import { describe, expect, it } from 'vitest';
import { KIT, loadAllArts } from './index';
import { RAISED, cellFor, headroomOf } from './raster';
import { TEST_PAINTS } from './testPaints';

const paint = Object.values(TEST_PAINTS)[0];

// RAISED names drawings made for single stories too, so the whole kit is looked at
await loadAllArts();

describe('headroom for things raised overhead', () => {
  it('names only drawings that exist and have a raise pose', () => {
    for (const id of Object.keys(RAISED)) {
      const art = KIT.get(id);
      expect(art, id).toBeDefined();
      expect(art?.poses.raise, id).toBeGreaterThan(0);
    }
  });

  it('is room above the box only, and only when asked', () => {
    const art = KIT.get('legionary');
    if (!art) throw new Error('no legionary');
    const plain = cellFor(art, paint, 200, 'raise');
    expect(plain.top).toBe(plain.pad);
    expect(plain.cellH).toBe(plain.boxH + plain.pad * 2);
    const room = cellFor(art, paint, 200, 'raise', true);
    expect(room.top).toBeGreaterThan(room.pad);
    expect(room.cellH - plain.cellH).toBe(room.top - plain.top);
    expect(room.cellW).toBe(plain.cellW);
  });

  it('leaves the other poses as they were', () => {
    const art = KIT.get('legionary');
    if (!art) throw new Error('no legionary');
    expect(headroomOf(art, 'still')).toBe(0);
    const walk = cellFor(art, paint, 200, 'walk', true);
    expect(walk.top).toBe(walk.pad);
  });
});
