// types for pages.mjs, so the test suite can import it under strict checking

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

export function renderSite(input: {
  events: readonly PageEvent[];
  moved: Record<string, string>;
  eras: readonly { id: string; name: string }[];
  // the app's own formatters take its event type, which a made-up corpus in a test is not
  formatEventDate: (e: any) => string;
  formatEventRange: (e: any) => string;
  site: string;
  sheet: string;
  policy: string;
}): Map<string, string>;
