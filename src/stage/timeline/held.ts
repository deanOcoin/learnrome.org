import type { Caption, Scene } from '../script';

/**
 * first person on a screen held upright: what the viewer holds (hands on the reins, a tile, a
 * stylus) stands on a dark floor at the foot of the picture, and the captions sit in that floor,
 * as a film's subtitles sit in its bar. on a phone the held drawing takes the lowest third of the
 * screen, and captions laid over it hid the hands. pure: the stage draws the floor and lifts the
 * drawing by it, the player sets the captions in it, and both read it from here
 */

/** whether a scene is seen in first person with something held */
export function holdsSomething(scene: Scene | undefined): boolean {
  return !!scene && scene.kind === 'stage' && !!scene.camera.rig?.hold?.length;
}

/** the parts of the look's frame the captions keep inside (css pixels), as frameInsets gives them */
export interface FloorFrame {
  readonly left: number;
  readonly right: number;
  readonly bottom: number;
}

/**
 * css pixels of floor under a held drawing on a screen w by h; 0 on one that is not upright. with
 * the scene and the look's frame it grows to hold the scene's longest caption over the frame's
 * foot: a floor sized for three lines let a fourth fall onto the stone frame's bottom rule
 * (Caracalla at the tomb). the floor stays one height through a scene, so the hands never move
 */
export function heldFloor(w: number, h: number, scene?: Scene, frame?: FloorFrame): number {
  if (!(w > 0) || !(h > 0) || h < w * 1.2) return 0;
  // two or three lines of captions and room round them, a sixth of the screen or so
  const base = Math.round(Math.min(170, Math.max(112, h * 0.16)));
  if (!scene) return base;
  const under = frame?.bottom ?? 0;
  // the captions' size and measure as player.css sets them (--pl-cap, --pl-side, the serif's
  // 1.05), and about half an em a letter: an estimate that errs toward a line too many
  const font = Math.min(27, Math.max(17.5, 0.009 * w + 12.5)) * 1.05;
  const side = Math.max(0.05 * w, 16);
  const measure = Math.max(80, Math.min(34 * font, w - 2 * side - (frame?.left ?? 0) - (frame?.right ?? 0)));
  const lines = (text: string, size: number) => Math.max(1, Math.ceil((text.length * 0.5 * size * 1.1) / measure));
  const block = (c: Caption) => {
    const aside = c.kind === 'aside' ? 0.72 : 1;
    let px = lines(c.text, font * aside) * font * aside * 1.34;
    if (c.who) px += 0.3 * font + lines(c.who, font * 0.72) * font * 0.72 * 1.4;
    return px;
  };
  // the most the captions show at once (a title is set at the top, not in the floor)
  let most = 0;
  const caps = scene.captions.filter((c) => c.kind !== 'title');
  for (const c of caps) {
    let px = 0;
    let n = 0;
    for (const o of caps) {
      if (o.at <= c.at + 1e-6 && o.at + o.dur > c.at + 1e-6) {
        px += block(o);
        n++;
      }
    }
    most = Math.max(most, px + Math.max(0, n - 1) * 0.3 * font);
  }
  const need = Math.round(under + most + 2 * 0.9 * font);
  return Math.max(base, Math.min(Math.round(h * 0.3), need));
}
