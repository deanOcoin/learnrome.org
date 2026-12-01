import { describe, expect, it } from 'vitest';
import { horizonNames } from './horizonSaid';
import { HORIZON_EVENTS } from '../data/world/generated/horizon-events.gen';

describe('the names the box gives for the horizon', () => {
  it('names three and a count of the rest for the Via Appia', () => {
    const names = HORIZON_EVENTS['via-appia-312bce'];
    expect(names.length).toBe(8);
    expect(horizonNames(names, false)).toEqual({ shown: ['the Hyphasis', 'Britannia', 'Hibernia'], more: 5 });
  });

  it('names all four for Tullus and Alba, the one with its own "and" first', () => {
    const r = horizonNames(HORIZON_EVENTS['tullus-alba-673bce'], false);
    expect(r.more).toBe(0);
    expect(r.shown.length).toBe(4);
    expect(r.shown[0]).toBe('Thrace and Illyria');
    expect([...r.shown].sort()).toEqual([...HORIZON_EVENTS['tullus-alba-673bce']].sort());
  });

  it('puts Numidia and Mauretania first for patria potestas', () => {
    const r = horizonNames(HORIZON_EVENTS['patria-potestas-440bce'], false);
    expect(r).toEqual({ shown: ['Numidia and Mauretania', 'the Triballian plain', 'Dacia'], more: 6 });
  });

  it('names everything once open, and keeps the rest in their order', () => {
    for (const [id, names] of Object.entries(HORIZON_EVENTS)) {
      const r = horizonNames(names, true);
      expect(r.more, id).toBe(0);
      expect(r.shown.length, id).toBe(names.length);
      const plain = names.filter((n) => !n.includes(' and '));
      expect(r.shown.filter((n) => !n.includes(' and ')), id).toEqual(plain);
    }
  });

  it('says one name as one name', () => {
    expect(horizonNames(['Thule'], false)).toEqual({ shown: ['Thule'], more: 0 });
    expect(horizonNames(['Thule'], true)).toEqual({ shown: ['Thule'], more: 0 });
  });

  it('never leaves fewer than two behind "N more"', () => {
    for (const names of Object.values(HORIZON_EVENTS)) {
      const r = horizonNames(names, false);
      expect(r.more === 0 || r.more >= 2).toBe(true);
      expect(r.shown.length + r.more).toBe(names.length);
    }
  });
});
