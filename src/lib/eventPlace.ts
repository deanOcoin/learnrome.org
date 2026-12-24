// where an event happened, as one point on the globe and what to call it there: its first marker,
// else the region it changed or is about, each with the event's date. null where there is no one
// place to point at: a law for the whole state, provinces a sea apart

import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import { km, markerName } from './placeCandidates';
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

// entries whose map change is not where they happened. a reign or a long command in which one
// province changed hands, and a consulship in the year Spain was settled, have no one place. the
// Vespers were in Asia, though Bithynia fell first; Attila died beyond the Danube, in the year
// Venetia came back. and Caesar's war and Antony's gifts were in Egypt, though Cyprus went with it
const ELSEWHERE: Readonly<Record<string, RegionId | null>> = {
  'mithridates-88bce': 'asia',
  'pompey-crassus-70bce': null,
  'alexandrian-war-48bce': 'aegyptus',
  'donations-34bce': 'aegyptus',
  'tiberius-14ce': null,
  'antoninus-138ce': null,
  'severus-193ce': null,
  'aetius-433ce': null,
  'attila-dies-453ce': 'pannonia',
};
export const PLACED_BY_HAND = Object.keys(ELSEWHERE);

export function eventPlace(e: RomeEvent): EventPlace | null {
  const when = formatEventRange(e);
  const mark = e.markers?.[0];
  // a marker dated in its own label is a later year of a long entry: Arausio, 105 BCE, in one that opens in 113
  if (mark) return { at: mark.at, said: /\d/.test(mark.label) ? mark.label : `${markerName(mark.label)}, ${when}`, mark: mark.type };
  const ids = [...new Set([...Object.keys(e.control), ...(e.spatialFocus ?? [])])] as RegionId[];
  const byHand = e.id in ELSEWHERE;
  const first = byHand ? ELSEWHERE[e.id] : ids[0];
  const meta = first && REGION_META[first];
  if (!meta) return null;
  const at = meta.labelAnchor;
  if (!byHand && ids.some((id) => km(REGION_META[id]?.labelAnchor ?? at, at) > ONE_PLACE_KM)) return null;
  // named as the globe names it that year: Southern Iberia under the Barcids, Hispania Baetica under Rome
  return { at, said: `${regionName(first, e.control[first] ?? 'unshown', meta.name, e.year)}, ${when}` };
}

// two events closer than this happened in one place as the globe draws it: no thread between them
const THREAD_KM = 40;

/** the two ends of the thread between an event and one it is tied to: null where either has no place, or both have the same one */
export function threadEnds(here: RomeEvent, other: RomeEvent): { here: EventPlace; there: EventPlace } | null {
  const a = eventPlace(here);
  const b = eventPlace(other);
  return a && b && km(a.at, b.at) >= THREAD_KM ? { here: a, there: b } : null;
}

/**
 * how far from one event another happened, for the reading's rows: '1,050 km away'. only where
 * each has a mark at a known site: the middle of a region is nobody's distance. '' otherwise, and
 * for two the globe draws in one place
 */
export function howFar(here: RomeEvent, other: RomeEvent): string {
  const a = eventPlace(here);
  const b = eventPlace(other);
  if (!a?.mark || !b?.mark) return '';
  const d = km(a.at, b.at);
  if (d < THREAD_KM) return '';
  // to the nearest ten, and past a thousand the nearest fifty: a site is known to a few km, not one
  const round = d < 1000 ? Math.round(d / 10) * 10 : Math.round(d / 50) * 50;
  return `${round.toLocaleString('en-US')} km away`;
}

// entries marked this close together happened at one place, as the globe draws it: a city and its
// gates and walls, a sanctuary and its town. no further: at 25 km Rome's history came under Alba
// Longa, Ostia and Veii, which are places of their own
const SAME_PLACE_KM = 7;
// and years this close are one moment, not the same ground at another time
const OTHER_YEARS = 10;

/**
 * the other entries the globe marks at this entry's own place, in other years: the founding of
 * Carthage and its fall, Rome sacked by the Gauls and by the Goths. by each entry's first mark,
 * so an entry with no mark of its own has none. `skip`: entries already listed as tied to it.
 * oldest first
 */
export function sameGround(e: RomeEvent, events: readonly RomeEvent[], skip: ReadonlySet<string> = new Set()): RomeEvent[] {
  const here = e.markers?.[0]?.at;
  if (!here) return [];
  return events.filter((o) => {
    if (o.id === e.id || skip.has(o.id) || Math.abs(o.year - e.year) < OTHER_YEARS) return false;
    const there = o.markers?.[0]?.at;
    return !!there && km(here, there) <= SAME_PLACE_KM;
  });
}
