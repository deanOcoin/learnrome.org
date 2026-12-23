// types for pages.mjs, so the test suite can import it under strict checking

import type { Story } from '../../src/stage/script';
import type { RulerStory } from '../../src/rulers/stories/types';
import type { Ruler } from '../../src/rulers/types';

export const ID: RegExp;
export function siteOrigin(value: string): string;
export function outputFolder(root: string, arg: string): string;
export function checkIds(events: readonly { id: string }[], moved: Record<string, string>): void;
export function esc(s: string): string;
export function inline(s: string): string;
export function plain(s: string): string;
export function paragraphs(s: string): string;

export interface PageEvent {
  id: string;
  year: number;
  yearEnd?: number;
  dateNote?: string;
  era: string;
  reliability: string;
  title: string;
  headline: string;
  body: string;
  whyItMatters: string;
  misconception?: { claim: string; correction: string };
  sources: readonly { author: string; work: string; note?: string }[];
}

/** the rulers' pages' inputs: the roster, the stories written, and the app's own words for them */
export interface PageRulers {
  /** every ruler, in time order (src/rulers/roster.ts) */
  roster: readonly Ruler[];
  /** the stories written so far, by ruler id (src/rulers/stories/<id>/index.ts) */
  stories: Readonly<Record<string, RulerStory>>;
  /** each era's title (ERA_TITLES), in the order the eras are listed */
  eras: Readonly<Record<string, string>>;
  /** how a reign ended, as the list words it (ENDINGS) */
  endings: readonly { how: string; label: string }[];
  /** the sheet's way of saying a reign and its figures */
  words: typeof import('../../src/rulers/view/model');
  /** the ruler's coin as an svg file px pixels square (coinSvg in coin-svg.mjs, with the app's drawing) */
  coin: (r: Ruler, px: number) => string;
}

export function checkRulers(rulers: PageRulers, known: (id: string) => PageEvent | undefined): void;
export function storyChapters(story: Story): { title: string; scenes: Story['scenes'][number][] }[];

export function renderSite(input: {
  events: readonly PageEvent[];
  moved: Record<string, string>;
  eras: readonly { id: string; name: string }[];
  // the app's own formatters take its event type, which a made-up corpus in a test is not
  formatEventDate: (e: any) => string;
  formatEventRange: (e: any) => string;
  /** a year as the app writes it: '216 BCE' (src/types.ts) */
  formatYear: (year: number) => string;
  site: string;
  sheet: string;
  font: string;
  policy: string;
  rulers: PageRulers;
}): Map<string, string>;
