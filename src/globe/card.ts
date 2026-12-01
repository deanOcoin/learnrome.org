// what the globe's card says about a place or a horizon zone in a year, as lines of text. pure
// (no three, no react) so it is tested in node, and shared by the card and the live region.
// a place's card never says who held it: the world layer is not sure enough of that to say so

import type { World } from './world';
import type { Insets } from './camera';
import type { WorldPlace } from '../data/world/types';
import type { CardTarget } from '../lib/globeCard';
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

/** what the globe says about a place or a zone in a year; null when the id is unknown */
export function cardFor(target: CardTarget, world: World, year: number, fit: CardFit = 'full'): Card | null {
  return target.kind === 'zone' ? zoneCard(target.id, world, fit) : placeCard(target.id, world, year, fit);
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

function placeCard(id: string, world: World, year: number, fit: CardFit): Card | null {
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
  return { title: pl.names[idx].name, lines };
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
