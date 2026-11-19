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

/** a small, stable offset from an id, so equal-ranked fills always stack the same way */
function tieBreak(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return (h % 997) / 1e5;
}

/**
 * the order a polity's fill is drawn in. where two fills overlap the first drawn wins (the
 * stencil), so this decides who shows: great powers before lesser ones, states before peoples,
 * the larger before the smaller, held land (at most 1.59) before any outer reach (2 and up).
 * picking uses the same order, so what you point at is what you see
 */
export function drawOrder(a: ActivePhase, outer = false): number {
  const soft = a.polity.kind === 'peoples' || a.polity.kind === 'confederation';
  const area = 0.08 * (1 - Math.min(1, Math.log10(1 + a.phase.areaKm2) / 7.5));
  return 1 + (a.polity.rank - 1) * 0.2 + (soft ? 0.1 : 0) + area + tieBreak(a.polity.id) + (outer ? 1 : 0);
}

export class World {
  private phaseCache = new Map<string, { rings: LonLat[][]; outer: LonLat[][]; box: Box }>();
  private zones: { z: CompiledZone; rings: LonLat[][]; box: Box }[];
  // one year at a time: a step asks for the same year from the fills, the names, the selection
  // and every hover, and the answer never changes
  private memoYear = NaN;
  private memoActive: ActivePhase[] = [];
  private memoPicking: ActivePhase[] = [];
  // the first year each point was known; a point's arrays come from the compiled file and keep
  // their identity, so they can key the memo directly
  private knownSince = new WeakMap<LonLat, number | null>();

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
    if (year === this.memoYear) return this.memoActive;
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
    // great powers first, then by size: the order names and fills are handed out in (the stencil
    // order itself is drawOrder's)
    out.sort((a, b) => a.polity.rank - b.polity.rank || b.phase.areaKm2 - a.phase.areaKm2);
    this.memoYear = year;
    // shared by every caller until the year changes: read it, never sort or splice it
    this.memoActive = out;
    this.memoPicking = [...out].sort((a, b) => drawOrder(a) - drawOrder(b));
    return this.memoActive;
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
    let since = this.knownSince.get(pt);
    if (since === undefined) {
      since = null;
      for (const z of this.zones) {
        const k = z.z.knownFrom;
        if (k != null && (since == null || k < since) && inBox(pt, z.box) && z.rings.some((r) => inRing(pt, r))) since = k;
      }
      this.knownSince.set(pt, since);
    }
    return since != null && since <= year;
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

  /** the polity drawn at a point: held land in draw order first, then outer reach, as the fills stack */
  polityAt(pt: LonLat, year: number): ActivePhase | null {
    this.active(year);
    const order = this.memoPicking;
    for (const a of order) if (inBox(pt, a.box) && a.rings.some((r) => inRing(pt, r))) return a;
    for (const a of order) if (inBox(pt, a.box) && a.outer.some((r) => inRing(pt, r))) return a;
    return null;
  }
}
