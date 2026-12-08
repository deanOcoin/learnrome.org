// whose drag a finger on the phone's reading is: the sheet's, or the text's. the browser and
// the sheet can't share a gesture, so this is asked once, at the first few pixels, and the
// answer has to be the one a map app's sheet has taught every thumb

import { describe, expect, it } from 'vitest';
import { readingDrag } from './BottomSheet';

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
