import { describe, expect, it } from 'vitest';
import { EVENTS } from '../data/events';
import { eventPlace, km } from './eventPlace';

const place = (id: string) => eventPlace(EVENTS.find((e) => e.id === id)!);

describe('where an event happened', () => {
  it('is its first marker, under the place name alone', () => {
    expect(place('cannae-216bce')).toMatchObject({ said: 'Cannae, 216 BCE', mark: 'battle' });
    expect(place('veii-396bce')?.said).toMatch(/^Veii, /);
    expect(place('gallic-sack-390bce')?.said).toMatch(/^Allia, /);
  });

  it('keeps the date a marker carries, where the entry opens years before it', () => {
    expect(place('cimbri-teutones-113bce')?.said).toBe('Arausio, 105 BCE');
    expect(place('marius-consulships-104bce')?.said).toBe('Aquae Sextiae, 102 BCE');
  });

  it('is else the region it changed, named as the globe names it that year', () => {
    expect(place('barcid-spain-237bce')?.said).toMatch(/^Southern Iberia, 237/);
    expect(place('first-punic-264bce')?.said).toBe('Sicilia, 264–241 BCE');
  });

  it('is nowhere for a law, or for lands a sea apart', () => {
    expect(place('twelve-tables-451bce')).toBeNull();
    expect(place('justinian-527ce')).toBeNull();
  });

  it('says a name and then one date, for every event that has a place', () => {
    for (const e of EVENTS) {
      const p = eventPlace(e);
      if (p) expect(p.said, e.id).toMatch(/^[^,\d]+, \d[^,]*(?:BCE|CE)$/);
    }
  });

  it('measures the way between two places in km', () => {
    expect(km([12.48, 41.89], [12.48, 41.89])).toBe(0);
    // Rome to Carthage
    expect(km([12.48, 41.89], [10.32, 36.85])).toBeGreaterThan(550);
    expect(km([12.48, 41.89], [10.32, 36.85])).toBeLessThan(620);
  });
});
