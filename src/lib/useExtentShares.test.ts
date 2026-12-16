// the silhouette of Rome's reach on the timeline: steps at the events, held inside the strip

import { describe, expect, it } from 'vitest';
import { reachPath } from './useExtentShares';

const box = { lo: 10, hi: 110, base: 50, height: 20 };
// the points of an svg path made of M and L only
const points = (d: string) => [...d.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);

describe('reachPath', () => {
  it('steps at each event: what was held stays until the next event changes it', () => {
    const p = reachPath([10, 50, 90], [0, 1, 0.5], box)!;
    // up at 50 (from the level held since 10), down at 90, then on to the strip's end
    expect(points(p.line)).toEqual([
      [10, 49],
      [50, 49],
      [50, 29],
      [90, 29],
      [90, 39],
    ]);
  });

  it('closes its area on the baseline under its first and last points', () => {
    const p = reachPath([10, 50, 90], [0, 1, 0.5], box)!;
    expect(p.area.startsWith(p.line)).toBe(true);
    expect(p.area.endsWith('L90 50L10 50Z')).toBe(true);
  });

  it('runs a level held to the end on to the last event', () => {
    const p = reachPath([10, 30, 100], [0.5, 0.5, 0.5], box)!;
    expect(points(p.line)).toEqual([
      [10, 39],
      [100, 39],
    ]);
  });

  it('leaves out what lies well past either end and holds the rest inside the strip', () => {
    const p = reachPath([-100, 0, 60, 140, 400], [1, 0, 0.5, 0.5, 1], box)!;
    const xs = points(p.line).map(([x]) => x);
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(10);
    expect(Math.max(...xs)).toBeLessThanOrEqual(110);
    // the share at -100 is not drawn: the line starts at the share at 0
    expect(points(p.line)[0]).toEqual([10, 49]);
  });

  it('draws nothing with nothing to draw', () => {
    expect(reachPath([], [], box)).toBeNull();
    expect(reachPath([500], [1], box)).toBeNull();
  });
});
