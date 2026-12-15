import { describe, expect, it } from 'vitest';
import { FULL_EVENTS } from './events/full';
import { CITED_FOR_LATER, DATED_WORKS, WROTE, writtenWhen } from './writers';

describe('when the ancient writers wrote', () => {
  it('names only writers and works the corpus cites, as it cites them', () => {
    const sources = FULL_EVENTS.flatMap((e) => e.sources);
    const cited = new Set(sources.map((s) => s.author));
    expect(Object.keys(WROTE).filter((a) => !cited.has(a))).toEqual([]);
    expect(DATED_WORKS.filter((w) => !sources.some((s) => `${s.author}, ${s.work}`.startsWith(w)))).toEqual([]);
    const byId = new Map(FULL_EVENTS.map((e) => [e.id, e]));
    expect(CITED_FOR_LATER.filter(([id, author]) => !byId.get(id)?.sources.some((s) => s.author === author))).toEqual([]);
  });

  it('gives each a span of years in order', () => {
    for (const [author, [from, to]] of Object.entries(WROTE)) expect(from, author).toBeLessThanOrEqual(to);
  });

  it('says nothing of a modern historian', () => {
    expect(writtenWhen({ author: 'Mary Beard', work: 'SPQR' }, { year: -216 })).toBe('');
  });

  it('places the sources of a few entries', () => {
    expect(writtenWhen({ author: 'Polybius', work: 'Histories 3' }, { year: -216 })).toBe('about 70 years later');
    expect(writtenWhen({ author: 'Arrian', work: 'Anabasis of Alexander 1' }, { year: -336, yearEnd: -323 })).toBe('about 450 years later');
    expect(writtenWhen({ author: 'Historia Augusta', work: 'Life of Hadrian' }, { year: 117, yearEnd: 138 })).toBe('about 250 years later');
    expect(writtenWhen({ author: 'Ammianus Marcellinus', work: 'Res Gestae' }, { year: 378 })).toBe('about 10 years later');
    expect(writtenWhen({ author: 'Codex Theodosianus', work: 'Book 16.1.2 (Cunctos populos)' }, { year: 380 })).toBe('at the time');
  });

  it('dates a work apart from its author where the two are years apart', () => {
    // the vision before the Milvian Bridge, as the Life of Constantine tells it, and as Lactantius did
    expect(writtenWhen({ author: 'Eusebius', work: 'Life of Constantine' }, { year: 312 })).toBe('about 25 years later');
    expect(writtenWhen({ author: 'Lactantius', work: 'On the Deaths of the Persecutors' }, { year: 312 })).toBe('within a decade');
    expect(writtenWhen({ author: 'Cicero', work: 'Tusculan Disputations 5.64–66' }, { year: -75 })).toBe('about 30 years later');
    expect(writtenWhen({ author: 'Cicero', work: 'Against Catiline' }, { year: -63 })).toBe('at the time');
    expect(writtenWhen({ author: 'Sallust', work: 'The Conspiracy of Catiline' }, { year: -63 })).toBe('about 20 years later');
  });

  it('says nothing of a work written before the entry, or one with no date of its own', () => {
    // the plea for the Altar of Victory is of 384, the Philippics end in 341
    expect(writtenWhen({ author: 'Symmachus', work: 'Relationes' }, { year: 392 })).toBe('');
    expect(writtenWhen({ author: 'Demosthenes', work: 'Philippics' }, { year: -338 })).toBe('');
    // a summary of the fourth century CE is not Livy's book, and not his date
    expect(writtenWhen({ author: 'Livy', work: 'Periochae 61' }, { year: -121 })).toBe('');
    expect(writtenWhen({ author: 'Cassius Dio', work: 'Roman History (Zonaras epitome)' }, { year: -272 })).toBe('');
    expect(writtenWhen({ author: 'Livy', work: 'History of Rome 22' }, { year: -216 })).toBe('about 200 years later');
  });

  it('says nothing where a writer is cited for something long after the entry', () => {
    // Seneca's death under Nero, told in the entry on the trial of Socrates
    const annals = { author: 'Tacitus', work: 'Annals 15.64' };
    expect(writtenWhen(annals, { id: 'socrates-399bce', year: -399, yearEnd: -387 })).toBe('');
    expect(writtenWhen(annals, { id: 'nero-death-68ce', year: 68 })).toBe('about 40 years later');
  });

  it('counts no tens of years from an entry dated c.', () => {
    const letters = { author: 'Pliny the Younger', work: 'Letters 9.6' };
    expect(writtenWhen(letters, { year: 50, dateNote: 'c.' })).toBe('');
    expect(writtenWhen(letters, { year: 79 })).toBe('about 25 years later');
    expect(writtenWhen({ author: 'Livy', work: 'History of Rome, Preface' }, { year: -1000, dateNote: 'c.' })).toBe('about 1,000 years later');
    expect(writtenWhen({ author: 'Horace', work: 'Epistles 2.1' }, { year: -12, dateNote: 'c.' })).toBe('at the time');
  });

  it('leaves the saying to a note that says it', () => {
    const livy = { author: 'Livy', work: 'History of Rome 1' };
    expect(writtenWhen({ ...livy, note: 'He wrote seven centuries later, and he offers the legends openly.' }, { year: -753 })).toBe('');
    expect(writtenWhen({ ...livy, note: 'Sets the founding traditions side by side.' }, { year: -753 })).toBe('about 750 years later');
    // every source the reading gives a line: its note gives no figure of its own, and does not say 'written' twice
    const figure = /\b(?:\d+|a|one|two|three|four|five|six|seven|eight|nine|ten|some|few|many) (?:hundred )?(?:years?|decades?|centur(?:y|ies)|generations?) (?:later|after|on)\b|\bwr(?:ote|itten|iting)\b/i;
    const both = FULL_EVENTS.flatMap((e) => e.sources.filter((s) => s.note && writtenWhen(s, e) && figure.test(s.note)).map((s) => `${e.id}: ${s.author}`));
    expect(both).toEqual([]);
  });
});
