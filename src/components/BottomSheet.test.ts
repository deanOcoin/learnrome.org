// whose drag a finger on the phone's reading is: the sheet's, or the text's. the browser and
// the sheet can't share a gesture, so this is asked once, at the first few pixels, and the
// answer has to be the one a map app's sheet has taught every thumb

import { describe, expect, it } from 'vitest';
import { landing, readingDrag, stopHeight } from './BottomSheet';

const at = (snap: 'peek' | 'half' | 'full', top: number, dx: number, dy: number, heldMs = 60) => readingDrag({ snap, top, dx, dy, heldMs });

describe('a finger on the reading', () => {
  it('is nobody’s until it has moved a few pixels, so a tap stays a tap', () => {
    expect(at('half', 0, 0, 0)).toBe('wait');
    expect(at('half', 0, 2, -5)).toBe('wait');
    expect(at('full', 0, -3, 5)).toBe('wait');
  });

  it('at half, pushed up, grows the sheet wherever the text is', () => {
    expect(at('half', 0, 1, -12)).toBe('sheet');
    expect(at('half', 340, -2, -12)).toBe('sheet');
  });

  it('at half, pulled down, lowers the sheet only from the top of the text', () => {
    expect(at('half', 0, 0, 14)).toBe('sheet');
    expect(at('half', 0.5, 0, 14)).toBe('sheet');
    expect(at('half', 200, 0, 14)).toBe('text');
  });

  it('at full, moves the sheet only when pulled down from the very top', () => {
    expect(at('full', 0, 0, 14)).toBe('sheet');
    // webkit, bouncing past the top
    expect(at('full', -8, 0, 14)).toBe('sheet');
    expect(at('full', 0, 0, -14)).toBe('text');
    expect(at('full', 120, 0, 14)).toBe('text');
    expect(at('full', 120, 0, -14)).toBe('text');
  });

  it('leaves a sideways swipe alone', () => {
    expect(at('half', 0, 16, -9)).toBe('text');
    expect(at('half', 0, -10, 10)).toBe('text');
    expect(at('full', 0, 20, 6)).toBe('text');
  });

  it('leaves a long press, and what follows it, to the browser', () => {
    expect(at('half', 0, 0, -14, 520)).toBe('text');
    expect(at('full', 0, 0, 14, 900)).toBe('text');
    expect(at('half', 0, 0, -14, 480)).toBe('sheet');
  });

  it('never claims a drag at a peek, where the reading can’t be touched', () => {
    expect(at('peek', 0, 0, -14)).toBe('text');
    expect(at('peek', 0, 0, 14)).toBe('text');
  });
});

// where a sheet let go of comes to rest: 390x844's three heights
const heights = { peek: 157, half: 464, full: 776 };
const land = (from: 'peek' | 'half' | 'full', height: number, velocity: number, restedMs = 12) => landing({ heights, from, height, velocity, restedMs });

describe('a sheet let go of', () => {
  it('goes one stop the way of an ordinary flick', () => {
    expect(land('half', 536, -1.2)).toBe('full');
    expect(land('half', 392, 1.2)).toBe('peek');
    expect(land('full', 704, 1.2)).toBe('half');
    expect(land('peek', 230, -1.2)).toBe('half');
  });

  it('never goes more than one stop from where the drag began, however far a fast drag ran', () => {
    expect(land('full', 300, 1.5)).toBe('half');
    expect(land('peek', 600, -1.5)).toBe('half');
    expect(land('full', 458, 0.8)).toBe('half');
  });

  it('flicked back from nearly full returns to half, not to a peek', () => {
    expect(land('half', 745, 1.2)).toBe('half');
    expect(land('half', 200, -1.2)).toBe('half');
  });

  it('stays at the end it is already at', () => {
    expect(land('full', 776, -1.2)).toBe('full');
    expect(land('full', 790, -1.2)).toBe('full');
    expect(land('peek', 157, 1.2)).toBe('peek');
  });

  it('takes a finger that rested before lifting for a hold, not a flick: the nearest stop', () => {
    expect(land('half', 564, -1.2, 400)).toBe('half');
    expect(land('half', 745, 1.2, 400)).toBe('full');
    expect(land('half', 564, -1.2, 140)).toBe('full');
  });

  it('goes to the nearest stop when let go slowly', () => {
    expect(land('half', 600, -0.2)).toBe('half');
    expect(land('half', 640, 0.1)).toBe('full');
    expect(land('full', 280, 0.3)).toBe('peek');
  });

  it('comes to rest at half, not at a peek with no reading, where the two stand as high', () => {
    // 320 by 200, a window of 1280 by 800 at 400%
    const small = { peek: 144, half: 144, full: 200 };
    expect(landing({ heights: small, from: 'full', height: 160, velocity: 0, restedMs: 200 })).toBe('half');
  });
});

describe('how tall the sheet stands', () => {
  const HEADER = 76 + 1; // the header and the border
  const TIMELINE = 79;
  const chrome = HEADER + TIMELINE;
  const all = (H: number, tiny: boolean) => (['peek', 'half', 'full'] as const).map((id) => stopHeight(id, H, chrome, tiny));

  it('is what it was on every phone, upright and on its side', () => {
    // 393 by 852, 320 by 568, 852 by 393 (were it a sheet there), 568 by 320
    expect(all(852, false)).toEqual([156, 469, 784]);
    expect(all(568, false)).toEqual([156, 312, 523]);
    expect(all(393, false)).toEqual([156, 216, 362]);
    expect(all(320, false)).toEqual([156, 176, 294]);
  });

  it('leaves an entry room to be read in a window zoomed to 300 or 400%', () => {
    // 1280 by 800 at 400 and 300%, 1280 by 1024 at 400%: the reading had 0px at half in all three
    for (const H of [200, 256, 267]) {
      const [peek, half, full] = all(H, true);
      // half ends at the top bar and full at the window's own top, with no timeline in either
      expect(half - HEADER, `${H} at half`).toBe(H - 56 - HEADER);
      expect(full - HEADER, `${H} at full`).toBe(H - HEADER);
      expect(half - HEADER).toBeGreaterThan(60);
      // still three stops, one above the other
      expect(peek).toBeLessThanOrEqual(half);
      expect(half).toBeLessThan(full);
    }
  });
});
