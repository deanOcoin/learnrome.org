import { describe, expect, it } from 'vitest';
import { besideOf, labelOf, lookOf, nearestLine, offLine, partsOf, sitesIn, stands } from './works';
import { boxOf, type LonLat } from './geo';
import type { LineWork, SiteWork, Work } from '../data/works/types';

const base = { rank: 1 as const, note: 'A note that is long enough to pass for a real one.', sources: ['Livy 9.29'] };
const appia: LineWork = {
  ...base,
  id: 'via-appia',
  kind: 'road',
  name: 'Via Appia',
  rome: true,
  course: 'Rome to Brundisium',
  label: [15.8, 40.96],
  stretches: [
    { from: -312, path: [[12.48, 41.89], [13.25, 41.29], [14.25, 41.08]] },
    { from: -264, path: [[14.25, 41.08], [15.82, 40.96], [17.94, 40.64]] },
  ],
};
const wall: LineWork = { ...base, id: 'antonine-wall', kind: 'wall', name: 'The Antonine Wall', rome: true, rank: 2, course: 'the Forth to the Clyde', stretches: [{ from: 142, to: 162, path: [[-3.6, 56.0], [-4.5, 55.9]] }] };
const silk: LineWork = { ...base, id: 'silk-road', kind: 'route', name: 'The Silk Road', course: "Chang'an to Antioch", stretches: [{ from: -120, path: [[108.9, 34.3], [94.7, 40.1]] }] };
const pharos: SiteWork = { ...base, id: 'pharos', kind: 'site', name: 'The Pharos', what: 'A lighthouse', at: [29.885, 31.214], in: 'alexandria', from: -280 };
const library: SiteWork = { ...base, id: 'library', kind: 'site', name: 'The Library', what: 'A library', at: [29.9, 31.2], in: 'alexandria', from: -285, rank: 2 };
const colossus: SiteWork = { ...base, id: 'colossus', kind: 'site', name: 'The Colossus', what: 'A bronze statue of the sun god', at: [28.23, 36.45], from: -280, to: -226, end: 'An earthquake brought it down.' };
const WORKS: Work[] = [appia, wall, silk, library, pharos, colossus];

describe('the works on the globe', () => {
  it('stand from their first year to their last, or to the end where they have none', () => {
    expect(stands(-312, undefined, -313)).toBe(false);
    expect(stands(-312, undefined, -312)).toBe(true);
    expect(stands(-312, undefined, 476)).toBe(true);
    expect(stands(142, 162, 162)).toBe(true);
    expect(stands(142, 162, 163)).toBe(false);
  });

  it('are drawn a stretch at a time, each in its look', () => {
    const parts = partsOf(WORKS);
    expect(parts.map((p) => p.key)).toEqual(['via-appia#0', 'via-appia#1', 'antonine-wall#0', 'silk-road#0']);
    expect(parts.map((p) => p.look)).toEqual(['road', 'road', 'wall', 'route']);
    expect(lookOf({ ...appia, rome: undefined })).toBe('roadOther');
    expect(lookOf({ ...wall, rome: undefined })).toBe('wallOther');
  });

  it('put a single work on its city where it stood in one, the best known first', () => {
    const { own, inPlace } = sitesIn(WORKS, -250);
    expect(own.map((w) => w.id)).toEqual(['colossus']);
    expect(inPlace.get('alexandria')?.map((w) => w.id)).toEqual(['pharos', 'library']);
    // the Colossus fell in 226, and nothing of these stood in 300
    expect(sitesIn(WORKS, -200).own).toEqual([]);
    expect(sitesIn(WORKS, -300).inPlace.size).toBe(0);
  });

  it('name a line where its author put the name, once the road has got that far', () => {
    expect(labelOf(appia, -313)).toBeNull();
    // only Rome to Capua stands: the name waits at its middle
    expect(labelOf(appia, -300)).toEqual([13.25, 41.29]);
    expect(labelOf(appia, -200)).toEqual([15.8, 40.96]);
    expect(labelOf(wall, 200)).toBeNull();
  });

  it('measure how far a point is from a line, in degrees about the point', () => {
    const line: LonLat[] = [[10, 40], [12, 40]];
    expect(offLine([11, 40], line)).toBeCloseTo(0, 6);
    expect(offLine([11, 40.1], line)).toBeCloseTo(0.1, 6);
    // past its end, to the end itself; and a degree of longitude is shorter than one of latitude there
    expect(offLine([12.5, 40], line)).toBeCloseTo(0.5 * Math.cos((40 * Math.PI) / 180), 6);
  });

  it('find the line a pointer is on, and none beyond its reach', () => {
    const lines = [
      { id: 'a', line: [[10, 40], [12, 40]] as LonLat[] },
      { id: 'b', line: [[10, 40.3], [12, 40.3]] as LonLat[] },
    ].map((l) => ({ ...l, box: boxOf([l.line]) }));
    expect(nearestLine([11, 40.05], lines, 0.2)?.id).toBe('a');
    expect(nearestLine([11, 40.2], lines, 0.2)?.id).toBe('b');
    expect(nearestLine([11, 40.7], lines, 0.2)).toBeNull();
    expect(nearestLine([14, 40], lines, 0.2)).toBeNull();
  });
  it('sets a line’s name beside the line, on the side its stroke does not cross', () => {
    // across the screen: above. up the screen: to the right. slanting: above, on the side the line leans away from
    expect(besideOf([10, 40], [[[8, 40], [12, 40]]])).toEqual([0, -1]);
    expect(besideOf([10, 40], [[[10, 38], [10, 42]]])).toEqual([1, 0]);
    expect(besideOf([10, 40], [[[8, 38.5], [12, 41.5]]])).toEqual([-1, -1]);
    expect(besideOf([10, 40], [[[8, 41.5], [12, 38.5]]])).toEqual([1, -1]);
    // by the stretch nearest the name, of several
    expect(besideOf([10, 40], [[[20, 30], [20, 50]], [[9, 40], [11, 40]]])).toEqual([0, -1]);
    // longitude narrows with latitude: two degrees east for one north is a slant at 60 north, not a line across
    expect(besideOf([10, 60], [[[8, 59.5], [12, 60.5]]])).toEqual([-1, -1]);
    expect(besideOf([10, 0], [[[8, -0.1], [12, 0.1]]])).toEqual([0, -1]);
    // ten degrees off level is a slant already: straight above, the line would rise through the name's end
    expect(besideOf([10, 0], [[[8, -0.4], [12, 0.4]]])).toEqual([-1, -1]);
  });
});
