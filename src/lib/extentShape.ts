// how much of the map Rome held at each event, as a share of the most it ever held: the same sums
// as At a glance (extent.ts, its curve), for the timeline's silhouette of Rome's reach. a chunk of
// its own, fetched once the page is idle: the regions' shapes and d3's areas never weigh on first paint

import { geoArea, type GeoPermissibleObjects } from 'd3-geo';
import type { FeatureCollection, MultiPolygon } from 'geojson';
import regionsRaw from '../data/regions.json';
import { EVENTS } from '../data/events';
import { buildControlTimeline } from './resolveControl';
import { extentSeries } from './extent';

/** one share per event, 0 to 1, in the corpus's order */
export function extentShares(): number[] {
  const regions = regionsRaw as unknown as FeatureCollection<MultiPolygon> & { features: { id: string }[] };
  const area: Record<string, number> = {};
  for (const f of regions.features) area[f.id] = geoArea(f as GeoPermissibleObjects);
  return extentSeries(EVENTS.length, buildControlTimeline(EVENTS), area).points.map((p) => Math.min(1, p.firm + p.loose + p.apart));
}
