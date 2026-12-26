import { describe, expect, it } from 'vitest';
import { EVENTS } from '../data/events';
import { MAX_DISTANCE, MIN_DISTANCE } from '../globe/camera';
import { WORKS } from '../data/works';
import { PRELUDE_ENDS_ON, PRELUDE_S, PRELUDE_YEARS, SILK_WAY, makePrelude, preludeYear, trunkOf } from './preludeScript';
import { GROWTH_REST } from './useRomeGrows';

const start = { at: [22, 30] as const, d: 3.2 };
const end = { at: [17, 40.5] as const, d: 1.62 };
const film = makePrelude({ start, end, events: EVENTS });
const times = Array.from({ length: Math.round(PRELUDE_S * 20) + 1 }, (_, i) => i / 20);
const frames = times.map((t) => ({ t, ...film.at(t) }));

describe("the opening's film", () => {
  it('runs from the story’s first year to Rome at its widest, never back and never through a year 0', () => {
    expect(preludeYear(0)).toBe(EVENTS[0].year);
    expect(preludeYear(PRELUDE_S)).toBe(EVENTS.find((e) => e.id === PRELUDE_ENDS_ON)!.year);
    for (let i = 1; i < frames.length; i++) expect(frames[i].year, `at ${frames[i].t}`).toBeGreaterThanOrEqual(frames[i - 1].year);
    expect(frames.filter((f) => f.year === 0 || f.frame.year === 0)).toEqual([]);
  });

  it('asks the world layer only for the years it has built ahead, none later than the year it shows', () => {
    for (const f of frames) {
      expect(PRELUDE_YEARS, `at ${f.t}`).toContain(f.frame.year);
      expect(f.frame.year).toBeLessThanOrEqual(f.year);
    }
    expect([...PRELUDE_YEARS].sort((a, b) => a - b)).toEqual(PRELUDE_YEARS);
  });

  it('shows Rome’s lands as the corpus has them, and ends on the map the opening rests on', () => {
    const ids = new Set(EVENTS.map((e) => e.id));
    // from the first entry's own map, whatever entry the app has open (the film asked for again)
    expect(frames[0].frame.roman).toBe(EVENTS[0].id);
    for (const f of frames) if (f.frame.roman) expect(ids.has(f.frame.roman), f.frame.roman).toBe(true);
    expect(frames[frames.length - 1].frame.roman).toBe(PRELUDE_ENDS_ON);
    expect(PRELUDE_ENDS_ON).toBe(GROWTH_REST);
    // every step lands in its own year or after
    for (const f of frames) if (f.frame.roman) expect(EVENTS.find((e) => e.id === f.frame.roman)!.year).toBeLessThanOrEqual(f.year);
  });

  it('lets the last advance finish before bringing up the full borders', () => {
    const settled = frames.find((f) => !f.frame.flowing)!;
    const arrival = frames.find((f) => f.frame.roman === PRELUDE_ENDS_ON)!;
    expect(settled.t - arrival.t).toBeGreaterThanOrEqual(0.57);
    expect(settled.t).toBeLessThan(19);
    expect(frames.filter((f) => f.t >= settled.t).every((f) => !f.frame.flowing)).toBe(true);
  });

  it('begins where the camera stands and keeps to what the camera can do', () => {
    expect(film.shots[0].view).toBe(start);
    for (const s of film.shots) {
      expect(s.view.d).toBeGreaterThanOrEqual(MIN_DISTANCE);
      expect(s.view.d).toBeLessThanOrEqual(MAX_DISTANCE);
    }
    expect(film.shots.map((s) => s.t)).toEqual([...film.shots.map((s) => s.t)].sort((a, b) => a - b));
    expect(film.shots[film.shots.length - 1].t).toBe(PRELUDE_S);
  });

  it('counts down the film’s own seconds, including the first fraction of one', () => {
    expect(film.at(0).seconds).toBe(25);
    for (let left = 24; left >= 0; left--) {
      const t = PRELUDE_S - left;
      expect(film.at(t - 0.001).seconds).toBe(left + 1);
      expect(film.at(t).seconds).toBe(left);
    }
    expect(film.at(30).seconds).toBe(0);
    expect(film.at(5).seconds).toBe(20);
  });

  it('stands back a little for Italy on a phone and flies to the card’s own view on both', () => {
    const phone = makePrelude({ start, end, compact: true, events: EVENTS });
    phone.shots.forEach(({ t, view }, i) => {
      const usual = film.shots[i].view;
      expect(view.at).toEqual(usual.at);
      if (t >= 6 && t <= 15) {
        expect(view.d).toBeGreaterThan(usual.d);
        expect(view.d).toBeLessThan(usual.d * 1.2);
      } else expect(view.d).toBe(usual.d);
    });
    for (const f of [film, phone]) {
      expect(f.at(PRELUDE_S).frame.view).toMatchObject({ to: end, u: 1 });
      expect(f.at(0).card).toBe(1);
      expect(f.at(22.6).card).toBe(0);
      expect(f.at(PRELUDE_S).card).toBe(1);
      const home = times.filter((t) => t > 22.6).map((t) => f.at(t));
      for (let i = 1; i < home.length; i++) {
        expect(home[i].card - home[i - 1].card).toBeGreaterThanOrEqual(0);
        expect(home[i].card - home[i - 1].card).toBeLessThan(0.05);
      }
    }
  });

  it('leaves nothing of its own on the globe as it begins or as it ends', () => {
    for (const f of [frames[0], frames[frames.length - 1]]) {
      expect(Object.values(f.frame.marks).every((o) => o === 0), `marks at ${f.t}`).toBe(true);
      expect(Object.values(f.frame.lit).every((l) => l.o === 0), `lit at ${f.t}`).toBe(true);
      expect(Object.values(f.frame.routes).every((p) => p === 0) || f.frame.routesO === 0, `routes at ${f.t}`).toBe(true);
      expect(f.frame.names).toBe('all');
      expect(f.line).toBe('');
    }
  });

  it('keeps every opacity and every share of a line between nought and one', () => {
    for (const f of frames) {
      const shares = [...Object.values(f.frame.marks), ...Object.values(f.frame.routes), ...Object.values(f.frame.lit).flatMap((l) => [l.o, l.pulse]), f.frame.routesO ?? 1];
      expect(shares.every((x) => x >= 0 && x <= 1), `at ${f.t}`).toBe(true);
      expect(Object.keys(f.frame.marks).every((id) => film.cast.marks.some((m) => m.id === id))).toBe(true);
      expect(Object.keys(f.frame.routes).every((id) => film.cast.routes.some((r) => r.id === id))).toBe(true);
      expect(Object.keys(f.frame.lit).every((id) => film.cast.lit.some((l) => l.id === id))).toBe(true);
    }
  });

  it('says a few short lines, one at a time, each long enough to read', () => {
    const said = [...new Set(frames.map((f) => f.line).filter(Boolean))];
    expect(said.length).toBeGreaterThanOrEqual(5);
    for (const line of said) {
      expect(line.length, line).toBeLessThanOrEqual(100);
      expect(line, line).toMatch(/[.]$/);
      // the tells docs/content/VOICE.md lists
      expect(line, line).not.toMatch(/[—;]| - /);
      const shown = frames.filter((f) => f.line === line);
      // on screen in one run, for at least a quarter of a second a word
      expect(shown[shown.length - 1].t - shown[0].t, line).toBeGreaterThanOrEqual(line.split(' ').length * 0.25 - 0.1);
      expect(shown.length - 1, line).toBe(Math.round((shown[shown.length - 1].t - shown[0].t) * 20));
    }
  });

  it('keeps the count on the year a line names until that line is all but gone', () => {
    // it may run up to the year under the line; a count that has moved on reads as a mistake
    // (291 BCE stood over '312 BCE.'). Hannibal's two years are his line's own
    const named = [...new Set(frames.map((f) => f.line))].flatMap((line) => {
      const m = /^(?:About )?(\d+) BCE/.exec(line);
      return m ? [[line, -Number(m[1])] as const] : [];
    });
    expect(named.length).toBeGreaterThanOrEqual(4);
    for (const [line, year] of named) {
      const gone = frames.filter((f) => f.line === line && f.year > year + 3);
      expect(gone.length / 20, line).toBeLessThanOrEqual(0.5);
    }
  });

  it('draws Hannibal’s road to Cannae and the silk’s from Luoyang to Antioch', () => {
    const march = film.cast.routes.find((r) => r.id === 'march')!;
    expect(march.path[march.path.length - 1]).toEqual(EVENTS.find((e) => e.id === 'cannae-216bce')!.markers![0].at);
    expect(march.path.length).toBeGreaterThan(6);
    const silk = film.cast.routes.find((r) => r.id === 'silk')!;
    expect(silk.path[0][0]).toBeGreaterThan(100);
    expect(silk.path[silk.path.length - 1][0]).toBeLessThan(40);
    // the works' own course is taken where there is one, from Luoyang
    const own = [[108.87, 34.31], [36.16, 36.2]] as const;
    expect(makePrelude({ start, end, events: EVENTS, silk: own }).cast.routes.find((r) => r.id === 'silk')!.path).toEqual([[112.62, 34.72], ...own]);
  });

  it('follows the Silk Road the globe draws, one way through its branches, from Chang’an to Antioch', () => {
    const road = WORKS.find((w) => w.id === 'silk-road');
    expect(road?.kind).toBe('route');
    if (!road || road.kind === 'site') return;
    const trunk = trunkOf(road.stretches);
    expect(trunk[0][0]).toBeGreaterThan(105);
    expect(trunk[trunk.length - 1]).toEqual([36.16, 36.2]);
    // always westward on the whole, and no point twice: it never doubles back along a branch
    expect(new Set(trunk.map((p) => p.join())).size).toBe(trunk.length);
    expect(trunk.length).toBeGreaterThan(40);
    // a route in one piece is its own trunk
    expect(trunkOf([{ path: [[1, 2], [3, 4]] }])).toEqual([[1, 2], [3, 4]]);
  });

  it('takes the Silk Road by Bactra, through the Kushans its last line names', () => {
    const road = WORKS.find((w) => w.id === 'silk-road');
    if (!road || road.kind === 'site') throw new Error('no silk road');
    const way = trunkOf(road.stretches, SILK_WAY).map((p) => p.join());
    // south of the desert to Yarkand, over the Pamirs to Bactra, and on by Merv to Antioch
    for (const at of [[79.83, 37.07], [77.24, 38.42], [66.9, 36.76], [62.18, 37.66], [36.16, 36.2]]) expect(way, at.join()).toContain(at.join());
    // not on to Kashgar and Samarkand, the northern way
    expect(way).not.toContain('75.99,39.47');
    expect(way).not.toContain('66.98,39.67');
    expect(new Set(way).size).toBe(way.length);
    // at a fork with nothing preferred it takes the first written, and a preferred branch part way along is followed from its waypoint
    const fork = [{ path: [[9, 0], [8, 0], [7, 0]] as [number, number][], course: 'main' }, { path: [[8, 0], [8, 1]] as [number, number][], course: 'side' }];
    expect(trunkOf(fork)).toEqual([[9, 0], [8, 0], [7, 0]]);
    expect(trunkOf(fork, (c) => c === 'side')).toEqual([[9, 0], [8, 0], [8, 1]]);
  });
});
