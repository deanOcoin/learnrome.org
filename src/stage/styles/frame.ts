import type { StyleId } from '../script';

/**
 * how much of the picture a style's frame covers at each side, in the same pixels as the size
 * given (css pixels for the player): the meander bands of a vase, the curtains of the stage, the
 * film's bars. the player keeps captions inside it. the numbers mirror the sizes in each style's
 * pass (looks/*.ts), which draw in units of the frame's short side.
 *
 * the coin's frame is a circle: its insets are the square round the coin, and what lies outside
 * that (the velvet) is free for words.
 */
export interface Insets {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

/**
 * what of the frame a camera's keep box keeps clear of: the frame less what stands out of it only
 * at mid-height (the stone tablet's ears), which covers a sliver, not a side
 */
export function keepInsets(id: StyleId, w: number, h: number): Insets {
  const ins = frameInsets(id, w, h);
  if (id !== 'stone') return ins;
  const s = Math.min(w, h);
  const ear = tablet(w, h).ear * s;
  return { ...ins, left: ins.left - ear, right: ins.right - ear };
}

/**
 * the stone tablet's handles and the stone round it, in units of the short side, as the look draws
 * them (looks/carved.ts, tablet()). an upright screen gets a slimmer tablet: at the full size the
 * frame took over a quarter of a phone's width, and what the story keeps in view stood a fifth
 * smaller inside it
 */
export function tablet(w: number, h: number): { readonly ear: number; readonly margin: number } {
  const s = Math.min(w, h);
  const hx = (0.5 * w) / s;
  const hy = (0.5 * h) / s;
  const n = Math.min(1, Math.max(0, (hy / hx - 1) / 0.8));
  return { ear: Math.min(0.065, hx * 0.1) + (0.032 - Math.min(0.065, hx * 0.1)) * n, margin: 0.05 - 0.024 * n };
}

export function frameInsets(id: StyleId, w: number, h: number): Insets {
  const s = Math.min(w, h);
  const hx = (0.5 * w) / s;
  const hy = (0.5 * h) / s;
  const all = (k: number): Insets => ({ top: k * s, right: k * s, bottom: k * s, left: k * s });
  switch (id) {
    case 'cinema': {
      const aspect = w / h;
      const bar = aspect > 1.2 ? ((1 - Math.min(1, aspect / 2.2)) / 2) * h : 0;
      return { top: bar, right: 0, bottom: bar, left: 0 };
    }
    case 'vase-black':
    case 'vase-red':
      // the bands sag toward the pot's sides (potUv): a little more room at the top
      return { top: 0.094 * s + 0.006 * h, right: 0, bottom: 0.094 * s, left: 0 };
    case 'relief':
      return all(0.052);
    case 'mosaic':
      return all(0.055);
    case 'gold-mosaic':
      return all(0.06);
    case 'fresco':
      return all(0.06);
    case 'coin': {
      const r = Math.min(0.47, Math.min(hx, hy) * 0.94) * 1.025 * s;
      return { top: h / 2 - r, right: w / 2 - r, bottom: h / 2 - r, left: w / 2 - r };
    }
    case 'stone': {
      // the stone round the tablet, its handles, and the raised rim inside it
      const { ear, margin } = tablet(w, h);
      const side = margin + 0.036 + ear;
      return { top: 0.091 * s, right: side * s, bottom: 0.091 * s, left: side * s };
    }
    case 'papyrus': {
      const roll = 2 * Math.min(0.055, hx * 0.09);
      return { top: 0.07 * s, right: roll * s, bottom: 0.07 * s, left: roll * s };
    }
    case 'ink':
      return all(0.048);
    case 'woodcut':
      return all(0.055);
    case 'blueprint':
      return all(0.052);
    case 'theatre': {
      const side = 0.09 * Math.min(1, hx / 0.75);
      return { top: 0.092 * s, right: side * s, bottom: 0.05 * s, left: side * s };
    }
    case 'shadow':
      return all(0.042);
  }
}
