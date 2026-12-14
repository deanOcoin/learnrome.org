// the cities in the text: one rule a test on small made-up entries and places, then what the
// corpus gives, where a wrong match would be a wrong fact on the page

import { beforeAll, describe, expect, it } from 'vitest';
import { corpusCityLinks, nameIn, standsIn, type CityLinkRules } from './cityLinks';
import { km } from './placeCandidates';
import { candidatesFor } from './placeCandidates';
import { MAX_PLACE_LINKS, linkPlaces, placeKey, plainRuns, type Place } from './placeText';
import { buildControlTimeline } from './resolveControl';
import { FULL_EVENTS, type CityLink } from '../data/events/full';
import { WORLD_MODULES } from '../data/world/regions';
import { CONVENTIONAL, MEANT, NOT_MEANT } from '../data/cityLinkRules';
import type { WorldModule, WorldPlace, WorldPolity } from '../data/world/types';
import type { RomeEvent } from '../types';
import { World, type CompiledWorld } from '../globe/world';
import raw from '../data/world/generated/world.gen.json';

const NO_RULES: CityLinkRules = { MEANT: {}, NOT_MEANT: {}, CONVENTIONAL: [], COMMON: [] };

let n = 0;
function entry(year: number, body: string, more: Partial<RomeEvent> = {}): RomeEvent {
  n++;
  return {
    id: `test-${n}`,
    year,
    era: 'regal',
    title: 'A test',
    headline: 'Something happened.',
    body,
    whyItMatters: 'It did.',
    control: {},
    sources: [],
    weight: 1,
    reliability: 'secure',
    tags: [],
    ...more,
  } as unknown as RomeEvent;
}

function place(id: string, name: string | WorldPlace['names'], at: [number, number] = [10, 40], more: Partial<WorldPlace> = {}): WorldPlace {
  return { id, at, names: typeof name === 'string' ? [{ name }] : name, rank: 2, kind: 'city', modern: `${id} today`, ...more };
}

const world = (places: WorldPlace[], polities: WorldPolity[] = []): Record<string, WorldModule> => ({ test: { places, polities, checks: [] } });

// the rows of the one entry given
function rows(e: RomeEvent, places: WorldPlace[], rules: Partial<CityLinkRules> = {}, others: RomeEvent[] = [], polities: WorldPolity[] = []): CityLink[] {
  const events = [...others, e].sort((a, b) => a.year - b.year);
  return corpusCityLinks(events, world(places, polities), { ...NO_RULES, ...rules }).byEvent[e.id] ?? [];
}
const names = (r: CityLink[]) => r.map((c) => c.name);

describe('the rules, one at a time', () => {
  it('links whole words only', () => {
    const nola = place('nola', 'Nola');
    expect(names(rows(entry(-300, 'Nolan rode out of Nolaville.'), [nola]))).toEqual([]);
    expect(names(rows(entry(-300, 'Nolan rode out of Nolaville, and then to Nola.'), [nola]))).toEqual(['Nola']);
  });

  it('never links a name under four letters', () => {
    expect(rows(entry(-300, 'They burned Ura and Elis.'), [place('ura', 'Ura'), place('elis', 'Elis')]).map((r) => r.id)).toEqual(['elis']);
  });

  it('uses the name of that year and no other', () => {
    const town = place('town', [{ name: 'Oldburg' }, { name: 'Newburg', from: -100 }]);
    const text = 'Oldburg, later Newburg, was taken.';
    expect(names(rows(entry(-200, text), [town]))).toEqual(['Oldburg']);
    expect(names(rows(entry(-50, text), [town]))).toEqual(['Newburg']);
  });

  it('links nothing that is not standing that year', () => {
    const town = place('town', 'Sybaris', [16.5, 39.7], { spans: [[-720, -510]] });
    expect(rows(entry(-300, 'The ruins of Sybaris.'), [town])).toEqual([]);
    expect(names(rows(entry(-600, 'The wealth of Sybaris.'), [town]))).toEqual(['Sybaris']);
  });

  it('never links Rome', () => {
    expect(rows(entry(-300, 'From Rome to Rome.'), [place('rome', 'Rome'), place('rome-2', 'Rome')])).toEqual([]);
    expect(rows(entry(-300, 'At Roma.'), [place('rome', 'Roma')])).toEqual([]);
  });

  it('gives nothing for a name two places share, unless MEANT picks one', () => {
    const two = [place('apamea-a', 'Apamea', [30, 38]), place('apamea-b', 'Apamea', [36, 35])];
    const e = entry(-188, 'The treaty of Apamea.');
    expect(rows(e, two)).toEqual([]);
    expect(rows(e, two, { MEANT: { [e.id]: { Apamea: 'apamea-a' } } })).toEqual([{ name: 'Apamea', id: 'apamea-a', at: [30, 38] }]);
  });

  it("gives nothing for a region's name, a power's name or an ordinary word", () => {
    const polity = { id: 'zorvani', name: 'the Zorvani', aka: 'the Zorvi', phases: [{ from: -500, to: 500, rings: [], name: 'the Zorvan kingdom' }] } as unknown as WorldPolity;
    const places = ['Sicily', 'Etruria', 'Zorvani', 'Zorvi', 'Bridge', 'Marsh', 'Delphi'].map((name) => place(name.toLowerCase(), name));
    const e = entry(-300, 'Sicily, Etruria, Zorvani, Zorvi, Bridge, Marsh and Delphi.');
    const other = entry(-400, 'They crossed the bridge.');
    expect(names(rows(e, places, { COMMON: ['Marsh'] }, [other], [polity]))).toEqual(['Delphi']);
    // MEANT says the sentence means the place all the same
    expect(names(rows(e, places, { COMMON: ['Marsh'], MEANT: { [e.id]: { Zorvani: 'zorvani', Marsh: 'marsh' } } }, [other], [polity]))).toEqual(['Zorvani', 'Marsh', 'Delphi']);
  });

  it('leaves alone a name NOT_MEANT lists for that entry', () => {
    const e = entry(-91, 'Its capital was renamed Italica.');
    const italica = place('italica', 'Italica', [-6, 37.4]);
    expect(names(rows(e, [italica]))).toEqual(['Italica']);
    expect(rows(e, [italica], { NOT_MEANT: { [e.id]: ['Italica'] } })).toEqual([]);
  });

  it('never links inside emphasis', () => {
    expect(rows(entry(-300, 'He wrote the *Nola*, a poem.'), [place('nola', 'Nola')])).toEqual([]);
  });

  it('gives nothing for a name only in the headline', () => {
    expect(rows(entry(-300, 'It burned to the ground.', { headline: 'Nola burns.' }), [place('nola', 'Nola')])).toEqual([]);
  });

  it("gives no city to an entry whose own links fill six, and never takes one of them", () => {
    const own = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta'];
    const markers = own.map((label, i) => ({ type: 'battle', label, at: [i, i] as [number, number] }));
    const e = entry(-300, `Nola first, then ${own.join(', ')}.`, { markers } as Partial<RomeEvent>);
    expect(rows(e, [place('nola', 'Nola', [50, 50])])).toEqual([]);
    // with five of its own, the city takes the sixth
    const five = entry(-300, `Nola first, then ${own.slice(0, 5).join(', ')}.`, { markers: markers.slice(0, 5) } as Partial<RomeEvent>);
    expect(names(rows(five, [place('nola', 'Nola', [50, 50])]))).toEqual(['Nola']);
  });

  it('runs the rows in order of first mention', () => {
    const places = [place('capua', 'Capua'), place('nola', 'Nola'), place('cumae', 'Cumae')];
    expect(names(rows(entry(-300, 'Cumae and Nola.\n\nThen Capua, and Cumae again.'), places))).toEqual(['Cumae', 'Nola', 'Capua']);
  });

  it('links a conventional name in a year the place bears another, only while it stands', () => {
    const town = place('beneventum', [{ name: 'Maleventum' }, { name: 'Beneventum', from: -268 }], [14.78, 41.13], { spans: [[-400, null]] });
    const CONVENTIONAL = [{ name: 'Beneventum', place: 'beneventum' }];
    const e = entry(-280, 'At Beneventum in 275 the king was beaten.');
    expect(rows(e, [town])).toEqual([]);
    expect(rows(e, [town], { CONVENTIONAL })).toEqual([{ name: 'Beneventum', id: 'beneventum', at: [14.78, 41.13] }]);
    // not before the town stands
    expect(rows(entry(-500, 'At Beneventum.'), [town], { CONVENTIONAL })).toEqual([]);
    // and the year's own name wins where the body says both
    expect(names(rows(entry(-272, 'Beneventum, at a place called Maleventum.'), [town], { CONVENTIONAL }))).toEqual(['Maleventum']);
  });

  it('raises a marker on a city 3 km off, none 245 km off, none for Rome', () => {
    const carthage = place('carthage', 'Carthage', [10.32, 36.85]);
    const asculum = place('asculum', 'Asculum', [13.57, 42.85]);
    const markers = [
      { type: 'siege', label: 'Siege of Carthage', at: [10.35, 36.86] },
      { type: 'battle', label: 'Asculum', at: [15.56, 41.2] },
      { type: 'political', label: 'Rome', at: [12.5, 41.9] },
    ];
    expect(km([10.32, 36.85], [10.35, 36.86])).toBeLessThan(4);
    expect(km(asculum.at, markers[1].at as [number, number])).toBeGreaterThan(240);
    const e = entry(-146, 'Carthage fell, as Asculum had, and Rome rejoiced.', { markers } as Partial<RomeEvent>);
    expect(rows(e, [carthage, asculum, place('rome', 'Rome', [12.5, 41.9])])).toEqual([{ name: 'Carthage', id: 'carthage', at: [10.32, 36.85], with: 'marker' }]);
  });
});

// the reader's Full reading: the headline with the entry's own places, the body with those and
// the rows, one shared set. what each link is, and where
function readFull(e: RomeEvent, own: Place[], cities: CityLink[] | undefined) {
  const seen = new Set<string>();
  const body = [...own, ...(cities ?? []).filter((c) => !c.with).map((c): Place => ({ name: c.name, at: c.at }))];
  const out: string[] = [];
  const texts = [e.headline, ...e.body.split(/\n\s*\n/).filter(Boolean)];
  texts.forEach((t, p) => {
    for (const run of plainRuns(t)) {
      let at = run.at;
      for (const piece of linkPlaces(run.text, { list: p === 0 ? own : body, seen })) {
        if (typeof piece === 'string') at += piece.length;
        else {
          out.push(`${p}:${at}:${placeKey(piece.place)}`);
          at += piece.text.length;
        }
      }
    }
  });
  return out;
}

describe('the cities in the corpus', () => {
  let byEvent: Record<string, CityLink[]>;
  const places = Object.values(WORLD_MODULES).flatMap((m) => m.places);
  const placeById = new Map(places.map((p) => [p.id, p]));
  const of = (id: string) => byEvent[id] ?? [];
  const row = (id: string, name: string) => of(id).find((r) => r.name === name);

  beforeAll(() => {
    byEvent = corpusCityLinks(FULL_EVENTS, WORLD_MODULES).byEvent;
  }, 120_000);

  it('gives the Via Appia Capua and then Brundisium', () => {
    const r = of('via-appia-312bce').filter((c) => !c.with);
    expect(r.slice(0, 2).map((c) => [c.name, c.id])).toEqual([
      ['Capua', 'capua'],
      ['Brundisium', 'brundisium'],
    ]);
  });

  it('calls Beneventum by the name of the year, and by its known name in Pyrrhus’s war', () => {
    expect(row('tarentum-272bce', 'Maleventum')?.id).toBe('beneventum');
    expect(row('tarentum-272bce', 'Beneventum')).toBeUndefined();
    expect(row('pyrrhus-280bce', 'Beneventum')?.id).toBe('beneventum');
    // the marker for Asculum stands 245 km from the town of that name
    expect(row('pyrrhus-280bce', 'Asculum')).toBeUndefined();
  });

  it('keeps the wrong namesakes out', () => {
    expect(row('marcomannic-166ce', 'Eleusis')?.id).toBe('eleusis');
    expect(row('eleusis-168bce', 'Eleusis')).toBeUndefined();
    expect(row('social-war-91bce', 'Italica')).toBeUndefined();
    expect(row('milvian-312ce', 'Susa')).toBeUndefined();
    expect(row('sassanids-224ce', 'Antioch')).toBeUndefined();
    expect(row('concrete-engineering-20bce', 'Caesarea')?.id).toBe('caesarea-maritima');
  });

  it('raises the cards of Carthage and Corinth from their markers in 146 BCE', () => {
    expect(row('carthage-corinth-146bce', 'Carthage')).toMatchObject({ id: 'carthage', with: 'marker' });
    expect(row('carthage-corinth-146bce', 'Corinth')).toMatchObject({ id: 'corinth', with: 'marker' });
  });

  it('never names Rome, and every row is a place standing in its entry’s year', () => {
    const year = new Map(FULL_EVENTS.map((e) => [e.id, e.year]));
    let count = 0;
    for (const [id, rs] of Object.entries(byEvent)) {
      for (const r of rs) {
        count++;
        expect(r.name).not.toBe('Rome');
        expect(r.id).not.toBe('rome');
        const pl = placeById.get(r.id);
        expect(pl, `${id}: ${r.id}`).toBeDefined();
        expect(standsIn(pl!, year.get(id)!), `${id}: ${r.id}`).toBe(true);
        expect(r.at).toEqual(pl!.at);
      }
      // marker rows last
      const firstMarker = rs.findIndex((r) => r.with);
      if (firstMarker >= 0) expect(rs.slice(firstMarker).every((r) => r.with), id).toBe(true);
    }
    expect(count).toBeGreaterThan(150);
  });

  it('keeps every link an entry makes of its own, links each city once, and stays within six', () => {
    const timeline = buildControlTimeline(FULL_EVENTS);
    FULL_EVENTS.forEach((e, i) => {
      const own = candidatesFor(e, timeline.diffAt(i), timeline.stateAt(i));
      const base = readFull(e, own, undefined);
      const withCities = readFull(e, own, byEvent[e.id]);
      for (const link of base) expect(withCities, e.id).toContain(link);
      expect(withCities.length, e.id).toBeLessThanOrEqual(MAX_PLACE_LINKS);
      for (const r of byEvent[e.id] ?? []) {
        expect(withCities.filter((l) => l.endsWith(`:@${r.name}`)).length, `${e.id}: ${r.name}`).toBe(1);
        // a marker row's name is the marker's own link; a city's is never one of the entry's own
        expect(own.some((p) => p.name === r.name), `${e.id}: ${r.name}`).toBe(!!r.with);
      }
    });
  });

  it('holds the tables to what they may say', () => {
    const ids = new Set(FULL_EVENTS.map((e) => e.id));
    for (const [id, byName] of Object.entries(MEANT)) {
      expect(ids.has(id), id).toBe(true);
      for (const p of Object.values(byName)) expect(placeById.has(p), `${id}: ${p}`).toBe(true);
    }
    for (const id of Object.keys(NOT_MEANT)) expect(ids.has(id), id).toBe(true);
    expect(CONVENTIONAL.length).toBeLessThan(25);
    for (const c of CONVENTIONAL) {
      const pl = placeById.get(c.place);
      expect(pl, c.place).toBeDefined();
      const head = (pl!.modern ?? '').split(',')[0].trim().replace(/^near\s+/, '');
      expect(pl!.names.some((x) => x.name === c.name) || head === c.name, c.name).toBe(true);
      expect(c.name).not.toBe('Constantine');
    }
  });

  it('reads a place’s name and life as the globe does', () => {
    const beneventum = placeById.get('beneventum')!;
    expect(nameIn(beneventum, -280)).toBe('Maleventum');
    expect(nameIn(beneventum, -268)).toBe('Beneventum');
    expect(standsIn(placeById.get('carthage')!, -143)).toBe(false);
  });

  // standsIn and nameIn are a second copy of World.places. if the globe's reading moved and these
  // did not, the review file would promise names the globe no longer shows, so hold them to the
  // globe itself: every authored place, every entry's year, and each year a span or name turns
  it('agrees with the globe on every place in every year an entry or a place turns', () => {
    const globe = new World(raw as unknown as CompiledWorld);
    const authored = Object.values(WORLD_MODULES).flatMap((m) => m.places);
    const years = new Set(FULL_EVENTS.map((e) => e.year));
    expect(years.size).toBeGreaterThan(100);
    for (const pl of authored) {
      for (const [a, b] of pl.spans ?? []) for (const y of b == null ? [a - 1, a] : [a - 1, a, b, b + 1]) years.add(y);
      for (const nm of pl.names) if (nm.from != null) for (const y of [nm.from - 1, nm.from]) years.add(y);
    }
    // the globe draws the places the world authors, no more and no fewer
    expect(globe.data.places.map((p) => p.id).sort()).toEqual(authored.map((p) => p.id).sort());
    const differ: string[] = [];
    for (const y of [...years].sort((a, b) => a - b)) {
      const shown = new Map(globe.places(y).map((s) => [s.place.id, s.name]));
      for (const pl of authored) {
        const stands = standsIn(pl, y);
        if (stands !== shown.has(pl.id)) differ.push(`${pl.id} in ${y}: standsIn ${stands}, globe ${shown.has(pl.id)}`);
        else if (stands && nameIn(pl, y) !== shown.get(pl.id)) differ.push(`${pl.id} in ${y}: nameIn ${nameIn(pl, y)}, globe ${shown.get(pl.id)}`);
      }
    }
    expect(differ).toEqual([]);
  });

  // Constantia in these two is Constantine's half-sister. she is a word today only because the
  // one place of that name takes it in 350, so move that name earlier and she must stay a word
  it('never makes Constantine’s half-sister a link, whatever year a place takes her name', () => {
    const moved = Object.fromEntries(
      Object.entries(WORLD_MODULES).map(([k, m]) => [
        k,
        { ...m, places: m.places.map((p) => (p.names.some((x) => x.name === 'Constantia') ? { ...p, names: p.names.map((x) => (x.name === 'Constantia' ? { ...x, from: 300 } : x)) } : p)) },
      ]),
    );
    expect(Object.values(moved).some((m) => m.places.some((p) => p.names.some((x) => x.name === 'Constantia' && x.from === 300)))).toBe(true);
    const got = corpusCityLinks(FULL_EVENTS, moved).byEvent;
    const ids = ['milan-313ce', 'constantine-sole-324ce'];
    for (const id of ids) expect(FULL_EVENTS.find((e) => e.id === id)?.body, id).toContain('Constantia');
    expect(ids.filter((id) => (got[id] ?? []).some((r) => r.name === 'Constantia'))).toEqual([]);
    // and the review file says it is the table that holds her, in the world as it is
    const review = corpusCityLinks(FULL_EVENTS, WORLD_MODULES).review;
    for (const id of ids) expect(review, id).toContain(`- ${id} · Constantia · ruled out for this entry ·`);
  }, 120_000);
});
