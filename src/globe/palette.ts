// colour lives in index.css @theme and nowhere else. the globe reads it from there at
// start-up and converts it to linear light for the shaders

import { Color } from 'three';

const cache = new Map<string, [number, number, number]>();

/** a css colour variable as linear rgb */
export function cssLinear(name: string): [number, number, number] {
  const hit = cache.get(name);
  if (hit) return hit;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const c = new Color();
  try {
    c.setStyle(raw || '#888888');
  } catch {
    c.set('#888888');
  }
  // setStyle converts sRGB input to the working (linear) colour space
  const out: [number, number, number] = [c.r, c.g, c.b];
  cache.set(name, out);
  return out;
}

export function cssRaw(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
