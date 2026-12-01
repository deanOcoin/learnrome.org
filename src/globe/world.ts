// the compiled world layer (src/data/world/generated/world.gen.json), asked questions by year.
// what it says in words (a power's summary and sources, the notes on phases, places and zones)
// is compiled into a second file, world-notes.gen.json, and arrives when something first wants
// to show it (src/lib/worldNotes.ts): until then those fields are simply not there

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
  /** from the notes file */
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
  /** from the notes file */
  summary?: string;
  /** from the notes file */
  sources?: string[];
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
  /** from the notes file, as are how and source */
  gloss?: string;
  knownFrom: number | null;
  how?: string;
  source?: string;
  rings: number[][];
}

/** the world layer's words, keyed by id (world-notes.gen.json). a polity's phase notes sit at
 * the phases' own indices, empty where a phase has none */
export interface WorldNotes {
  hash: string;
  polities: Record<string, { summary: string; sources: string[]; phases?: string[] }>;
  places: Record<string, string>;
  zones: Record<string, { gloss: string; how?: string; source?: string }>;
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

// the compiled data that already carries its notes. by the data, not the World: a fresh globe
// (after a lost context) wraps the same parsed file in a new World
const notesIn = new WeakSet<CompiledWorld>();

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

  /** the notes have been written into the data (once is for good: the data outlives this object) */
  get hasNotes() {
    return notesIn.has(this.data);
  }

  /** writes the notes file's words into the polities, places and zones they belong to */
  addNotes(n: WorldNotes) {
    if (notesIn.has(this.data)) return;
    for (const p of this.data.polities) {
      const w = n.polities[p.id];
      if (!w) continue;
      p.summary = w.summary;
      p.sources = w.sources;
      w.phases?.forEach((note, i) => {
        if (note && p.phases[i]) p.phases[i].note = note;
      });
    }
    for (const pl of this.data.places) {
      const note = n.places[pl.id];
      if (note) pl.note = note;
    }
    for (const z of this.data.zones) Object.assign(z, n.zones[z.id]);
    notesIn.add(this.data);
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

  /**
   * the zone a point lies in. zones overlap, and the one that names the point is the one word of
   * it came with first: the smallest date among the zones holding it, a never-known zone only when
   * no dated one does, and the file's order between equals
   */
  zoneAt(pt: LonLat): CompiledZone | null {
    let best: CompiledZone | null = null;
    for (const z of this.zones) {
      if (!inBox(pt, z.box) || !z.rings.some((r) => inRing(pt, r))) continue;
      const k = z.z.knownFrom;
      if (!best || (k != null && (best.knownFrom == null || k < best.knownFrom))) best = z.z;
    }
    return best;
  }

  private byId: { zones: Map<string, CompiledZone>; names: Map<string, CompiledZone>; places: Map<string, WorldPlace> } | null = null;
  private lookup() {
    return (this.byId ??= {
      zones: new Map(this.data.zones.map((z) => [z.id, z])),
      names: new Map(this.data.zones.map((z) => [z.name, z])),
      places: new Map(this.data.places.map((p) => [p.id, p])),
    });
  }

  zoneById(id: string): CompiledZone | null {
    return this.lookup().zones.get(id) ?? null;
  }

  /** exact match on the classical name; names are unique (world.test.ts) */
  zoneByName(name: string): CompiledZone | null {
    return this.lookup().names.get(name) ?? null;
  }

  placeById(id: string): WorldPlace | null {
    return this.lookup().places.get(id) ?? null;
  }

  private spots = new Map<string, { at: LonLat; distance: number } | null>();

  /**
   * where to turn the globe to look at a zone, and how far out to stand. a zone's middle can lie
   * outside it (a crescent, a coast) or inside an older zone that names the ground there, so the
   * spot is a cell of a 24 by 24 grid over its largest ring that is in the ring and named by this
   * zone, the one nearest the middle of all such cells
   */
  zoneSpot(id: string): { at: LonLat; distance: number } | null {
    if (this.spots.has(id)) return this.spots.get(id)!;
    const entry = this.zones.find((z) => z.z.id === id);
    let out: { at: LonLat; distance: number } | null = null;
    if (entry) {
      const N = 24;
      const cellsOf = (ring: LonLat[], named: boolean) => {
        const b = boxOf([ring]);
        const dx = (b.lonMax - b.lonMin) / N;
        const dy = (b.latMax - b.latMin) / N;
        const cells: LonLat[] = [];
        for (let j = 0; j < N; j++) {
          for (let i = 0; i < N; i++) {
            const c: LonLat = [b.lonMin + (i + 0.5) * dx, b.latMin + (j + 0.5) * dy];
            if (inRing(c, ring) && (!named || this.zoneAt(c)?.id === id)) cells.push(c);
          }
        }
        return cells;
      };
      const pickRing = (named: boolean) => {
        let most: LonLat[] = [];
        for (const r of entry.rings) {
          const c = cellsOf(r, named);
          if (c.length > most.length) most = c;
        }
        return most;
      };
      let cells = pickRing(true);
      if (!cells.length) cells = pickRing(false);
      if (cells.length) {
        const mx = cells.reduce((a, c) => a + c[0], 0) / cells.length;
        const my = cells.reduce((a, c) => a + c[1], 0) / cells.length;
        let at = cells[0];
        let d = Infinity;
        for (const c of cells) {
          const dc = Math.hypot(c[0] - mx, c[1] - my);
          if (dc < d) {
            d = dc;
            at = c;
          }
        }
        const w = entry.box.lonMax - entry.box.lonMin;
        const h = entry.box.latMax - entry.box.latMin;
        out = {
          at: [Math.round(at[0] * 100) / 100, Math.round(at[1] * 100) / 100],
          distance: Math.min(2.4, Math.max(0.45, 0.02 * Math.hypot(Math.min(w, 180), h))),
        };
      }
    }
    this.spots.set(id, out);
    return out;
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
