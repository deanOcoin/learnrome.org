// the time lens's data: which state an entry opens on and why, what differs inside the circle,
// the line under it, the entries in between and the honesty notes. with the real corpus, regions,
// world and works, as the globe has them once it is up

import { describe, expect, it } from 'vitest';
import regions from '../data/regions.json';
import raw from '../data/world/generated/world.gen.json';
import { World, type CompiledWorld } from '../globe/world';
import { WORKS } from '../data/works';
import { EVENTS, eventIndexById } from '../data/events';
import { LENS_PAIRS } from '../data/lensPairs';
import { regionName } from '../data/regionNames';
import { importProse, PROSE_ERAS } from '../data/events/generated/prose-index.gen';
import type { Source } from '../types';
import { eventPlace } from './eventPlace';
import { changedHere, lastChangeHere, lensBetween, lensCaveats, lensDefault, lensDiff, lensLine, lensState, pairLens, stateInYear, type RegionShapes } from './lens';
import lensSource from './lens.ts?raw';
import pairsSource from '../data/lensPairs.ts?raw';
import { buildControlTimeline } from './resolveControl';
import { LAST_CHANGE_HERE } from './lastChange.gen';

const world = new World(raw as unknown as CompiledWorld);
// the tests run in node, but the app's types know no node: as glossary.test.ts does
const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
const writeFile = async (url: URL, text: string) => {
  const fs = 'node:fs';
  const { writeFileSync } = (await import(/* @vite-ignore */ fs)) as { writeFileSync: (path: URL, text: string) => void };
  writeFileSync(url, text);
};
const deps = { regions: regions as unknown as RegionShapes, world, works: WORKS };

function at(id: string): number {
  const i = eventIndexById(id);
  if (i < 0) throw new Error(`no entry ${id}`);
  return i;
}

describe('lensDefault', () => {
  it('opens an authored pair first: Dacia in 100 CE under the Dacian wars', () => {
    const c = lensDefault(at('dacian-wars-101ce'), deps)!;
    expect(c.rule).toBe('authored');
    expect(c).toMatchObject(stateInYear(100));
    expect(EVENTS[c.index].year).toBeLessThanOrEqual(100);
    expect(c.line).toMatch(/^Inside, 100 CE/);
  });

  it('shows the year after a destruction, since the map still draws a city in the year it fell', () => {
    const i = at('carthage-corinth-146bce');
    const c = lensDefault(i, deps)!;
    expect(c.rule).toBe('destroyed');
    expect(c.year).toBe(-145);
    const d = lensDiff(i, c, c.center, c.radiusKm, deps);
    expect(d.places.find((p) => p.id === 'carthage')).toMatchObject({ screen: 'Carthage', lens: null });
    expect(d.works.find((w) => w.id === 'cothon')?.side).toBe('screen');
    expect(lensBetween(i, c, c.center, c.radiusKm, deps)).toEqual(['carthage-corinth-146bce']);
    // the Long Walls stand in 86 BCE on the map, and not in 85
    expect(lensDefault(at('sulla-athens-86bce'), deps)).toMatchObject({ rule: 'destroyed', year: -85 });
    // the Second Temple stands in 70 CE on the map, and not in 71: Jerusalem's own pair keeps that year
    expect(lensDefault(at('jerusalem-70ce'), deps)).toMatchObject({ rule: 'authored', year: 71 });
  });

  it('shows the state just before an entry that changes the ground in the circle', () => {
    const i = at('cannae-216bce');
    expect(lensDefault(i, deps)).toMatchObject({ rule: 'own-change', index: i - 1, year: EVENTS[i - 1].year });
  });

  it('where the state before falls in the entry’s own year, the year before as it ended: never 58 against 58 BCE', () => {
    const i = at('gallic-wars-58bce');
    const c = lensDefault(i, deps)!;
    expect(c).toMatchObject({ rule: 'own-change', ...stateInYear(-59) });
    expect(EVENTS[c.index].year).toBeLessThan(-58);
    // no entry's lens opens on its own year
    for (let k = 0; k < EVENTS.length; k++) {
      const d = lensDefault(k, deps);
      if (d) expect(d.year, EVENTS[k].id).not.toBe(EVENTS[k].year);
    }
  });

  it('else the state before the last change to that ground', () => {
    const i = at('greek-doctors-219bce');
    const c = lensDefault(i, deps)!;
    expect(c.rule).toBe('last-change-here');
    expect(c.index).toBeLessThan(i);
    // the entry after the lens's state changed a region in the circle, and nothing since has
    const between = lensBetween(i, c, c.center, c.radiusKm, deps);
    expect(between[0]).toBe(EVENTS[c.index + 1].id);
  });

  it('else about a century earlier', () => {
    const c = lensDefault(at('olympic-games-776bce'), deps)!;
    expect(c.rule).toBe('century');
    expect(c.year).toBeLessThan(-776 + 50);
  });

  it('gives nothing to an entry with no one place, and no pair', () => {
    const i = at('marius-reform-107bce');
    expect(eventPlace(EVENTS[i])).toBeNull();
    expect(lensDefault(i, deps)).toBeNull();
  });

  it('compares by state, never by year: two entries of one year differ', () => {
    const i = at('gaugamela-331bce');
    expect(EVENTS[i - 1].year).toBe(EVENTS[i].year);
    const c = lensDefault(i, deps);
    expect(c && c.index).not.toBe(i);
  });
});

describe('lensDiff', () => {
  it('Dacia: the Dacians in 100 CE, a Roman province in 101', () => {
    const d = lensDiff(at('dacian-wars-101ce'), stateInYear(100), [23.31, 45.62], 600, deps);
    expect(d.territory).toEqual([expect.objectContaining({ region: 'dacia', screen: 'provincial', lens: 'unshown', lensRuler: 'the Dacians' })]);
    expect(d.recolored).toBeGreaterThan(0.1);
    expect(d.layers).toContain('territory');
  });

  it('Alexandria: Persia’s Egypt in 335 BCE, the Ptolemies, the city and its Library in 285', () => {
    const d = lensDiff(at('library-alexandria-285bce'), stateInYear(-335), [29.9, 31.2], 600, deps);
    expect(d.polities.find((p) => p.id === 'ptolemaic')?.side).toBe('screen');
    expect(d.polities.find((p) => p.id === 'achaemenid')?.side).toBe('lens');
    expect(d.places.find((p) => p.id === 'alexandria')).toMatchObject({ screen: 'Alexandria', lens: null });
    // the old city was Paphos until New Paphos was founded beside it
    expect(d.places.find((p) => p.lens === 'Paphos')?.screen).toBe('Palaepaphos');
    expect(d.works.find((w) => w.name === 'The Library of Alexandria')).toMatchObject({ side: 'screen', approx: true });
    expect(d.layers).toEqual(['territory', 'places', 'works']);
  });

  it('keeps to the circle', () => {
    const d = lensDiff(at('library-alexandria-285bce'), stateInYear(-335), [29.9, 31.2], 600, deps);
    for (const p of d.places) {
      const pl = world.placeById(p.id)!;
      const r = (Math.PI / 180) * 6371;
      expect(Math.hypot((pl.at[0] - 29.9) * Math.cos((31.2 * Math.PI) / 180), pl.at[1] - 31.2) * r).toBeLessThan(620);
    }
    expect(d.places.some((p) => p.screen === 'Rome' || p.lens === 'Rome')).toBe(false);
  });

  it('says nothing of powers, places or works without the world and the works', () => {
    const d = lensDiff(at('library-alexandria-285bce'), stateInYear(-335), [29.9, 31.2], 600, { regions: deps.regions });
    expect(d.places).toEqual([]);
    expect(d.works).toEqual([]);
    expect(d.known).toBeNull();
  });

  it('is quick once the globe has asked once', () => {
    const i = at('trajan-parthia-114ce');
    lensDiff(i, stateInYear(113), [44.58, 33.09], 600, deps);
    const t0 = performance.now();
    for (let k = 0; k < 10; k++) lensDiff(i, lensState(i - 1 - (k % 3)), [44.58 + k * 0.3, 33.09], 600, deps);
    expect((performance.now() - t0) / 10).toBeLessThan(25);
  });
});

describe('lensLine', () => {
  it('says what each side has, in the years as the app writes them', () => {
    const i = at('cannae-216bce');
    const c = lensDefault(i, deps)!;
    expect(lensLine(lensDiff(i, c, c.center, c.radiusKm, deps))).toBe('Inside, 217 BCE: four regions under Rome. Outside, 216 BCE: four regions contested.');
  });

  it('a destruction: what stood, and no longer', () => {
    const i = at('veii-396bce');
    const c = lensDefault(i, deps)!;
    expect(lensLine(lensDiff(i, c, c.center, c.radiusKm, deps))).toBe('Outside, 396 BCE: Veii; inside, 395 BCE, no longer.');
    const j = at('jerusalem-70ce');
    const p = lensDefault(j, deps)!;
    expect(lensLine(lensDiff(j, p, p.center, p.radiusKm, deps))).toBe(p.line);
    expect(p.line).toMatch(/^Inside, 71 CE: .+\. Outside, 70 CE: the Second Temple/);
  });

  it('on a destruction, names what is at the center, not a work across the bay', () => {
    // a lens a little off Pompeii (not the pair's own): the Colosseum in Rome, 210 km off, is no part of it
    const i = at('vesuvius-79ce');
    const line = lensLine(lensDiff(i, stateInYear(80), [14.3, 40.9], 600, deps));
    expect(line).toMatch(/Pompeii/);
    expect(line).not.toMatch(/Colosseum/);
    const c = lensDefault(i, deps)!;
    expect(c).toMatchObject({ rule: 'authored', year: 80 });
    expect(c.line).toMatch(/^Inside, 80 CE: Pompeii gone\. Outside, 79 CE: Pompeii/);
  });

  it('where lands changed hands, names every place in the glass, near its center or not', () => {
    // a phone lifts the glass over the strip: Jerusalem sits 150 km off its center, and is still the story
    const line = lensLine(lensDiff(at('bar-kokhba-132ce'), stateInYear(60), [35.23, 33.1], 300, deps));
    expect(line).toMatch(/Aelia Capitolina/);
  });

  it('holds an authored line wherever the pair’s place is well inside the glass', () => {
    const i = at('trajan-parthia-114ce');
    const p = LENS_PAIRS.find((q) => q.event === 'trajan-parthia-114ce')!;
    // the glass about 350 km off the pair's center, on a phone or beside the strip: still the historian's line
    expect(lensLine(lensDiff(i, stateInYear(113), [42.0, 35.5], 600, deps))).toBe(p.line);
    // the pair's place at the rim, or past it: the glass is on other ground, and the line says what is there
    expect(lensLine(lensDiff(i, stateInYear(113), [39.0, 37.5], 600, deps))).not.toBe(p.line);
  });

  it('names regions as the glass labels them, and each thing once', () => {
    // Caesar's Gaul is not yet Augustus's provinces in 52 BCE
    const g = lensLine(lensDiff(at('gallic-wars-58bce'), stateInYear(-52), [4.5, 47.0], 600, deps));
    expect(g).toMatch(/Central Gaul/);
    expect(g).not.toMatch(/Lugdunensis|Belgica|Gallia Aquitania/);
    // the glass's own label for the same ground, in Celtic hands or Rome's, before Augustus and after
    expect(regionName('gallia-aquitania', 'rival-celtic', 'Gallia Aquitania', -59)).toBe('Aquitania');
    expect(regionName('gallia-lugdunensis', 'provincial', 'Gallia Lugdunensis', -52)).toBe('Central Gaul');
    expect(regionName('gallia-lugdunensis', 'provincial', 'Gallia Lugdunensis', 14)).toBe('Gallia Lugdunensis');
    // Egypt as Rome's client in 48 BCE, not the province of Aegyptus
    const e = lensLine(lensDiff(at('library-alexandria-285bce'), stateInYear(-48), [29.9, 31.2], 600, deps));
    expect(e).toMatch(/Egypt/);
    expect(e).not.toMatch(/Aegyptus/);
    // Corduene and Adiabene were Parthia's in 113 as in 117: no change to name
    const h = lensDiff(at('hadrian-117ce'), stateInYear(113), [44.58, 33.09], 600, deps);
    expect(h.territory.map((t) => t.region)).not.toContain('corduene');
    expect(lensLine(h)).not.toMatch(/Corduene|Adiabene/);
    // Armenia the client and Armenia the kingdom are one name said once
    const a = lensLine(lensDiff(at('trajan-parthia-114ce'), stateInYear(100), [44.58, 33.09], 600, deps));
    expect(a.match(/Armenia/g)?.length ?? 0).toBeLessThanOrEqual(1);
    // and wherever the glass sits over the Tigris, at the sizes a screen gives it
    for (const r of [250, 300, 350, 400, 450, 500]) {
      for (const y of [100, 113]) {
        const l = lensLine(lensDiff(at('trajan-parthia-114ce'), stateInYear(y), [42.0, 35.5], r, deps));
        expect(l.match(/Armenia/g)?.length ?? 0, `${y}, ${r} km: ${l}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it('an authored pair says its own line', () => {
    const i = at('constantinople-330ce');
    const c = lensDefault(i, deps)!;
    expect(lensLine(lensDiff(i, c, c.center, c.radiusKm, deps))).toBe(c.line);
  });

  it('says so when nothing on the map differs', () => {
    const i = at('social-war-91bce');
    expect(lensLine(lensDiff(i, i - 1, [14.5, 41.6], 300, deps))).toMatch(/^Nothing on the map differs here between 104 BCE and 91 BCE\.$/);
  });
});

describe('lensCaveats', () => {
  it('whole provinces, legend and hindsight', () => {
    const i = at('syracuse-733bce');
    const c = lensDefault(i, deps)!;
    const d = lensDiff(i, c, c.center, c.radiusKm, deps);
    const between = lensBetween(i, c, c.center, c.radiusKm, deps);
    expect(between).toContain('rome-founding-753bce');
    const notes = lensCaveats(d, between);
    expect(notes).toContain('The map colors whole provinces, not exact borders.');
    expect(notes.some((n) => /a legend, to be read as story, not record\.$/.test(n))).toBe(true);
    const t = lensDiff(at('trajan-parthia-114ce'), stateInYear(113), [44.58, 33.09], 600, deps);
    expect(lensCaveats(t, [])).toContain('Held, but not for long is hindsight: no one at the time knew it would not last.');
  });

  it('a source written long after, in the reading’s own words', async () => {
    const prose: Record<string, { sources: Source[] }> = {};
    for (const era of PROSE_ERAS) Object.assign(prose, (await importProse(era)).default);
    const i = at('alexandria-331bce');
    const d = lensDiff(i, stateInYear(-335), [29.9, 31.2], 600, deps);
    const notes = lensCaveats(d, ['alexandria-331bce'], (id) => prose[id]?.sources);
    expect(notes).toContain('Alexander Founds Alexandria: the earliest source cited for it was written about 350 years later.');
    // and nothing without the sources
    expect(lensCaveats(d, ['alexandria-331bce']).some((n) => /written/.test(n))).toBe(false);
  });

  it('a work dated only roughly', () => {
    const d = lensDiff(at('library-alexandria-285bce'), stateInYear(-335), [29.9, 31.2], 600, deps);
    expect(lensCaveats(d, [])).toContain('The Library of Alexandria is dated only roughly.');
  });

  it('a pair’s hedge, whatever year the lens turns to, while its own line is not showing', () => {
    const i = at('dacian-wars-101ce');
    const hedge = LENS_PAIRS.find((p) => p.event === 'dacian-wars-101ce')!.hedge!;
    expect(hedge).toMatch(/106/);
    const off = lensDiff(i, stateInYear(9), [23.31, 45.62], 600, deps);
    expect(lensLine(off)).toMatch(/Dacia/);
    expect(lensCaveats(off, [])[0]).toBe(hedge);
    // the pair's own line says it already
    expect(lensCaveats(lensDiff(i, stateInYear(100), [23.31, 45.62], 600, deps), [])).not.toContain(hedge);
  });

  it('a pair’s hedge only where the pair’s ground is under the glass', () => {
    // the glass dragged from Dacia to the Levant: Dacia's hedge is no note for it
    const dacia = LENS_PAIRS.find((p) => p.event === 'dacian-wars-101ce')!.hedge!;
    expect(lensCaveats(lensDiff(at('dacian-wars-101ce'), stateInYear(9), [31.2, 30.0], 500, deps), [])).not.toContain(dacia);
    // nor the Gauls' for a glass over Rome
    const gauls = LENS_PAIRS.find((p) => p.event === 'alesia-52bce')?.hedge;
    expect(gauls).toBeTruthy();
    expect(lensCaveats(lensDiff(at('alesia-52bce'), stateInYear(-100), [12.5, 41.9], 500, deps), [])).not.toContain(gauls);
  });
});

describe('lensBetween', () => {
  it('skips a change the globe draws the same: no Pyrrhus under the Library of Alexandria', () => {
    // Pyrrhus's entry hands Egypt to the Hellenistic kings, where the world already draws the Ptolemies
    const i = at('library-alexandria-285bce');
    expect(lensBetween(i, stateInYear(-68), [29.9, 31.2], 600, deps)).not.toContain('pyrrhus-280bce');
    // nor among the rim's ticks, which the globe takes from the whole span
    expect(lensBetween(0, EVENTS.length - 1, [29.9, 31.2], 600, deps)).not.toContain('pyrrhus-280bce');
    // a change it does draw is still there: Dacia made a province under Trajan
    expect(lensBetween(0, EVENTS.length - 1, [23.31, 45.62], 600, deps)).toContain('dacian-wars-101ce');
  });

  it('says what each entry in between did inside the circle', () => {
    // under Jerusalem, Trajan's Dacian wars are there for Nabataea, which their title does not say
    expect(changedHere('dacian-wars-101ce', [35.23, 31.78], 400, deps)).toBe('Arabia Petraea as a Roman province');
    expect(changedHere('dacian-wars-101ce', [23.31, 45.62], 600, deps)).toBe('Dacia as a Roman province');
    // there for a place alone: nothing to add
    expect(changedHere('vesuvius-79ce', [14.49, 40.75], 200, deps)).toBe(null);
  });
});

describe('lastChangeHere', () => {
  it('names the change around the entry’s place that the lens looks back past, never one far off', () => {
    // a proclamation at Isthmia: not Spain's provinces, the latest change anywhere on the map
    const i = at('freedom-greeks-196bce');
    const last = lastChangeHere(i, deps)!;
    expect(last.changes.length).toBeGreaterThan(0);
    expect(last.changes.some((c) => c.region.startsWith('hispania'))).toBe(false);
    // and the lens opens on the map before that same change
    for (let k = 0; k < EVENTS.length; k++) {
      const c = lensDefault(k, deps);
      if (c?.rule !== 'last-change-here') continue;
      const l = lastChangeHere(k, deps)!;
      expect(c.index, EVENTS[k].id).toBeLessThan(l.index);
      expect(lensBetween(k, c, c.center, c.radiusKm, deps), EVENTS[k].id).toContain(EVENTS[l.index].id);
    }
  });

  it('names a change well inside any glass the globe opens there, never one grazed at the rim', () => {
    // Isthmia's 'near here' is not Zama's Italy, 450 km across the sea; nor Rome's Narbonensis, 470 km off
    const isthmia = lastChangeHere(at('freedom-greeks-196bce'), deps)!;
    expect(EVENTS[isthmia.index].id).not.toBe('zama-202bce');
    expect(isthmia.changes.some((c) => c.region === 'magna-graecia')).toBe(false);
    for (const id of ['assassination-44bce', 'rubicon-49bce']) {
      expect(lastChangeHere(at(id), deps)!.changes.some((c) => c.region === 'gallia-narbonensis'), id).toBe(false);
    }
    // what the reading calls near here, and the lens opens before, is there in a smaller glass on the same ground
    for (const id of ['freedom-greeks-196bce', 'cynoscephalae-197bce', 'assassination-44bce', 'rubicon-49bce']) {
      const i = at(id);
      const c = lensDefault(i, deps)!;
      expect(c.rule, id).toBe('last-change-here');
      expect(lensLine(lensDiff(i, c, c.center, 350, deps)), id).not.toMatch(/^Nothing on the map differs/);
    }
  });
});

describe('the reading’s last change near here, known at first paint', () => {
  // after an entry that changes nothing, the reading names the last change near its place from a
  // small table, so the sentence is there from the first paint and never arrives under the reader
  // (lens.ts, the outlines and the world are the globe's, fetched later). the table is lens.ts's
  // own answer: regenerate it with LAST_CHANGE_WRITE=1 npx vitest run src/lib/lens.test.ts
  it('is lens.ts’s own, for every entry that changes nothing on the map', async () => {
    const T = buildControlTimeline(EVENTS);
    const table: Record<string, [string, [string, string][]]> = {};
    for (let i = 0; i < EVENTS.length; i++) {
      if (T.diffAt(i).length) continue;
      const l = lastChangeHere(i, deps);
      if (l) table[EVENTS[i].id] = [EVENTS[l.index].id, l.changes.map((c) => [c.region, c.to])];
    }
    if (env.LAST_CHANGE_WRITE) {
      const rows = Object.entries(table).map(([id, [at, ch]]) => `  '${id}': ['${at}', [${ch.map(([r, s]) => `['${r}', '${s}']`).join(', ')}]],`);
      await writeFile(
        new URL('./lastChange.gen.ts', import.meta.url),
        [
          '// GENERATED by src/lib/lens.test.ts from lens.ts lastChangeHere, with the region outlines and the world',
          '// the globe draws: do not edit. Regenerate with: LAST_CHANGE_WRITE=1 npx vitest run src/lib/lens.test.ts',
          '// after an entry that changes nothing on the map, the last change near its place and what it changed',
          '// there, known at first paint, so the reading’s sentence is never late (lens.ts is the globe’s)',
          '',
          "import type { ControlStatus, RegionId } from '../types';",
          '',
          'export const LAST_CHANGE_HERE: Record<string, readonly [string, readonly (readonly [RegionId, ControlStatus])[]]> = {',
          ...rows,
          '};',
          '',
        ].join('\n')
      );
    }
    expect(LAST_CHANGE_HERE).toEqual(table);
    // and Isthmia's is not Zama's Italy
    expect((LAST_CHANGE_HERE as Record<string, readonly [string, unknown]>)['freedom-greeks-196bce']?.[0]).not.toBe('zama-202bce');
  });
});

describe('the authored pairs', () => {
  it('open on real entries, each once, with real states', () => {
    const seen = new Set<string>();
    for (const p of LENS_PAIRS) {
      expect(eventIndexById(p.event), p.event).toBeGreaterThanOrEqual(0);
      expect(seen.has(p.event), p.event).toBe(false);
      seen.add(p.event);
      if (typeof p.lens === 'string') expect(eventIndexById(p.lens), p.lens).toBeGreaterThanOrEqual(0);
      expect(p.line).toMatch(/^Inside, \d+ (BCE|CE): .+\. Outside, \d+ (BCE|CE): .+\.$/);
    }
  });

  it('say only what the map shows between the two', () => {
    const diffOf = (id: string) => {
      const p = LENS_PAIRS.find((q) => q.event === id)!;
      return lensDiff(at(id), pairLens(p), p.center, p.radiusKm ?? 600, deps);
    };
    // each line's years are the screen's and the lens's own
    for (const p of LENS_PAIRS) {
      const d = diffOf(p.event);
      const years = [...p.line.matchAll(/(Inside|Outside), (\d+ (?:BCE|CE))/g)].map((m) => m[2]);
      expect(years, p.event).toEqual([`${Math.abs(d.lens.year)} ${d.lens.year < 0 ? 'BCE' : 'CE'}`, `${Math.abs(d.screen.year)} ${d.screen.year < 0 ? 'BCE' : 'CE'}`]);
      expect(d.layers.length, p.event).toBeGreaterThan(0);
    }
    const terr = (id: string, region: string) => diffOf(id).territory.find((t) => t.region === region);
    expect(terr('aurelian-270ce', 'dacia')).toMatchObject({ screen: 'lost', lens: 'provincial' });
    const jer = diffOf('bar-kokhba-132ce');
    expect(jer.places.find((p) => p.id === 'jerusalem')).toMatchObject({ screen: 'Aelia Capitolina', lens: 'Jerusalem' });
    expect(jer.places.filter((p) => p.screen == null).map((p) => p.lens)).toEqual(expect.arrayContaining(['Masada', 'Qumran']));
    expect(jer.works.find((w) => w.id === 'second-temple')?.side).toBe('lens');
    expect(terr('bar-kokhba-132ce', 'judaea')).toMatchObject({ screen: 'contested' });
    expect(terr('bar-kokhba-132ce', 'arabia-petraea')).toMatchObject({ screen: 'provincial', lensRuler: 'the Nabataean kingdom' });
    expect(terr('gallic-empire-260ce', 'agri-decumates')).toMatchObject({ screen: 'lost', screenRuler: 'the Alamanni' });
    expect(diffOf('gallic-empire-260ce').territory.filter((t) => t.screen === 'breakaway').length).toBeGreaterThanOrEqual(5);
    const nar = diffOf('narbonensis-121bce');
    expect(nar.places.find((p) => p.screen === 'Aquae Sextiae')?.lens).toBeNull();
    expect(nar.known!.lens).toBeLessThan(nar.known!.screen);
    expect(nar.polities.filter((p) => p.side === 'lens').map((p) => p.name)).toEqual(expect.arrayContaining(['the Ligurians', 'Massalia']));
    expect(diffOf('alesia-52bce').territory.map((t) => [t.screen, t.lens])).toEqual([['provincial', 'contested'], ['provincial', 'contested'], ['provincial', 'contested']]);
    expect(diffOf('trajan-parthia-114ce').territory.every((t) => t.screen === 'transient')).toBe(true);
    expect(terr('teutoburg-9ce', 'germania-magna')).toMatchObject({ screen: 'rival-germanic', lens: 'transient' });
    expect(diffOf('constantinople-330ce').places).toEqual([expect.objectContaining({ screen: 'Constantinople', lens: 'Byzantium' })]);
    const bri = diffOf('britain-exit-410ce');
    expect(bri.places.find((p) => p.screen === 'Parisius')?.lens).toBe('Lutetia');
    expect(terr('britain-exit-410ce', 'britannia-south')).toMatchObject({ screen: 'lost', lens: 'provincial' });
    const ita = diffOf('odoacer-476ce');
    expect(ita.places).toEqual([]);
    expect(ita.works).toEqual([]);
    expect(terr('odoacer-476ce', 'latium')).toMatchObject({ screen: 'rival-germanic', lens: 'core', screenRuler: 'the kingdom of Odoacer' });
    const spa = diffOf('scipio-spain-209bce');
    expect(spa.places.find((p) => p.screen === 'Carthago Nova')?.lens).toBe('Qart Hadasht');
    expect(terr('scipio-spain-209bce', 'hispania-baetica')).toMatchObject({ screen: 'contested', lens: 'rival-carthage' });
    const alx = diffOf('library-alexandria-285bce');
    expect(alx.works.some((w) => w.id === 'pharos')).toBe(false);
  });
});

describe('what the lens imports', () => {
  it('never the prose of full.ts, nor three.js, nor the works or the world at run time', () => {
    for (const src of [lensSource, pairsSource]) {
      const imports = [...src.matchAll(/^import\s+(type\s+)?[^'"]*['"]([^'"]+)['"]/gm)];
      for (const [, isType, from] of imports) {
        expect(from).not.toMatch(/events\/full|^three$/);
        if (/globe\/|data\/works/.test(from)) expect(isType, from).toBeTruthy();
      }
    }
    expect(lensSource).not.toMatch(/['"][^'"]*events\/full['"]/);
  });
});
