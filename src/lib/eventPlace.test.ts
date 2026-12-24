import { describe, expect, it } from 'vitest';
import { EVENTS } from '../data/events';
import { PLACED_BY_HAND, eventPlace, howFar, sameGround } from './eventPlace';
import { km } from './placeCandidates';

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

  it('is not the province a reign happened to change, and is the land an entry is about where it changed two', () => {
    expect(PLACED_BY_HAND.filter((id) => !EVENTS.some((e) => e.id === id))).toEqual([]);
    expect(place('tiberius-14ce')).toBeNull();
    expect(place('pompey-crassus-70bce')).toBeNull();
    expect(place('mithridates-88bce')?.said).toBe('Asia, 88 BCE');
    expect(place('attila-dies-453ce')?.said).toBe('Pannonia, 453 CE');
    // Cyprus went with Egypt, 900 km off across the sea: the war and the gifts were in Egypt still
    expect(place('alexandrian-war-48bce')?.said).toBe('Egypt, 48–47 BCE');
    expect(place('donations-34bce')?.said).toBe('Egypt, 34 BCE');
  });

  it('says a name and then one date, for every event that has a place', () => {
    for (const e of EVENTS) {
      const p = eventPlace(e);
      if (p) expect(p.said, e.id).toMatch(/^[^,\d]+, \d[^,]*(?:BCE|CE)$/);
    }
  });

  it('says how far away another event happened, where each has a site', () => {
    const e = (id: string) => EVENTS.find((x) => x.id === id)!;
    // Cannae to Zama, across the Tyrrhenian Sea and Sicily
    expect(howFar(e('zama-202bce'), e('cannae-216bce'))).toBe('800 km away');
    // past a thousand, to the nearest fifty: Cannae to the Trebia is short of it, Zama to Cynoscephalae is not
    expect(howFar(e('zama-202bce'), e('cynoscephalae-197bce'))).toMatch(/^1,[0-9][05]0 km away$/);
    expect(howFar(e('cannae-216bce'), e('zama-202bce'))).toBe(howFar(e('zama-202bce'), e('cannae-216bce')));
    // a region's middle is nobody's distance, and a law happened nowhere
    expect(howFar(e('cannae-216bce'), e('first-punic-264bce'))).toBe('');
    expect(howFar(e('cannae-216bce'), e('twelve-tables-451bce'))).toBe('');
    // the same place as the globe draws it
    expect(howFar(e('cannae-216bce'), e('cannae-216bce'))).toBe('');
  });

  it('measures the way between two places in km', () => {
    expect(km([12.48, 41.89], [12.48, 41.89])).toBe(0);
    // Rome to Carthage
    expect(km([12.48, 41.89], [10.32, 36.85])).toBeGreaterThan(550);
    expect(km([12.48, 41.89], [10.32, 36.85])).toBeLessThan(620);
  });
});

describe('the same ground in other years', () => {
  const byId = (id: string) => EVENTS.find((e) => e.id === id)!;
  it('finds the entries marked at an entry\'s own place, centuries apart', () => {
    expect(sameGround(byId('carthage-corinth-146bce'), EVENTS).map((e) => e.id)).toContain('vandals-africa-429ce');
    expect(sameGround(byId('freedom-greeks-196bce'), EVENTS).map((e) => e.id)).toContain('nero-greece-66ce');
    // a neighboring town is a place of its own, not the same ground: Alba Longa is not Rome
    expect(sameGround(byId('tullus-alba-673bce'), EVENTS).some((o) => o.markers?.[0]?.label === 'Rome')).toBe(false);
  });
  it('leaves out the entry itself, those it is already tied to, the same moment, and an entry with no mark', () => {
    const e = byId('carthage-corinth-146bce');
    expect(sameGround(e, EVENTS).some((o) => o.id === e.id || Math.abs(o.year - e.year) < 10)).toBe(false);
    expect(sameGround(e, EVENTS, new Set(['vandals-africa-429ce'])).map((o) => o.id)).not.toContain('vandals-africa-429ce');
    expect(sameGround({ ...e, markers: [] }, EVENTS)).toEqual([]);
  });
});
