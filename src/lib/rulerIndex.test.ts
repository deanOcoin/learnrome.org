// which story the reading and a power's panel offer: only a featured ruler's whose story is written,
// the one reigning in the year on screen where several could be, the nearest in time for a power

import { describe, expect, it } from 'vitest';
import { ROSTER } from '../rulers/roster';
import { TOLD, offersOf, reignsOf, ruledIn, storyIndexOf } from '../rulers/offers';
import { OFFERS } from '../rulers/offers.gen';
import { ERA_STORIES, STORY_EVENTS } from './storyEvents.gen';
import { STYLE_IDS } from '../stage/styles';
import { ERAS } from '../types';
import { hasStory } from '../rulers/stories';
import { buildRulerIndex } from './rulerIndex';
import { EVENTS } from '../data/events';
import { storyMinutes } from './rulers';

const ALL = () => true;

describe('the rulers’ index', () => {
  it('knows every ruler, and plays only a featured one whose story is written', () => {
    const ix = buildRulerIndex(ROSTER, (id) => id === 'trajan');
    for (const r of ROSTER) expect(ix.known(r.id), r.id).toBe(true);
    expect(ix.known('napoleon')).toBe(false);
    expect(ix.known('constructor')).toBe(false);
    expect(ix.playable('trajan')).toBe(true);
    expect(ix.playable('hadrian')).toBe(false);
    // a grey ruler never plays, written or not
    const grey = ROSTER.find((r) => r.tier === 'grey')!;
    expect(buildRulerIndex(ROSTER, ALL).playable(grey.id)).toBe(false);
  });

  it('offers a story for an event among a featured ruler’s events, and for no other', () => {
    const ix = buildRulerIndex(ROSTER, ALL);
    const trajan = ROSTER.find((r) => r.id === 'trajan')!;
    for (const id of trajan.events) {
      const e = EVENTS.find((x) => x.id === id);
      expect(e, id).toBeDefined();
      const o = ix.forEvent(id, e!.year);
      expect(o, id).not.toBeNull();
    }
    expect(ix.forEvent('dacian-wars-101ce', 101)).toEqual({ id: 'trajan', name: 'Trajan', minutes: 5, look: 'relief', told: 'carved in marble relief', from: 98, to: 117 });
    expect(ix.forEvent('no-such-event', 101)).toBeNull();
    // nothing written, nothing offered
    expect(buildRulerIndex(ROSTER, () => false).forEvent('dacian-wars-101ce', 101)).toBeNull();
  });

  it('offers the ruler reigning that year when an event is in two rulers’ stories', () => {
    const ix = buildRulerIndex(ROSTER, ALL);
    const shared = new Map<string, string[]>();
    for (const r of ROSTER) if (r.tier === 'featured') for (const e of r.events) shared.set(e, [...(shared.get(e) ?? []), r.id]);
    for (const [eventId, ids] of shared) {
      if (ids.length < 2) continue;
      const e = EVENTS.find((x) => x.id === eventId);
      if (!e) continue;
      const reigning = ids.map((id) => ROSTER.find((r) => r.id === id)!).filter((r) => e.year >= r.from && e.year <= r.to);
      const o = ix.forEvent(eventId, e.year)!;
      if (reigning.length) expect(reigning.map((r) => r.id), eventId).toContain(o.id);
      else expect(o.id, eventId).toBe(ids[0]);
    }
  });

  it('offers Macedon’s, Epirus’s and the Ptolemies’ rulers on their powers’ panels', () => {
    const ix = buildRulerIndex(ROSTER, ALL);
    expect(ix.forPolity('argead-macedon', -330)?.id).toBe('alexander');
    expect(ix.forPolity('argead-macedon', -340)?.id).toBe('philip-ii');
    // outside every reign, the nearest in time: before Philip, Philip; after Alexander, Alexander
    expect(ix.forPolity('argead-macedon', -500)?.id).toBe('philip-ii');
    expect(ix.forPolity('epirus', -280)?.id).toBe('pyrrhus');
    expect(ix.forPolity('ptolemaic', -200)?.id).toBe('cleopatra');
    expect(ix.forPolity('seleucid', -200)).toBeNull();
    expect(ix.forPolity('nowhere', 0)).toBeNull();
    expect(buildRulerIndex(ROSTER, () => false).forPolity('epirus', -280)).toBeNull();
  });

  it('says a story’s length the way the reading does', () => {
    expect(storyMinutes(4)).toBe('4 min');
    expect(storyMinutes(3.5)).toBe('3.5 min');
    expect(storyMinutes(10)).toBe('10 min');
  });

  it('has the reading’s small index in step with the roster and the stories written', () => {
    // the reading loads src/rulers/offers.gen.ts instead of the roster. when this fails the roster
    // or the stories changed since it was written: run npm run build:rulers (node
    // scripts/build-ruler-index.mjs) and keep the file it writes
    expect(OFFERS, 'src/rulers/offers.gen.ts is out of date: run npm run build:rulers').toEqual(offersOf(ROSTER, hasStory));
  });

  it('knows at first paint which events offer a story, so the reading keeps the card’s room', () => {
    // src/lib/storyEvents.gen.ts is written with offers.gen.ts: npm run build:rulers
    expect(Object.fromEntries(STORY_EVENTS), 'src/lib/storyEvents.gen.ts is out of date: run npm run build:rulers').toEqual(OFFERS.events);
    const small = storyIndexOf(OFFERS);
    for (const e of EVENTS) {
      const o = small.forEvent(e.id, e.year);
      expect(STORY_EVENTS.has(e.id), e.id).toBe(o !== null);
      if (o) expect(STORY_EVENTS.get(e.id), e.id).toContain(o.id);
    }
    // and each era's row of stories, as the index would give it
    for (const era of ERAS) {
      const want = small.within(era.start, era.end).map((o) => [o.id, o.name, o.minutes]);
      expect(ERA_STORIES[era.id] ?? [], era.id).toEqual(want);
    }
  });

  it('says how every look is told, in a few plain words', () => {
    for (const s of STYLE_IDS) {
      const t = TOLD[s];
      // the app's own apostrophe is the curly one (’), never the straight
      expect(t, s).toMatch(/^[a-z][A-Za-z ,’-]+[a-z]$/);
      expect(t.length, s).toBeLessThanOrEqual(42);
    }
    for (const r of ROSTER) if (r.story) expect(OFFERS.stories[r.id]?.[4] ?? r.story.style, r.id).toBe(r.story.style);
  });

  it('lists each era’s stories at its opening: the reigns that run into it, not those that only touch it', () => {
    const ix = storyIndexOf(OFFERS);
    const era = (id: string) => ERAS.find((e) => e.id === id)!;
    const names = (id: string) => ix.within(era(id).start, era(id).end).map((o) => o.id);
    // Caesar's reign ends in 44 as the Triumviral begins; Augustus's begins in 27 as it ends
    expect(names('triumviral')).toEqual(['cleopatra']);
    expect(names('late-republic')).toEqual(['sulla', 'cleopatra', 'julius-caesar']);
    expect(names('principate')[0]).toBe('augustus');
    expect(names('principate')).toContain('marcus-aurelius');
    expect(names('crisis')).not.toContain('marcus-aurelius');
    expect(names('crisis')[0]).toBe('commodus');
    expect(names('collapse')).toContain('romulus-augustulus');
    expect(names('epilogue')).toEqual(['justinian-i', 'constantine-xi']);
    // every story has an era, and every era but the Middle Republic has a story
    const all = new Set(ERAS.flatMap((e) => names(e.id)));
    expect([...all].sort()).toEqual(Object.keys(OFFERS.stories).sort());
    for (const e of ERAS) if (e.id !== 'middle-republic') expect(names(e.id).length, e.id).toBeGreaterThan(0);
  });

  it('gives each story its events, for the timeline’s coin', () => {
    const ix = storyIndexOf(OFFERS);
    expect(ix.eventsOf('trajan')).toEqual(['nerva-trajan-96ce', 'dacian-wars-101ce', 'trajan-parthia-114ce']);
    for (const id of Object.keys(OFFERS.stories)) for (const e of ix.eventsOf(id)) expect(OFFERS.events[e], `${id} ${e}`).toContain(id);
    expect(ix.eventsOf('napoleon')).toEqual([]);
    expect(ix.eventsOf('__proto__')).toEqual([]);
  });

  it('answers the reading as the roster’s own index does, for every event and every power', () => {
    const small = storyIndexOf(offersOf(ROSTER, () => true));
    const whole = buildRulerIndex(ROSTER, () => true);
    for (const e of EVENTS) expect(small.forEvent(e.id, e.year), e.id).toEqual(whole.forEvent(e.id, e.year));
    const powers = [...new Set(ROSTER.map((r) => r.polity).filter((p): p is string => !!p)), 'nowhere'];
    for (const p of powers) for (const y of [-600, -350, -330, -280, -200, -40, 0, 300]) expect(small.forPolity(p, y), `${p} ${y}`).toEqual(whole.forPolity(p, y));
    for (const r of ROSTER) {
      expect(small.known(r.id), r.id).toBe(true);
      expect(small.playable(r.id), r.id).toBe(whole.playable(r.id));
    }
    for (const id of ['napoleon', 'constructor', '__proto__', 'toString']) {
      expect(small.known(id), id).toBe(false);
      expect(small.playable(id), id).toBe(false);
      expect(small.forEvent(id, 0), id).toBeNull();
      expect(small.forPolity(id, 0), id).toBeNull();
    }
  });

  // the line under the era's name. each of these was read against the roster's own first and last
  // years (src/rulers/roster.ts), not against memory: a year is all the line knows, so a year in
  // which one reign ends and the next begins names both, in order
  const WHO: readonly (readonly [year: number, line: string | null])[] = [
    [-800, null], // before the tradition's first king
    [-753, 'Romulus, king by tradition'],
    [-700, 'Numa, king by tradition'], // 715 to 673
    [-673, 'Numa, then Tullus Hostilius, kings by tradition'],
    [-510, 'Tarquin the Proud, king by tradition'],
    [-509, 'Tarquin the Proud, king by tradition, then the Republic'],
    [-508, 'The Republic'],
    [-300, 'The Republic'], // Pyrrhus is king of Epirus from 306: never Rome's
    [-330, 'The Republic'], // Alexander
    [-83, 'The Republic'],
    [-82, 'Sulla, dictator'],
    [-79, 'Sulla, dictator'],
    [-78, 'The Republic'],
    [-50, 'The Republic'], // Cleopatra is queen of Egypt from 51
    [-49, 'Julius Caesar, dictator'],
    [-45, 'Julius Caesar, dictator'],
    [-44, 'Julius Caesar, dictator'],
    [-43, null], // the triumvirs are not in the roster, and these years are not called the Republic
    [-31, null],
    [-27, 'Augustus, emperor'],
    [14, 'Augustus, then Tiberius'],
    [41, 'Caligula, then Claudius'],
    [69, 'Galba, Otho, Vitellius and Vespasian'],
    [79, 'Vespasian, then Titus'],
    [80, 'Titus, emperor'],
    [117, 'Trajan, then Hadrian'],
    [161, 'Antoninus Pius, Marcus Aurelius and Lucius Verus'],
    [165, 'Marcus Aurelius and Lucius Verus'],
    [193, 'Pertinax, Didius Julianus and Septimius Severus'], // Commodus's last year is 192
    [238, 'Maximinus Thrax, Gordian I and others'], // six: Gordian II and Balbinus come from their colleagues' entries
    [260, 'Valerian and Gallienus'],
    [285, 'Carinus and Diocletian'],
    [293, 'Diocletian and Maximian'], // the Caesars of 293 enter the roster as emperors in 305
    [300, 'Diocletian and Maximian'],
    [305, 'Diocletian, Maximian, Constantius I and Galerius'],
    [306, 'Maximian, Constantius I and others'], // six: Galerius, Constantine, Severus II, Maxentius too. past four, no names and no count
    [324, 'Constantine and Licinius'],
    [330, 'Constantine, emperor'],
    [337, 'Constantine, Constantine II, Constans and Constantius II'],
    [378, 'Valens, Gratian and Valentinian II'], // before the division the roster's order stands, and Valens is the senior
    // from 395 the western court is named first
    [395, 'Theodosius I, Honorius and Arcadius'],
    [400, 'Honorius and Arcadius'],
    [410, 'Honorius and Theodosius II'],
    [455, 'Valentinian III, Petronius Maximus, Avitus and Marcian'], // Marcian, in the East, last
    [466, 'Leo I, emperor in the East'], // no emperor in the West between Libius Severus and Anthemius
    [474, 'Glycerius, Julius Nepos and others'], // Leo I, Leo II (in Zeno's entry) and Zeno too
    [476, 'Julius Nepos, Romulus Augustulus, Zeno and Basiliscus'], // Nepos is the western emperor in law until 480
    [480, 'Julius Nepos and Zeno'],
    [500, null],
    [527, 'Justinian, emperor in the East'],
    [565, 'Justinian, emperor in the East'],
    [1000, null],
    [1449, 'Constantine XI, emperor in the East'],
    [1453, 'Constantine XI, emperor in the East'],
  ];

  it('says who ruled Rome in a year, in the roster’s words', () => {
    const ix = storyIndexOf(OFFERS);
    for (const [year, line] of WHO) expect(ix.ruledIn(year)?.text ?? null, String(year)).toBe(line);
    // the roster's own index gives the same answer
    const whole = buildRulerIndex(ROSTER, ALL);
    for (const [year] of WHO) expect(whole.ruledIn(year), String(year)).toEqual(ix.ruledIn(year));
  });

  it('lists only Rome’s own rulers in the table of reigns: never the roster’s Greeks', () => {
    const reigns = reignsOf(ROSTER);
    expect(OFFERS.reigns).toEqual(reigns);
    const ids = new Set(reigns.map((r) => r[0]));
    for (const id of ['philip-ii', 'alexander', 'pyrrhus', 'cleopatra']) expect(ids.has(id), id).toBe(false);
    // everyone left out is filed under the Greeks, and everyone filed elsewhere is in
    for (const r of ROSTER) expect(ids.has(r.id), r.id).toBe(r.era !== 'greeks');
    // a ruler of another realm carries its polity; none of Rome's does
    for (const r of ROSTER) if (r.polity) expect(ids.has(r.id), r.id).toBe(false);
    const expected = ROSTER.filter((r) => r.era !== 'greeks').flatMap((r) => [
      [r.id, r.name, r.role, r.from, r.to, !!r.legend],
      ...(r.lineYears ?? []).map(([name, from, to]) => [r.id, name, r.role, from, to, false]),
    ]);
    expect(reigns.map(([id, name, role, from, to, legend]) => [id, name, role, from, to, !!legend])).toEqual(expected);
  });

  it('never says something the roster does not, for any event of the corpus or any year', () => {
    const ix = storyIndexOf(OFFERS);
    const years = new Set(EVENTS.map((e) => e.year));
    for (let y = -1000; y <= 1453; y++) if (y !== 0) years.add(y);
    for (const year of years) {
      // the roster's order, and from the division of 395 an emperor in the East after any other
      const eastLast = (r: (typeof ROSTER)[number]) => (year >= 395 && /in the East$/.test(r.role) ? 1 : 0);
      const rows = ROSTER.filter((r) => r.era !== 'greeks').flatMap((r) => [r, ...(r.lineYears ?? []).map(([name, from, to]) => ({ ...r, name, from, to, legend: undefined }))]);
      const reigning = rows.filter((r) => year >= r.from && year <= r.to).sort((a, b) => eastLast(a) - eastLast(b));
      const said = ix.ruledIn(year);
      if (!reigning.length) {
        // no one man: the Republic in its own years, and otherwise no line at all
        expect(said?.text ?? null, String(year)).toBe(year >= -509 && year <= -44 ? 'The Republic' : null);
        continue;
      }
      expect(said, String(year)).not.toBeNull();
      const named = said!.parts.filter((p) => p.id);
      // up to four, every one in that order by the roster's name, so no entry's own ruler is
      // left out; past four the first two and 'others', never a number
      const shown = reigning.length <= 4 ? reigning : reigning.slice(0, 2);
      expect(named.map((p) => p.id), String(year)).toEqual(shown.map((r) => r.id));
      expect(named.map((p) => p.text), String(year)).toEqual(shown.map((r) => r.name));
      expect(/ and others$/.test(said!.text), String(year)).toBe(reigning.length > 4);
      expect(/\d+ more/.test(said!.text), String(year)).toBe(false);
      // the kings' dates are the tradition's, and only theirs
      expect(/by tradition/.test(said!.text), String(year)).toBe(reigning.some((r) => r.legend));
      // a role is said only of one ruler, and as the roster says it
      if (reigning.length === 1) expect(said!.text.startsWith(`${reigning[0].name}, ${reigning[0].role}`), String(year)).toBe(true);
      // 'then' only where the first reign ends in the year the second begins
      if (/, then (?!the Republic)/.test(said!.text)) expect([reigning[0].to, reigning[1].from], String(year)).toEqual([year, year]);
      expect(said!.text, String(year)).toBe(said!.parts.map((p) => p.text).join(''));
      expect(said!.text, String(year)).not.toMatch(/Philip II|Alexander the Great|Pyrrhus|Cleopatra/);
    }
    expect(ruledIn([], -300)?.text).toBe('The Republic');
    expect(ruledIn([], 100)).toBeNull();
  });

  it('keeps the reading’s index small: a few kilobytes, not the roster', async () => {
    const [fs, url] = ['node:fs', 'node:url'];
    const { readFileSync } = (await import(/* @vite-ignore */ fs)) as { readFileSync: (p: string, enc: 'utf8') => string };
    const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
    const text = readFileSync(fileURLToPath(new URL('../rulers/offers.gen.ts', import.meta.url)), 'utf8');
    // every story written (34 or so) with its events and powers, and the table of reigns (91 lines,
    // about 5 KB), stays under this
    expect(text.length).toBeLessThan(16_000);
    expect(text).not.toMatch(/^import (?!type )/m);
  });
});
