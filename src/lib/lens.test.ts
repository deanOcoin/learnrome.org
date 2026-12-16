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
import { importProse, PROSE_ERAS } from '../data/events/generated/prose-index.gen';
import type { Source } from '../types';
import { eventPlace } from './eventPlace';
import { lensBetween, lensCaveats, lensDefault, lensDiff, lensLine, lensState, pairLens, stateInYear, type RegionShapes } from './lens';
import lensSource from './lens.ts?raw';
import pairsSource from '../data/lensPairs.ts?raw';

const world = new World(raw as unknown as CompiledWorld);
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
    // the Second Temple stands in 70 CE on the map, and not in 71
    const j = lensDefault(at('jerusalem-70ce'), deps)!;
    expect(j).toMatchObject({ rule: 'destroyed', year: 71 });
  });

  it('shows the state just before an entry that changes the ground in the circle', () => {
    const i = at('cannae-216bce');
    expect(lensDefault(i, deps)).toMatchObject({ rule: 'own-change', index: i - 1, year: EVENTS[i - 1].year });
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
    const i = at('jerusalem-70ce');
    const c = lensDefault(i, deps)!;
    expect(lensLine(lensDiff(i, c, c.center, c.radiusKm, deps))).toBe('Outside, 70 CE: the Second Temple; inside, 71 CE, no longer.');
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
