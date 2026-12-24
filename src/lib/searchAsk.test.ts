import { describe, expect, it } from 'vitest';
import { askKey, asksWhy, ESSAYS, eventWords, explainFirst, grouped, isEssay, pinnedFor, PINNED, rulersInRole, rulersNamed, wholeWords, type Answer } from './searchAsk';
import { buildReadingIndex, readingUses } from './readingSearch';
import { FULL_EVENTS as EVENTS } from '../data/events/full';
import { ROSTER } from '../rulers/roster';
import { hasStory } from '../rulers/stories';
import { TOURS } from '../data/tours';

const said = (a: Answer) => ('event' in a ? a.event : 'ruler' in a ? `ruler:${a.ruler}` : `path:${a.path}`);
const answers = (q: string) => (pinnedFor(q) ?? []).map(said);
// what the palette asks before it reads a slip into a name: the events' words, the places' (two
// towns stand in for the atlas here) and the reading's
const reading = buildReadingIndex(EVENTS, Object.fromEntries(EVENTS.map((e) => [e.id, { body: e.body, whyItMatters: e.whyItMatters, sources: e.sources, misconception: e.misconception }])));
const inEvents = eventWords(EVENTS);
const inPlaces = wholeWords(['Iol, later Caesarea', 'Augusta Praetoria', 'Emerita Augusta']);
const used = (w: string) => inEvents(w) || inPlaces(w) || readingUses(w, reading) === true;
const named = (q: string) => rulersNamed(q, ROSTER, hasStory, used).map((r) => r.id);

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

  it('hears a possessive typed without its apostrophe, and a plural', () => {
    expect(answers('caesars death')).toEqual(['assassination-44bce']);
    expect(answers('caesars assassination')).toEqual(['assassination-44bce']);
    expect(answers('first emperors')).toEqual(answers('first emperor'));
    expect(answers('elephant')).toEqual(answers('elephants'));
    // and still tells one question from the one beside it
    expect(pinnedFor('who did caesar kill')).toBeNull();
  });

  it('knows how the Republic ended', () => {
    for (const q of ['fall of the republic', 'end of the republic', 'how did the republic fall', 'how did the republic die', 'how did the republic end', 'why did the republic fall']) {
      expect(answers(q), q).toEqual(['path:republic-death', 'rubicon-49bce', 'actium-31bce', 'first-settlement-27bce']);
    }
    expect(pinnedFor('the republic')).toBeNull();
    expect(pinnedFor('plato republic')).toBeNull();
  });

  it('knows the first Christian emperor and the last emperor of the east', () => {
    expect(answers('first christian emperor')).toEqual(['ruler:constantine-i', 'milvian-312ce']);
    for (const q of ['last emperor of the east', 'last byzantine emperor', 'last eastern emperor']) {
      expect(answers(q), q).toEqual(['ruler:constantine-xi', 'east-continues-1453']);
    }
    // the last emperor, unqualified, is still both of them
    expect(answers('last emperor')[0]).toBe('ruler:romulus-augustulus');
  });

  it('does not answer a pinned question that comes with a year', () => {
    for (const q of ['fall of rome 410', 'sack of rome 455', 'fall of rome 476 ad', 'first emperor 27 bc']) expect(pinnedFor(q), q).toBeNull();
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

  it('leads a why or a how with the path and the essay, and a when or a who with the answer', () => {
    const order = (q: string) => (asksWhy(q) ? explainFirst(pinnedFor(q) ?? []) : (pinnedFor(q) ?? [])).map(said);
    expect(order('why did rome fall')).toEqual(['path:why-west-fell', 'why-west-fell-565ce', 'odoacer-476ce']);
    expect(order('How did Rome fall?').slice(0, 2)).toEqual(['path:why-west-fell', 'why-west-fell-565ce']);
    expect(order('how did the republic die')[0]).toBe('path:republic-death');
    // the date first for when, the man first for who
    expect(order('when did rome fall')[0]).toBe('odoacer-476ce');
    expect(order('fall of rome')[0]).toBe('odoacer-476ce');
    expect(order('first emperor')[0]).toBe('ruler:augustus');
    expect(order('who was the first emperor')[0]).toBe('ruler:augustus');
    for (const q of ['why', 'why did hannibal cross the alps', 'how was rome governed', 'how']) expect(asksWhy(q), q).toBe(true);
    for (const q of ['rome', 'when did rome fall', 'who killed caesar', 'showhow', 'first emperor']) expect(asksWhy(q), q).toBe(false);
  });

  it('knows its essays, and each is an entry of the corpus', () => {
    const ids = new Set(EVENTS.map((e) => e.id));
    expect(ESSAYS.size).toBeGreaterThan(0);
    for (const id of ESSAYS) expect(ids.has(id), id).toBe(true);
    expect(isEssay('why-west-fell-565ce')).toBe(true);
    expect(isEssay('odoacer-476ce')).toBe(false);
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

  it('does not read a place’s own name as a misspelt ruler', () => {
    expect(named('caesarea')).toEqual([]);
    expect(named('augusta')).toEqual([]);
    // the places alone are enough to say so
    expect(rulersNamed('caesarea', ROSTER, hasStory, inPlaces)).toEqual([]);
    expect(rulersNamed('augusta', ROSTER, hasStory, inPlaces)).toEqual([]);
    // nor a town's modern name, with its accents or without them
    const today = wholeWords(['Tomis Today Constan\u021ba, Romania', 'Drepana Today Trapani, Italy']);
    expect(rulersNamed('constanta', ROSTER, hasStory, () => false).map((r) => r.id)).toEqual(['constans']);
    for (const q of ['constanta', 'constan\u021ba', 'trapani']) expect(rulersNamed(q, ROSTER, hasStory, today), q).toEqual([]);
    // and a real slip still finds him
    expect(rulersNamed('augustas', ROSTER, hasStory, inPlaces).map((r) => r.id)).toEqual(['augustus']);
  });

  it('does not read a word of the reading, or an ordinary word, as a misspelt ruler', () => {
    // the reading's own words: the Iliad's Trojans are not Trajan, and "several" is not Severus
    for (const q of ['trojan', 'trojans', 'several', 'serious', 'versus', 'virus', 'venus', 'nerve', 'tactics', 'majority', 'guardian', 'greater', 'regulus', 'varus', 'galla']) {
      expect(named(q), q).toEqual([]);
    }
    // ordinary words the site never uses (ORDINARY)
    for (const q of ['chorus', 'curious', 'cyrus', 'martial', 'jovial', 'florist', 'dominion', 'thorax', 'magician']) expect(named(q), q).toEqual([]);
    // every word of the reading that is a slip from a name is refused, whatever the corpus grows into
    const slipped = reading.vocab.filter((w) => w.length >= 5 && named(w).length > 0);
    const exact = new Set(ROSTER.flatMap((r) => `${r.name} ${(r.aka ?? []).join(' ')}`.toLowerCase().split(/\W+/)));
    expect(slipped.filter((w) => !exact.has(w))).toEqual([]);
  });

  it('reads no slip until it can ask whether the word is one of the site’s own', () => {
    expect(rulersNamed('ceaser', ROSTER, hasStory).map((r) => r.id)).toEqual([]);
    expect(rulersNamed('ceaser', ROSTER, hasStory, null)).toEqual([]);
    // an exact name needs nothing asked
    expect(rulersNamed('caesar', ROSTER, hasStory).map((r) => r.id)).toEqual(['julius-caesar']);
    expect(readingUses('rome', null)).toBeNull();
    expect(readingUses('trojan', reading)).toBe(true);
    expect(readingUses('trojans', reading)).toBe(true);
    expect(readingUses('ceaser', reading)).toBe(false);
  });
});

describe('an office asked for alone', () => {
  const role = (q: string) => rulersInRole(q, ROSTER, hasStory).map((r) => r.id);
  it('puts its first holder first, then the ones with a story', () => {
    for (const q of ['emperor', 'emperors', 'Roman emperor', 'emperor of rome']) expect(role(q).slice(0, 3), q).toEqual(['augustus', 'tiberius', 'caligula']);
    expect(role('kings').slice(0, 3)).toEqual(['romulus', 'numa', 'tarquin-the-proud']);
    expect(role('queen')).toEqual(['cleopatra']);
    expect(role('dictator')).toEqual(['sulla', 'julius-caesar']);
  });

  it('is nothing for a name, or an office with more words', () => {
    for (const q of ['nero', 'emperor nero', 'first emperor', 'caesar', '']) expect(role(q), q).toEqual([]);
  });

  it('answers spqr with the Republic', () => {
    expect(pinnedFor('SPQR')?.[0]).toEqual({ event: 'expulsion-509bce' });
  });
});
