import { isPigment, pigment } from '../paint/pigments';

/**
 * colours as the shaders take them: three numbers 0..1 in display colour, exactly as a pigment
 * is written. no colour management on the way (three.js's Color would turn a pigment into linear
 * light), so a pigment painted on the canvas and the same pigment in a shader match.
 */
export type RGB = readonly [number, number, number];

/** a CSS colour string as the paints and pigments write them: #rgb, #rrggbb, rgb(), rgba() */
export function css(c: string): RGB {
  const s = c.trim();
  if (s[0] === '#') {
    const h = s.slice(1);
    if (h.length === 3 || h.length === 4) return [parseInt(h[0] + h[0], 16) / 255, parseInt(h[1] + h[1], 16) / 255, parseInt(h[2] + h[2], 16) / 255];
    if (h.length === 6 || h.length === 8) return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
  }
  const m = /^rgba?\(([^)]+)\)$/.exec(s);
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    if (p.length >= 3 && p.slice(0, 3).every(Number.isFinite)) return [p[0] / 255, p[1] / 255, p[2] / 255];
  }
  if (isPigment(s)) return css(pigment(s));
  // loud, as pigment() is for a name it doesn't know: a mistake should be seen
  return [1, 0, 1];
}

/** a pigment by name */
export function pig(name: string): RGB {
  return css(pigment(name));
}

export function mix(a: RGB, b: RGB, t: number): RGB {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function scale(a: RGB, k: number): RGB {
  return [a[0] * k, a[1] * k, a[2] * k];
}

export function luma(a: RGB): number {
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

/** a colour moved toward white by t */
export function lighten(a: RGB, t: number): RGB {
  return mix(a, [1, 1, 1], t);
}
