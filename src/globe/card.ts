// what the globe's card says about a place or a horizon zone in a year, as lines of text. pure
// (no three, no react) so it is tested in node, and shared by the card and the live region.
// a place's card never says who held it: the world layer is not sure enough of that to say so

import type { World } from './world';
import type { Insets } from './camera';
import type { WorldPlace } from '../data/world/types';
import type { LineWork, SiteWork, Work } from '../data/works/types';
import type { Feature, River } from '../data/terrain/types';
import { capFirst, heardOf, howShort, sourceShort, STORY_START } from '../lib/horizonWords';
import { splitSentences } from '../lib/sentences';
import { formatSpan, formatYear } from '../types';

/** how much a card says: everything, a shorter note, or no note at all (the room decides) */
export type CardFit = 'full' | 'short' | 'bare';
export interface CardLine {
  text: string;
  tone: 'dim' | 'ink' | 'note';
}
export interface Card {
  title: string;
  lines: CardLine[];
}

const KIND_WORD: Partial<Record<NonNullable<WorldPlace['kind']>, string>> = {
  city: 'A city.',
  port: 'A port.',
  fort: 'A fort.',
  sanctuary: 'A sanctuary.',
};

const ENDED = /[.!?]$/;
const stop = (s: string) => (ENDED.test(s) ? s : `${s}.`);

/** when a place stood, from its spans; '' when it stood throughout */
export function stood(spans: WorldPlace['spans']): string {
  if (!spans?.length) return '';
  const [a, b] = spans[0];
  // a start at or before the story's own is not a date anyone could give
  const early = a <= STORY_START;
  // from before the story to its end (an open end has nothing after it): it stood throughout
  if (early && b == null) return '';
  let out = early ? `until about ${formatYear(b!)}` : b == null ? `from about ${formatYear(a)}` : `from about ${formatSpan(a, b)}`;
  for (const [c, d] of spans.slice(1)) out += `, and again from ${d == null ? formatYear(c) : formatSpan(c, d)}`;
  return `Stood ${out}.`;
}

/**
 * what the globe says about a place or a zone in a year; null when the id is unknown. `here`: the
 * works standing in the place that year (the Pharos at Alexandria), which its card names
 */
export function cardFor(target: { kind: 'place' | 'zone'; id: string }, world: World, year: number, fit: CardFit = 'full', here: readonly SiteWork[] = []): Card | null {
  return target.kind === 'zone' ? zoneCard(target.id, world, fit) : placeCard(target.id, world, year, fit, here);
}

function zoneCard(id: string, world: World, fit: CardFit): Card | null {
  const z = world.zoneById(id);
  if (!z) return null;
  const lines: CardLine[] = [];
  // gloss, how and source come from the notes file, and are simply absent until it lands
  if (z.gloss) lines.push({ text: capFirst(z.gloss), tone: 'dim' });
  lines.push({ text: heardOf(z.knownFrom), tone: 'ink' });
  if (z.how && fit !== 'bare') {
    const how = howShort(z.how, fit === 'full' ? 2 : 1);
    if (how) lines.push({ text: how, tone: 'note' });
  }
  if (z.source) lines.push({ text: fit === 'full' ? z.source : sourceShort(z.source), tone: 'dim' });
  return { title: capFirst(z.name), lines };
}

function placeCard(id: string, world: World, year: number, fit: CardFit, here: readonly SiteWork[]): Card | null {
  const pl = world.placeById(id);
  if (!pl) return null;
  let idx = 0;
  for (let i = 1; i < pl.names.length; i++) if ((pl.names[i].from ?? Infinity) <= year) idx = i;
  const lines: CardLine[] = [];
  const kind = [pl.kind ? KIND_WORD[pl.kind] : undefined, stood(pl.spans)].filter(Boolean).join(' ');
  if (kind) lines.push({ text: kind, tone: 'dim' });
  const earlier = pl.names.slice(0, idx);
  const later = pl.names.slice(idx + 1);
  if (earlier.length) lines.push({ text: `Earlier ${earlier.map((n) => n.name).join(', then ')}`, tone: 'dim' });
  if (later.length) lines.push({ text: `Later ${later.map((n) => `${n.name} (${formatYear(n.from!)})`).join(', then ')}`, tone: 'dim' });
  if (fit === 'full') {
    // why it bore the name it did that year, or, under its first name, why that name went
    const why = idx > 0 ? pl.names[idx].note : pl.names[1]?.note;
    if (why) lines.push({ text: stop(capFirst(why.trim())), tone: 'dim' });
  }
  if (pl.modern) lines.push({ text: `Today ${pl.modern}`, tone: 'dim' });
  if (pl.note && fit !== 'bare') {
    const note = fit === 'full' ? pl.note : splitSentences(pl.note)[0];
    if (note) lines.push({ text: note, tone: 'note' });
  }
  // what stands here that year. the dot wears the works' mark, so every fit says at least their
  // names, the best known three; the whole card names the rest too (it had counted them, and
  // reading all nine in Rome took ten presses to find what was there); a press on the city again
  // goes through them all, and it says so
  const title = pl.names[idx].name;
  const others = here.length > 3 ? `${here.length - 3} ${here.length === 4 ? 'other' : 'others'}` : '';
  if (here.length && fit === 'full') {
    for (const w of here.slice(0, 3)) lines.push({ text: `${w.name}: ${lowerFirst(w.what)}, ${built(w)}.`, tone: 'ink' });
    const rest = here.slice(3).map((w) => inLine(w.name));
    // a single work may have a plural name (the Long Walls, the Colossi of Memnon): no 'it' for it
    lines.push({ text: `${rest.length ? `Also ${listed(rest)}. ` : ''}Press ${title} again to read ${here.length > 1 ? 'about each' : 'more'}.`, tone: 'dim' });
  } else if (here.length) {
    const named = listed(here.slice(0, 3).map((w) => inLine(w.name)));
    // no verb to agree with one work or many, or with a plural name, and none that says a work
    // still standing today (the Great Pyramid, the Pantheon) is gone
    lines.push({ text: `Standing here: ${named}${others ? `, and ${others}` : ''}. Press again ${here.length > 1 ? 'for each' : 'to read more'}.`, tone: 'ink' });
  }
  return { title, lines };
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** a name or a course as it reads inside a sentence: only a leading 'The' loses its capital ("Trajan's Bridge" keeps its own) */
const inLine = (s: string) => s.replace(/^The /, 'the ');
const listed = (names: string[]) => (names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
const yearOf = (y: number, approx?: boolean) => `${approx ? 'about ' : ''}${formatYear(y)}`;
/** a year after a verb: 'built in 80 CE', 'built about 600 BCE' */
const inYear = (y: number, approx?: boolean) => (approx ? yearOf(y, true) : `in ${formatYear(y)}`);
const built = (w: SiteWork) => `from ${yearOf(w.from, w.approx)}`;
const count = (n: number) => Math.round(n).toLocaleString('en-US');
/** a length in Roman miles, no finer than the km it is turned from: to 5 under a hundred, to 10 under a thousand, to 50 past it */
const romanMiles = (km: number) => {
  const m = km / ROMAN_MILE_KM;
  const to = m < 100 ? 5 : m < 1000 ? 10 : 50;
  return count(Math.round(m / to) * to);
};

/** the Roman mile, a thousand paces, in km */
export const ROMAN_MILE_KM = 1.481;

const LINE_WORD: Record<LineWork['kind'], string> = { road: 'A road', route: 'A trade route', wall: 'A frontier wall' };

/** what the globe says about a road, a route, a wall or a single work */
export function workCard(w: Work, fit: CardFit = 'full'): Card {
  const lines: CardLine[] = [];
  const by = w.by ? ` by ${w.by}` : '';
  if (w.kind === 'site') {
    // 'worked from' and the like carry their own 'from': no 'in' after them
    const made = w.made ?? 'built';
    lines.push({ text: `${w.what}, ${made} ${/ from$/.test(made) ? yearOf(w.from, w.approx) : inYear(w.from, w.approx)}${by}.`, tone: 'dim' });
    // gone in the year it was made (a bridge of boats, a bridge cut down behind an army): what became of it says so
    if (w.to != null && w.end) lines.push({ text: w.to === w.from ? w.end : `Lasted until ${yearOf(w.to, w.toApprox ?? w.approx)}. ${w.end}`, tone: 'dim' });
  } else {
    // by the years, not the order written: the first stretch opened, the last one opened, and
    // the end of the whole only where every stretch has one. each with its own 'about'
    const about = (s: { approx?: boolean }) => s.approx ?? w.approx;
    const opened = [...w.stretches].sort((a, b) => a.from - b.from);
    const first = opened[0];
    const last = opened[opened.length - 1];
    const closing = w.stretches.every((s) => s.to != null) ? [...w.stretches].sort((a, b) => b.to! - a.to!)[0] : null;
    const endAbout = closing ? w.toApprox ?? about(closing) : false;
    lines.push({ text: `${w.what ?? (w.kind === 'route' && w.sea ? 'A trade route by sea' : LINE_WORD[w.kind])}, ${inLine(w.course)}.`, tone: 'dim' });
    if (w.kind === 'route') {
      // a route was never built, and grew by no one's plan: when it was first in use, and when it stopped if all of it did
      lines.push({ text: `In use from ${yearOf(first.from, about(first))}${closing ? ` until ${yearOf(closing.to!, endAbout)}` : ''}.`, tone: 'ink' });
    } else {
      // a road carried on in stages was begun, and says how long the rest took (a year or two is one building)
      const staged = last.from - first.from > 3;
      const on = staged ? `, and carried on in stages to ${yearOf(last.from, about(last))}` : '';
      // a wall was given up; a road was kept up until the power that kept it fell
      const gone = closing ? ` ${w.kind === 'wall' ? 'Given up' : 'Kept up until'} ${w.kind === 'wall' ? inYear(closing.to!, endAbout) : yearOf(closing.to!, endAbout)}.` : '';
      lines.push({ text: `${w.made ?? (staged ? 'Begun' : 'Built')} ${inYear(first.from, about(first))}${by}${on}.${gone}`, tone: 'ink' });
    }
    if (w.km != null) lines.push({ text: w.rome ? `${count(w.km)} km, about ${romanMiles(w.km)} Roman miles` : `${count(w.km)} km`, tone: 'dim' });
  }
  if (fit !== 'bare') {
    const note = fit === 'full' ? w.note : splitSentences(w.note)[0];
    if (note) lines.push({ text: note, tone: 'note' });
  }
  return { title: w.name, lines };
}

/**
 * one of the works standing in a city, reached by pressing the city again: its own card, then
 * where it is among them and what the next press brings (the city itself after the last)
 */
export function workInPlaceCard(here: readonly SiteWork[], i: number, place: string, fit: CardFit = 'full'): Card {
  const card = workCard(here[i], fit);
  const next = here[i + 1];
  const where = here.length > 1 ? `${i + 1} of ${here.length} in ${place}.` : `In ${place}.`;
  card.lines.push({ text: `${where} Press again for ${next ? inLine(next.name) : place}.`, tone: 'dim' });
  return card;
}

const NATURE_WORD: Record<Feature['kind'], string> = { sea: 'A sea', strait: 'A strait', range: 'A mountain range', desert: 'A desert' };

/** what the globe says about a river, a sea, a strait or a range: the name is Rome's, so the card gives ours, unless ours is the same */
export function natureCard(n: River | Feature, fit: CardFit = 'full'): Card {
  const what = 'kind' in n ? n.word ?? NATURE_WORD[n.kind] : 'A river';
  const same = n.today.replace(/^the /, '') === n.name;
  const lines: CardLine[] = [{ text: same ? `${what}.` : `${what}, today ${n.today}.`, tone: 'dim' }];
  if (fit !== 'bare') lines.push({ text: n.note, tone: 'note' });
  return { title: n.name, lines };
}

const SPARE = 8;

/**
 * where a card of this size goes, in the host's pixels: just right of its point and below it if
 * it fits, else above it, else on the side with more room, always inside the room (insets of the
 * host clear of the bars, the reader and the sheet) with 8px to spare. `clear` is false in that
 * last case, where the card may lie over its own point. null when it is taller than the room,
 * unless forced, when it is clamped as well as it can be
 */
export function cardPosition(at: { x: number; y: number }, w: number, h: number, hostW: number, hostH: number, room: Insets, force = false): { left: number; top: number; clear: boolean } | null {
  const top = room.top + SPARE;
  const bottom = hostH - room.bottom - SPARE;
  const leftEdge = room.left + SPARE;
  const rightEdge = hostW - room.right - SPARE;
  if (h > bottom - top && !force) return null;
  const left = Math.max(leftEdge, Math.min(at.x + 16, rightEdge - w));
  const clampTop = (t: number) => Math.max(top, Math.min(t, bottom - h));
  if (at.y + 16 >= top && at.y + 16 + h <= bottom) return { left, top: at.y + 16, clear: true };
  if (at.y - 12 - h >= top && at.y - 12 <= bottom) return { left, top: at.y - 12 - h, clear: true };
  return { left, top: bottom - at.y > at.y - top ? clampTop(at.y + 16) : clampTop(at.y - 12 - h), clear: false };
}

/** the card as one run of sentences for the live region: "On the globe: Capua. A city. ..." (each line ends in a full stop) */
export function cardSaid(card: Card): string {
  return ['On the globe:', stop(card.title), ...card.lines.map((l) => stop(l.text))].join(' ');
}
