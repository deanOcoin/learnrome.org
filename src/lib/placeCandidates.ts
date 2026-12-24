// the places an event's own text can name: its markers, and the regions its map change or focus
// covers, under the names the globe gives them that year. pure, so the corpus build can ask it
// too (cityLinks.ts); places.ts adds the webgl question and the cache

import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import type { ControlChange } from './resolveControl';
import type { ControlStatus, RegionId, RomeEvent } from '../types';
import type { Place } from './placeText';

// the plain English the prose uses for a region, whoever holds it: the globe says Sicilia while
// Rome has it, the text says Sicily throughout. a name several regions share (Gaul, Spain) goes
// to whichever of them the event names first, unless MEANS below says otherwise
export const ENGLISH: Partial<Record<RegionId, string[]>> = {
  aegyptus: ['Egypt'],
  sicilia: ['Sicily'],
  'sardinia-corsica': ['Sardinia', 'Corsica'],
  creta: ['Crete'],
  'rhodes-aegean': ['Rhodes'],
  achaea: ['Greece'],
  macedonia: ['Macedon'],
  thracia: ['Thrace'],
  // the province of Illyricum is the one later called Dalmatia, not the region named Illyria
  dalmatia: ['Illyricum'],
  'britannia-south': ['Britain'],
  hibernia: ['Ireland'],
  cisalpina: ['Cisalpine Gaul'],
  'gallia-narbonensis': ['Gaul'],
  'gallia-aquitania': ['Gaul'],
  'gallia-lugdunensis': ['Gaul'],
  'gallia-belgica': ['Gaul'],
  'hispania-baetica': ['Spain'],
  'hispania-tarraconensis': ['Spain'],
  'hispania-interior': ['Spain'],
  'asturia-gallaecia': ['Gallaecia', 'Spain'],
  'africa-proconsularis': ['Africa'],
  'mauretania-caesariensis': ['Mauretania'],
  'mauretania-tingitana': ['Mauretania'],
  'lucania-bruttium': ['Lucania', 'Bruttium'],
  'bithynia-pontus': ['Bithynia', 'Pontus'],
  'lycia-pamphylia': ['Lycia', 'Pamphylia'],
  'arabia-petraea': ['Nabataea'],
  'aethiopia-nubia': ['Nubia'],
};

// where a shared name means a region the table would miss: the Vandals cross the strait from Spain
// to the Mauretania on the far side of it, and the Spain they spill into in 409 is the whole
// diocese, whose middle shows it whole (the table's first pick was Baetica, in the far south)
const MEANS: Record<string, Partial<Record<string, RegionId>>> = {
  'vandals-africa-429ce': { Mauretania: 'mauretania-tingitana' },
  'vandals-spain-409ce': { Spain: 'hispania-interior' },
};

// a marker's label can say more than the place: 'Siege of Veii', 'Carthage falls',
// 'Arausio, 105 BCE', 'Samarra — Julian mortally wounded'. the text names the place itself
export function markerName(label: string): string {
  const s = label.replace(/^(?:Battle|Siege|Sack) of (?:the )?/, '');
  return /^\p{Lu}[\p{L}'’]*(?:\s+\p{Lu}[\p{L}'’]*)*/u.exec(s)?.[0] ?? s;
}

/**
 * the places an event can link: the shared names it means otherwise, markers (a battle, a city),
 * the regions that changed, then the ones it is about. one entry per name, the first one made.
 * `state` is the map as it stands at the event, for the regions in focus that did not change
 */
export function candidatesFor(event: RomeEvent, diff: readonly ControlChange[], state: Readonly<Record<RegionId, ControlStatus>> | null): Place[] {
  const list: Place[] = [];
  const names = new Set<string>();
  const add = (name: string, at: [number, number], region?: RegionId) => {
    if (!name || names.has(name)) return;
    names.add(name);
    list.push(region ? { name, at, region } : { name, at });
  };
  for (const [name, r] of Object.entries(MEANS[event.id] ?? {})) {
    const meta = r && REGION_META[r];
    if (meta) add(name, meta.labelAnchor, r);
  }
  for (const m of event.markers ?? []) add(markerName(m.label), m.at);
  // a region in focus but unchanged is named as it stands that year
  const regions: [RegionId, ControlStatus | 'unshown'][] = [
    ...diff.map((c): [RegionId, ControlStatus] => [c.region, c.to]),
    ...(event.spatialFocus ?? []).map((r): [RegionId, ControlStatus | 'unshown'] => [r, state?.[r] ?? 'unshown']),
  ];
  for (const [r, status] of regions) {
    const meta = REGION_META[r];
    if (!meta) continue;
    add(regionName(r, status, meta.name, event.year), meta.labelAnchor, r);
    for (const n of ENGLISH[r] ?? []) add(n, meta.labelAnchor, r);
  }
  return list;
}

/** great-circle distance in km */
export function km(a: readonly [number, number], b: readonly [number, number]): number {
  const r = Math.PI / 180;
  const dLat = (b[1] - a[1]) * r;
  const dLon = (b[0] - a[0]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}
