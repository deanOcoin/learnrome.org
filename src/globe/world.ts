// the compiled world layer (src/data/world/generated/world.gen.json), asked questions by year

import { boxOf, inBox, inRing, pairs, type Box, type LonLat } from './geo';
import type { PolityKind, WorldFamily, WorldPlace } from '../data/world/types';

export interface CompiledPhase {
  from: number;
  to: number;
  fill: number[][];
  outer?: number[][];
  border: number[][];
  label: [number, number];
  areaKm2: number;
  note?: string;
  /** the polity's name in this phase, where the usual one would be wrong for the year */
  name?: string;
}

export interface CompiledPolity {
  id: string;
  name: string;
  aka?: string;
  family: WorldFamily;
  kind: PolityKind;
  rank: 1 | 2 | 3;
  knownFrom?: number;
  summary: string;
  sources: string[];
  phases: CompiledPhase[];
}

/** what a polity is called in a given year: its phase's own name when it has one */
export function polityNameIn(p: CompiledPolity, year: number): string {
  const ph = p.phases.find((x) => year >= x.from && year <= x.to);
  return ph?.name ?? p.name;
}

export interface CompiledZone {
  id: string;
  name: string;
  gloss: string;
  knownFrom: number | null;
  how?: string;
  source?: string;
  rings: number[][];
}

export interface CompiledWorld {
  hash: string;
  polities: CompiledPolity[];
  places: WorldPlace[];
  zones: CompiledZone[];
}

export interface ActivePhase {
  polity: CompiledPolity;
  phase: CompiledPhase;
  index: number;
  rings: LonLat[][];
  outer: LonLat[][];
  box: Box;
  known: boolean;
}

export class World {
  private phaseCache = new Map<string, { rings: LonLat[][]; outer: LonLat[][]; box: Box }>();
  private zones: { z: CompiledZone; rings: LonLat[][]; box: Box }[];

  constructor(readonly data: CompiledWorld) {
    this.zones = data.zones.map((z) => {
      const rings = z.rings.map(pairs);
      return { z, rings, box: boxOf(rings) };
    });
  }

  get hasZones() {
    return this.zones.length > 0;
  }

  active(year: number): ActivePhase[] {
    const out: ActivePhase[] = [];
    for (const p of this.data.polities) {
      const index = p.phases.findIndex((ph) => year >= ph.from && year <= ph.to);
      if (index < 0) continue;
      const phase = p.phases[index];
      const k = `${p.id}#${index}`;
      let g = this.phaseCache.get(k);
      if (!g) {
        const rings = phase.fill.map(pairs);
        const outer = (phase.outer ?? []).map(pairs);
        g = { rings, outer, box: boxOf([...rings, ...outer]) };
        this.phaseCache.set(k, g);
      }
      out.push({ polity: p, phase, index, ...g, known: p.knownFrom != null && p.knownFrom <= year });
    }
    // big and early-known first, so they win the stencil where seeds overlap at the edges
    return out.sort((a, b) => a.polity.rank - b.polity.rank || b.phase.areaKm2 - a.phase.areaKm2);
  }

  /** zones the Mediterranean world knew of by this year */
  knownZones(year: number) {
    return this.zones.filter((z) => z.z.knownFrom != null && z.z.knownFrom <= year);
  }

  zoneAt(pt: LonLat) {
    for (const z of this.zones) if (inBox(pt, z.box) && z.rings.some((r) => inRing(pt, r))) return z.z;
    return null;
  }

  isKnown(pt: LonLat, year: number): boolean {
    if (!this.zones.length) return true;
    return this.zones.some((z) => z.z.knownFrom != null && z.z.knownFrom <= year && inBox(pt, z.box) && z.rings.some((r) => inRing(pt, r)));
  }

  /** places standing in this year, with the name they had then */
  places(year: number): { place: WorldPlace; name: string; formerly?: string }[] {
    const out: { place: WorldPlace; name: string; formerly?: string }[] = [];
    for (const pl of this.data.places) {
      if (pl.spans && !pl.spans.some(([a, b]) => year >= a && (b == null || year <= b))) continue;
      let idx = 0;
      for (let i = 1; i < pl.names.length; i++) if ((pl.names[i].from ?? Infinity) <= year) idx = i;
      out.push({ place: pl, name: pl.names[idx].name, formerly: idx > 0 ? pl.names[idx - 1].name : undefined });
    }
    return out;
  }

  polityAt(pt: LonLat, year: number, active = this.active(year)): ActivePhase | null {
    for (const a of active) {
      if (!inBox(pt, a.box)) continue;
      if (a.rings.some((r) => inRing(pt, r)) || a.outer.some((r) => inRing(pt, r))) return a;
    }
    return null;
  }
}
