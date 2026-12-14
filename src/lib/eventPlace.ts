// where an event happened, as one point on the globe and what to call it there: its first marker,
// else the region it changed or is about, each with the event's date. null where there is no one
// place to point at: a law for the whole state, provinces a sea apart

import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import { markerName } from './placeCandidates';
import { formatEventRange, type MarkerType, type RegionId, type RomeEvent } from '../types';

export interface EventPlace {
  at: [number, number];
  /** the place and the date, 'Cannae, 216 BCE' */
  said: string;
  /** the kind of marker the event puts there, if it is one */
  mark?: MarkerType;
}

// regions whose names sit further apart than this are not one place (Sicily to Sardinia is 480)
const ONE_PLACE_KM = 700;

/** great-circle distance in km */
export function km(a: readonly [number, number], b: readonly [number, number]): number {
  const r = Math.PI / 180;
  const dLat = (b[1] - a[1]) * r;
  const dLon = (b[0] - a[0]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function eventPlace(e: RomeEvent): EventPlace | null {
  const when = formatEventRange(e);
  const mark = e.markers?.[0];
  // a marker dated in its own label is a later year of a long entry: Arausio, 105 BCE, in one that opens in 113
  if (mark) return { at: mark.at, said: /\d/.test(mark.label) ? mark.label : `${markerName(mark.label)}, ${when}`, mark: mark.type };
  const ids = [...new Set([...Object.keys(e.control), ...(e.spatialFocus ?? [])])] as RegionId[];
  const [first] = ids;
  const meta = REGION_META[first];
  if (!meta) return null;
  const at = meta.labelAnchor;
  if (ids.some((id) => km(REGION_META[id]?.labelAnchor ?? at, at) > ONE_PLACE_KM)) return null;
  // named as the globe names it that year: Southern Iberia under the Barcids, Hispania Baetica under Rome
  return { at, said: `${regionName(first, e.control[first] ?? 'unshown', meta.name, e.year)}, ${when}` };
}
