// change a dependency and forget npm run build:licenses, and the site ships code whose notice
// it no longer carries. this makes that loud, the way generated.test.ts does for the corpus

import { describe, expect, it } from 'vitest';
import lockfile from '../../package-lock.json';
import dependencies from '../../public/licenses/dependency-licenses.txt?raw';
import notice from '../../public/licenses/NOTICE.txt?raw';
import fraunces from '../../public/licenses/Fraunces-OFL.txt?raw';
import inter from '../../public/licenses/Inter-OFL.txt?raw';
import literata from '../../public/licenses/Literata-OFL.txt?raw';

const lock = lockfile as unknown as {
  packages: Record<string, { version?: string; dev?: boolean; optional?: boolean; devOptional?: boolean }>;
};

describe('public/licenses is current', () => {
  it('names every package the site ships, at its installed version, and nothing else', () => {
    const want = Object.entries(lock.packages)
      .filter(([path, p]) => path && !p.dev && !p.optional && !p.devOptional)
      .map(([path, p]) => `${path.replace(/^.*node_modules\//, '')} ${p.version}`)
      .sort();
    const have = [...dependencies.matchAll(/^==== (.+) ====$/gm)].map((m) => m[1]).sort();
    expect(have, 'run npm run build:licenses').toEqual(want);
  });

  it('carries each typeface licence and the notice', () => {
    for (const [name, text] of Object.entries({ notice, fraunces, inter, literata })) {
      expect(text.length, name).toBeGreaterThan(200);
    }
    expect(fraunces + inter + literata).toMatch(/SIL OPEN FONT LICENSE Version 1\.1/);
  });
});
