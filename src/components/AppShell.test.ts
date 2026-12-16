import { describe, expect, it } from 'vitest';
import { besideWidth, yearClear } from './AppShell';

// the camera's free area starts this far in from the left, so the circle an entry's places are
// fitted into keeps clear of the year in the top-left corner (the year's block: right 290, foot 190)
const FIT = 0.82;
const block = { right: 290, bottom: 190 };

/** the circle the camera fits places into, for a free area from left to x1 and top to y1 */
function circle(left: number, x1: number, top: number, y1: number) {
  const w = x1 - left;
  const h = y1 - top;
  return { cx: left + w / 2, cy: top + h / 2, r: (FIT * Math.min(w, h)) / 2 };
}

/** how far the circle stands from the year's block (negative: it runs under it) */
function clearance(c: { cx: number; cy: number; r: number }) {
  const dx = Math.max(0, c.cx - block.right);
  const dy = Math.max(0, c.cy - block.bottom);
  return Math.hypot(dx, dy) - c.r;
}

describe('yearClear', () => {
  it('moves the framed circle out from under the year beside the reading, at no cost to its size', () => {
    // 1440 by 900 with the reading open: the free area is 859 wide and 714 tall from 56
    const x1 = 859;
    const y1 = 770;
    const left = yearClear(x1, y1, 56);
    expect(left).toBeGreaterThan(0);
    expect(clearance(circle(0, x1, 56, y1))).toBeLessThan(0);
    expect(clearance(circle(left, x1, 56, y1))).toBeGreaterThanOrEqual(-0.5);
    // the circle is as large as before: the area is still at least as wide as it is tall
    expect(x1 - left).toBeGreaterThanOrEqual(y1 - 56);
  });

  it('never makes the view smaller: where the area has no width to spare it stays as it was', () => {
    // a window as tall as the free area is wide
    expect(yearClear(600, 700, 56)).toBeLessThanOrEqual(Math.max(0, 600 - (700 - 56)));
    expect(yearClear(500, 700, 56)).toBe(0);
  });

  it('leaves the area alone when the circle is already clear of the year (the reading folded)', () => {
    expect(yearClear(1440, 770, 56)).toBe(0);
  });

  it('is off while the opening has the globe', () => {
    expect(yearClear(859, 770, 56, false)).toBe(0);
  });
});

// a phone on its side: the reading runs down beside the timeline only where the timeline keeps
// room for its strip (380) and the reading keeps a measure (300); otherwise the timeline takes the
// screen's width and the reading ends above it
describe('besideWidth', () => {
  const PANEL = 340;
  it('slims the reading beside the timeline on an iPhone with notches at both sides', () => {
    // 852 by 393, 59 at each side: 852 less the gaps and notches is 698, so 318 for the reading
    expect(besideWidth(852, PANEL, 59, 59)).toBe(318);
    expect(besideWidth(812, PANEL, 44, 44)).toBe(308);
    expect(besideWidth(932, PANEL, 59, 59)).toBe(PANEL);
  });

  it('keeps the timeline at least 380 wide whenever the two stand side by side', () => {
    for (const [w, l, r] of [[740, 0, 0], [844, 47, 47], [852, 59, 59], [852, 0, 59], [896, 48, 48], [932, 59, 59]]) {
      const read = besideWidth(w, PANEL, l, r);
      expect(read).not.toBeNull();
      // the dock: from its 12px gap past the left notch to 12px short of the reading
      const dock = w - 12 - l - (read! + 24 + r);
      expect(dock).toBeGreaterThanOrEqual(380);
      expect(read!).toBeGreaterThanOrEqual(300);
    }
  });

  it('stacks the two on the smallest phones on their side', () => {
    // an SE on its side, a 640 Android: a timeline of 264 to 291px had its year under One era
    expect(besideWidth(667, PANEL, 0, 0)).toBeNull();
    expect(besideWidth(640, PANEL, 0, 0)).toBeNull();
  });
});
