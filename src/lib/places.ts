// places an event's own text names that the globe can turn to: its markers, and the regions its
// map change or focus covers, under the names the globe gives them that year. the reader links
// the first mention of each (Inline.tsx), at most six an event

import type { ControlChange } from './resolveControl';
import type { RegionId, RomeEvent } from '../types';

export interface Place {
  /** the name as the text says it */
  name: string;
  /** where the globe turns, [lon, lat] */
  at: [number, number];
  region?: RegionId;
}

/** what a body of text links to: the candidates, the ones already linked (the first mention
 * wins, across the headline and every paragraph), and what a click does */
export interface PlaceLinks {
  list: Place[];
  seen: Set<string>;
  onPick: (place: Place, from: HTMLElement) => void;
}

// TODO(paths partition): build the list. Until then nothing in the text links anywhere.
export function placesFor(_event: RomeEvent, _diff: ControlChange[]): Place[] {
  return [];
}
