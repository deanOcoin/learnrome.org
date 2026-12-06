import { BASIC } from './basic';
import { FIGURES } from './figures';
import type { KitArt } from './types';
import { WORLD } from './world';

// a drawing made for one story lives in kit/extra/<story>.ts, exporting ARTS; found by vite's glob
// so a story's writer adds drawings without touching the shared kit
const EXTRA = import.meta.glob<{ ARTS: readonly KitArt[] }>('./extra/*.ts', { eager: true });

/** every drawing a story can use, by id */
export const KIT: ReadonlyMap<string, KitArt> = (() => {
  const all = new Map<string, KitArt>();
  for (const art of [...BASIC, ...FIGURES, ...WORLD, ...Object.values(EXTRA).flatMap((m) => m.ARTS ?? [])]) {
    // a second drawing under one id would silently replace the first in every story
    if (all.has(art.id)) throw new Error(`kit: two drawings called ${art.id}`);
    all.set(art.id, art);
  }
  return all;
})();

export function artOf(id: string): KitArt | undefined {
  return KIT.get(id);
}
