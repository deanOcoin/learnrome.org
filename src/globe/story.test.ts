// a story on the globe, the parts that need no GPU: great circles, where a route's head is, a
// flight scrubbed at the story's u, the year rule, a frame applied twice, and the hand-back

import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { angleBetween, toVec } from './geo';
import { flightAt, planFlight, stepFlight, viewAt, type ViewState } from './camera';
import { isGlyph } from './labels';
import { FrameState, alongOf, greatCircle, handBack, inkVar, keepScale, lift, markOrder, pointAlong, routeStops, safeYear, toView, type HandBackTarget } from './story';
import type { GlobeFrame } from './storyTypes';
import type { MarkSpec } from '../stage/script';

const D2R = Math.PI / 180;
const at = (p: [number, number]) => toVec(p[0], p[1]);
const sameView = (a: ViewState, b: ViewState, eps = 1e-9) =>
  angleBetween(a.target, b.target) < eps && Math.abs(a.distance - b.distance) < eps && Math.abs(a.heading - b.heading) < eps && Math.abs(a.tilt - b.tilt) < eps;

// Alexander's way east, as the browser check draws it
const PELLA: [number, number] = [22.52, 40.76];
const GRANICUS: [number, number] = [27.3, 40.25];
const ISSUS: [number, number] = [36.2, 36.85];
const TYRE: [number, number] = [35.2, 33.27];
const BABYLON: [number, number] = [44.42, 32.54];
const HYDASPES: [number, number] = [73.6, 32.9];

describe('routes along great circles', () => {
  it('no step is longer than asked, and every point lies on the great circle of its leg', () => {
    const line = greatCircle([PELLA, BABYLON], 0.4);
    const a = at(PELLA);
    const b = at(BABYLON);
    const n = new Vector3().crossVectors(a, b).normalize();
    for (let i = 1; i < line.length; i++) expect(angleBetween(at(line[i - 1]), at(line[i])) / D2R).toBeLessThanOrEqual(0.4 + 1e-9);
    for (const p of line) expect(Math.abs(n.dot(at(p)))).toBeLessThan(1e-9);
    expect(angleBetween(at(line[0]), a)).toBeLessThan(1e-12);
    expect(angleBetween(at(line[line.length - 1]), b)).toBeLessThan(1e-9);
  });

  it('bends north of the straight lon/lat line on a long east-west leg, as a great circle does', () => {
    const line = greatCircle([BABYLON, HYDASPES], 0.4);
    const mid = line[Math.floor(line.length / 2)];
    expect(mid[1]).toBeGreaterThan((BABYLON[1] + HYDASPES[1]) / 2 + 0.5);
  });

  it('runs on past 180 rather than jumping across the planet', () => {
    const line = greatCircle(
      [
        [175, 10],
        [-175, 12],
      ],
      0.4
    );
    for (let i = 1; i < line.length; i++) expect(Math.abs(line[i][0] - line[i - 1][0])).toBeLessThan(1);
    expect(line[line.length - 1][0]).toBeCloseTo(185, 6);
  });

  it('the stops fall where the arc length says, from 0 to 1', () => {
    const path = [PELLA, GRANICUS, ISSUS, TYRE, BABYLON];
    const s = routeStops(path);
    expect(s[0]).toBe(0);
    expect(s[s.length - 1]).toBeCloseTo(1, 12);
    for (let i = 1; i < s.length; i++) expect(s[i]).toBeGreaterThan(s[i - 1]);
    const legs = path.slice(1).map((p, i) => angleBetween(at(path[i]), at(p)));
    const total = legs.reduce((x, y) => x + y, 0);
    expect(s[1]).toBeCloseTo(legs[0] / total, 12);
  });

  it("a route's head is where the line has got to, by arc length", () => {
    const a = alongOf(greatCircle([PELLA, ISSUS, BABYLON], 0.4));
    expect(angleBetween(pointAlong(a, 0), at(PELLA))).toBeLessThan(1e-9);
    expect(angleBetween(pointAlong(a, 1), at(BABYLON))).toBeLessThan(1e-9);
    // at the first stop's share of the length, the head is at Issus
    const stop = routeStops([PELLA, ISSUS, BABYLON])[1];
    expect(angleBetween(pointAlong(a, stop), at(ISSUS))).toBeLessThan(1e-6);
    // halfway is on the line itself, not on a chord across the bend at Issus
    const half = pointAlong(a, 0.5);
    expect(Math.min(...a.pts.map((p) => angleBetween(p, half))) / D2R).toBeLessThan(0.4);
  });
});

describe('a flight scrubbed at the story time', () => {
  const from = { at: PELLA, d: 0.6 } as const;
  const to = { at: HYDASPES, d: 0.3, heading: 20 } as const;

  it('follows the same curve the app flies: stepFlight at time t is the path at its eased t', () => {
    const f = planFlight(toView(from), toView(to), 1000, false);
    for (const t of [0, 0.1, 0.33, 0.5, 0.71, 0.9, 1]) {
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const a = viewAt(0, 0, 1);
      const b = viewAt(0, 0, 1);
      stepFlight(f, 1000 + t * f.duration, a);
      flightAt(f, e, b);
      expect(sameView(a, b, 1e-12), `t ${t}`).toBe(true);
    }
  });

  it('adds no easing of its own, starts and ends exactly on the two views, and rises between them', () => {
    const s = new FrameState();
    const view = viewAt(0, 0, 1);
    const frame = (u: number): GlobeFrame => ({ view: { from, to, u }, year: -334, roman: null, routes: {}, marks: {}, lit: {}, names: 'all' });
    s.step(frame(0), view);
    expect(sameView(view, toView(from), 1e-9)).toBe(true);
    s.step(frame(1), view);
    expect(sameView(view, toView(to), 1e-9)).toBe(true);
    const f = planFlight(toView(from), toView(to), 0, false);
    const want = viewAt(0, 0, 1);
    for (const u of [0.25, 0.5, 0.75]) {
      s.step(frame(u), view);
      flightAt(f, u, want);
      expect(sameView(view, want, 1e-12), `u ${u}`).toBe(true);
    }
    s.step(frame(0.5), view);
    expect(view.distance).toBeGreaterThan(0.6);
  });
});

describe('a shot on a narrow screen', () => {
  it('stands back on a phone held upright so the middle of a 16:9 shot still shows; a wide screen is as composed', () => {
    expect(keepScale(1440, 900)).toBe(1);
    expect(keepScale(1920, 1080)).toBe(1);
    expect(keepScale(390, 844)).toBeCloseTo((0.6 * 16) / 9 / (390 / 844), 12);
    expect(keepScale(844, 390)).toBe(1);
    expect(keepScale(0, 0)).toBe(1);
  });

  it('a flight on a phone is the same flight between the stood-back views', () => {
    const s = new FrameState();
    const v = viewAt(0, 0, 1);
    const from = { at: PELLA, d: 0.4 } as const;
    const to = { at: BABYLON, d: 0.5 } as const;
    const k = keepScale(390, 844);
    s.step({ view: { from, to, u: 1 }, year: -331, roman: null, routes: {}, marks: {}, lit: {}, names: 'all' }, v, k);
    expect(v.distance).toBeCloseTo(0.5 * k, 12);
    // the same frame on a turned phone is applied again
    expect(s.step({ view: { from, to, u: 1 }, year: -331, roman: null, routes: {}, marks: {}, lit: {}, names: 'all' }, v, 1).view?.distance).toBeCloseTo(0.5, 12);
  });
});

describe('the year a frame shows', () => {
  it('is never 0: a 0 keeps the year shown, or steps to the side it came from', () => {
    expect(safeYear(-334, null)).toBe(-334);
    expect(safeYear(-333.6, null)).toBe(-334);
    expect(safeYear(0, -1)).toBe(-1);
    expect(safeYear(0, 1)).toBe(1);
    expect(safeYear(-0.3, null)).toBe(-1);
    expect(safeYear(0.3, null)).toBe(1);
    expect(safeYear(0, null)).toBe(1);
    expect(safeYear(Number.NaN, -40)).toBe(-40);
  });

  it('a frame asking for year 0 changes nothing', () => {
    const s = new FrameState();
    const v = viewAt(0, 0, 1);
    const f = (year: number): GlobeFrame => ({ view: { at: [12.5, 41.9], d: 0.3 }, year, roman: null, routes: {}, marks: {}, lit: {}, names: 'all' });
    expect(s.step(f(-1), v).year).toBe(-1);
    expect(s.step(f(0), v).year).toBeNull();
    expect(s.shownYear).toBe(-1);
    expect(s.step(f(1), v).year).toBe(1);
  });
});

describe('a frame applied', () => {
  const frame: GlobeFrame = {
    view: { at: [44.42, 32.54], d: 0.22, heading: 10, tilt: 20 },
    year: -331,
    roman: 'pyrrhic-war',
    routes: { east: 0.4 },
    marks: { gaugamela: 1, issus: 0.5 },
    lit: { macedon: { o: 0.8, pulse: 0.2 } },
    names: 'story',
  };

  it('a second time changes nothing and asks for no new picture', () => {
    const s = new FrameState();
    const v = viewAt(0, 0, 1);
    const first = s.step(frame, v);
    expect(first.view && first.year === -331 && first.roman === 'pyrrhic-war' && first.layers).toBeTruthy();
    expect(v.heading).toBeCloseTo(10 * D2R, 12);
    expect(v.tilt).toBeCloseTo(20 * D2R, 12);
    // a copy, not the same object: equal by value is the same frame
    const again = s.step(JSON.parse(JSON.stringify(frame)) as GlobeFrame, v);
    expect(again).toEqual({ view: null, year: null, roman: null, layers: false });
  });

  it('only what moved is asked for: a route growing, a mark fading, the names', () => {
    const s = new FrameState();
    const v = viewAt(0, 0, 1);
    s.step(frame, v);
    expect(s.step({ ...frame, routes: { east: 0.41 } }, v)).toEqual({ view: null, year: null, roman: null, layers: true });
    expect(s.step({ ...frame, routes: { east: 0.41 }, names: 'all' }, v).layers).toBe(true);
    expect(s.step({ ...frame, routes: { east: 0.41 }, names: 'all', roman: null }, v)).toEqual({ view: null, year: null, roman: null, layers: false });
    // a route left out is hidden: that is a change too
    expect(s.step({ ...frame, routes: {}, names: 'all' }, v).layers).toBe(true);
  });

  it("a leaving beat's routes fading is a change; left out is the same as in full", () => {
    const s = new FrameState();
    const v = viewAt(0, 0, 1);
    s.step(frame, v);
    expect(s.step({ ...frame, routesO: 1 }, v).layers).toBe(false);
    expect(s.step({ ...frame, routesO: 0.6 }, v).layers).toBe(true);
    expect(s.step({ ...frame, routesO: 0.6 }, v).layers).toBe(false);
    expect(s.step(frame, v).layers).toBe(true);
  });

  it('after a reset everything is applied again', () => {
    const s = new FrameState();
    const v = viewAt(0, 0, 1);
    s.step(frame, v);
    s.reset();
    const d = s.step(frame, v);
    expect(d.view && d.year === -331 && d.roman === 'pyrrhic-war' && d.layers).toBeTruthy();
  });
});

describe('handing the globe back', () => {
  type Call = [string, ...unknown[]];
  const recorder = () => {
    const calls: Call[] = [];
    const t: HandBackTarget<string> = {
      setInsets: (...a) => void calls.push(['setInsets', ...a]),
      setAvoid: (...a) => void calls.push(['setAvoid', ...a]),
      setVeil: (...a) => void calls.push(['setVeil', ...a]),
      setYear: (...a) => void calls.push(['setYear', ...a]),
      setRoman: (...a) => void calls.push(['setRoman', ...a]),
      setEvent: (...a) => void calls.push(['setEvent', ...a]),
      setSelection: (...a) => void calls.push(['setSelection', ...a]),
      flyTo: (...a) => void calls.push(['flyTo', ...a]),
      setView: (...a) => void calls.push(['setView', ...a]),
    };
    return { t, calls };
  };
  const app = {
    insets: { top: 56, right: 0, bottom: 120, left: 420 },
    avoid: [{ x: 10, y: 10, w: 100, h: 30 }],
    veil: true,
    year: -216,
    control: { latium: 'core' } as unknown as Parameters<HandBackTarget<string>['setRoman']>[0],
    graphics: 'cannae-graphics',
    selection: { kind: 'polity' as const, id: 'carthage' },
  };
  const back = viewAt(15, 40, 1.2);

  it("re-applies the app's picture at once: insets first, the year without a fade, Rome without a flash, its lines drawn", () => {
    const { t, calls } = recorder();
    handBack(t, app, { view: back, watched: true, reframe: null });
    expect(calls.map((c) => c[0])).toEqual(['setInsets', 'setAvoid', 'setVeil', 'setYear', 'setRoman', 'setEvent', 'setSelection', 'flyTo']);
    // flying back, the planet glides to its place beside the chrome
    expect(calls[0]).toEqual(['setInsets', app.insets, false]);
    expect(calls[3]).toEqual(['setYear', -216, true]);
    expect(calls[4]).toEqual(['setRoman', app.control, [], true]);
    expect(calls[5]).toEqual(['setEvent', 'cannae-graphics', true]);
    expect(calls[6]).toEqual(['setSelection', app.selection]);
    expect(calls[7][1]).toBe(back);
  });

  it('cuts back when nobody was watching, and frames a new event rather than going back', () => {
    const a = recorder();
    handBack(a.t, app, { view: back, watched: false, reframe: null });
    expect(a.calls[a.calls.length - 1][0]).toBe('setView');
    expect(a.calls[0]).toEqual(['setInsets', app.insets, true]);
    const b = recorder();
    let framed = 0;
    handBack(b.t, app, { view: back, watched: true, reframe: () => framed++ });
    expect(framed).toBe(1);
    expect(b.calls.some((c) => c[0] === 'flyTo' || c[0] === 'setView')).toBe(false);
    // a framing measures the free area, so the insets are in place first
    expect(b.calls[0]).toEqual(['setInsets', app.insets, true]);
  });
});

describe("a story's marks and inks", () => {
  it('a dark ink is lifted toward white until its lines read; a bright one is left alone', () => {
    const lum = (c: readonly number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    const teal: [number, number, number] = [0.048, 0.147, 0.195];
    const up = lift(teal, 0.3);
    expect(lum(up)).toBeCloseTo(0.3, 9);
    // the same hue, paler: blue still leads green, green still leads red
    expect(up[2] > up[1] && up[1] > up[0]).toBe(true);
    const gold: [number, number, number] = [0.69, 0.37, 0.05];
    expect(lift(gold, 0.3)).toEqual(gold);
  });

  it('every glyph a story can name is one the globe draws', () => {
    const names: NonNullable<MarkSpec['glyph']>[] = ['dot', 'battle', 'siege', 'founding', 'death', 'crown', 'ship', 'city'];
    for (const n of names) expect(isGlyph(n), n).toBe(true);
  });

  it("a story's ink names become the app's colour variables; a variable passes through", () => {
    expect(inkVar('--color-accent')).toBe('--color-accent');
    expect(inkVar('rome')).toBe('--color-status-core');
    expect(inkVar('accent')).toBe('--color-accent');
    for (const k of ['rival', 'ink', 'sea']) expect(inkVar(k).startsWith('--color-')).toBe(true);
  });
});

describe("a beat's marks named in order", () => {
  it('east to west, so a name to the right of its point never lies over a point placed later', () => {
    // Alexandria's name ran east over Pelusium's point in Cleopatra's exile
    const marks = [
      { id: 'alexandria', at: [29.9, 31.2] as [number, number] },
      { id: 'pelusium', at: [32.55, 31.04] as [number, number] },
      { id: 'rome', at: [12.5, 41.9] as [number, number] },
    ];
    expect(markOrder(marks)).toEqual([1, 0, 2]);
  });
  it('keeps the order it was given where two share a meridian', () => {
    expect(markOrder([{ at: [20, 40] }, { at: [20, 30] }, { at: [21, 0] }])).toEqual([2, 0, 1]);
  });
});
