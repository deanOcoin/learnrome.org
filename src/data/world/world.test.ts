// the generated world file has to match the authored modules, and every checkpoint
// the authors pinned has to have held when it was built (npm run build:world)

import { describe, expect, it } from 'vitest';
import { WORLD_MODULES } from './regions';
import { zones } from './horizon';
import raw from './generated/world.gen.json';

const generated = raw as unknown as {
  hash: string;
  checks: number;
  polities: { id: string; phases: { from: number; to: number }[] }[];
  places: { id: string; names: { from?: number }[] }[];
};

// keep in step with sourceHash() in scripts/build-world.mjs
function sourceHash(): string {
  const ordered = Object.keys(WORLD_MODULES)
    .sort()
    .map((k) => [k, WORLD_MODULES[k].polities, WORLD_MODULES[k].places, WORLD_MODULES[k].checks]);
  return fnv1a(JSON.stringify([ordered, zones]));
}

function fnv1a(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

describe('world layer', () => {
  it('generated file is current (run npm run build:world)', () => {
    expect(generated.hash).toBe(sourceHash());
  });

  it('every authored checkpoint held at build time', () => {
    const total = Object.values(WORLD_MODULES).reduce((s, m) => s + m.checks.length, 0);
    expect(generated.checks).toBe(total);
  });

  it('polity phases are ordered and inside the range', () => {
    for (const p of generated.polities) {
      for (let i = 0; i < p.phases.length; i++) {
        const ph = p.phases[i];
        expect(ph.from <= ph.to, `${p.id} phase ${i}`).toBe(true);
        if (i > 0) expect(ph.from > p.phases[i - 1].to, `${p.id} phase ${i} overlaps`).toBe(true);
      }
    }
  });

  it('place names run forward in time', () => {
    for (const pl of generated.places) {
      for (let i = 2; i < pl.names.length; i++) {
        expect((pl.names[i].from ?? 0) > (pl.names[i - 1].from ?? 0), pl.id).toBe(true);
      }
    }
  });
});
