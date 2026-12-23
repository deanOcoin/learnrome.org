// the Key says who wears a color in the year on the globe: every people one of its later labels
// names has to stand there for as long as the label does
import { describe, expect, it } from 'vitest';
import world from '../data/world/generated/world.gen.json';
import { POWERS } from './Legend';

const LAST = 600;
const phases = new Map(world.polities.map((p) => [p.id, p.phases as { from: number; to?: number | null }[]]));
const stands = (id: string, y: number) => phases.get(id)!.some((f) => f.from <= y && (f.to ?? LAST) >= y);
const families = new Map(POWERS.map((p) => [p.key, world.polities.filter((q) => p.families.includes(q.family)).map((q) => q.id)]));

// the words the labels use, and whose they are. 'Peoples of the Caucasus' names no one people
const WHO: Record<string, string[]> = {
  Iberians: ['iberians'],
  Basques: ['vascones'],
  Aquitani: ['vascones'],
  Cynetes: ['cynetes'],
  'Balearic islanders': ['balearic-islanders'],
  Ligurians: ['ligurians'],
  Veneti: ['veneti'],
  Raeti: ['raeti'],
  Sardinians: ['nuragic-sardinia'],
  Thracians: ['odrysian-kingdom', 'thracians'],
  Dacians: ['dacians'],
  'Free Dacians': ['free-dacians'],
  Slavs: ['slavs'],
  'Leptis Magna': ['leptis'],
  Soissons: ['soissons'],
};

describe('who the Key says wears a color', () => {
  for (const p of POWERS.filter((q) => q.since)) {
    it(p.label, () => {
      p.since!.forEach(([from, label], i) => {
        const names = Object.keys(WHO).filter((w) => new RegExp(`(^|, | and )${w}(,| and |$)`).test(label));
        if (label !== 'Peoples of the Caucasus') expect(names.length, label).toBeGreaterThan(0);
        const until = p.since![i + 1]?.[0] ?? LAST + 1;
        for (let y = from; y < until; y++) {
          // a year when nobody wears it has no such row
          if (y === 0 || !families.get(p.key)!.some((id) => stands(id, y))) continue;
          for (const w of names) expect(WHO[w].some((id) => stands(id, y)), `${w} in ${y}`).toBe(true);
        }
      });
    });
  }
});
