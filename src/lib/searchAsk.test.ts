import { describe, expect, it } from 'vitest';
import { askKey, eventWords, grouped, pinnedFor, PINNED, rulersNamed, type Answer } from './searchAsk';
import { FULL_EVENTS as EVENTS } from '../data/events/full';
import { ROSTER } from '../rulers/roster';
import { hasStory } from '../rulers/stories';
import { TOURS } from '../data/tours';

const said = (a: Answer) => ('event' in a ? a.event : 'ruler' in a ? `ruler:${a.ruler}` : `path:${a.path}`);
const answers = (q: string) => (pinnedFor(q) ?? []).map(said);
const named = (q: string) => rulersNamed(q, ROSTER, hasStory, eventWords(EVENTS)).map((r) => r.id);

describe('the questions people ask', () => {
  it('names only events, rulers and paths that exist', () => {
    const events = new Set(EVENTS.map((e) => e.id));
    const rulers = new Set(ROSTER.map((r) => r.id));
    const paths = new Set(TOURS.map((t) => t.id));
    for (const p of PINNED) {
      expect(p.answers.length, p.asks[0]).toBeGreaterThan(0);
      for (const a of p.answers) {
        const known = 'event' in a ? events.has(a.event) : 'ruler' in a ? rulers.has(a.ruler) : paths.has(a.path);
        expect(known, `${p.asks[0]}: ${said(a)}`).toBe(true);
      }
    }
  });

  it('is a short table, and no two entries claim one question', () => {
    expect(PINNED.length).toBeLessThanOrEqual(14);
    const keys = PINNED.flatMap((p) => [...new Set(p.asks.map(askKey))]);
    expect(new Set(keys).size).toBe(keys.length);
    for (const k of keys) expect(k).not.toBe('');
  });

  it('answers the fall of Rome with 476, the argument, and the east that went on', () => {
    for (const q of ['fall of rome', 'when did rome fall', 'end of rome', 'end of the roman empire', 'Fall of Rome ', 'When did Rome fall?']) {
      expect(answers(q).slice(0, 3), q).toEqual(['odoacer-476ce', 'why-west-fell-565ce', 'east-continues-1453']);
    }
    expect(answers('fall of rome')).toContain('path:why-west-fell');
  });

  it('hears the why', () => {
    expect(answers('why did rome fall').slice(0, 2)).toEqual(['why-west-fell-565ce', 'odoacer-476ce']);
    expect(answers('Why did the Roman Empire fall?')[0]).toBe('why-west-fell-565ce');
  });

  it('knows the first emperor and the last', () => {
    expect(answers('first emperor')).toEqual(['ruler:augustus', 'first-settlement-27bce']);
    expect(answers('who was the first emperor')[0]).toBe('ruler:augustus');
    expect(answers('last emperor')).toEqual(['ruler:romulus-augustulus', 'ruler:constantine-xi', 'odoacer-476ce']);
  });

  it('knows the founding, the kings and the Ides', () => {
    for (const q of ['founding of rome', 'who founded rome', 'when was rome founded']) {
      expect(answers(q), q).toEqual(['rome-founding-753bce', 'ruler:romulus']);
    }
    expect(answers('first king')[0]).toBe('ruler:romulus');
    expect(answers('last king of rome')).toEqual(['ruler:tarquin-the-proud', 'expulsion-509bce']);
    for (const q of ['ides of march', "caesar's death", 'caesar’s death', 'who killed caesar', 'death of caesar']) {
      expect(answers(q), q).toEqual(['assassination-44bce']);
    }
  });

  it('knows the sacks and the elephants', () => {
    expect(answers('sack of rome')).toEqual(['alaric-sack-410ce', 'vandal-sack-455ce', 'gallic-sack-390bce']);
    expect(answers('elephants')[0]).toBe('hannibal-alps-218bce');
  });

  it('keeps each kind of answer together, so a heading is said once', () => {
    const kind = (a: Answer) => ('event' in a ? 'event' : 'ruler' in a ? 'ruler' : 'path');
    // the kinds in the order of their first answer, the table's order within a kind
    const mixed: Answer[] = [{ ruler: 'a' }, { event: 'x' }, { ruler: 'b' }, { path: 'p' }, { event: 'y' }];
    expect(grouped(mixed).map(said)).toEqual(['ruler:a', 'ruler:b', 'x', 'y', 'path:p']);
    expect(grouped([])).toEqual([]);
    // and every question of the table comes out that way
    for (const p of PINNED) {
      const kinds = (pinnedFor(p.asks[0]) ?? []).map(kind);
      const runs = kinds.filter((k, i) => k !== kinds[i - 1]);
      expect(new Set(runs).size, p.asks[0]).toBe(runs.length);
      expect(kinds.length, p.asks[0]).toBe(p.answers.length);
    }
  });

  it('pins nothing else', () => {
    for (const q of ['', 'the', 'why', 'rome', 'fall', 'caesar', 'hannibal', 'emperor', 'first', 'fall of carthage', 'first emperor to die in battle']) {
      expect(pinnedFor(q), q).toBeNull();
    }
  });
});

describe('a ruler’s name', () => {
  it('finds the ruler whose name, or a whole word of it, was typed', () => {
    expect(named('caesar')).toEqual(['julius-caesar']);
    expect(named('nero')).toEqual(['nero']);
    expect(named('trajan')).toEqual(['trajan']);
    expect(named('augustus')).toEqual(['augustus']);
    expect(named('Julius Caesar')).toEqual(['julius-caesar']);
    expect(named('julius')).toEqual(['julius-caesar', 'julius-nepos']);
    expect(named('cleopatra')).toEqual(['cleopatra']);
  });

  it('hears a story asked for, and what they were', () => {
    for (const q of ['augustus story', 'story of augustus', 'the story of Augustus', 'emperor augustus']) expect(named(q), q).toEqual(['augustus']);
    expect(named('king numa')).toEqual(['numa']);
  });

  it('knows the other names', () => {
    expect(named('octavian')).toEqual(['augustus']);
    expect(named('octavius')).toEqual(['augustus']);
    expect(named('gaius')).toEqual(['caligula']);
    expect(named('caracalla')).toEqual(['caracalla']);
    expect(named('constantine the great')).toEqual(['constantine-i']);
    expect(named('julian the apostate')).toEqual(['julian']);
  });

  it('puts the one whose whole name it is first, then those with a story', () => {
    expect(named('constantine').slice(0, 2)).toEqual(['constantine-i', 'constantine-xi']);
    expect(named('alexander')).toEqual(['alexander', 'severus-alexander']);
    expect(named('romulus')).toEqual(['romulus', 'romulus-augustulus']);
    expect(named('claudius')[0]).toBe('claudius');
  });

  it('names nobody from small words, numerals, or words that are not a name', () => {
    for (const q of ['', 'the', 'ii', 'xi', 'story', 'emperor', 'the emperor', 'rome', 'hannibal', 'caesar augustus nero', 'who killed caesar', 'caes', 'pompeii']) {
      expect(named(q), q).toEqual([]);
    }
  });

  it('forgives a slip in a name when the events do not use the word', () => {
    expect(named('ceaser')).toEqual(['julius-caesar']);
    expect(named('ceasar')).toEqual(['julius-caesar']);
    expect(named('cesar')).toEqual(['julius-caesar']);
    expect(named('augustas')).toEqual(['augustus']);
    expect(named('agustus')).toEqual(['augustus']);
    expect(named('trajen')).toEqual(['trajan']);
    expect(named('hadrien')).toEqual(['hadrian']);
    expect(named('calligula')).toEqual(['caligula']);
    expect(named('octavain')).toEqual(['augustus']);
    expect(named('julius ceaser')).toEqual(['julius-caesar']);
  });

  it('does not turn another name into a ruler', () => {
    // one letter from Marcus, and a name of its own in the corpus
    expect(named('marius')).toEqual([]);
    // the start of Constantinople as much as of Constantine: the scores decide
    expect(named('constantin')).toEqual([]);
    // four letters are too few to guess at
    expect(named('nera')).toEqual([]);
  });
});
