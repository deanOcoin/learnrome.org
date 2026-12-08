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

/**
 * the story's words alone, with its questions; null when the ruler has none. for what draws
 * nothing (a ruler's page and its questions, the story told in words where the pictures can't
 * play, a row warmed in the sheet): none of them should fetch, or hang on, a file of drawings
 */
export async function loadStoryWords(id: string): Promise<RulerStory | null> {
  const load = MODULES[pathOf(id)];
  if (!load) return null;
  return (await load()).default;
}

/**
 * the story to be played: its drawings (the kit's files made for it, src/stage/kit/extra) are
 * fetched beside it and are in the kit before this answers, so the stage never builds a scene with
 * a stand-in for a drawing still on its way. the player and "play them in order" come through here.
 * it rejects when any of those files fails to arrive: the player then tells the story in words
 * (loadStoryWords), which is what it did when the drawings came inside the stage's own file. the
 * kit is asked for by import(), so the sheet, which reads this file for hasStory, does not carry it
 */
export async function loadStory(id: string): Promise<RulerStory | null> {
  const load = MODULES[pathOf(id)];
  if (!load) return null;
  const [m] = await Promise.all([load(), import('../../stage/kit').then((kit) => kit.loadArts(id))]);
  return m.default;
}
