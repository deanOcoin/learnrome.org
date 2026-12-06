import { BASIC } from './basic';
import { FIGURES } from './figures';
import type { KitArt } from './types';
import { WORLD } from './world';

/** every drawing a story can use, by id */
export const KIT: ReadonlyMap<string, KitArt> = (() => {
  const all = new Map<string, KitArt>();
  for (const art of [...BASIC, ...FIGURES, ...WORLD]) {
    // a second drawing under one id would silently replace the first in every story
    if (all.has(art.id)) throw new Error(`kit: two drawings called ${art.id}`);
    all.set(art.id, art);
  }
  return all;
})();

export function artOf(id: string): KitArt | undefined {
  return KIT.get(id);
}
