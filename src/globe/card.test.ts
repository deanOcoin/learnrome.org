// what the globe's card says, on the generated world with its notes written in

import { describe, expect, it } from 'vitest';
import { World, type CompiledWorld, type WorldNotes } from './world';
import { cardFor, cardPosition, cardSaid, natureCard, stood, workCard, workInPlaceCard, type Card } from './card';
import type { LineWork, SiteWork } from '../data/works/types';
import { splitSentences } from '../lib/sentences';
import raw from '../data/world/generated/world.gen.json';
import notes from '../data/world/generated/world-notes.gen.json';

const world = new World(raw as unknown as CompiledWorld);
world.addNotes(notes as unknown as WorldNotes);

const zone = (id: string, fit?: 'full' | 'short' | 'bare') => cardFor({ kind: 'zone', id }, world, 0, fit)!;
const place = (id: string, year: number, fit?: 'full' | 'short' | 'bare') => cardFor({ kind: 'place', id }, world, year, fit)!;
const texts = (c: Card) => c.lines.map((l) => l.text);
const sentences = (s: string) => splitSentences(s).length;

describe('a zone card', () => {
  it('britannia: name, gloss, date, how and source', () => {
    const c = zone('britannia');
    expect(c.title).toBe('Britannia');
    expect(texts(c)).toEqual([
      'Great Britain',
      'Heard of by about 325 BCE',
      world.zoneById('britannia')!.how,
      'Pytheas, via Strabo, Diodorus and Pliny',
    ]);
    expect(c.lines.map((l) => l.tone)).toEqual(['dim', 'ink', 'note', 'dim']);
  });

  it('the oikoumene is known from the start, its name capitalised', () => {
    const c = zone('oikoumene-core');
    expect(c.title).toBe('The Oikoumene');
    expect(c.lines.find((l) => l.tone === 'ink')?.text).toBe('Known from the start of this story');
  });

  it('the americas: no firm report, and no source line', () => {
    const c = zone('americas');
    expect(texts(c)).toContain('No firm report of it survives from the ancient Mediterranean');
    expect(c.lines.filter((l) => l.tone === 'dim')).toHaveLength(1);
    expect(world.zoneById('americas')!.source).toBeUndefined();
  });

  it('minni: two sentences of how in full, one when short, none when bare', () => {
    const how = (c: Card) => c.lines.find((l) => l.tone === 'note')?.text;
    expect(sentences(how(zone('minni'))!)).toBe(2);
    expect(sentences(how(zone('minni', 'short'))!)).toBe(1);
    expect(how(zone('minni', 'bare'))).toBeUndefined();
  });

  it('africa: the short card cuts its sources', () => {
    const last = (c: Card) => c.lines[c.lines.length - 1].text;
    expect(last(zone('africa', 'short'))).toMatch(/; and others$/);
    expect(last(zone('africa', 'bare'))).toMatch(/; and others$/);
    expect(last(zone('africa'))).toBe(world.zoneById('africa')!.source);
  });

  it('before the notes arrive: only the name and the date', () => {
    const bare = new World(JSON.parse(JSON.stringify({ ...(raw as object), zones: (raw as unknown as CompiledWorld).zones.map((z) => ({ id: z.id, name: z.name, knownFrom: z.knownFrom, rings: z.rings })) })));
    const c = cardFor({ kind: 'zone', id: 'britannia' }, bare, 0)!;
    expect(c.title).toBe('Britannia');
    expect(texts(c)).toEqual(['Heard of by about 325 BCE']);
  });
});

describe('where a card goes', () => {
  const room = { top: 56, right: 0, bottom: 300, left: 0 };
  // host 390 by 844: the room runs from 64 to 536 down, 8 to 382 across
  it('below and right of its point when it fits', () => {
    expect(cardPosition({ x: 100, y: 100 }, 200, 120, 390, 844, room)).toEqual({ left: 116, top: 116, clear: true });
  });
  it('clamped into the width', () => {
    expect(cardPosition({ x: 300, y: 100 }, 200, 120, 390, 844, room)!.left).toBe(182);
    expect(cardPosition({ x: -40, y: 100 }, 200, 120, 390, 844, room)!.left).toBe(8);
  });
  it('above its point near the bottom of the room', () => {
    expect(cardPosition({ x: 100, y: 500 }, 200, 120, 390, 844, room)!.top).toBe(500 - 12 - 120);
  });
  it('on the side with more room when neither fits, inside the room', () => {
    const p = cardPosition({ x: 100, y: 300 }, 200, 300, 390, 844, room)!;
    expect(p.clear).toBe(false);
    expect(p.top).toBeGreaterThanOrEqual(64);
    expect(p.top + 300).toBeLessThanOrEqual(536);
  });
  it('null when taller than the room, clamped to its top when forced', () => {
    expect(cardPosition({ x: 100, y: 300 }, 200, 500, 390, 844, room)).toBeNull();
    expect(cardPosition({ x: 100, y: 300 }, 200, 500, 390, 844, room, true)!.top).toBe(64);
  });
});

describe('a place card', () => {
  const kindLine = (id: string, year = 0) => place(id, year).lines[0]?.text;
  it('says what it was and when it stood', () => {
    expect(kindLine('carthage')).toBe('A port. Stood from about 814 to 146 BCE, and again from 44 BCE.');
    expect(kindLine('veii', -400)).toBe('A city. Stood until about 396 BCE.');
    expect(kindLine('alexandria')).toBe('A city. Stood from about 331 BCE.');
    expect(kindLine('londinium', 100)).toBe('A port. Stood from about 47 to 450 CE.');
    expect(kindLine('pompeii')).toBe('A city. Stood from about 600 BCE to 79 CE.');
    expect(kindLine('corinth')).toBe('A city. Stood until about 146 BCE, and again from 44 BCE.');
    expect(kindLine('delos')).toBe('A sanctuary.');
    expect(texts(place('thermopylae', 0)).some((t) => /^A |^Stood/.test(t))).toBe(false);
  });

  it('stood: nothing for a place that stood throughout', () => {
    expect(stood(undefined)).toBe('');
    expect(stood([[-1000, null]])).toBe('');
    expect(stood([[-1200, 500]])).toBe('Stood until about 500 CE.');
    expect(stood([[-300, null]])).toBe('Stood from about 300 BCE.');
    expect(stood([[-300, -200], [460, 500]])).toBe('Stood from about 300 to 200 BCE, and again from 460 to 500 CE.');
  });

  it('beneventum: its names either side of 268 BCE, and why', () => {
    const before = place('beneventum', -280);
    expect(before.title).toBe('Maleventum');
    expect(texts(before)).toContain('Later Beneventum (268 BCE)');
    expect(texts(before)).toContain('Renamed by its Latin colonists, for luck.');
    const after = place('beneventum', 100);
    expect(after.title).toBe('Beneventum');
    expect(texts(after)).toContain('Earlier Maleventum');
    expect(texts(after)).toContain('Renamed by its Latin colonists, for luck.');
  });

  it('jerusalem in 200 CE', () => {
    const c = place('jerusalem', 200);
    expect(c.title).toBe('Aelia Capitolina');
    expect(texts(c)).toContain('Earlier Jerusalem');
    expect(texts(c)).toContain('Later Jerusalem (335 CE)');
    expect(texts(c)).toContain('Hadrian refounded it as a Roman colony, named for his own family and for Jupiter of the Capitol.');
  });

  it('the reason for a name only in full; the note whole, one sentence, or none', () => {
    expect(texts(place('beneventum', 100, 'short'))).not.toContain('Renamed by its Latin colonists, for luck.');
    const note = (c: Card) => c.lines.find((l) => l.tone === 'note')?.text;
    expect(note(place('capua', -312))).toBe(world.placeById('capua')!.note);
    expect(note(place('capua', -312, 'short'))).toBe('The great city of Campania, second only to Rome in Italy.');
    expect(note(place('capua', -312, 'bare'))).toBeUndefined();
  });

  it('never names who held a place, in any checkpoint year', () => {
    const years = [-216, -200, -145, -50, 12, 116, 118, 268, 280, 380, 476, 540];
    const holder = /^(Held|Ruled|Under )|^In -?\d|^In \d+ (BCE|CE)/;
    for (const y of years)
      for (const pl of world.data.places)
        for (const fit of ['full', 'short', 'bare'] as const) {
          const c = place(pl.id, y, fit);
          // the authored notes are the place's own story and may well start "In 2003 ..." (pnubs)
          // or "Under Roman protection ..." (the reason Dyrrhachium's name changed); the lines
          // the card makes for itself are the ones that must never name a holder
          const authored = new Set(pl.names.map((n) => (n.note ? n.note.charAt(0).toUpperCase() + n.note.slice(1) : '')).map((s) => s.replace(/([^.!?])$/, '$1.')));
          for (const t of c.lines.filter((l) => l.tone !== 'note' && !authored.has(l.text)).map((l) => l.text)) expect(holder.test(t), `${pl.id} ${y}: ${t}`).toBe(false);
        }
  });

  it('is said as one run of sentences', () => {
    expect(cardSaid(place('capua', -312))).toMatch(/^On the globe: Capua\. A city\. Stood from about 900 BCE\. Today Santa Maria Capua Vetere, Italy\. /);
    expect(cardSaid(zone('britannia'))).toMatch(/^On the globe: Britannia\. Great Britain\. Heard of by about 325 BCE\. /);
  });

  it('an unknown id gives null', () => {
    expect(cardFor({ kind: 'place', id: 'atlantis' }, world, 0)).toBeNull();
    expect(cardFor({ kind: 'zone', id: 'atlantis' }, world, 0)).toBeNull();
  });
});

describe('a card for something built, or for the land itself', () => {
  const base = { rank: 1 as const, sources: ['Livy 9.29'] };
  const appia: LineWork = {
    ...base,
    id: 'via-appia',
    kind: 'road',
    name: 'Via Appia',
    rome: true,
    by: 'the censor Appius Claudius Caecus',
    course: 'Rome to Brundisium',
    km: 540,
    note: 'The first of the great roads. Soldiers called it the queen of the long roads.',
    stretches: [
      { from: -312, path: [[12.48, 41.89], [14.25, 41.08]] },
      { from: -264, path: [[14.25, 41.08], [17.94, 40.64]] },
    ],
  };
  const says = (c: Card) => c.lines.map((l) => l.text);

  it('says what a road is, who began it and how far it ran, in km and in Roman miles', () => {
    const c = workCard(appia);
    expect(c.title).toBe('Via Appia');
    expect(says(c)).toEqual([
      'A road, Rome to Brundisium.',
      'Begun in 312 BCE by the censor Appius Claudius Caecus, and carried on in stages to 264 BCE.',
      '540 km, about 360 Roman miles',
      'The first of the great roads. Soldiers called it the queen of the long roads.',
    ]);
    // less room, less note; none at all at the barest
    expect(says(workCard(appia, 'short')).at(-1)).toBe('The first of the great roads.');
    expect(says(workCard(appia, 'bare'))).toHaveLength(3);
    // by the years, whatever order the stretches are written in; a year or two is one building
    expect(says(workCard({ ...appia, stretches: [...appia.stretches].reverse() }))[1]).toBe('Begun in 312 BCE by the censor Appius Claudius Caecus, and carried on in stages to 264 BCE.');
    expect(says(workCard({ ...appia, stretches: [{ ...appia.stretches[0], from: 46 }, { ...appia.stretches[1], from: 47 }] }))[1]).toBe('Built in 46 CE by the censor Appius Claudius Caecus.');
    // Roman miles no finer than the km they come from, and a course that opens with 'The' inside the sentence
    expect(says(workCard({ ...appia, km: 1500, course: 'The Pyrenees to Gades' }))).toEqual(expect.arrayContaining(['A road, the Pyrenees to Gades.', '1,500 km, about 1,000 Roman miles']));
    expect(says(workCard({ ...appia, km: 61 }))[2]).toBe('61 km, about 40 Roman miles');
  });

  it('says a wall was given up, a route was never built, and an uncertain date is about', () => {
    const wall: LineWork = { ...base, id: 'antonine-wall', kind: 'wall', name: 'The Antonine Wall', rome: true, by: 'the governor Lollius Urbicus', course: 'the Forth to the Clyde', note: 'A turf wall on a stone base.', approx: true, stretches: [{ from: 142, to: 162, path: [[-3.6, 56.0], [-4.5, 55.9]] }] };
    expect(says(workCard(wall, 'bare'))).toEqual(['A frontier wall, the Forth to the Clyde.', 'Built about 142 CE by the governor Lollius Urbicus. Given up about 162 CE.']);
    const silk: LineWork = { ...base, id: 'silk-road', kind: 'route', name: 'The Silk Road', course: "Chang'an to Antioch", km: 7000, approx: true, note: 'A modern name for many caravan tracks.', stretches: [{ from: -120, path: [[108.9, 34.3], [36.16, 36.2]] }] };
    expect(says(workCard(silk, 'bare'))).toEqual(["A trade route, Chang'an to Antioch.", 'In use from about 120 BCE.', '7,000 km']);
    expect(says(workCard({ ...silk, sea: true }, 'bare'))[0]).toBe("A trade route by sea, Chang'an to Antioch.");
    // one leg of a route ending is not the route ending; every leg ended, it says when the last did
    const legs = (ends: (number | undefined)[]) => ({ ...silk, stretches: ends.map((to, i) => ({ from: -120 + i * 100, to, path: silk.stretches[0].path })) });
    expect(says(workCard(legs([undefined, 273]), 'bare'))[1]).toBe('In use from about 120 BCE.');
    expect(says(workCard(legs([250, 273]), 'bare'))[1]).toBe('In use from about 120 BCE until about 273 CE.');
    // and of a wall built in stages, only when all of it was given up
    expect(says(workCard({ ...wall, stretches: [wall.stretches[0], { from: 160, path: wall.stretches[0].path }] }, 'bare'))[1]).toBe('Begun about 142 CE by the governor Lollius Urbicus, and carried on in stages to about 160 CE.');
    expect(says(workCard({ ...wall, approx: false }, 'bare'))[1]).toBe('Built in 142 CE by the governor Lollius Urbicus. Given up in 162 CE.');
    // an end less sure than the beginning, and a stage with its own 'about'
    expect(says(workCard({ ...wall, approx: false, toApprox: true }, 'bare'))[1]).toBe('Built in 142 CE by the governor Lollius Urbicus. Given up about 162 CE.');
    expect(says(workCard({ ...appia, stretches: [appia.stretches[0], { ...appia.stretches[1], approx: true }] }))[1]).toBe('Begun in 312 BCE by the censor Appius Claudius Caecus, and carried on in stages to about 264 BCE.');
    // a road is not given up: it was kept up until the power that kept it fell. and one never finished was begun
    const royal: LineWork = { ...base, id: 'royal-road', kind: 'road', name: 'The Royal Road', by: 'Darius I of Persia', course: 'Sardis to Susa', approx: true, note: 'Ninety days for a man on foot.', stretches: [{ from: -500, to: -330, path: [[28, 38.5], [48.3, 32.2]] }] };
    expect(says(workCard(royal, 'bare'))[1]).toBe('Built about 500 BCE by Darius I of Persia. Kept up until about 330 BCE.');
    expect(says(workCard({ ...royal, made: 'Begun', stretches: [{ from: -212, path: royal.stretches[0].path }], approx: false }, 'bare'))[1]).toBe('Begun in 212 BCE by Darius I of Persia.');
    // a line that is neither road, route nor wall in the plain sense says what it is
    expect(says(workCard({ ...silk, sea: true, what: 'A sea crossing', course: 'Brundisium to Dyrrhachium' }, 'bare'))[0]).toBe('A sea crossing, Brundisium to Dyrrhachium.');
  });

  it('says what a single work was, who built it and what became of it', () => {
    const colossus: SiteWork = { ...base, id: 'colossus', kind: 'site', name: 'The Colossus', what: 'A bronze statue of the sun god', at: [28.23, 36.45], from: -280, to: -226, approx: true, by: 'Chares of Lindos', end: 'An earthquake brought it down.', note: 'It stood at the harbor for 54 years.' };
    expect(says(workCard(colossus))).toEqual(['A bronze statue of the sun god, built about 280 BCE by Chares of Lindos.', 'Lasted until about 226 BCE. An earthquake brought it down.', 'It stood at the harbor for 54 years.']);
    // gone in the year it was made: what became of it says so, with no 'Lasted until' the same year
    expect(says(workCard({ ...colossus, to: -280 }))[1]).toBe('An earthquake brought it down.');
    // a year that is known takes 'in'; an end can be surer than a beginning; and not everything was built
    expect(says(workCard({ ...colossus, approx: false }))[0]).toBe('A bronze statue of the sun god, built in 280 BCE by Chares of Lindos.');
    expect(says(workCard({ ...colossus, toApprox: false }))[1]).toBe('Lasted until 226 BCE. An earthquake brought it down.');
    expect(says(workCard({ ...colossus, made: 'made' }))[0]).toBe('A bronze statue of the sun god, made about 280 BCE by Chares of Lindos.');
    expect(says(workCard({ ...colossus, approx: false, by: undefined, what: 'The silver mines of Athens', made: 'worked from' }))[0]).toBe('The silver mines of Athens, worked from 280 BCE.');
  });

  it('names the works standing in a city on the city’s own card, at every size of card', () => {
    const pharos: SiteWork = { ...base, id: 'pharos', kind: 'site', name: 'The Pharos', what: 'A lighthouse', at: [29.885, 31.214], in: 'alexandria', from: -280, approx: true, note: 'More than a hundred meters of stone with a fire at the top.' };
    const library: SiteWork = { ...base, id: 'library', kind: 'site', name: 'The Library', what: 'A library', at: [29.9, 31.2], in: 'alexandria', from: -285, approx: true, rank: 2, note: 'Every ship that put in had its books copied.' };
    const full = cardFor({ kind: 'place', id: 'alexandria' }, world, -200, 'full', [pharos, library])!;
    expect(says(full).slice(-3)).toEqual(['The Pharos: a lighthouse, from about 280 BCE.', 'The Library: a library, from about 285 BCE.', 'Press Alexandria again to read about each.']);
    for (const fit of ['short', 'bare'] as const) expect(says(cardFor({ kind: 'place', id: 'alexandria' }, world, -200, fit, [pharos, library])!).at(-1)).toBe('Standing here: the Pharos and the Library. Press again for each.');
    // and a city with none says nothing more than it did
    expect(says(cardFor({ kind: 'place', id: 'alexandria' }, world, -200)!).some((t) => /^Here|^Press/.test(t))).toBe(false);
    // one work is 'it'; a name keeps its own capital where it has no article to lose; past three, the
    // whole card names the rest and a shorter one counts them
    const bridge: SiteWork = { ...pharos, id: 'bridge', name: "Trajan's Bridge", what: 'A bridge over the Danube' };
    expect(says(cardFor({ kind: 'place', id: 'alexandria' }, world, -200, 'full', [bridge])!).slice(-2)).toEqual(["Trajan's Bridge: a bridge over the Danube, from about 280 BCE.", 'Press Alexandria again to read more.']);
    expect(says(cardFor({ kind: 'place', id: 'alexandria' }, world, -200, 'bare', [bridge])!).at(-1)).toBe("Standing here: Trajan's Bridge. Press again to read more.");
    const five = [pharos, library, bridge, { ...pharos, id: 'd', name: 'The Museum' }, { ...pharos, id: 'e', name: 'The Heptastadion' }];
    expect(says(cardFor({ kind: 'place', id: 'alexandria' }, world, -200, 'full', five)!).at(-1)).toBe('Also the Museum and the Heptastadion. Press Alexandria again to read about each.');
    expect(says(cardFor({ kind: 'place', id: 'alexandria' }, world, -200, 'short', five)!).at(-1)).toBe("Standing here: the Pharos, the Library and Trajan's Bridge, and 2 others. Press again for each.");
    expect(says(cardFor({ kind: 'place', id: 'alexandria' }, world, -200, 'full', five.slice(0, 4))!).at(-1)).toBe('Also the Museum. Press Alexandria again to read about each.');
  });

  it('gives each work standing in a city a card of its own, with its place among them and what the next press brings', () => {
    const pharos: SiteWork = { ...base, id: 'pharos', kind: 'site', name: 'The Pharos', what: 'A lighthouse', at: [29.885, 31.214], in: 'alexandria', from: -280, approx: true, note: 'More than a hundred meters of stone.' };
    const library: SiteWork = { ...pharos, id: 'library', name: 'The Library', what: 'A library', from: -285, note: 'Every ship that put in had its books copied.' };
    const first = workInPlaceCard([pharos, library], 0, 'Alexandria');
    expect(first.title).toBe('The Pharos');
    expect(says(first)).toEqual(['A lighthouse, built about 280 BCE.', 'More than a hundred meters of stone.', '1 of 2 in Alexandria. Press again for the Library.']);
    expect(says(workInPlaceCard([pharos, library], 1, 'Alexandria')).at(-1)).toBe('2 of 2 in Alexandria. Press again for Alexandria.');
    expect(says(workInPlaceCard([pharos], 0, 'Alexandria')).at(-1)).toBe('In Alexandria. Press again for Alexandria.');
  });

  it('gives a river or a sea its name of today', () => {
    expect(natureCard({ id: 'rhenus', name: 'Rhenus', today: 'the Rhine', label: [7.6, 50.4], rank: 1, note: 'Rome’s frontier for four centuries.', source: ['Rhine'] })).toEqual({ title: 'Rhenus', lines: [{ text: 'A river, today the Rhine.', tone: 'dim' }, { text: 'Rome’s frontier for four centuries.', tone: 'note' }] });
    const sea = { id: 'mare-hadriaticum', kind: 'sea' as const, name: 'Mare Hadriaticum', today: 'the Adriatic Sea', at: [15.6, 42.9] as [number, number], rank: 2 as const, note: 'The sea east of Italy.' };
    expect(natureCard(sea, 'bare').lines).toEqual([{ text: 'A sea, today the Adriatic Sea.', tone: 'dim' }]);
    // a name that never changed is not said twice, and a gulf is not called a sea
    expect(natureCard({ id: 'tigris', name: 'Tigris', today: 'the Tigris', label: [44, 34], rank: 1, note: 'A river of Mesopotamia.', source: ['Tigris'] }, 'bare').lines).toEqual([{ text: 'A river.', tone: 'dim' }]);
    expect(natureCard({ ...sea, name: 'Sinus Persicus', today: 'the Persian Gulf', word: 'A gulf' }, 'bare').lines[0].text).toBe('A gulf, today the Persian Gulf.');
  });
});
