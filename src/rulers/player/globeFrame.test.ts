import { describe, expect, it } from 'vitest';
import { globe, k } from '../../stage/dsl';
import { ease } from '../../stage/timeline/ease';
import type { GlobeScene } from '../../stage/script';
import { crossBeats, globeCast, globeFrameAt, globeViews, globeYears, heldAt, litId, MARK_FADE, routeAt, showAt, standingAt, viewAt, wholeYear } from './globeFrame';

// Caesar's Gaul, as a story would write it
const GAUL: GlobeScene = globe('gaul', 12, {
  year: [k(0, -58), k(6, -52)],
  roman: [k(0, 'gallic-war-58bce'), k(6, 'alesia-52bce')],
  shots: [k(0, { at: [4, 46], d: 0.6 }), k(5, { at: [4.5, 47.5], d: 0.25 }), k(9, { at: [4.5, 47.5], d: 0.25 }), k(11, { at: [12.5, 41.9], d: 0.4, heading: 10 }, 'linear')],
  routes: [
    { id: 'march', path: [[6, 46], [4.5, 47.5], [2, 49]], from: 1, to: 7, ink: 'rome' },
    { id: 'retreat', path: [[2, 49], [4, 46]], from: 8, to: 10, dashed: true },
  ],
  marks: [
    { id: 'alesia', at: [4.5, 47.5], text: 'Alesia', glyph: 'siege', from: 6, to: 10 },
    { id: 'rome', at: [12.5, 41.9], text: 'Rome', from: 10 },
  ],
  lit: [{ target: { polity: 'arverni' }, from: 2, to: 9, ink: 'rival', pulse: true }, { target: { region: 'gallia-narbonensis' }, from: 0 }],
  names: 'story',
  captions: [],
  sources: ['Caesar, Gallic War 7'],
});

describe('a globe beat at a moment', () => {
  it('holds the first shot before the first key and the last after the last', () => {
    expect(viewAt(GAUL.shots, -1)).toEqual({ at: [4, 46], d: 0.6 });
    expect(viewAt(GAUL.shots, 0)).toEqual({ at: [4, 46], d: 0.6 });
    expect(viewAt(GAUL.shots, 12)).toEqual({ at: [12.5, 41.9], d: 0.4, heading: 10 });
  });

  it('flies between keys at the later key’s ease, and gives u from 0 to 1', () => {
    const v = viewAt(GAUL.shots, 2.5);
    expect('from' in v).toBe(true);
    if (!('from' in v)) return;
    expect(v.from).toEqual({ at: [4, 46], d: 0.6 });
    expect(v.to).toEqual({ at: [4.5, 47.5], d: 0.25 });
    expect(v.u).toBeCloseTo(ease('inOut', 0.5), 12);
    const lin = viewAt(GAUL.shots, 10);
    expect('from' in lin && lin.u).toBeCloseTo(0.5, 12);
  });

  it('holds a view between two keys that are the same, with nothing to plan', () => {
    expect(viewAt(GAUL.shots, 7)).toEqual({ at: [4.5, 47.5], d: 0.25 });
  });

  it('cuts to the key nearest the moment under reduced motion', () => {
    expect(viewAt(GAUL.shots, 2.5, true)).toEqual({ at: [4, 46], d: 0.6 });
    expect(viewAt(GAUL.shots, 5.01, true)).toEqual({ at: [4.5, 47.5], d: 0.25 });
    expect(viewAt(GAUL.shots, 9.5, true)).toEqual({ at: [4.5, 47.5], d: 0.25 });
    // a still a moment before the last key shows the view the flight arrives at
    expect(viewAt(GAUL.shots, 10.5, true)).toEqual({ at: [12.5, 41.9], d: 0.4, heading: 10 });
  });

  it('clamps an ease that overshoots, so a flight never runs past its ends', () => {
    const shots = [k(0, { at: [0, 0] as const, d: 1 }), k(2, { at: [10, 0] as const, d: 1 }, 'outBack')];
    for (let u = 0; u <= 2; u += 0.05) {
      const v = viewAt(shots, u);
      if ('from' in v) {
        expect(v.u).toBeGreaterThanOrEqual(0);
        expect(v.u).toBeLessThanOrEqual(1);
      }
    }
  });

  it('holds the year and Rome’s lands at their keys, never between', () => {
    expect(globeFrameAt(GAUL, 0).year).toBe(-58);
    expect(globeFrameAt(GAUL, 5.99).year).toBe(-58);
    expect(globeFrameAt(GAUL, 6).year).toBe(-52);
    expect(globeFrameAt(GAUL, -0.5).year).toBe(-58);
    expect(globeFrameAt(GAUL, 3).roman).toBe('gallic-war-58bce');
    expect(globeFrameAt(GAUL, 7).roman).toBe('alesia-52bce');
  });

  it('never gives year 0', () => {
    expect(wholeYear(0, -1)).toBe(-1);
    expect(wholeYear(0, 1)).toBe(1);
    expect(wholeYear(0.4, 1)).toBe(1);
    expect(wholeYear(Number.NaN)).toBe(-1);
    const odd = globe('odd', 4, { year: [k(0, 14), k(2, 0)], shots: [k(0, { at: [12, 42], d: 1 })], captions: [], sources: ['x'] });
    expect(globeFrameAt(odd, 3).year).toBe(1);
  });

  it('asks for the year’s Roman lands only when the beat names none', () => {
    const plain = globe('plain', 4, { year: -216, shots: [k(0, { at: [16, 41], d: 0.5 })], captions: [], sources: ['x'] });
    expect(globeFrameAt(plain, 1).roman).toBeNull();
    expect(globeFrameAt(plain, 1, { romanFor: (y) => `in-${y}` }).roman).toBe('in--216');
    expect(globeFrameAt(GAUL, 1, { romanFor: () => 'never' }).roman).toBe('gallic-war-58bce');
  });

  it('grows routes evenly from their from to their to, and keeps them drawn after', () => {
    expect(globeFrameAt(GAUL, 0.5).routes).toEqual({});
    expect(globeFrameAt(GAUL, 4).routes.march).toBeCloseTo(0.5, 12);
    expect(globeFrameAt(GAUL, 9).routes).toEqual({ march: 1, retreat: 0.5 });
    expect(routeAt(2, 2, 2)).toBe(1);
    expect(routeAt(2, 4, 1)).toBe(0);
  });

  it('fades marks in and out over a moment, and leaves out what is not showing', () => {
    expect(globeFrameAt(GAUL, 5.9).marks).toEqual({});
    expect(globeFrameAt(GAUL, 6 + MARK_FADE / 2).marks.alesia).toBeCloseTo(0.5, 9);
    expect(globeFrameAt(GAUL, 8).marks.alesia).toBe(1);
    expect(globeFrameAt(GAUL, 10 - MARK_FADE / 4).marks.alesia).toBeCloseTo(0.25, 9);
    expect(globeFrameAt(GAUL, 10).marks.alesia).toBeUndefined();
    expect(globeFrameAt(GAUL, 12).marks.rome).toBe(1);
    expect(showAt(1, 3, 1.1, 0.4, true)).toBe(1);
  });

  it('lights lands with a pulse that lands bright and breathes, and none under reduced motion', () => {
    const a = globeFrameAt(GAUL, 2.001).lit[litId(0)];
    expect(a.pulse).toBeGreaterThan(0.99);
    const mid = globeFrameAt(GAUL, 2 + 1.3).lit[litId(0)];
    expect(mid.pulse).toBeLessThan(0.01);
    expect(globeFrameAt(GAUL, 5).lit[litId(1)]).toEqual({ o: 1, pulse: 0 });
    expect(globeFrameAt(GAUL, 2.3, { reduced: true }).lit[litId(0)]).toEqual({ o: 1, pulse: 0 });
    expect(globeFrameAt(GAUL, 9.5).lit[litId(0)]).toBeUndefined();
  });

  it('is the same picture for the same moment', () => {
    for (const u of [-0.7, 0, 1.33, 4.2, 6, 9.99, 12]) expect(globeFrameAt(GAUL, u)).toEqual(globeFrameAt(GAUL, u));
  });

  it('says which names show', () => {
    expect(globeFrameAt(GAUL, 1).names).toBe('story');
    const plain = globe('plain', 4, { year: -216, shots: [k(0, { at: [16, 41], d: 0.5 })], captions: [], sources: ['x'] });
    expect(globeFrameAt(plain, 1).names).toBe('all');
  });
});

describe('what a globe beat asks of the globe beforehand', () => {
  it('casts its routes, marks and lit lands with their inks', () => {
    const cast = globeCast(GAUL);
    expect(cast.routes).toEqual([
      { id: 'march', path: GAUL.routes![0].path, ink: 'rome' },
      { id: 'retreat', path: GAUL.routes![1].path, ink: 'accent', dashed: true },
    ]);
    expect(cast.marks).toEqual([
      { id: 'alesia', at: [4.5, 47.5], text: 'Alesia', glyph: 'siege' },
      { id: 'rome', at: [12.5, 41.9], text: 'Rome' },
    ]);
    expect(cast.lit).toEqual([
      { id: 'lit-0', target: { kind: 'polity', id: 'arverni' }, ink: 'rival' },
      { id: 'lit-1', target: { kind: 'region', id: 'gallia-narbonensis' }, ink: 'accent' },
    ]);
  });

  it("casts a land the story draws itself: its ring, and only the borders it asks a line for", () => {
    const morea = { id: 'morea', ring: [[21, 38.4], [23.3, 38.2], [23.3, 36.2], [21, 36.2]] as const, border: [[[22.9, 37.95], [23.05, 37.9]]] as const };
    const scene = globe('left', 6, { year: 1449, shots: [k(0, { at: [24, 39], d: 0.3 })], lit: [{ target: { area: morea }, from: 1, ink: 'rome' }, { target: { area: { id: 'city', ring: morea.ring } }, from: 1 }], captions: [], sources: ['x'] });
    expect(globeCast(scene).lit).toEqual([
      { id: 'lit-0', target: { kind: 'area', id: 'morea', ring: morea.ring, border: morea.border }, ink: 'rome' },
      { id: 'lit-1', target: { kind: 'area', id: 'city', ring: morea.ring }, ink: 'accent' },
    ]);
  });

  it('lists its years and its views', () => {
    expect(globeYears(GAUL)).toEqual([-58, -52]);
    expect(globeViews(GAUL)).toHaveLength(4);
    expect(globeViews(GAUL)[3]).toEqual({ at: [12.5, 41.9], d: 0.4, heading: 10 });
  });

  it('reads a held track as the key in force', () => {
    expect(heldAt([k(1, 'a'), k(3, 'b')], 0)).toBe('a');
    expect(heldAt([k(1, 'a'), k(3, 'b')], 3)).toBe('b');
    expect(heldAt('c', 9)).toBe('c');
    expect(heldAt(undefined, 9)).toBeUndefined();
  });
});

describe('the corpus event standing in a year', () => {
  const EVENTS = [
    [-753, 'founding'],
    [-509, 'republic'],
    [-264, 'punic'],
    [-264, 'messana'],
    [-52, 'alesia'],
  ] as const;
  it('is the last at or before the year, the first before them all', () => {
    expect(standingAt(EVENTS, -1000)).toBe('founding');
    expect(standingAt(EVENTS, -509)).toBe('republic');
    expect(standingAt(EVENTS, -300)).toBe('republic');
    expect(standingAt(EVENTS, -264)).toBe('messana');
    expect(standingAt(EVENTS, 100)).toBe('alesia');
    expect(standingAt([], 100)).toBeNull();
  });
});

describe('one beat into the next', () => {
  const ROME: GlobeScene = globe('rome', 8, {
    year: -50,
    shots: [k(0, { at: [12.5, 41.9], d: 0.3 })],
    marks: [{ id: 'rome', at: [12.5, 41.9], text: 'Rome', from: 1 }],
    captions: [],
    sources: ['x'],
  });
  it('the leaving beat fades its marks and lands out over the first half', () => {
    const full = globeFrameAt(GAUL, 11.5);
    const half = crossBeats('leaving', GAUL, 11.5, ROME, -0.5, 0.25, 11.5);
    expect(half.marks.rome).toBeCloseTo(full.marks.rome * 0.5, 6);
    expect(crossBeats('leaving', GAUL, 11.9, ROME, -0.1, 0.5, 11.5).marks.rome).toBeUndefined();
  });
  it('the leaving beat fades its routes with them; a beat on its own, and the one arriving, show theirs in full', () => {
    expect(globeFrameAt(GAUL, 11.5).routesO).toBeUndefined();
    expect(crossBeats('leaving', GAUL, 11.5, ROME, -0.5, 0.25, 11.5).routesO).toBeCloseTo(0.5, 6);
    expect(crossBeats('leaving', GAUL, 11.9, ROME, -0.1, 0.5, 11.5).routesO).toBe(0);
    expect(crossBeats('arriving', GAUL, 11.9, ROME, -0.1, 0.75, 11.5).routesO).toBeUndefined();
  });
  it('the camera flies all through the change, from where the leaving beat stood to where the next begins', () => {
    const start = crossBeats('leaving', GAUL, 11, ROME, -1, 0, 11);
    expect(start.view).toEqual({ at: [12.5, 41.9], d: 0.4, heading: 10 });
    const mid = crossBeats('leaving', GAUL, 11.5, ROME, -0.5, 0.5, 11);
    const midNext = crossBeats('arriving', GAUL, 11.5, ROME, -0.5, 0.5, 11);
    // the same view on both sides of the change of beats
    expect(mid.view).toEqual(midNext.view);
    expect('from' in mid.view && mid.view.u).toBeCloseTo(0.5, 6);
    expect(crossBeats('arriving', GAUL, 12, ROME, 0, 1, 11).view).toEqual({ at: [12.5, 41.9], d: 0.3 });
  });
});
