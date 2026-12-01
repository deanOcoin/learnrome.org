// change a dependency and forget npm run build:licenses, and the site ships code whose notice
// it no longer carries. this makes that loud, the way generated.test.ts does for the corpus

import { describe, expect, it } from 'vitest';
import lockfile from '../../package-lock.json';
import pkg from '../../package.json';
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
    // each on its own: one good file must not stand in for the other two
    for (const [name, text] of Object.entries({ fraunces, inter, literata })) {
      expect(text, name).toMatch(/SIL OPEN FONT LICENSE Version 1\.1/);
    }
  });
});

// the notices above follow the lockfile, which calls a package shipped when it is not a dev
// dependency. that holds only while the app imports nothing from devDependencies: a dev package
// imported by a component would be bundled with no notice and the test above would still pass.
// so: every package the app's own files import is in dependencies
const sources = import.meta.glob<string>('/src/**/*.{ts,tsx,css}', { query: '?raw', import: 'default', eager: true });
// tailwind is a build tool whose css (its reset) ends up in the stylesheet; that css carries its
// own MIT banner, which the build keeps
const BUILD_CSS: Record<string, string> = { tailwindcss: 'its css carries its own licence banner' };

/** the packages a file imports for real: not `import type`, which leaves nothing in the bundle.
 * comments are left in: taking them out by pattern can take code with them (a '/*' in a string
 * hides every line to the next '*\/'), and an import named in a comment fails loudly, which is
 * the safe way to be wrong */
function packagesImported(file: string, code: string): string[] {
  const specs = file.endsWith('.css')
    ? [...code.matchAll(/@(?:import|plugin|reference)\s+(?:url\()?['"]([^'"]+)['"]/g)].map((m) => m[1])
    : [
        ...[...code.matchAll(/^\s*(?:import|export)\s+(?!type\b)[^'";]*?\bfrom\s*['"]([^'"]+)['"]/gm)].map((m) => m[1]),
        ...[...code.matchAll(/^\s*import\s*['"]([^'"]+)['"]/gm)].map((m) => m[1]),
        ...[...code.matchAll(/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1]),
      ];
  return specs
    .filter((s) => !s.startsWith('.') && !s.startsWith('/'))
    .map((s) => (s.startsWith('@') ? s.split('/').slice(0, 2).join('/') : s.split('/')[0]).replace(/\?.*$/, ''));
}

function notDependencies(files: Record<string, string>): string[] {
  const deps = (pkg as { dependencies: Record<string, string> }).dependencies;
  return Object.entries(files)
    .filter(([f]) => !/\.test\.tsx?$/.test(f) && !f.includes('/generated/'))
    .flatMap(([f, text]) => packagesImported(f, text).map((p) => [f, p]))
    .filter(([f, p]) => !(p in deps) && !(f.endsWith('.css') && p in BUILD_CSS))
    .map(([f, p]) => `${f.slice(1)} imports ${p}, which is not in dependencies`);
}

describe('what the app imports', () => {
  it('comes from dependencies, so its notice is in public/licenses', () => {
    expect(Object.keys(sources).length).toBeGreaterThan(100);
    expect(notDependencies(sources)).toEqual([]);
    // and the scan sees the imports at all
    const seen = new Set(Object.entries(sources).flatMap(([f, t]) => packagesImported(f, t)));
    for (const p of ['react', 'react-dom', 'three', '@fontsource-variable/inter']) expect(seen, p).toContain(p);
  });

  it('catches a dev dependency imported by the app, in a copy of a real file', () => {
    const main = '/src/main.tsx';
    for (const line of [
      "import clip from 'polygon-clipping';",
      "import { fromArrayBuffer } from 'geotiff';",
      "export { x } from 'vite';",
      "const m = await import('sharp');",
      "import 'esbuild';",
      // a comment opener in a string must not hide the lines after it
      "const s = '/*';\nimport clip from 'polygon-clipping';\nconst t = '*/';",
      'const s = "a // b"; import(\'sharp\');',
    ]) {
      expect(notDependencies({ [main]: `${sources[main]}\n${line}\n` }), line).toHaveLength(1);
    }
    expect(notDependencies({ '/src/x.css': "@import 'polygon-clipping/x.css';" })).toHaveLength(1);
    expect(notDependencies({ [main]: `${sources[main]}\nimport type { Topology } from 'topojson-specification';\n` })).toEqual([]);
  });
});
