// what an era's band on the timeline prints: the whole name or nothing, never a short form

import { describe, expect, it } from 'vitest';
import { eraText } from './Timeline';

// 6px a letter: a stand-in for the measured 12px face
const measure = (t: string) => t.length * 6;

describe('eraText', () => {
  it('prints the name with its dates when the band opened up has the room', () => {
    expect(eraText('Middle Republic', 'Middle Republic, 264 to 133 BCE', 400, measure)).toBe('Middle Republic, 264 to 133 BCE');
  });

  it('falls back to the name alone, then to nothing', () => {
    const dated = 'Middle Republic, 264 to 133 BCE';
    expect(eraText('Middle Republic', dated, 120, measure)).toBe('Middle Republic');
    expect(eraText('Middle Republic', dated, 80, measure)).toBeNull();
  });

  it('keeps 8px of air either side of the words', () => {
    // 'Triumviral' is 60px here: it needs 76
    expect(eraText('Triumviral', null, 76, measure)).toBe('Triumviral');
    expect(eraText('Triumviral', null, 75, measure)).toBeNull();
  });

  it('never shortens a name', () => {
    for (const room of [20, 40, 60, 70]) {
      const t = eraText('Late Republic', null, room, measure);
      expect(t === null || t === 'Late Republic').toBe(true);
    }
  });
});
