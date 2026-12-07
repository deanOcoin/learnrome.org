import { describe, expect, it } from 'vitest';
import { HORIZON_HEARD, horizonNames } from './horizonSaid';
import { HORIZON_EVENTS } from '../data/world/generated/horizon-events.gen';

describe('the names the box gives for the horizon', () => {
  it("names three and a count of the rest for Alexander's death", () => {
    const names = HORIZON_EVENTS['alexander-death-323bce'];
    expect(names.length).toBe(7);
    expect(horizonNames(names, false)).toEqual({ shown: ['Britannia', 'Hibernia', 'Thule'], more: 4 });
  });

  it('names all of three for the alphabet, the one with its own "and" first, and all of four', () => {
    const r = horizonNames(HORIZON_EVENTS['alphabet-700bce'], false);
    expect(r.more).toBe(0);
    expect(r.shown.length).toBe(3);
    expect(r.shown[0]).toBe('Thrace and Illyria');
    expect([...r.shown].sort()).toEqual([...HORIZON_EVENTS['alphabet-700bce']].sort());
    const four = horizonNames(HORIZON_EVENTS['chariot-racing-50ce'], false);
    expect(four).toEqual({ shown: [...HORIZON_EVENTS['chariot-racing-50ce']], more: 0 });
    expect(four.shown.length).toBe(4);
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

  // Africa, Iberia and Ibiza are on the sea, so word cannot reach "the Mediterranean" from them:
  // it reaches the people round it, the Mediterranean world, as the legend and WORLD.md say
  it('ends the sentence with the Mediterranean world, and the panel says it that way', async () => {
    expect(HORIZON_HEARD).toBe('has reached the Mediterranean world.');
    const nodeFs = 'node:fs';
    const { readFileSync } = (await import(/* @vite-ignore */ nodeFs)) as { readFileSync: (path: URL, enc: 'utf8') => string };
    const panel = readFileSync(new URL('../components/EventPanel.tsx', import.meta.url), 'utf8');
    expect(panel).toContain('By now word of {spoken(items)} {HORIZON_HEARD}');
    expect(panel).not.toContain('reached the Mediterranean.');
  });

  it('never leaves fewer than two behind "N more"', () => {
    for (const names of Object.values(HORIZON_EVENTS)) {
      const r = horizonNames(names, false);
      expect(r.more === 0 || r.more >= 2).toBe(true);
      expect(r.shown.length + r.more).toBe(names.length);
    }
  });
});
