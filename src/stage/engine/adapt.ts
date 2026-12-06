/**
 * the pixel ratio a device can keep up with, judged the way the globe judges it (engine.ts
 * adapt): only the gap between two clean frames counts (no textures going up, not in the first
 * seconds), 20 net slow frames step the ratio down, 300 smooth ones give a step back. three-free,
 * so it can be tested and shared.
 */
export class Adapt {
  dpr: number;
  private intervals: number[] = [];
  private slow = 0;
  private fast = 0;
  private last = 0;
  private settleUntil: number;

  constructor(
    private readonly device: number,
    private readonly cap: number,
    private readonly floor = 1,
    now = 0,
  ) {
    this.dpr = Math.max(Math.min(floor, device), Math.min(device, cap));
    this.settleUntil = now + 2000;
  }

  /** a frame was drawn at `start`, its javascript took `cpu` ms; returns whether the ratio changed */
  frame(start: number, cpu: number, busy: boolean): boolean {
    const prev = this.last;
    const clean = !busy && start >= this.settleUntil;
    this.last = clean ? start : 0;
    if (!clean || !prev) return false;
    const gap = start - prev;
    // a pause (a seek, a hidden tab, the player waiting) is not a slow frame
    if (gap > 250) return false;
    this.intervals.push(gap);
    if (this.intervals.length > 90) this.intervals.shift();
    if (this.intervals.length < 10) return false;
    const base = Math.max(1000 / 60, Math.min(...this.intervals));
    const slow = gap > base * 1.6 || gap > 38 || cpu > 22;
    if (slow) {
      this.slow++;
      this.fast = 0;
    } else {
      this.slow = Math.max(0, this.slow - 1);
      this.fast++;
    }
    if (this.slow > 20 && this.dpr > this.floor) {
      this.dpr = Math.max(this.floor, this.dpr - 0.25);
      this.reset(start);
      return true;
    }
    if (this.fast > 300 && this.dpr < Math.min(this.cap, this.device)) {
      this.dpr = Math.min(this.cap, this.device, this.dpr + 0.25);
      this.reset(start);
      return true;
    }
    return false;
  }

  private reset(now: number): void {
    this.slow = 0;
    this.fast = 0;
    this.intervals.length = 0;
    // the frame after a resize is busy by nature
    this.settleUntil = now + 500;
  }
}
