import { describe, expect, it } from 'vitest';
import { capFirst, heardOf, howShort, sourceShort } from './horizonWords';
import { splitSentences } from './sentences';
import { zones } from '../data/world/horizon';

const zone = (id: string) => zones.find((z) => z.id === id)!;
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

describe('heardOf', () => {
  it('says the three things exactly', () => {
    expect(heardOf(-325)).toBe('Heard of by about 325 BCE');
    expect(heardOf(100)).toBe('Heard of by about 100 CE');
    expect(heardOf(-1000)).toBe('Known from the start of this story');
    expect(heardOf(-1200)).toBe('Known from the start of this story');
    expect(heardOf(null)).toBe('No firm report of it survives from the ancient Mediterranean');
  });
});

describe('howShort', () => {
  it('is never empty, never over 70 words, and ends a sentence, for every zone', () => {
    for (const z of zones) {
      if (!z.how) continue;
      const s = howShort(z.how);
      expect(s.length, z.id).toBeGreaterThan(0);
      expect(words(s), z.id).toBeLessThanOrEqual(70);
      expect(s.endsWith('.'), z.id).toBe(true);
      expect(z.how.startsWith(s), z.id).toBe(true);
    }
  });

  it('keeps two sentences where they fit', () => {
    for (const id of ['minni', 'elam', 'thrace-illyria', 'serica']) {
      expect(splitSentences(howShort(zone(id).how!)), id).toHaveLength(2);
    }
    expect(words(howShort(zone('thrace-illyria').how!))).toBe(68);
  });

  it('keeps one when asked', () => {
    for (const id of ['minni', 'elam', 'serica', 'britannia']) {
      const one = howShort(zone(id).how!, 1);
      expect(splitSentences(one), id).toHaveLength(1);
      expect(one, id).toBe(splitSentences(zone(id).how!)[0]);
    }
  });
});

describe('sourceShort', () => {
  it('leaves a short list alone', () => {
    expect(sourceShort('Pytheas, via Strabo and Pliny')).toBe('Pytheas, via Strabo and Pliny');
  });

  it('cuts a long list after the citations that fit, at least the first', () => {
    const s = sourceShort(zone('africa').source!);
    expect(s.endsWith(', for Utica; and others')).toBe(true);
    expect(zone('africa').source!.startsWith(s.slice(0, -'; and others'.length))).toBe(true);
    for (const z of zones) {
      if (!z.source) continue;
      const short = sourceShort(z.source);
      if (z.source.length <= 100) expect(short, z.id).toBe(z.source);
      else expect(short.startsWith(z.source.split('; ')[0]), z.id).toBe(true);
    }
  });
});

describe('capFirst', () => {
  it('raises the first letter only', () => {
    expect(capFirst('the Sinus Persicus')).toBe('The Sinus Persicus');
    expect(capFirst('Britannia')).toBe('Britannia');
    expect(capFirst('')).toBe('');
  });
});
