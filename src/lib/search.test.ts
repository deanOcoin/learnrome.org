import { describe, expect, it } from 'vitest';
import { search, whenStood, yearsAsked, type Stood } from './search';
import { snapToEvent } from './dateParser';
import { fold, fuzzyFind } from './fuzzy';
import { FULL_EVENTS as EVENTS } from '../data/events/full';
import { REGION_META } from '../data/regionMeta';
import { FEATURES, RIVERS } from '../data/terrain';
import { WORKS } from '../data/works';
import world from '../data/world/generated/world.gen.json';

const hitTitles = (q: string) => {
  const r = search(EVENTS, q);
  return r.kind === 'hits' ? r.hits.map((h) => h.event.title) : [];
};

describe('unified search', () => {
  it('empty query is idle, not an empty result', () => {
    expect(search(EVENTS, '   ').kind).toBe('idle');
  });

  it('resolves a year to the nearest event, closest first', () => {
    const r = search(EVENTS, '216 BCE');
    expect(r.kind).toBe('hits');
    if (r.kind !== 'hits') return;
    expect(r.hits[0].event.title).toBe('Cannae');
    expect(r.hits[0].note).toMatch(/exactly/);
    expect(r.asked).toBe(-216);
    // ordered by distance from the asked year
    const d = r.hits.map((h) => Math.abs(h.event.year - -216));
    expect([...d].sort((a, b) => a - b)).toEqual(d);
  });

  it('never guesses an ambiguous bare year', () => {
    const r = search(EVENTS, '212');
    expect(r.kind).toBe('ambiguous');
    if (r.kind !== 'ambiguous') return;
    expect(r.bce).toBe(-212);
    expect(r.ce).toBe(212);
  });

  it('finds events by name', () => {
    expect(hitTitles('rubicon')[0]).toBe('The Rubicon');
    expect(hitTitles('adrianople')[0]).toBe('Adrianople');
    expect(hitTitles('cannae')[0]).toBe('Cannae');
  });

  it('does not trail weak matches behind a strong one', () => {
    const r = search(EVENTS, 'rubicon');
    expect(r.kind).toBe('hits');
    if (r.kind !== 'hits') return;
    // the incidental long tail is trimmed
    expect(r.hits.length).toBeLessThanOrEqual(12);
    expect(r.exact?.event.title).toBe('The Rubicon');
  });

  it('reports nothing found rather than inventing a match', () => {
    const r = search(EVENTS, 'zzzzzqqq');
    expect(r.kind).toBe('empty');
  });

  it('marks real matches strong and letter-soup weak', () => {
    // the palette ranks events against commands on this flag: "glance" only matches
    // events as a scattered subsequence and must not outrank the "Rome at a Glance" command
    for (const q of ['rubicon', 'adrianople', 'cannae', '216 BCE']) {
      const r = search(EVENTS, q);
      expect(r.kind === 'hits' && r.strong, `${q} should be strong`).toBe(true);
    }
    const weak = search(EVENTS, 'glance');
    expect(weak.kind === 'hits' && weak.strong, 'glance should be weak').toBe(false);
  });

  it('only auto-selects an exact hit when the match is strong', () => {
    // scattered letters now come back as nothing found, which never auto-selects either
    const weak = search(EVENTS, 'glance');
    expect(weak.kind === 'hits' ? weak.exact : undefined).toBeUndefined();
  });

  it('accepts the date forms the spec requires', () => {
    for (const q of ['44 BCE', '44 BC', '-44', 'c. 390 BCE', '390BC', '  216   bce  ']) {
      const r = search(EVENTS, q);
      expect(r.kind, `${q} should resolve to events`).toBe('hits');
    }
  });

  // the queries a beginner types first (experience audit, ux-learning 5; device matrix 9)
  describe('what a beginner types', () => {
    it('forgives a letter dropped from a famous name', () => {
      expect(hitTitles('agustus')[0]).toBe('The Death of Augustus');
      expect(hitTitles('hanibal')[0]).toBe('Hannibal Crosses the Alps');
      expect(hitTitles('caeser')[0]).toMatch(/Caesar/);
      expect(hitTitles('colloseum')[0]).toBe('The Circus, Not the Colosseum');
      expect(hitTitles('pompei')[0]).toBe('Vesuvius Buries Pompeii and Herculaneum');
    });

    it('counts a swapped pair of letters as one slip', () => {
      // "cleopatra" with the t and r swapped: two edits as plain Levenshtein, one with transpositions
      expect(hitTitles('cleoparta')).toContain('The Alexandrian War and Cleopatra');
    });

    it('finds a name while it is still being typed, misspelt', () => {
      expect(hitTitles('hanib')).toContain('Hannibal Crosses the Alps');
    });

    it('needs half the words, not all of them', () => {
      // no event says "Julius Caesar"; Caesar's own events should lead, not Julia or Jugurtha
      expect(hitTitles('julius caesar').slice(0, 2).every((t) => t.includes('Caesar'))).toBe(true);
      // the wall's entry is the one whose globe says "Hadrian's Wall", and Hadrian's own follows it
      for (const q of ['hadrian wall', "hadrian's wall", 'hadrian’s wall', 'hadrians wall']) {
        expect(hitTitles(q).slice(0, 2), q).toEqual(['A Frontier You Can Touch', 'Hadrian Trades Conquest for Frontiers']);
      }
      // the words side by side lead the ones found apart: Antoninus's wall, not his plague
      expect(hitTitles('antonine wall')[0]).toBe('Twenty Years Further North');
    });

    it('reads a plural as its singular', () => {
      expect(hitTitles('punic wars').slice(0, 2).sort()).toEqual(['The First Punic War', 'The Third Punic War']);
    });

    it('ignores the little words of a question', () => {
      expect(hitTitles('the battle of cannae')[0]).toBe('Cannae');
      expect(hitTitles('why did rome fall').slice(0, 5)).toContain('Why the West Fell: the Argument');
      expect(hitTitles('who was spartacus')[0]).toBe('Spartacus');
    });

    // the polish round's critics (2026-12-07): what two first-time visitors typed
    it('drops the small words of a question when other words remain', () => {
      const small = ['when', 'did', 'why', 'of', 'the', 'was', 'who', 'what', 'how', 'is', 'a', 'in'];
      const names = ['Hannibal Crosses the Alps', 'The Fall of Veii', 'A Day in the Life of the City'];
      // every one of them beside a real word finds what the word alone finds
      for (const w of small) expect(fuzzyFind(names, (s) => s, `${w} hannibal`, 5, 1).map((h) => h.item), w).toEqual(['Hannibal Crosses the Alps']);
      // only small words: searched as typed, so both words must be there
      expect(fuzzyFind(names, (s) => s, 'of the', 5, 1).map((h) => h.item).sort()).toEqual(['A Day in the Life of the City', 'The Fall of Veii']);
    });

    it('forgives one wrong, missing or swapped letter in the names people know', () => {
      const first = (q: string) => hitTitles(q)[0] ?? '';
      for (const q of ['ceasar', 'ceaser', 'caeser', 'cesar', 'caesr']) expect(first(q), q).toMatch(/Caesar/);
      for (const q of ['augustas', 'agustus', 'augutsus']) expect(first(q), q).toBe('The Death of Augustus');
      for (const q of ['hanibal', 'hanibel', 'hannibel']) expect(first(q), q).toBe('Hannibal Crosses the Alps');
      for (const q of ['trajen', 'tragan', 'trajn']) expect(first(q), q).toMatch(/Trajan/);
      expect(first('spartakus')).toBe('Spartacus');
      expect(first('calligula')).toMatch(/Caligula/);
      expect(first('dioclesian')).toMatch(/Diocletian/);
      expect(first('justinean')).toMatch(/Justinian/);
      expect(first('hadrien')).toMatch(/Hadrian/);
      expect(hitTitles('cleopatria')).toContain('The Alexandrian War and Cleopatra');
      // the letter doubled is the wrong one
      expect(first('atilla')).toBe(first('attila'));
      expect(first('atilla')).not.toBe('');
    });

    it('finds an event by its whole name with a word its headline does not say', () => {
      expect(hitTitles('battle of zama')[0]).toBe('Zama');
      expect(hitTitles('battle of cannae')[0]).toBe('Cannae');
      expect(hitTitles('battle of philippi')[0]).toBe('Philippi');
    });

    it('keeps the answers that were already right', () => {
      expect(hitTitles('hannibal')[0]).toBe('Hannibal Crosses the Alps');
      expect(hitTitles('alps')[0]).toBe('Hannibal Crosses the Alps');
      expect(hitTitles('cleopatra')[0]).toMatch(/Cleopatra/);
      expect(hitTitles('constantinople')[0]).toBe('Constantinople Founded');
      expect(hitTitles('spartacus')[0]).toBe('Spartacus');
      expect(hitTitles('carthage')[0]).toMatch(/Carthage/);
      expect(hitTitles('44 bc')[0]).toBe('The Ides of March');
      expect(hitTitles('117 ad')[0]).toBe('Hadrian Trades Conquest for Frontiers');
      expect(hitTitles('ad 79')[0]).toBe('Vesuvius Buries Pompeii and Herculaneum');
      expect(hitTitles('bc 44')[0]).toBe('The Ides of March');
      expect(search(EVENTS, '79').kind).toBe('ambiguous');
    });

    it('counts the years between two dates with no year 0', () => {
      // 3 BCE has no entry; the nearest are 6 CE (Judaea) and 12 BCE. from 3 BCE to 6 CE is eight
      // years (3, 2, 1 BCE, then 1 CE...), not nine
      const r = search(EVENTS, '3 bce');
      const notes = r.kind === 'hits' ? r.hits.map((h) => `${h.event.id}: ${h.note}`) : [];
      expect(notes).toContain('judaea-province-6ce: 8 years later');
    });

    // the second review (2026-12-08)
    it('reads a bare number above 1000 as CE, and asks for a year the epilogue dates', () => {
      const first = (q: string) => {
        const r = search(EVENTS, q);
        return r.kind === 'hits' ? `${r.hits[0].event.id}: ${r.hits[0].note}` : r.kind;
      };
      expect(first('753')).toBe('rome-founding-753bce: exactly the year you asked for');
      expect(first('509')).toMatch(/-509bce: exactly the year you asked for$/);
      expect(first('1000')).toBe('iron-age-villages-1000bce: covers the year you asked for');
      expect(first('1001')).toBe('east-continues-1453: covers the year you asked for');
      expect(first('1453')).toBe('east-continues-1453: covers the year you asked for');
      expect(first('1454')).toBe('east-continues-1453: 1 year earlier');
      expect(first('2000')).toBe('east-continues-1453: 547 years earlier');
      // both sides of the year 1 have an entry: ask, as "79" does
      for (const q of ['44', '79', '476', '480', '527', '540', '565']) expect(first(q), q).toBe('ambiguous');
      const r = search(EVENTS, '565');
      expect(r.kind === 'ambiguous' && [r.bce, r.ce]).toEqual([-565, 565]);
      expect(first('476 ad')).toBe('odoacer-476ce: exactly the year you asked for');
    });

    it('puts the entries of a year first when words come with it', () => {
      expect(hitTitles('fall of rome 410')[0]).toBe('Alaric Sacks Rome');
      expect(hitTitles('sack of rome 455')[0]).toBe('The Vandal Sack of Rome');
      expect(hitTitles('caesar 44 bc')[0]).toMatch(/Caesar|Ides|Dictator/);
      expect(hitTitles('pompeii 79')[0]).toBe('Vesuvius Buries Pompeii and Herculaneum');
      expect(hitTitles('79 ad pompeii')[0]).toBe('Vesuvius Buries Pompeii and Herculaneum');
      // a number the words do not mean as a year changes nothing
      expect(hitTitles('12 tables')[0]).toBe(hitTitles('tables')[0]);
      expect(hitTitles('hannibal 9999')[0]).toBe('Hannibal Crosses the Alps');
    });

    it('reads no slip into a word that is a word in its own right', () => {
      const own = (w: string) => w === 'trojan' || w === 'several';
      // as before with nothing said: one letter from Trajan
      expect(hitTitles('trojan')[0]).toMatch(/Trajan/);
      expect(search(EVENTS, 'trojan', 8, own).kind).toBe('empty');
      expect(search(EVENTS, 'several', 8, own).kind).toBe('empty');
      // what the word starts is still found, and other words are still forgiven
      expect(fuzzyFind(['The Trojans at Carthage', 'Trajan'], (s) => s, 'trojan', 5, 1, own).map((h) => h.item)).toEqual(['The Trojans at Carthage']);
      const r = search(EVENTS, 'trajen', 8, own);
      expect(r.kind === 'hits' && r.hits[0].event.title).toMatch(/Trajan/);
    });

    it('asks about the number alone', () => {
      const r = search(EVENTS, 'year 79');
      expect(r.kind === 'ambiguous' && r.query).toBe('79');
    });

    it('says there is no year 0, with the entries either side of the year 1', () => {
      for (const q of ['0', 'ad 0', 'year 0', '0 bc']) {
        const r = search(EVENTS, q);
        expect(r.kind, q).toBe('zero');
        if (r.kind !== 'zero') continue;
        expect(r.hits.length).toBe(2);
        expect(r.hits[0].event.year).toBeLessThan(0);
        expect(r.hits[1].event.year).toBeGreaterThan(0);
        // no entry lies between them
        expect(r.hits[1].index - r.hits[0].index).toBe(1);
      }
    });

    it('says nothing was found rather than offering scattered letters', () => {
      // Romulus is in no title or headline; the old answer was the Twelve Tables
      expect(search(EVENTS, 'romulus').kind).toBe('empty');
      expect(search(EVENTS, 'glance').kind).toBe('empty');
      // the letters of "tours" sit in order in a dozen headlines, and "hours" is one slip away
      expect(search(EVENTS, 'tours').kind).toBe('empty');
    });

    it('does not read a different letter at the start of a word as a slip', () => {
      // "refus(e)" is one letter from "remus", and "jerus(alem)" from "jesus"
      expect(search(EVENTS, 'remus').kind).toBe('empty');
      expect(search(EVENTS, 'romulus and remus').kind).toBe('empty');
      expect(hitTitles('jesus').some((t) => t.includes('Jerusalem'))).toBe(false);
      // a letter dropped from a name still being typed is still a slip
      expect(hitTitles('hanib')).toContain('Hannibal Crosses the Alps');
    });

    it('reads a possessive as the name, whichever apostrophe the keyboard types', () => {
      expect(hitTitles("nero's")[0]).toBe('Nero Falls Without a Battle');
      expect(hitTitles('nero’s')[0]).toBe('Nero Falls Without a Battle');
      expect(hitTitles('rome’s fall')).toContain('Why the West Fell: the Argument');
    });

    it('finds a name however its accents are typed', () => {
      const places = ['Gades. Today C\u00e1diz, Spain', 'Emerita Augusta. Today M\u00e9rida, Spain', 'Legio. Today Le\u00f3n, Spain', 'Amida. Today Diyarbak\u0131r, Turkey', 'Londinium. Today London', 'Leontini'];
      const find = (q: string) => fuzzyFind(places, (s) => s, q, 5, 1).map((h) => h.item);
      // plain, as written, in capitals, and with the accent as a mark of its own (a Mac's file names, some keyboards)
      for (const q of ['cadiz', 'c\u00e1diz', 'C\u00c1DIZ', 'ca\u0301diz']) expect(find(q), q).toEqual([places[0]]);
      expect(find('merida')).toEqual([places[1]]);
      for (const q of ['leon', 'le\u00f3n']) expect(find(q), q).toContain(places[2]);
      for (const q of ['diyarbakir', 'diyarbak\u0131r', 'DIYARBAKIR', 'D\u0130YARBAKIR']) expect(find(q), q).toEqual([places[3]]);
      // and an accent on a word that has none is no slip
      expect(find('l\u00f3ndinium')).toEqual([places[4]]);
      expect(hitTitles('c\u00e9sar')[0]).toBe(hitTitles('cesar')[0]);
      expect(hitTitles('rom\u00e9')).toEqual(hitTitles('rome'));
      // typed as it is written it comes first, and with a mark that is a letter of its own too
      const nis = ['Nisibis. Today Nusaybin, Turkey', 'Naissus. Today Ni\u0161, Serbia'];
      for (const q2 of ['ni\u0161', 'NIS\u030c']) expect(fuzzyFind(nis, (s) => s, q2, 5, 1).map((h) => h.item), q2).toEqual([nis[1], nis[0]]);
      expect(fuzzyFind(nis, (s) => s, 'nis', 5, 1).map((h) => h.item)).toEqual(nis);
    });

    it('finds every accented name on the map by its plain letters', () => {
      const names = [
        ...world.places.map((p) => `${p.names.map((n) => n.name).join(', later ')}. Today ${p.modern ?? ''}`),
        ...world.polities.flatMap((p) => [p.name, ...p.phases.map((x) => ('name' in x ? String(x.name) : ''))]),
        ...Object.values(REGION_META).map((r) => `${r!.name}. Today ${r!.modernHint}`),
        ...WORKS.map((w) => w.name),
        ...[...RIVERS, ...FEATURES].map((n) => `${n.name}, ${n.today ?? ''}`),
      ];
      const accented = names.flatMap((n) => (n.match(/[\p{L}\p{M}]+/gu) ?? []).filter((w) => w.length >= 3 && /[^a-z]/i.test(w)).map((w) => [n, w] as const));
      expect(accented.length).toBeGreaterThan(80);
      for (const [n, w] of accented) {
        const plain = fold(w);
        // nothing but a to z is left to type, and no letter is gained or lost (a mark stands on the letter it was found on)
        expect(plain, w).toMatch(/^[a-z]+$/);
        expect(plain.length, w).toBe(w.length);
        for (const q of [plain, w]) expect(fuzzyFind(names, (s) => s, q, 40, 1).map((h) => h.item), q).toContain(n);
      }
    });

    it('can ask for every word, for short names with no headline behind them', () => {
      const places = ['Iol, later Caesarea', 'Mazaca, later Caesarea', 'Africa Proconsularis'];
      // events need half the words; a list of names should not offer every Caesarea for Julius Caesar
      expect(fuzzyFind(places, (s) => s, 'julius caesar', 5, 1)).toEqual([]);
      expect(fuzzyFind(places, (s) => s, 'africa proconsularis', 5, 1).map((h) => h.item)).toEqual(['Africa Proconsularis']);
      expect(fuzzyFind(places, (s) => s, 'julius caesar').length).toBeGreaterThan(0);
    });

    it('never matches scattered letters across a space', () => {
      const items = ['the great fire', 'a quiet harbour'];
      expect(fuzzyFind(items, (s) => s, 'tg fr')).toEqual([]);
      // a single word may still match as letters typed in order, for the command list
      expect(fuzzyFind(items, (s) => s, 'grfr').map((h) => h.item)).toEqual(['the great fire']);
    });

    it('counts the words of a query, not its letters', () => {
      // a long word that matches nothing used to outweigh the name that does
      expect(hitTitles('hannibal elephants')[0]).toBe('Hannibal Crosses the Alps');
      expect(hitTitles('caesar assassination')[0]).toMatch(/Caesar/);
    });

    it('keeps exact words ahead of typos', () => {
      expect(hitTitles('augustus')[0]).toBe('The Death of Augustus');
      expect(hitTitles('rubicon')[0]).toBe('The Rubicon');
      expect(hitTitles('nero')[0]).toBe('Nero Falls Without a Battle');
    });

    // a wrong clipboard in the search box: the cost of a query went up with its words, a Map a
    // word, and 25,000 of them froze the page for most of a minute on every key
    describe('a pasted wall of text', () => {
      it('costs what a short query costs', () => {
        const q = Array.from({ length: 25000 }, (_, i) => 'qwrtypsdfghjklzxcvbnm'[i % 21] + 'aeiou'[i % 5]).join(' ');
        search(EVENTS, 'warm up');
        const t0 = performance.now();
        search(EVENTS, q, 8);
        // 5 ms on a quiet machine, over a minute before: the bound leaves room for a busy one
        expect(performance.now() - t0).toBeLessThan(250);
      });

      it('still finds a name at the front of it', () => {
        expect(hitTitles('hannibal ' + 'zz '.repeat(500))[0]).toBe('Hannibal Crosses the Alps');
      });

      it('reads the first 200 characters, each word once, twelve words at most', () => {
        const greek = 'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda';
        const names = ['Hannibal Crosses the Alps', 'The Rubicon', 'Cannae', `${greek} mu`];
        const find = (q: string, minFound?: number) => fuzzyFind(names, (s) => s, q, 5, minFound);
        const found = (q: string, minFound?: number) => find(q, minFound).map((h) => h.item);
        // past 200 characters nothing is read
        expect(find(`${'x'.repeat(199)} cannae`)).toEqual([]);
        expect(find(`hannibal ${'x'.repeat(250)}`)).toEqual(find(`hannibal ${'x'.repeat(191)}`));
        // a word said three times is one word: found here with one other that isn't
        expect(found('hannibal zz zz zz')).toEqual(['Hannibal Crosses the Alps']);
        expect(find('hannibal zz zz zz')).toEqual(find('hannibal zz'));
        // the thirteenth word is not looked for, the twelfth is
        expect(found(`${greek} mu omega`, 1)).toEqual([`${greek} mu`]);
        expect(found(`${greek} omega`, 1)).toEqual([]);
        // the word still being typed is the last one typed, wherever else it stands
        expect(found('hanib alps hanib', 1)).toEqual(['Hannibal Crosses the Alps']);
      });
    });

    it('stays quick on every keystroke', () => {
      const typed = 'why did hannibal cross the alps';
      search(EVENTS, 'warm up');
      const t0 = performance.now();
      for (let i = 1; i <= typed.length; i++) search(EVENTS, typed.slice(0, i), 8);
      const perKey = (performance.now() - t0) / typed.length;
      // about half a millisecond on a laptop; the bound leaves room for a loaded test machine
      expect(perKey).toBeLessThan(16);
    });
  });
});

describe('a year asked for', () => {
  const asked = (q: string) => yearsAsked(EVENTS, search(EVENTS, q, 8), 8);

  it('is a row of its own, its entries under it, before anything is chosen', () => {
    const [y, ...more] = asked('44 BCE');
    expect(more).toEqual([]);
    expect(y.year).toBe(-44);
    const own = EVENTS.filter((e) => e.year === -44 && e.yearEnd == null).map((e) => e.id);
    expect(own.length).toBeGreaterThan(1);
    // the year's own entries first, whichever order the search found them in
    expect(new Set(y.hits.slice(0, own.length).map((h) => h.event.id))).toEqual(new Set(own));
    expect(y.hint).toBe(`${own.length} entries this year`);
  });

  it('says what a year with no entry of its own opens', () => {
    // three campaigns run through 3 BCE, and going there opens the shortest of them: the row names it
    expect(asked('3 bce')[0].hint).toBe('Inside To the Elbe, 12 BCE – 9 CE');
    expect(EVENTS[snapToEvent(EVENTS, -3).index].id).toBe('germania-campaigns-12bce');
    expect(asked('1200')[0].hint).toBe('Inside The Empire That Did Not Fall, 476–1453 CE');
    expect(asked('2000')[0].hint).toBe('No entry this year. Opens the nearest, 476–1453 CE');
  });

  it('lists both years of a number on both sides of the year 1, the one with more of the story first', () => {
    const fall = asked('476');
    expect(fall.map((y) => y.year)).toEqual([476, -476]);
    expect(fall[0].hits[0].event.id).toBe('odoacer-476ce');
    expect(fall[0].hint).toBe('1 entry this year');
    expect(asked('44').map((y) => y.year)).toEqual([-44, 44]);
    // three entries under each: two years are still one list
    for (const y of fall) expect(y.hits.length).toBeLessThanOrEqual(3);
  });

  it('is nothing for words, or for no year at all', () => {
    expect(asked('hannibal')).toEqual([]);
    expect(asked('0')).toEqual([]);
    expect(asked('')).toEqual([]);
    // words with a year are a search for the words: the year only ranks them
    expect(asked('fall of rome 410')).toEqual([]);
  });
});

describe('what stood only in some years', () => {
  const at = (id: string) => EVENTS.findIndex((e) => e.id === id);
  const first = 0;
  it('opens the entry about it, where it names one', () => {
    expect(whenStood(EVENTS, first, [[122, 410]], 'hadrians-wall-122ce')).toBe(at('hadrians-wall-122ce'));
  });
  it('passes over its own entry when it did not stand yet in that entry\'s year', () => {
    // the Parthenon: its entry is dated from the building's start, the temple from its finish
    expect(whenStood(EVENTS, at('hadrians-wall-122ce'), [[-438, undefined]], 'parthenon-447bce')).toBe(-1);
    const from = whenStood(EVENTS, first, [[-438, undefined]], 'parthenon-447bce');
    expect(EVENTS[from].year).toBeGreaterThanOrEqual(-438);
  });
  it('stays where it stood already, and otherwise goes to the nearest entry inside its years', () => {
    const colosseum: Stood = [[80, undefined]];
    expect(whenStood(EVENTS, at('hadrians-wall-122ce'), colosseum)).toBe(-1);
    const there = whenStood(EVENTS, first, colosseum);
    expect(EVENTS[there].year).toBeGreaterThanOrEqual(80);
    expect(EVENTS.every((e) => e.year < 80 || e.year >= EVENTS[there].year)).toBe(true);
    // from after it: the last entry while it stood
    const gone = whenStood(EVENTS, at('hadrians-wall-122ce'), [[-312, -100]]);
    expect(EVENTS.every((e) => e.year > -100 || e.year <= EVENTS[gone].year)).toBe(true);
  });
});
