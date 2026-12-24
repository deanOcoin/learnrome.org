// the time lens's data: which state an entry opens on and why, what differs inside the circle,
// the line under it, the entries in between and the honesty notes. with the real corpus, regions,
// world and works, as the globe has them once it is up

import { describe, expect, it } from 'vitest';
import regions from '../data/regions.json';
import raw from '../data/world/generated/world.gen.json';
import { World, type CompiledWorld } from '../globe/world';
import { WORKS } from '../data/works';
import { EVENTS, eventIndexById } from '../data/events';
import { BRIEF_MAX, hedgeOf, LENS_HEDGES, LENS_PAIRS, LINE_MAX } from '../data/lensPairs';
import { regionName } from '../data/regionNames';
import { importProse, PROSE_ERAS } from '../data/events/generated/prose-index.gen';
import type { Source } from '../types';
import { eventPlace } from './eventPlace';
import { changedHere, LAST_CHANGE_YEARS, lastChangeHere, LENS_KM, lensBetween, lensCaveats, lensChoiceOf, lensDefault, lensDiff, lensLine, lensLines, lensOfferYear, lensState, pairLens, stateInYear, type RegionShapes } from './lens';
import { yearsBetween } from './timeWords';
import lensSource from './lens.ts?raw';
import pairsSource from '../data/lensPairs.ts?raw';
import { buildControlTimeline } from './resolveControl';
import { LAST_CHANGE_HERE } from './lastChange.gen';
import { LENS_OFFER } from './lensOffer.gen';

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

  it('never a state before the map’s first, nor the entry’s own: nothing earlier is no default', () => {
    const first = EVENTS[0].year;
    expect(first).toBe(-1000);
    for (let k = 0; k < EVENTS.length; k++) {
      const d = lensDefault(k, deps);
      if (!d) continue;
      expect(d.year, EVENTS[k].id).toBeGreaterThanOrEqual(first);
      expect(d.index, EVENTS[k].id).toBeGreaterThanOrEqual(0);
      expect(d.index === k && d.year === EVENTS[k].year, EVENTS[k].id).toBe(false);
    }
    // the first stop of the first path: nothing comes before 1000 BCE on this map
    expect(lensDefault(0, deps)).toBeNull();
    // and an entry with no place has none either (the globe opens only a glass to drag, if any)
    expect(eventPlace(EVENTS[at('antonine-plague-165ce')])).toBeNull();
    expect(lensDefault(at('antonine-plague-165ce'), deps)).toBeNull();
  });

  it('a quiet entry about a work at its own place: the year before the work stood, so the line leads with it', () => {
    const i = at('hadrians-wall-122ce');
    const c = lensDefault(i, deps)!;
    expect(c).toMatchObject({ rule: 'built', year: 121, center: [-2.5, 55] });
    const d = lensDiff(i, c, c.center, c.radiusKm, deps);
    // nothing else differs there between the two, so the globe keeps the glass on the Wall
    expect(d.territory).toEqual([]);
    expect(lensLine(d)).toBe("Outside, 122 CE: Hadrian's Wall; inside, 121 CE, not yet.");
    // a temple begun in its entry's year and dedicated years later is not on the map yet: no such lens
    expect(lensDefault(at('parthenon-447bce'), deps)?.rule).not.toBe('built');
  });

  it('a new power’s arrival names that power: the Sasanians in 224', () => {
    const i = at('sassanids-224ce');
    expect(eventPlace(EVENTS[i])).toBeNull();
    const c = lensDefault(i, deps)!;
    expect(c).toMatchObject({ rule: 'authored', year: 223 });
    expect(c.line).toMatch(/Outside, 224 CE: the Sasanian Empire/);
    const d = lensDiff(i, c, c.center, c.radiusKm, deps);
    expect(d.polities.find((p) => p.id === 'sasanian')?.side).toBe('screen');
    expect(d.polities.find((p) => p.name === 'Persis')?.side).toBe('lens');
    expect(lensLine(d)).toBe(c.line);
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
    expect(lensLine(lensDiff(i, c, c.center, c.radiusKm, deps))).toBe(
      'Inside, 217 BCE: Lucania & Bruttium, Apulia, Magna Graecia and Campania under Rome. Outside, 216 BCE: Lucania & Bruttium, Apulia, Magna Graecia and Campania contested.'
    );
  });

  it('never reads as machine output: no share in percent, no count without names', () => {
    const counted = /\b(?:no|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+) (?:regions|places|towns)\b/;
    const check = (line: string, what: string) => {
      expect(line, what).not.toMatch(/%/);
      // a count only after names: 'Drobeta, Apulum and four more places'
      expect(line.replace(/ and \S+ more(?: places| towns)?\b/g, ''), what).not.toMatch(counted);
      // and 'more' only after a name
      expect(line, what).not.toMatch(/(?:: |; )\S+ more\b/);
    };
    for (let k = 0; k < EVENTS.length; k++) {
      const c = lensDefault(k, deps);
      if (c) check(lensLine(lensDiff(k, c, c.center, c.radiusKm, deps)), EVENTS[k].id);
    }
    // the lens turned far from its entry, over Dacia, and over Italy at the end of Hannibal's war
    const far = lensLine(lensDiff(at('dacian-wars-101ce'), stateInYear(-190), [23.31, 45.62], 900, deps));
    check(far, 'dacia, 190 BCE');
    expect(far).toMatch(/Dacia, \w+, \w+ and \w+ more as Roman provinces/);
    expect(far).not.toMatch(/known, against/);
    check(lensLine(lensDiff(at('zama-202bce'), stateInYear(-205), [13, 40], 900, deps)), 'zama');
    // what was known is said in words, as the authored lines do, after the things that differ
    const iron = lensLine(lensDiff(at('olympic-games-776bce'), stateInYear(-1000), [12.5, 41.9], 600, deps));
    expect(iron).not.toMatch(/%/);
    const first = lensLine(lensDiff(0, stateInYear(-1000), [12.5, 41.9], 600, { ...deps, works: [] }));
    expect(first).toMatch(/^Nothing on the map differs here within 1000 BCE\.$/);
    // it closes its side's list, or is left out where three things that differ come first
    // (the wide glasses a screen fits to the lands that changed, over every entry)
    const lines = [far];
    for (let k = 0; k < EVENTS.length; k++) {
      const c = lensDefault(k, deps);
      if (c) lines.push(lensLine(lensDiff(k, c, c.center, 1200, deps)));
    }
    for (const r of [200, 300, 400]) lines.push(lensLine(lensDiff(0, { index: 0, year: -1100 }, [12.5, 41.9], r, deps)));
    for (const l of lines) expect(l).not.toMatch(/%/);
    for (const l of lines) if (l.includes('more of the land known')) expect(l).toMatch(/more of the land known(?:\.|; inside|; outside)/);
  });

  it('is said in fewer and fewer words for a phone with less room: the same years, the same lands counted right, a land to the last', () => {
    // three rows of a small phone's strip hold about 150 characters. the glass is as wide as the entry's own,
    // and as wide as a phone shows from farther out
    const ROWS = 150;
    // a sentence taken apart: what it says of each side, with its year, and how many lands stood how
    const HOW = 'under Rome|as Roman provinces|as a Roman province|as Rome’s clients?|contested|held for a moment|in a breakaway state|lost to Rome|under (?!Rome)[A-Z]\\w+(?: \\w+)?';
    const N = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'];
    const MAP: Partial<Record<string, string>> = { core: 'under Rome', provincial: 'as Roman provinces', client: 'as Rome’s clients', contested: 'contested', transient: 'held for a moment', breakaway: 'in a breakaway state', lost: 'lost to Rome' };
    const stood = (text: string) =>
      new Map(
        [...text.matchAll(new RegExp(`(?:^|; | and )([^;]+?) (${HOW})(?=$|;| and )`, 'g'))].map((m) => [
          m[2].replace('a Roman province', 'Roman provinces').replace(/client$/, 'clients'),
          m[1].split(/, | and /).reduce((n, x) => n + (x === 'both' ? 2 : /^the same \w+$|^\w+ more$/.test(x) ? N.indexOf(x.split(' ').find((w) => N.includes(w))!) + 1 : 1), 0),
        ])
      );
    const apart = (l: string) => {
      const m = l.match(/^Inside, ([^:]+): (.+)\. Outside, ([^:]+): (.+)\.$/);
      if (m) return { years: [m[1], m[3]], says: [m[2], m[4]], end: '' };
      const o = l.match(/^(In|Out)side, ([^:]+): (.+); (?:in|out)side, ([^:]+), (not yet|no longer)\.$/);
      if (!o) throw new Error(`cannot read: ${l}`);
      return o[1] === 'In' ? { years: [o[2], o[4]], says: [o[3], ''], end: o[5] } : { years: [o[4], o[2]], says: ['', o[3]], end: o[5] };
    };
    expect(stood('the Phoenician sea road; Etruria, Apulia, Lucania & Bruttium and two more contested; Moesia as a Roman province')).toEqual(new Map([['contested', 5], ['as Roman provinces', 1]]));
    let counted = 0;
    for (let k = 0; k < EVENTS.length; k += 2) {
      const c = lensChoiceOf(k, k, deps);
      if (!c) continue;
      for (const r of k % 8 ? [c.radiusKm] : [c.radiusKm, 1200, 2300]) {
        const d = lensDiff(k, c.state, c.center, r, deps);
        const lines = lensLines(d);
        const what = `${EVENTS[k].id}, ${Math.round(r)} km`;
        const end = lines[lines.length - 1];
        expect(end.length, `${what}: ${end}`).toBeLessThanOrEqual(ROWS);
        expect(new Set(lines).size, what).toBe(lines.length);
        for (let q = 1; q < lines.length; q++) expect(lines[q].length, what).toBeLessThanOrEqual(lines[q - 1].length);
        if (lines[0].startsWith('Nothing') || c.line) continue;
        const whole = apart(lines[0]);
        const powers = new Set([...d.polities.map((p) => p.name), ...d.territory.flatMap((t) => [t.screenRuler, t.lensRuler])]);
        for (const l of lines) {
          const a = apart(l);
          // every land it counts stands so on the map, and lands named once are the very ones named before
          const on = (side: 'lens' | 'screen', how: string) => d.territory.filter((t) => MAP[t[side]] === how);
          for (const [k2, side] of [[0, 'lens'], [1, 'screen']] as const)
            for (const [how, n] of stood(a.says[k2])) if (Object.values(MAP).includes(how)) expect(on(side, how).length, `${what}: ${how} in ${l}`).toBeGreaterThanOrEqual(n);
          const again = a.says[1].match(new RegExp(`(^|; |and )(both|the same \\w+) (${HOW})`));
          if (again) {
            const how = again[3].replace('a Roman province', 'Roman provinces').replace(/client$/, 'clients');
            const n = stood(a.says[1]).get(how)!;
            const first = [...stood(a.says[0])].filter(([, m]) => m === n);
            expect(first.length, l).toBe(1);
            if (Object.values(MAP).includes(first[0][0])) expect(on('lens', first[0][0]).filter((t) => MAP[t.screen] === how).length, l).toBeGreaterThanOrEqual(n);
            if (again[2] === 'both') expect([again[1], a.says[0].includes(';'), stood(a.says[0]).size], l).toEqual(['', false, 1]);
          }
          expect([...a.years, a.end], `${what}: ${l}`).toEqual([...whole.years, whole.end]);
          // a count only after a name, and never a side with nothing to say
          expect(l, what).not.toMatch(/: ?[.;]|(?:: |; )\w+ more\b/);
          for (const side of [0, 1])
            for (const [how, n] of stood(a.says[side])) {
              const full = stood(whole.says[side]).get(how);
              if (full == null) continue;
              expect(n, `${what}: ${how} in ${l}`).toBe(full);
              if (l !== lines[0] && n > 1) counted++;
            }
        }
        // a side that has a land has one to the last, whatever its towns and roads are worth (not one the map
        // draws as Rome's too early: Latium before 338, Achaea before 27)
        const inTruth = (l: string, side: number) => apart(l).says[side].replace(d[side ? 'screen' : 'lens'].year < -338 ? 'Latium under Rome' : d[side ? 'screen' : 'lens'].year < -27 ? 'Achaea as a Roman province' : ' ', ' ');
        for (const side of [0, 1]) if (lines.some((l) => stood(inTruth(l, side)).size)) expect(stood(apart(end).says[side]).size > 0 || powers.has(apart(end).says[side]), `${what}: ${end}`).toBe(true);
      }
    }
    expect(counted).toBeGreaterThan(150);
    const saidOf = (id: string, r?: number) => {
      const i = at(id);
      const c = lensChoiceOf(i, i, deps)!;
      return lensLines(lensDiff(i, c.state, c.center, r ?? c.radiusKm, deps));
    };
    // the lands named on one side are not named again on the other
    expect(saidOf('cannae-216bce')).toEqual([
      'Inside, 217 BCE: Lucania & Bruttium, Magna Graecia, Apulia and Campania under Rome. Outside, 216 BCE: Lucania & Bruttium, Magna Graecia, Apulia and Campania contested.',
      'Inside, 217 BCE: Lucania & Bruttium, Magna Graecia, Apulia and Campania under Rome. Outside, 216 BCE: the same four contested.',
      'Inside, 217 BCE: Lucania & Bruttium and three more under Rome. Outside, 216 BCE: the same four contested.',
    ]);
    expect(saidOf('peace-201bce').slice(-1)[0]).toBe('Inside, 202 BCE: Hispania Baetica and Hispania Tarraconensis contested. Outside, 201 BCE: both as Roman provinces.');
    // Gaiseric's Africa, not the Statue of Zeus beside it in a wide glass
    const wide = saidOf('vandals-africa-429ce', 1600);
    expect(wide[0]).toMatch(/Statue of Zeus/);
    expect(wide.slice(-1)[0]).toMatch(/^Inside, 418 CE: Africa Proconsularis and \w+ more as Roman provinces\. Outside, 429 CE: the Vandal kingdom\.$/);
    // Archimedes' Sicily, not the Phoenicians' sea road past it
    const sea = saidOf('archimedes-tomb-75bce');
    expect(sea[0]).toMatch(/Phoenician sea road/);
    expect(sea.slice(-1)[0]).toMatch(/Sicilia and \w+ more contested\. Outside, 75 BCE: \w[^;]+ and \w+ more as Roman provinces\.$/);
    // the Rhine provinces lost in 406 before a town's new name, though the whole line has no room for more than it says
    expect(saidOf('rhine-crossing-406ce').some((l) => /Germania Superior and Germania Inferior lost to Rome\.$/.test(l))).toBe(true);
    // Latium was her allies' until 338, whatever color the map gives it: not put forward for what a short line leaves out
    for (const id of ['cumae-474bce', 'state-cult-400bce']) expect(saidOf(id).slice(1).join(' '), id).not.toMatch(/Latium/);
    // the biggest on each side where they differ (the Huns and the Danube, not Venetia on both)
    expect(saidOf('attila-dies-453ce').slice(-1)[0]).toBe('Inside, 452 CE: the Huns. Outside, 453 CE: Pannonia under Germanic peoples.');
    // and with no land, Carthage itself, not the sea road past it
    expect(saidOf('carthage-corinth-146bce').slice(-1)[0]).toBe('Outside, 146 BCE: Carthage; inside, 145 BCE, no longer.');
  });

  it('a count of places only beside their names, never “eight places and the Porta Nigra”', () => {
    // the lens turned to 251 over Dacia, where the glass is wide on a phone, and Drusus's camps on the Rhine
    for (const r of [600, 900, 1200]) {
      const line = lensLine(lensDiff(at('dacian-wars-101ce'), stateInYear(251), [23.31, 45.62], r, deps));
      expect(line, `${r} km`).not.toMatch(/(?:^|[:;,] )\w+ (?:places|towns)\b/);
    }
    const elbe = at('germania-campaigns-12bce');
    const c = lensDefault(elbe, deps)!;
    expect(lensLine(lensDiff(elbe, c, c.center, c.radiusKm, deps))).toMatch(/Mogontiacum, Vetera and two more places/);
  });

  it('says a renamed place once, on the later side, with what happened', () => {
    // the Antonine Plague's glass over Thrace: one city, not Uskudama inside and Hadrianopolis outside
    const line = lensLine(lensDiff(at('antonine-plague-165ce'), stateInYear(41), [24.5, 39.5], 600, deps));
    expect(line).toMatch(/Outside, 165 CE: .*Uskudama, refounded as Hadrianopolis/);
    expect(line.match(/Uskudama/g)?.length).toBe(1);
    expect(line.match(/Hadrianopolis/g)?.length).toBe(1);
    // the lens later than the screen: said inside
    const turned = lensLine(lensDiff(at('dacian-wars-101ce'), stateInYear(251), [23.31, 45.62], 600, deps));
    expect(turned).toMatch(/Inside, 251 CE: .*Uskudama, refounded as Hadrianopolis/);
    expect(turned.match(/Uskudama/g)?.length).toBe(1);
    // a new name with no refounding in its note is only called so
    const paestum = lensLine(lensDiff(at('tarentum-272bce'), stateInYear(-280), [14.5, 42.5], 700, deps));
    expect(paestum).toMatch(/Poseidonia, called Paestum/);
  });

  it('names a client kingdom as the power it was, as it was in its own year', () => {
    // the Julian Calendar's year over Egypt: the Ptolemies' kingdom, then the same kingdom as Rome's
    // client; and the Hasmoneans' state, a kingdom in 100 BCE and in 46 BCE Hasmonean Judaea, where
    // Pompey had left Hyrcanus high priest without the crown (the world's phase for 63 to 41 BCE)
    const line = lensLine(lensDiff(at('calendar-46bce'), stateInYear(-100), [30.2, 31.2], 600, deps));
    expect(line).toMatch(/^Inside, 100 BCE: the Ptolemaic Kingdom, the Libyans and the Hasmonean kingdom\. Outside, 46 BCE: the Ptolemaic Kingdom and Hasmonean Judaea as Rome’s clients/);
    expect(line).not.toMatch(/Egypt|Hasmonean kingdom as/);
    // never the region's own label for it, beside the power's name across the rim
    expect(line.replace(/Hasmonean Judaea/g, '')).not.toMatch(/Judaea/);
    // and once a side: the kingdom held Cyprus as well as Egypt in 46
    expect(line.split('. Outside')[1].match(/Ptolemaic/g)).toHaveLength(1);
  });

  it('sets a bare name apart from one with a status, so the status is not read as both’s', () => {
    // Egypt still the Ptolemies' after Pharsalus, Numidia Rome's client and Cyprus Rome's; by 46 Egypt
    // the client, with Cyprus again, and Numidia a province
    const line = lensLine(lensDiff(at('calendar-46bce'), lensState(at('pharsalus-48bce')), [20, 32], 1500, deps));
    expect(line).toMatch(/^Inside, 48 BCE: the Ptolemaic Kingdom; Numidia as Rome’s client; Cyprus as a Roman province\. /);
    expect(line).toMatch(/Outside, 46 BCE: the Ptolemaic Kingdom and Cyprus as Rome’s clients; Numidia as a Roman province\.$/);
    expect(line).not.toMatch(/the Ptolemaic Kingdom and Numidia as Rome’s client\b/);
  });

  it('says no name twice on one side: Carthage the city is Carthage the power', () => {
    // the names a side gives, without the words on how each stood
    const sidesOf = (line: string): string[] => {
      const two = /^Inside, [^:]+: (.*?)\. Outside, [^:]+: (.*)\.$/.exec(line);
      if (two) return [two[1], two[2]];
      const one = /^(?:Inside|Outside), [^:]+: (.*); (?:inside|outside), [^;]*$/.exec(line);
      return one ? [one[1]] : [];
    };
    const namesIn = (side: string) =>
      side
        .split(/; |, | and /)
        .map((x) => x.replace(/^(?:refounded as|renamed|called) /, '').replace(/ (?:under|as) .*$| (?:contested|held for a moment|in a breakaway state|lost to Rome)$/, '').replace(/^the /i, '').trim().toLowerCase())
        .filter((x) => x && !/^\w+ more\b/.test(x));
    const once = (line: string, what: string) => {
      for (const side of sidesOf(line)) {
        const names = namesIn(side);
        expect(names.length, `${what}: ${line}`).toBe(new Set(names).size);
      }
    };
    // Archimedes' tomb, its glass turned back to 209 BCE, at the sizes a screen gives it: the city
    // and the Carthaginians' state are one name, said once
    const i = at('archimedes-tomb-75bce');
    const c = lensDefault(i, deps)!;
    for (const r of [600, 900, 1200]) {
      const line = lensLine(lensDiff(i, c, c.center, r, deps));
      expect(line.split('. Outside')[0].match(/\bCarthage\b/g)?.length, `${r} km: ${line}`).toBe(1);
      once(line, `archimedes, ${r} km`);
    }
    // and over Italy at the Social War, turned back to the same year
    const sw = at('social-war-91bce');
    expect(lensLine(lensDiff(sw, stateInYear(-209), [14.4, 41.6], 1200, deps)).split('. Outside')[0].match(/\bCarthage\b/g)?.length).toBe(1);
    // and every entry's own glass, and the wide ones a screen fits to the lands that changed
    for (let k = 0; k < EVENTS.length; k++) {
      const d = lensDefault(k, deps);
      if (!d) continue;
      for (const r of [d.radiusKm, 900, 1200]) once(lensLine(lensDiff(k, d, d.center, r, deps)), `${EVENTS[k].id}, ${r} km`);
    }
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
    // Egypt as Rome's client in 48 BCE, not the province of Aegyptus: and the same kingdom the
    // screen draws in 285, by the same name
    const e = lensLine(lensDiff(at('library-alexandria-285bce'), stateInYear(-48), [29.9, 31.2], 600, deps));
    expect(e).toMatch(/^Inside, 48 BCE: the Ptolemaic Kingdom and Judaea as Rome’s clients; .+ Outside, 285 BCE: the Ptolemaic Kingdom\b/);
    expect(e).not.toMatch(/Aegyptus/);
    // where the other side draws no kingdom of its own there, the client is the glass's own label
    expect(regionName('aegyptus', 'client', 'Aegyptus', -48)).toBe('Egypt');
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
        // once a side: Rome's client inside and held for a moment outside are two things to say of it
        for (const side of l.split('. Outside')) expect(side.match(/Armenia/g)?.length ?? 0, `${y}, ${r} km: ${l}`).toBeLessThanOrEqual(1);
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
    // Latium under the kings has its own note, which says the map's color runs ahead of the ground:
    // the general one gives way to it, and to the legend
    expect(notes[0]).toMatch(/Latium/);
    expect(notes).not.toContain('The map colors whole provinces, not exact borders.');
    expect(notes.some((n) => /a legend, to be read as story, not record\.$/.test(n))).toBe(true);
    const t = lensDiff(at('trajan-parthia-114ce'), stateInYear(113), [44.58, 33.09], 600, deps);
    expect(lensCaveats(t, [])).toContain('Held, but not for long is hindsight: no one at the time knew it would not last.');
    // and where no note of its own speaks for the ground, the general one stands, last
    const tn = lensCaveats(t, []);
    expect(tn[tn.length - 1]).toBe('The map colors whole provinces, not exact borders.');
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

describe('the historian’s second reading', () => {
  it('limits a claim as the corpus does, says one state once, and keeps a region’s note off a sliver at the rim', () => {
    // Arsacid kings ruled Armenia until 428: the one Ardashir killed was Parthia's
    expect(LENS_PAIRS.find((x) => x.event === 'sassanids-224ce')?.line ?? '').toMatch(/last Arsacid ruler of Parthia/);
    // Zama: the client region and the Kingdom of Numidia are one state, named once on its side
    const z = at('zama-202bce');
    const zc = lensDefault(z, deps)!;
    const outside = lensLine(lensDiff(z, zc, zc.center, zc.radiusKm, deps)).split(/Inside,/)[0];
    expect((outside.match(/Numidia/g) ?? []).length).toBeLessThanOrEqual(1);
    // Pydna's clients keep their own names: Genthius's Ardiaei were never Rome's client
    const pyd = at('pydna-168bce');
    const pc0 = lensDefault(pyd, deps);
    if (pc0) expect(lensLine(lensDiff(pyd, pc0, pc0.center, pc0.radiusKm, deps))).not.toMatch(/Ardiaei[^.]*as Rome’s client/);
    // a hedge about the sources, not the map's color, leaves the general note in place
    const bk = at('bar-kokhba-132ce');
    const bd = lensDiff(bk, stateInYear(100), [35.23, 31.78], 400, deps);
    expect(lensCaveats(bd, [])).toContain('The map colors whole provinces, not exact borders.');
    // the map's own first drawings are no 'last change', with Hamilcar's Spain a conquest all the same
    for (const [id, [from, rows]] of Object.entries(LAST_CHANGE_HERE)) {
      expect(from === 'pompey-east-66bce' && rows.some(([r]) => r === 'rhodes-aegean'), id).toBe(false);
    }
    expect(EVENTS[lastChangeHere(at('scipio-spain-209bce'), deps, LENS_KM, Infinity)?.index ?? 0]?.id).toBe('barcid-spain-237bce');
    // the Peloponnesian War's glass over Syracuse grazes Latium at its rim: no Latium note there
    const p = at('peloponnesian-war-431bce');
    const pc = lensDefault(p, deps);
    if (pc) {
      const pd = lensDiff(p, pc, pc.center, pc.radiusKm, deps);
      expect(lensCaveats(pd, lensBetween(p, pc, pc.center, pc.radiusKm, deps)).some((n) => /Latium/.test(n))).toBe(false);
    }
  });
});

describe('lastChangeHere', () => {
  it('names the change around the entry’s place that the lens looks back past, never one far off', () => {
    // a proclamation at Isthmia: not Spain's provinces, the latest change anywhere on the map; and
    // not the map first drawing Macedon under Pyrrhus's entry (it was Macedon all along): nothing
    const i = at('freedom-greeks-196bce');
    expect(lastChangeHere(i, deps)).toBeNull();
    expect(lastChangeHere(i, deps, LENS_KM, Infinity)?.changes.some((c) => c.region.startsWith('hispania')) ?? false).toBe(false);
    // a land the map first draws as Rome's is a conquest, and still counts as a change somewhere
    let conquest = false;
    for (let k = 0; k < EVENTS.length && !conquest; k++) conquest = !!lastChangeHere(k, deps, LENS_KM, Infinity)?.changes.some((c) => c.from === 'unshown' && !c.to.startsWith('rival-'));
    expect(conquest).toBe(true);
    // the map turning on a rival's land is never a 'last change', anywhere
    for (let k = 0; k < EVENTS.length; k++) {
      const l = lastChangeHere(k, deps, LENS_KM, Infinity);
      // (but for a first drawing that was a conquest in its year: Hamilcar's Spain)
      if (l && EVENTS[l.index].id !== 'barcid-spain-237bce') expect(l.changes.some((c) => c.from === 'unshown' && c.to.startsWith('rival-')), EVENTS[k].id).toBe(false);
    }
    // and the lens opens on the map before that same change, however far back it is (the lens
    // looks back without a bound; only the reading's sentence is bounded)
    for (let k = 0; k < EVENTS.length; k++) {
      const c = lensDefault(k, deps);
      if (c?.rule !== 'last-change-here') continue;
      const l = lastChangeHere(k, deps, LENS_KM, Infinity)!;
      expect(c.index, EVENTS[k].id).toBeLessThan(l.index);
      expect(lensBetween(k, c, c.center, c.radiusKm, deps), EVENTS[k].id).toContain(EVENTS[l.index].id);
      // and the reading names that same change wherever it is near enough in time to name
      const near = lastChangeHere(k, deps);
      if (near) expect(near.index, EVENTS[k].id).toBe(l.index);
    }
  });

  it('looks back about a century at most: past that it says nothing rather than reach so far', () => {
    expect(LAST_CHANGE_YEARS).toBe(100);
    // Zama, 281 years before Vesuvius, made nothing of Pompeii
    expect(lastChangeHere(at('vesuvius-79ce'), deps)).toBeNull();
    expect(lastChangeHere(at('vesuvius-79ce'), deps, LENS_KM, Infinity)).not.toBeNull();
    // Aurelian's 270, sixty years before Constantinople, is near enough to name
    expect(EVENTS[lastChangeHere(at('constantinople-330ce'), deps)!.index].id).toBe('aurelian-270ce');
    for (let k = 0; k < EVENTS.length; k++) {
      const l = lastChangeHere(k, deps);
      if (l) expect(yearsBetween(EVENTS[l.index].year, EVENTS[k].year), EVENTS[k].id).toBeLessThanOrEqual(LAST_CHANGE_YEARS);
    }
  });

  it('names a change well inside any glass the globe opens there, never one grazed at the rim', () => {
    // Isthmia's 'near here' is not Zama's Italy, 450 km across the sea (nor anything: see above);
    // nor Rome's Narbonensis, 470 km off
    const isthmia = lastChangeHere(at('freedom-greeks-196bce'), deps, LENS_KM, Infinity);
    expect(isthmia && EVENTS[isthmia.index].id).not.toBe('zama-202bce');
    expect(isthmia?.changes.some((c) => c.region === 'magna-graecia') ?? false).toBe(false);
    for (const id of ['assassination-44bce', 'rubicon-49bce']) {
      expect(lastChangeHere(at(id), deps, LENS_KM, Infinity)!.changes.some((c) => c.region === 'gallia-narbonensis'), id).toBe(false);
      expect(lastChangeHere(at(id), deps)?.changes.some((c) => c.region === 'gallia-narbonensis') ?? false, id).toBe(false);
    }
    // what the reading calls near here, and the lens opens before, is there in a smaller glass on the same ground
    for (const id of ['assassination-44bce', 'rubicon-49bce']) {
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

  // the reading's 'Compare with' row names the year the entry's own lens opens on, from a small table,
  // so its room is kept from the first paint and nothing moves under the reader's eyes (weighed in the
  // browser, it came a frame late or, held back while entries passed, a moment after they stopped).
  // the table is lensOfferYear's own answer, the glass's choice: regenerated with the one above
  it('offers each entry the year its own lens opens on', async () => {
    const table: Record<string, number> = {};
    for (let i = 0; i < EVENTS.length; i++) {
      const y = lensOfferYear(i, deps);
      if (y != null && y !== EVENTS[i].year) table[EVENTS[i].id] = y;
    }
    if (env.LAST_CHANGE_WRITE) {
      await writeFile(
        new URL('./lensOffer.gen.ts', import.meta.url),
        [
          '// GENERATED by src/lib/lens.test.ts from lens.ts lensOfferYear, with the region outlines, the world and',
          '// the works the globe draws: do not edit. Regenerate with: LAST_CHANGE_WRITE=1 npx vitest run src/lib/lens.test.ts',
          '// the year the reading’s ‘Compare with’ row names for an entry, the one its lens opens on: the row keeps',
          '// its room from the first paint and shows this once the globe has its data; absent: nothing to compare',
          '',
          'export const LENS_OFFER: Record<string, number> = {',
          ...Object.entries(table).map(([id, y]) => `  '${id}': ${y},`),
          '};',
          '',
        ].join('\n')
      );
    }
    expect(LENS_OFFER).toEqual(table);
    // Bar Kokhba's is its authored 60 CE; an entry with no one place of its own has none
    expect(LENS_OFFER['bar-kokhba-132ce']).toBe(60);
    expect(LENS_OFFER['augustus-consolidates-25bce']).toBeUndefined();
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

  it('each fit the four lines a laptop’s glass shows, with any doubt beside its claim', () => {
    // a 1280 by 800 laptop shows about 160 characters whole, in the strip or in the glass; a longer
    // line is cut, and the cut fell on the doubt (Bar Kokhba's 'the colony Dio..')
    expect(LINE_MAX).toBeLessThanOrEqual(160);
    for (const p of LENS_PAIRS) expect(p.line.length, `${p.event}: ${p.line}`).toBeLessThanOrEqual(LINE_MAX);
    const line = (id: string) => LENS_PAIRS.find((p) => p.event === id)!.line;
    // the doubt comes with the claim, first in its half, so no cut can leave the claim alone
    expect(line('bar-kokhba-132ce')).toMatch(/Outside, 132 CE: Aelia Capitolina, the colony Dio blames for the revolt\b/);
    expect(line('rome-founding-753bce')).toMatch(/Outside, 753 BCE: all of Latium drawn as Rome’s from the legend’s date\./);
    expect(line('alesia-52bce')).toMatch(/Outside, 52 BCE: Gaul drawn as Roman to the Rhine, though Augustus organized its provinces only later\./);
    expect(line('dacian-wars-101ce')).toMatch(/Outside, 101 CE: Dacia drawn as a Roman province from the first of two wars/);
    // what the founding's line leaves out is in its note, which a glass over Latium keeps
    expect(hedgeOf('rome-founding-753bce')).toMatch(/one community slowly/);
  });

  it('each has a shorter line for a phone where it is long, the same two years, any doubt still beside its claim', () => {
    for (const p of LENS_PAIRS) {
      if (!p.brief) {
        expect(p.line.length, p.event).toBeLessThanOrEqual(BRIEF_MAX);
        continue;
      }
      expect(p.brief.length, `${p.event}: ${p.brief}`).toBeLessThanOrEqual(BRIEF_MAX);
      const years = (l: string) => [...l.matchAll(/(Inside|Outside), \d+ (?:BCE|CE)/g)].map((m) => m[0]);
      expect(years(p.brief), p.event).toEqual(years(p.line));
      expect(p.brief, p.event).toMatch(/^Inside, \d+ (BCE|CE): .+\. Outside, \d+ (BCE|CE): .+\.$/);
    }
    const brief = (id: string) => LENS_PAIRS.find((p) => p.event === id)!.brief;
    expect(brief('bar-kokhba-132ce')).toMatch(/Aelia Capitolina, which Dio blames for the revolt\.$/);
    expect(brief('rome-founding-753bce')).toMatch(/Latium drawn as Rome’s from the legend’s date\.$/);
    expect(brief('alesia-52bce')).toMatch(/Gaul drawn as Roman, though its provinces came with Augustus\.$/);
    expect(brief('dacian-wars-101ce')).toMatch(/Dacia drawn as a Roman province, though it became one in 106\.$/);
    expect(brief('trajan-parthia-114ce')).toMatch(/given up by Hadrian in 117\.$/);
    expect(brief('teutoburg-9ce')).toMatch(/Germania drawn as Roman, but not for long\./);
    // the lens shows them in this order, and only while it is the pair's
    const i = at('bar-kokhba-132ce');
    const c = lensDefault(i, deps)!;
    expect(lensLines(lensDiff(i, c, c.center, c.radiusKm, deps))).toEqual([c.line, brief('bar-kokhba-132ce')]);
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
    // Gaul to the Rhine: Caesar's three Gauls, fought over in 58, and the left bank of the Rhine
    expect(diffOf('alesia-52bce').territory.map((t) => `${t.region} ${t.lens} ${t.screen}`).sort()).toEqual(['gallia-aquitania contested provincial', 'gallia-belgica contested provincial', 'gallia-lugdunensis contested provincial', 'germania-inferior contested provincial', 'germania-superior contested provincial']);
    expect(terr('social-war-91bce', 'campania')).toMatchObject({ screen: 'core', lens: 'contested' });
    expect(diffOf('social-war-91bce').territory.filter((t) => ['apulia', 'lucania-bruttium', 'magna-graecia'].includes(t.region)).map((t) => `${t.lens} ${t.screen}`)).toEqual(['contested core', 'contested core', 'contested core']);
    expect(terr('mutina-43bce', 'cisalpina')).toMatchObject({ screen: 'core', lensRuler: 'the Cisalpine Gauls' });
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

describe('where the map is more certain than the sources', () => {
  it('the founding of Rome: Latium drawn as Rome’s from the legend’s date, never said to be Rome’s', () => {
    const i = at('rome-founding-753bce');
    const c = lensDefault(i, deps)!;
    expect(c).toMatchObject({ rule: 'authored', year: -770 });
    const line = lensLine(lensDiff(i, c, c.center, c.radiusKm, deps));
    expect(line).toBe(c.line);
    expect(line).not.toMatch(/Latium under Rome|Rome’s own land/);
    expect(line).toMatch(/drawn as Rome’s from the legend’s date/);
    // turned to another year, the strip keeps the note while the founding is on the screen
    const turned = lensDiff(i, stateInYear(-1000), c.center, c.radiusKm, deps);
    expect(lensLine(turned)).not.toBe(c.line);
    expect(lensCaveats(turned, [])[0]).toBe(hedgeOf('rome-founding-753bce'));
    expect(hedgeOf('rome-founding-753bce')).toMatch(/worked out seven centuries later/);
  });

  it('Achaea in 146: a province on the map, under Macedonia’s governor in fact', () => {
    const i = at('carthage-corinth-146bce');
    const hedge = hedgeOf('carthage-corinth-146bce')!;
    expect(hedge).toMatch(/27 BCE/);
    expect(LENS_HEDGES.find((h) => h.event === 'carthage-corinth-146bce')).toBeTruthy();
    // a glass over Corinth while the entry is on the screen keeps it
    const corinth = lensDiff(i, stateInYear(-147), [22.88, 37.91], 400, deps);
    expect(lensCaveats(corinth, [])).toContain(hedge);
    // the entry's own glass, on Carthage, is about Carthage
    const c = lensDefault(i, deps)!;
    expect(c.rule).toBe('destroyed');
    expect(lensCaveats(lensDiff(i, c, c.center, c.radiusKm, deps), [])).not.toContain(hedge);
    // and another entry on the screen has no use for it
    expect(lensCaveats(lensDiff(at('pydna-168bce'), stateInYear(-200), [22.88, 37.91], 400, deps), [])).not.toContain(hedge);
  });

  it('a note follows the overstatement: any glass over the region, drawn as Rome’s in the note’s years', () => {
    const achaea = hedgeOf('carthage-corinth-146bce')!;
    const latium = hedgeOf('rome-founding-753bce')!;
    expect(LENS_HEDGES.find((h) => h.region === 'achaea')).toMatchObject({ from: -146, to: -28, hedge: achaea });
    expect(LENS_HEDGES.find((h) => h.region === 'latium')).toMatchObject({ from: -753, to: -509, hedge: latium });
    // Actium's screen, its glass turned to 147 BCE over Greece: Achaea a province on the map in 31 BCE
    const actium = lensDiff(at('actium-31bce'), stateInYear(-147), [22.9, 38.5], 600, deps);
    expect(lensLine(actium)).toMatch(/Achaea/);
    expect(lensCaveats(actium, [])[0]).toBe(achaea);
    // and Actium's own glass, and Athens in 86 BCE, the historian's flag
    for (const id of ['actium-31bce', 'sulla-athens-86bce']) {
      const k = at(id);
      const c = lensDefault(k, deps)!;
      expect(lensCaveats(lensDiff(k, c, c.center, c.radiusKm, deps), []), id).toContain(achaea);
    }
    // a province of its own from 27 BCE: no note once both sides are past it
    expect(lensCaveats(lensDiff(at('first-settlement-27bce'), stateInYear(-20), [22.9, 38.5], 600, deps), [])).not.toContain(achaea);
    // nor for a sliver of it at the rim (Archimedes' tomb, at Syracuse)
    const ar = at('archimedes-tomb-75bce');
    const arc = lensDefault(ar, deps)!;
    expect(lensCaveats(lensDiff(ar, arc, arc.center, 600, deps), [])).not.toContain(achaea);
    // Latium under the kings: every regal entry's own glass says 'Latium under Rome', and keeps the note
    for (const id of ['syracuse-733bce', 'alphabet-700bce', 'tullus-alba-673bce', 'augury-priesthoods-650bce', 'ancus-ostia-642bce', 'tarquinius-priscus-616bce']) {
      const k = at(id);
      const c = lensDefault(k, deps)!;
      const d = lensDiff(k, c, c.center, c.radiusKm, deps);
      expect(lensLine(d), id).toMatch(/Latium under Rome/);
      const notes = lensCaveats(d, lensBetween(k, c, c.center, c.radiusKm, deps));
      // first, so the strip's two notes keep it
      expect(notes[0], id).toBe(latium);
      expect(notes.filter((n) => n === latium).length, id).toBe(1);
    }
    // the founding's own glass keeps it under the line it completes, once
    const f = at('rome-founding-753bce');
    const fc = lensDefault(f, deps)!;
    const fd = lensDiff(f, fc, fc.center, fc.radiusKm, deps);
    expect(lensLine(fd)).toBe(fc.line);
    expect(lensCaveats(fd, []).filter((n) => n === latium)).toEqual([latium]);
    // the Republic's Latium, both sides past the kings: no note
    expect(lensCaveats(lensDiff(at('veii-396bce'), stateInYear(-450), [12.5, 41.9], 600, deps), [])).not.toContain(latium);
  });

  it('Bar Kokhba: Aelia Capitolina as Dio’s cause, not a dated fact', () => {
    const p = LENS_PAIRS.find((q) => q.event === 'bar-kokhba-132ce')!;
    expect(p.line).not.toMatch(/renamed/);
    expect(p.line).toMatch(/Aelia Capitolina, the colony Dio blames for the revolt/);
    expect(p.hedge).toMatch(/Historia Augusta/);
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
