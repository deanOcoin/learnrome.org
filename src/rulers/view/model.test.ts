// the sheet's words for the measures, and the rows it lists for a sort and a filter. the rules
// the sheet promises are pinned here: an unknown is never a nought, every figure says who
// claimed it, every ruler shows exactly once

import { describe, expect, it } from 'vitest';
import { ROSTER } from '../roster';
import { rulerById, storyOrder } from '../order';
import { nextStory } from '../player/model';
import type { Ruler } from '../types';
import {
  LOOKS,
  datesLine,
  MEASURE_NOTES,
  NOUGHT_TITLES,
  UNKNOWN_TITLES,
  chainStart,
  chainWords,
  deathsBy,
  endingChips,
  figureFor,
  formatArea,
  formatYears,
  leadLine,
  listModel,
  measureNote,
  numberWords,
  reignRange,
  roleAndRealm,
  sayBy,
  sentence,
  storyLength,
  tidy,
  whenWords,
  withStory,
} from './model';

const get = (id: string): Ruler => {
  const r = rulerById(id);
  if (!r) throw new Error(`no ruler ${id}`);
  return r;
};

describe('numbers in words', () => {
  it('says small and middling counts as a person would', () => {
    expect(numberWords(0)).toBe('no');
    expect(numberWords(7)).toBe('seven');
    expect(numberWords(12)).toBe('twelve');
    expect(numberWords(20)).toBe('twenty');
    expect(numberWords(34)).toBe('thirty-four');
    expect(numberWords(95, true)).toBe('Ninety-five');
  });
  it('falls back to figures past ninety-nine', () => {
    expect(numberWords(120)).toBe('120');
    expect(numberWords(1500)).toBe('1,500');
  });
});

describe('the lead', () => {
  it('takes its counts from the roster', () => {
    const stories = ROSTER.filter((r) => r.tier === 'featured').length;
    const line = leadLine(ROSTER);
    expect(line).toContain(`${numberWords(stories, true)} of the ${numberWords(ROSTER.length)} have a story`);
  });
});

describe('a measure in words', () => {
  it('rounds areas and always says they are rough', () => {
    expect(formatArea(5_000_000)).toBe('about 5 million km²');
    expect(formatArea(1_200_000)).toBe('about 1.2 million km²');
    expect(formatArea(550_000)).toBe('about 550,000 km²');
    expect(formatArea(15_000)).toBe('about 15,000 km²');
    expect(formatArea(0)).toBe('none');
  });

  it('says a reign in the unit that fits it', () => {
    expect(formatYears(19)).toBe('19 years');
    expect(formatYears(40)).toBe('40 years');
    expect(formatYears(1)).toBe('a year');
    expect(formatYears(1 + 5 / 12)).toBe('a year and 5 months');
    expect(formatYears(7 / 12)).toBe('7 months');
    expect(formatYears(3 / 52.18)).toBe('3 weeks');
    expect(formatYears(17 / 365.25)).toBe('17 days');
  });

  it('reads the real reigns sensibly', () => {
    expect(figureFor(get('trajan'), 'years')!.text).toBe('19 years');
    expect(figureFor(get('galba'), 'years')!.text).toBe('7 months');
    expect(figureFor(get('gordian-i'), 'years')!.text).toBe('3 weeks');
    expect(figureFor(get('quintillus'), 'years')!.text).toBe('17 days');
    expect(figureFor(get('augustus'), 'years')!.text).toBe('40 years');
  });

  it('names who claims a death figure, and never an author for a sum or a modern estimate', () => {
    expect(deathsBy(get('julius-caesar').deaths!)).toBe('Pliny the Elder');
    expect(deathsBy(get('hadrian').deaths!)).toBe('Cassius Dio');
    expect(deathsBy(get('philip-ii').deaths!)).toBe('Diodorus');
    expect(deathsBy(get('julian').deaths!)).toBe('Ammianus Marcellinus');
    expect(deathsBy(get('alexander').deaths!)).toBe('the ancient figures added up');
    expect(deathsBy(get('diocletian').deaths!)).toBe('a modern estimate');
    expect(deathsBy(get('constantine-xi').deaths!)).toBe('a modern estimate');
  });

  it('gives every death figure an attribution that reads as a name or a description', () => {
    for (const r of ROSTER) {
      const f = r.deaths?.figure ? figureFor(r, 'deaths') : null;
      if (!f) continue;
      expect(f.by, r.id).toMatch(/^[A-Za-z][A-Za-z .']+$/);
      expect(f.by!.length, r.id).toBeLessThan(32);
    }
  });

  it('sets an author as a speaker and a description as itself', () => {
    expect(sayBy('Pliny the Elder')).toBe('says Pliny the Elder');
    expect(sayBy('a modern estimate')).toBe('a modern estimate');
    expect(sayBy('the ancient figures added up')).toBe('the ancient figures added up');
  });

  it('says when a figure falls before the reign', () => {
    expect(figureFor(get('julius-caesar'), 'deaths')!.when).toBe('before he ruled');
    expect(figureFor(get('julius-caesar'), 'land')!.when).toBe('before he ruled and in his reign');
    expect(figureFor(get('hadrian'), 'deaths')!.when).toBeUndefined();
    expect(whenWords(get('cleopatra'), 'before')).toBe('before she ruled');
  });

  it('never turns an unknown into a nought', () => {
    for (const r of ROSTER) {
      for (const key of ['land', 'deaths', 'years'] as const) {
        const f = figureFor(r, key);
        const v = key === 'land' ? r.land?.gained : key === 'deaths' ? r.deaths?.figure : 1;
        if (v === null || v === undefined) expect(f, `${r.id} ${key}`).toBeNull();
        if (f?.nought) expect(v, `${r.id} ${key}`).toBe(0);
      }
    }
  });

  it('sets a reign across the era mark with its spaced dash', () => {
    expect(reignRange(get('augustus'))).toBe('27 BCE – 14 CE');
    expect(reignRange(get('trajan'))).toBe('98–117 CE');
    expect(reignRange(get('julius-caesar'))).toBe('49–44 BCE');
    expect(reignRange(get('otho'))).toBe('69 CE');
  });

  it('says what they were and where', () => {
    expect(roleAndRealm(get('trajan'))).toBe('Emperor of Rome');
    expect(roleAndRealm(get('alexander'))).toBe('King of Macedon');
    expect(roleAndRealm(get('julius-caesar'))).toBe('Dictator of Rome');
    expect(roleAndRealm(get('cleopatra'))).toBe('Queen of Egypt');
    for (const r of ROSTER) expect(roleAndRealm(r), r.id).toMatch(/^[A-Z][a-z-]+( [a-z]+)*( (of|in|at) [A-Z].*| (of|in) the [A-Z].*)?$/);
  });

  it('says the dates on a page with their era, once', () => {
    expect(datesLine(get('trajan'))).toBe('98 to 117 CE');
    expect(datesLine(get('augustus'))).toBe('27 BCE to 14 CE');
    expect(datesLine(get('galba'))).toBe('June 68 to January 69 CE');
    expect(datesLine(get('pyrrhus'))).toBe('306 to 302 and 297 to 272 BCE');
  });

  it('ends a line as a sentence once', () => {
    expect(sentence('Conquered Dacia')).toBe('Conquered Dacia.');
    expect(sentence('Did he fiddle?')).toBe('Did he fiddle?');
    expect(sentence('Done. ')).toBe('Done.');
  });

  it('raises the two in square kilometres, and only there', () => {
    expect(tidy('about 400,000 to 600,000 km2. Taagepera gives 5.0 million km2')).toBe('about 400,000 to 600,000 km\u00b2. Taagepera gives 5.0 million km\u00b2');
    expect(tidy('Book 2 of km20')).toBe('Book 2 of km20');
  });

  it('says a story length plainly', () => {
    expect(storyLength(4)).toBe('4 min');
    expect(storyLength(2.5)).toBe('2.5 min');
  });
});

describe('the list', () => {
  const everyone = (m: ReturnType<typeof listModel>) =>
    m.kind === 'groups' ? m.groups.flatMap((g) => g.rulers) : [...m.ranked.map((x) => x.r), ...m.noughts, ...m.unknown];

  it('shows every ruler exactly once in every sort', () => {
    for (const key of ['time', 'land', 'deaths', 'years'] as const) {
      const m = listModel(ROSTER, key, null);
      const ids = everyone(m).map((r) => r.id);
      expect(new Set(ids).size, key).toBe(ROSTER.length);
      expect(ids.length, key).toBe(ROSTER.length);
      expect(m.count).toBe(ROSTER.length);
    }
  });

  it('ranks only real figures, biggest first, and scales the bars to the biggest', () => {
    for (const key of ['land', 'deaths', 'years'] as const) {
      const m = listModel(ROSTER, key, null);
      if (m.kind !== 'ranked') throw new Error('ranked');
      expect(m.ranked.length).toBeGreaterThan(0);
      expect(m.ranked[0].share).toBe(1);
      m.ranked.forEach((row, i) => {
        expect(row.rank).toBe(i + 1);
        expect(row.share).toBeGreaterThan(0);
        expect(row.share).toBeLessThanOrEqual(1);
        if (i > 0) expect(row.share).toBeLessThanOrEqual(m.ranked[i - 1].share);
        expect(row.fig.nought).toBe(false);
      });
      for (const r of m.unknown) expect(figureFor(r, key), r.id).toBeNull();
    }
  });

  it('puts Alexander first for land and Pliny’s Caesar first for deaths', () => {
    const land = listModel(ROSTER, 'land', null);
    const deaths = listModel(ROSTER, 'deaths', null);
    if (land.kind !== 'ranked' || deaths.kind !== 'ranked') throw new Error('ranked');
    expect(land.ranked[0].r.id).toBe('alexander');
    expect(deaths.ranked[0].r.id).toBe('julius-caesar');
    expect(deaths.noughts.map((r) => r.id)).toEqual(['numa', 'caligula', 'romulus-augustulus']);
  });

  it('keeps the legendary kings out of the years ranking', () => {
    const m = listModel(ROSTER, 'years', null);
    if (m.kind !== 'ranked') throw new Error('ranked');
    expect(m.unknown.every((r) => r.legend)).toBe(true);
    expect(m.ranked.some((x) => x.r.legend)).toBe(false);
  });

  it('filters by how a reign ended, and ranks within what is left', () => {
    const m = listModel(ROSTER, 'deaths', 'battle');
    if (m.kind !== 'ranked') throw new Error('ranked');
    const all = everyone(m);
    expect(all.every((r) => r.ended.how === 'battle')).toBe(true);
    expect(m.ranked[0]?.share).toBe(1);
    const g = listModel(ROSTER, 'time', 'murdered');
    expect(everyone(g).every((r) => r.ended.how === 'murdered')).toBe(true);
  });

  it('groups by era in time order', () => {
    const m = listModel(ROSTER, 'time', null);
    if (m.kind !== 'groups') throw new Error('groups');
    expect(m.groups[0].era).toBe('kings');
    const firsts = m.groups.map((g) => g.first);
    expect([...firsts].sort((a, b) => a - b)).toEqual(firsts);
  });

  it('offers only the endings someone met, with their counts', () => {
    const chips = endingChips(ROSTER);
    expect(chips.every((c) => c.count > 0)).toBe(true);
    expect(chips.reduce((s, c) => s + c.count, 0)).toBe(ROSTER.length);
  });
});

describe('the chain', () => {
  it('starts from the open page when it has a story, else the first story', () => {
    const has = (id: string) => id === 'caesar' || id === 'julius-caesar' || id === 'trajan';
    expect(chainStart(ROSTER, 'trajan', has)).toBe('trajan');
    expect(chainStart(ROSTER, 'galba', has)).toBe('julius-caesar');
    expect(chainStart(ROSTER, null, has)).toBe('julius-caesar');
    expect(chainStart(ROSTER, null, () => false)).toBeNull();
  });

  it('carries on from the first story not yet seen to its end, and from the first again when all are', () => {
    const has = (id: string) => id === 'romulus' || id === 'numa' || id === 'trajan';
    expect(chainStart(ROSTER, null, has, new Set())).toBe('romulus');
    expect(chainStart(ROSTER, null, has, new Set(['romulus']))).toBe('numa');
    // a gap is filled before the line goes on
    expect(chainStart(ROSTER, null, has, new Set(['romulus', 'trajan']))).toBe('numa');
    expect(chainStart(ROSTER, null, has, new Set(['romulus', 'numa', 'trajan']))).toBe('romulus');
    // the open page still wins, seen or not
    expect(chainStart(ROSTER, 'trajan', has, new Set(['trajan']))).toBe('trajan');
    // an id that is no story's (an old one, left in storage) changes nothing
    expect(chainStart(ROSTER, null, has, new Set(['nobody']))).toBe('romulus');
  });

  it('starts and goes on in one order, the stories\' own: by the end of each reign', () => {
    const all = () => true;
    const line = storyOrder(ROSTER).map((r) => r.id);
    // walking the player's "next" from the sheet's start visits every story once, in that order
    const walked: string[] = [];
    for (let at = chainStart(ROSTER, null, all); at; at = nextStory(ROSTER, at, all)?.id ?? null) walked.push(at);
    expect(walked).toEqual(line);
    // with some seen, the sheet starts at the first unseen in the same line
    for (let n = 0; n < line.length; n++) expect(chainStart(ROSTER, null, all, new Set(line.slice(0, n))), `after ${n}`).toBe(line[n]);
    // Caesar's story before Cleopatra's, whose reign began first and ended last
    expect(chainStart(ROSTER, null, all, new Set(line.slice(0, line.indexOf('sulla') + 1)))).toBe('julius-caesar');
    expect(chainWords(ROSTER, 'julius-caesar', all)).toBe('Play them in order, from Julius Caesar');
  });

  it('says where it starts only when that is not the first story', () => {
    const has = (id: string) => id === 'romulus' || id === 'tarquin-the-proud' || id === 'trajan';
    expect(chainWords(ROSTER, 'romulus', has)).toBe('Play them in order');
    expect(chainWords(ROSTER, 'tarquin-the-proud', has)).toBe('Play them in order, from Tarquin the Proud');
    expect(chainWords(ROSTER, null, has)).toBe('Play them in order');
    expect(chainWords(ROSTER, 'galba', has)).toBe('Play them in order');
  });
});

describe('the filter for a story', () => {
  it('keeps the rulers whose story is written, in the roster\'s order', () => {
    const all = withStory(ROSTER, () => true);
    expect(all.map((r) => r.id)).toEqual(ROSTER.filter((r) => r.tier === 'featured').map((r) => r.id));
    expect(withStory(ROSTER, (id) => id === 'trajan').map((r) => r.id)).toEqual(['trajan']);
    // the endings' chips count what is kept
    expect(endingChips(all).reduce((n, c) => n + c.count, 0)).toBe(all.length);
  });

  it('drops the note about grey rows when none are shown', () => {
    expect(measureNote('time', false)).toBe(MEASURE_NOTES.time);
    expect(measureNote('time', true)).not.toMatch(/grey/);
    expect(measureNote('time', true)).toMatch(/Each of these has a story\.$/);
    expect(measureNote('land', true)).toBe(MEASURE_NOTES.land);
  });

  it('says the list runs group by group, which is what it does', () => {
    // the Greeks sit between the kings and the Republic, so the list is not one run of years
    const firsts = listModel(ROSTER, 'time', null);
    if (firsts.kind !== 'groups') throw new Error('not groups');
    const all = firsts.groups.flatMap((g) => g.rulers);
    expect(all.some((r, i) => i > 0 && r.from < all[i - 1].from)).toBe(true);
    for (const g of firsts.groups) expect(g.rulers.every((r, i) => i === 0 || r.from >= g.rulers[i - 1].from), g.era).toBe(true);
    for (const on of [false, true]) {
      expect(measureNote('time', on)).toMatch(/^Group by group, from Rome’s kings to the fall of Constantinople, each group in time order\. /);
      expect(measureNote('time', on)).not.toMatch(/^In time order/);
    }
    expect(firsts.groups[0].era).toBe('kings');
    expect(all[all.length - 1].id).toBe('constantine-xi');
  });
});

describe('the words', () => {
  const all = [leadLine(ROSTER), ...Object.values(MEASURE_NOTES), ...Object.values(NOUGHT_TITLES), ...Object.values(UNKNOWN_TITLES), ...Object.values(LOOKS)];
  it('name the look of every story the roster plans', () => {
    for (const r of ROSTER) if (r.story) expect(LOOKS[r.story.style], r.id).toBeTruthy();
  });
  it('use no em dash and none of the inflated words', () => {
    for (const s of all) {
      expect(s).not.toMatch(/\u2014/);
      expect(s).not.toMatch(/\b(pivotal|crucial|testament|tapestry|realm|profound|ultimately|notably|indeed)\b/i);
    }
  });
});
