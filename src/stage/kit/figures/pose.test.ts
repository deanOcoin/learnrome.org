import { describe, expect, it } from 'vitest';
import { dims, posed, solve, type Kit } from './puppet';

/**
 * the poses the reviews asked to change, held to what they now promise: the dead lie with their
 * arms along their sides (no arm thrown up like a wave, none sunk under the ground), a fall lands
 * as lie lies, and a sword raised in victory is held up clear of the face
 */

const MAN = dims({ tall: 1, broad: 1, belly: 0, woman: false, child: false });
const KITS: readonly Kit[] = [
  { near: 'none', far: 'none' },
  { near: 'spear', far: 'shield' },
  { near: 'gladius', far: 'shield', shieldOut: 27 },
  { near: 'sword', far: 'none' },
  { near: 'pilum', far: 'shield' },
];

describe('the reviewed poses', () => {
  it('lays the dead with their arms along their sides, above the ground', () => {
    for (const kit of KITS) {
      const b = solve(posed('lie', 0, 1, kit), MAN);
      // lying on his back, head to the left: his feet are toward +x
      expect(b.legs[0].ankle[0]).toBeGreaterThan(b.hip[0]);
      for (const arm of b.arms) {
        // both segments point along the body toward the feet, not up and not into the ground
        for (const a of [arm.a, arm.b]) {
          expect(a, JSON.stringify(kit)).toBeGreaterThan(60);
          expect(a, JSON.stringify(kit)).toBeLessThan(120);
        }
        expect(arm.wrist[1], `${JSON.stringify(kit)} wrist`).toBeLessThan(0);
        expect(arm.elbow[1], `${JSON.stringify(kit)} elbow`).toBeLessThan(0);
      }
    }
  });

  it('lands a fall as lie lies, so the cut between them moves no arm', () => {
    for (const kit of KITS) {
      const fell = solve(posed('fall', 3, 4, kit), MAN);
      const lies = solve(posed('lie', 0, 1, kit), MAN);
      for (let i = 0; i < 2; i++) {
        expect(fell.arms[i].wrist[0]).toBeCloseTo(lies.arms[i].wrist[0], 3);
        expect(fell.arms[i].wrist[1]).toBeCloseTo(lies.arms[i].wrist[1], 3);
      }
    }
  });

  it('holds a raised sword up over the brow and ahead of the face', () => {
    for (const near of ['sword', 'gladius'] as const) {
      const b = solve(posed('raise', 0, 1, { near, far: 'shield', shieldOut: 27 }), MAN);
      const hand = b.arms[0];
      // above the top of the head, and forward of the face, so the blade shows clear of both
      expect(hand.wrist[1]).toBeLessThan(b.pivot[1] - 14);
      expect(hand.wrist[0]).toBeGreaterThan(b.pivot[0] + 10);
      // the blade points up, leaning back over the head: straight up from that hand its point left
      // the box (Commodus's in the secutor and ostrich scenes was cut off by the raster), and
      // leaning forward it lay along the ostrich's neck in his other hand
      expect(hand.item).not.toBeNull();
      expect(hand.item ?? 0).toBeGreaterThan(190);
      expect(hand.item ?? 0).toBeLessThan(225);
      // and a 60-unit blade's point no higher over the head than the old raise put it (76 units),
      // which held the hand before the face and kept the point inside the box
      const tip = hand.fist[1] + 60 * Math.cos(((hand.item ?? 0) * Math.PI) / 180);
      expect(tip - b.pivot[1]).toBeGreaterThan(-77);
    }
  });
});
