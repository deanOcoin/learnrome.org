import { describe, expect, it } from 'vitest';
import { FULL_EVENTS } from './events/full';
import { DATED_WORKS, WROTE, writtenWhen } from './witnesses';

describe('when the ancient writers wrote', () => {
  it('names only writers and works the corpus cites, as it cites them', () => {
    const sources = FULL_EVENTS.flatMap((e) => e.sources);
    const cited = new Set(sources.map((s) => s.author));
    expect(Object.keys(WROTE).filter((a) => !cited.has(a))).toEqual([]);
    expect(DATED_WORKS.filter((w) => !sources.some((s) => `${s.author}, ${s.work}`.startsWith(w)))).toEqual([]);
  });

  it('gives each a span of years in order', () => {
    for (const [author, [from, to]] of Object.entries(WROTE)) expect(from, author).toBeLessThanOrEqual(to);
  });

  it('says nothing of a modern historian', () => {
    expect(writtenWhen({ author: 'Mary Beard', work: 'SPQR' }, -216)).toBe('');
  });

  it('places the sources of a few entries', () => {
    expect(writtenWhen({ author: 'Polybius', work: 'Histories 3' }, -216)).toBe('about 70 years later');
    expect(writtenWhen({ author: 'Arrian', work: 'Anabasis of Alexander 1' }, -336, -323)).toBe('about 450 years later');
    expect(writtenWhen({ author: 'Historia Augusta', work: 'Life of Hadrian' }, 117, 138)).toBe('about 250 years later');
    expect(writtenWhen({ author: 'Ammianus Marcellinus', work: 'Res Gestae' }, 378)).toBe('about 10 years later');
    expect(writtenWhen({ author: 'Codex Theodosianus', work: 'Book 16.1.2 (Cunctos populos)' }, 380)).toBe('at the time');
  });

  it('dates a work apart from its author where the two are years apart', () => {
    // the vision before the Milvian Bridge, as the Life of Constantine tells it, and as Lactantius did
    expect(writtenWhen({ author: 'Eusebius', work: 'Life of Constantine' }, 312)).toBe('about 25 years later');
    expect(writtenWhen({ author: 'Lactantius', work: 'On the Deaths of the Persecutors' }, 312)).toBe('within a decade');
    expect(writtenWhen({ author: 'Cicero', work: 'Tusculan Disputations 5.64–66' }, -75)).toBe('about 30 years later');
    expect(writtenWhen({ author: 'Cicero', work: 'Against Catiline' }, -63)).toBe('at the time');
  });
});
