// places an event's own text names that the globe can turn to: its markers, and the regions its
// map change or focus covers, under the names the globe gives them that year, and in the body the
// world's cities the corpus build found there (cityLinks.ts). the reader links the first mention
// of each (Inline.tsx), at most six an event. the words are matched in placeText.ts and the
// candidates made in placeCandidates.ts, which the corpus build runs too; this keeps the page's
// side of it: whether there's a globe, the cache, the timeline

import { useSyncExternalStore } from 'react';
import { EVENTS, eventIndexById } from '../data/events';
import { webgl2Available } from '../globe/support';
import { buildControlTimeline, type ControlChange } from './resolveControl';
import { candidatesFor } from './placeCandidates';
import type { Place } from './placeText';
import type { RomeEvent } from '../types';
import type { CityLink } from '../data/events/full';

export { MAX_PLACE_LINKS, NOT_THESE, linkPlaces, wholeWords, plain, plainRuns } from './placeText';
export type { Place, PlaceLinks, PlacePiece } from './placeText';
export { ENGLISH, candidatesFor, markerName } from './placeCandidates';

// a place links only where there's a globe to turn to it. without WebGL2 the flat map stands in
// (AppShell) and has nothing to turn, so the text names its places as plain words. asked once a
// page, as the shell asks: asking makes a webgl context, and a page only gets so many
let webgl2: boolean | undefined;
const NONE: Place[] = [];

const built = new WeakMap<RomeEvent, { diff: ControlChange[]; list: Place[] }>();

/**
 * the places an event can link: the shared names it means otherwise, markers (a battle, a city),
 * the regions that changed, then the ones it is about. one entry per name, the first one made;
 * the same event and diff give the same array. none at all without WebGL2
 */
export function placesFor(event: RomeEvent, diff: ControlChange[]): Place[] {
  if (!globeAvailable()) return NONE;
  const hit = built.get(event);
  if (hit && hit.diff === diff) return hit.list;
  const i = eventIndexById(event.id);
  const list = candidatesFor(event, diff, i >= 0 ? buildControlTimeline(EVENTS).stateAt(i) : null);
  built.set(event, { diff, list });
  return list;
}

/** whether this page has a globe at all (WebGL2), asked once a page; false means the flat map from the start */
export function globeAvailable(): boolean {
  return (webgl2 ??= webgl2Available());
}

const inBody = new WeakMap<RomeEvent, { own: Place[]; cities: readonly CityLink[]; list: Place[] }>();

/** what the body links: placesFor's list and then the entry's cities. the same inputs give the same array */
export function placesInBody(event: RomeEvent, diff: ControlChange[], cities: readonly CityLink[] | undefined): Place[] {
  const own = placesFor(event, diff);
  // a marker's row adds no link: the marker links that name already, and the row only says
  // whose card to raise
  if (own === NONE || !cities?.some((c) => !c.with)) return own;
  const hit = inBody.get(event);
  if (hit && hit.own === own && hit.cities === cities) return hit.list;
  const list = [...own, ...cities.filter((c) => !c.with).map((c): Place => ({ name: c.name, at: c.at }))];
  inBody.set(event, { own, cities, list });
  return list;
}

// the globe's context can go too (a gpu reset, a long spell in a background tab). AppShell waits
// for it and mounts a fresh globe, or gives up and shows the flat map; either way, while it's gone
// a link has nothing to turn. the globe's is the page's only webgl canvas, and its context events
// don't bubble, so they're heard on their way down
let lost = false;
// the shell shows the flat map instead (no webgl2, or the globe gave up): no globe to turn either
let flat = false;
const lostSubscribers = new Set<() => void>();
const tell = () => lostSubscribers.forEach((g) => g());
// a link about to turn back into a word hands keyboard focus to the reading, as its click does,
// rather than letting it fall to the page (where Space plays)
function dropFocus() {
  const a = document.activeElement as HTMLElement | null;
  if (a?.classList.contains('place-link')) (a.closest('[data-reader-scroll]') as HTMLElement | null)?.focus({ preventScroll: true });
}
// listened for from the start: a context lost before any link has rendered still counts
if (typeof window !== 'undefined') {
  const hear = (to: boolean) => () => {
    if (to) dropFocus();
    lost = to;
    tell();
  };
  window.addEventListener('webglcontextlost', hear(true), true);
  window.addEventListener('webglcontextrestored', hear(false), true);
}
function subscribeLost(f: () => void) {
  lostSubscribers.add(f);
  return () => {
    lostSubscribers.delete(f);
  };
}

/** the shell says whether the flat map is standing in for the globe */
export function setFlatMap(on: boolean): void {
  if (on === flat) return;
  if (on) dropFocus();
  flat = on;
  tell();
}

/** true while there is no globe to turn (its context is gone, or the flat map stands in), when a
 * place link is only a word */
export function useGlobeLost(): boolean {
  return useSyncExternalStore(
    subscribeLost,
    () => lost || flat,
    () => false
  );
}
