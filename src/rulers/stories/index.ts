import type { RulerStory } from './types';

/**
 * every featured ruler's story, each its own lazy chunk: src/rulers/stories/<id>/index.ts,
 * exporting a RulerStory by default. found by vite's glob, so a new story needs no line here
 * and two writers never share this file.
 */
const MODULES = import.meta.glob<{ default: RulerStory }>('./*/index.ts');

function pathOf(id: string): string {
  return `./${id}/index.ts`;
}

/** the ids that have a story written */
export function storyIds(): string[] {
  return Object.keys(MODULES)
    .map((p) => p.slice(2, -'/index.ts'.length))
    .sort();
}

export function hasStory(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(MODULES, pathOf(id));
}

/** the story and its questions; null when the ruler has none */
export async function loadStory(id: string): Promise<RulerStory | null> {
  const load = MODULES[pathOf(id)];
  if (!load) return null;
  return (await load()).default;
}
