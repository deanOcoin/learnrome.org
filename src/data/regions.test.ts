// regions.json, regions-globe.json and regionMeta.ts are made by scripts/build-regions.mjs from
// scripts/seed and from nothing else. edit one by hand, or change a seed and forget
// npm run build:regions, and the map no longer says what its sources say. this makes that loud,
// the way generated.test.ts does for the corpus and world.test.ts for the world layer

import { describe, expect, it } from 'vitest';

type Run = { status: number | null; stdout: string; stderr: string; error?: Error };

describe('region geometry is current', () => {
  it('matches what the generator makes from scripts/seed', async () => {
    // the generator is a script with its own imports, so it runs as one, in a process of its
    // own. the names are held in variables because the app's types know nothing of node
    const [cp, url] = ['node:child_process', 'node:url'];
    const { spawnSync } = (await import(/* @vite-ignore */ cp)) as {
      spawnSync: (cmd: string, args: string[], opts: { encoding: 'utf8' }) => Run;
    };
    const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
    const node = (globalThis as unknown as { process: { execPath: string } }).process.execPath;
    const script = fileURLToPath(new URL('../../scripts/build-regions.mjs', import.meta.url));

    const run = spawnSync(node, [script, '--check'], { encoding: 'utf8' });
    expect(run.error, 'could not start scripts/build-regions.mjs').toBeUndefined();
    // on a mismatch the script names the stale files and how to rebuild them
    expect(run.status, run.stderr.trim() || run.stdout.trim()).toBe(0);
    expect(run.stdout).toMatch(/checked \d+ regions/);
  }, 120_000);
});
