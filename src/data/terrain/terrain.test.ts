// the rivers' courses are built by scripts/build-rivers.mjs from Natural Earth and the list in
// rivers.ts. this holds the two together, keeps every name where it can be drawn, and holds
// the words to the rules of docs/content/VOICE.md that a machine can check

import { describe, expect, it } from 'vitest';
import { km } from '../../lib/placeCandidates';
import { FEATURES } from './features';
import { RIVERS } from './rivers';
import raw from './generated/rivers.gen.json';
import { COURSES } from '.';

// the courses as the app reads them, out of the file's steps
const generated = { source: (raw as unknown as { source: string }).source, rivers: COURSES };

// the app's tsconfig has no node types, so the calls this needs are typed here
type Run = { status: number | null; stdout: string; stderr: string; error?: Error };
const [fsName, cpName, urlName] = ['node:fs', 'node:child_process', 'node:url'];
const fs = (await import(/* @vite-ignore */ fsName)) as { existsSync(path: string): boolean; statSync(path: string): { size: number } };
const { spawnSync } = (await import(/* @vite-ignore */ cpName)) as { spawnSync(cmd: string, args: string[], opts: { encoding: 'utf8' }): Run };
const { fileURLToPath } = (await import(/* @vite-ignore */ urlName)) as { fileURLToPath(url: URL): string };
const node = (globalThis as unknown as { process: { execPath: string } }).process.execPath;
const at = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));

const all = [...RIVERS, ...FEATURES];
const onGlobe = (lon: number, lat: number) => Math.abs(lon) <= 180 && Math.abs(lat) <= 90 && [lon, lat].every((v) => Number(v.toFixed(3)) === v);

// km from a point to a flat line, by sampling each segment: they are short, and 15 km is a loose bound
function kmToLine(p: readonly [number, number], line: number[]): number {
  let best = Infinity;
  for (let i = 0; i + 3 < line.length; i += 2) {
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      best = Math.min(best, km(p, [line[i] + (line[i + 2] - line[i]) * t, line[i + 1] + (line[i + 3] - line[i + 1]) * t]));
    }
  }
  return best;
}

describe('rivers, seas and ranges', () => {
  it('gives each a kebab-case id and a name of its own', () => {
    for (const x of all) expect(x.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(new Set(all.map((x) => x.id)).size).toBe(all.length);
    expect(new Set(all.map((x) => x.name)).size).toBe(all.length);
  });

  it('has drawn every authored river and no other, in the authored order', () => {
    expect(generated.source).toMatch(/^Natural Earth 10m rivers/);
    expect(Object.keys(generated.rivers)).toEqual(RIVERS.map((r) => r.id));
    for (const r of RIVERS) expect(generated.rivers[r.id].length, r.id).toBeGreaterThan(0);
  });

  it('keeps every coordinate on the globe, at three decimals or fewer', () => {
    for (const [id, lines] of Object.entries(generated.rivers)) {
      for (const line of lines) {
        expect(line.length >= 4 && line.length % 2 === 0, id).toBe(true);
        for (let i = 0; i < line.length; i += 2) {
          if (!onGlobe(line[i], line[i + 1])) throw new Error(`${id}: ${line[i]}, ${line[i + 1]}`);
        }
      }
    }
    for (const r of RIVERS) expect(onGlobe(...r.label), r.id).toBe(true);
    for (const f of FEATURES) expect(onGlobe(...f.at), f.id).toBe(true);
  });

  it("stands each river's name on the river", () => {
    for (const r of RIVERS) {
      const away = Math.min(...generated.rivers[r.id].map((line) => kmToLine(r.label, line)));
      expect(away, r.id).toBeLessThan(15);
    }
  });

  it('says one plain sentence about each, and what it is called today', () => {
    for (const x of all) {
      expect(x.note.length, x.id).toBeGreaterThanOrEqual(40);
      expect(x.note.length, x.id).toBeLessThanOrEqual(220);
      // one full stop, and it ends the note
      expect(x.note, x.id).toMatch(/^[^.!?]+\.$/);
      // no dash for a pause, semicolon, curly quote or Greek letter
      expect(x.note, x.id).not.toMatch(/[\u2013\u2014;\u2018\u2019\u201c\u201d\u0370-\u03ff\u1f00-\u1fff]| - /);
      expect(x.today, x.id).toMatch(/^(?:the |[A-Z])/);
    }
  });

  it('keeps the name the build check knows the rivers by', () => {
    // scripts/check-dist.mjs refuses a first paint that carries it: renamed, it would guard nothing
    expect(RIVERS.some((r) => r.name === 'Borysthenes')).toBe(true);
  });

  it('keeps the generated file under 400 KB', () => {
    expect(fs.statSync(at('src/data/terrain/generated/rivers.gen.json')).size).toBeLessThan(400 * 1024);
  });

  // the source is not in the repository (bash scripts/fetch-earth-sources.sh brings it), so this
  // runs only where it has been fetched
  it.skipIf(!fs.existsSync(at('.cache/earth-src/ne_10m_rivers_lake_centerlines.geojson')))(
    'is the file the build makes (npm run build:rivers)',
    () => {
      const run = spawnSync(node, [at('scripts/build-rivers.mjs'), '--check'], { encoding: 'utf8' });
      expect(run.error, 'could not start scripts/build-rivers.mjs').toBeUndefined();
      // on a mismatch the script says which file is stale and how to rebuild it
      expect(run.status, run.stderr.trim() || run.stdout.trim()).toBe(0);
    },
    60_000,
  );
});
