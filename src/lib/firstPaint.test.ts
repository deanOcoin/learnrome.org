// what the page loads before anything is asked for: main.tsx and everything it imports, statically,
// all the way down. the rulers (the sheet, the player, the roster, the stories) and the stage that
// draws them are fetched only when a reader asks; a static import from any first-paint module would
// put them in the first bundle (the roster alone is about 120 KB), and so would one of three.js.
// check-dist.mjs refuses such a build too, by chunk name and content; this finds it before a build,
// and names the chain of imports that brought it in

import { describe, expect, it } from 'vitest';

type Read = (path: string) => string | null;

// import x from '…', import { a, type B } from '…', import '…', export { a } from '…', export * from '…'.
// `import type` and `export type` are erased; import('…') is a chunk of its own and is left out
const STATIC = /^\s*(import|export)\s+(?!type\b)(?:[\w$*{}\s,]*?\s+from\s+)?['"]([^'"]+)['"]/gm;

/** the first-paint graph from an entry: each module reached, with the one that imported it first */
export function firstPaintGraph(entry: string, read: Read): Map<string, string | null> {
  const seen = new Map<string, string | null>([[entry, null]]);
  const todo = [entry];
  while (todo.length) {
    const file = todo.pop()!;
    const text = read(file);
    if (text == null) continue;
    for (const m of text.matchAll(STATIC)) {
      const spec = m[2];
      const to = spec.startsWith('.') ? resolve(file, spec, read) : `package:${packageOf(spec)}`;
      if (!to || seen.has(to)) continue;
      seen.set(to, file);
      if (!to.startsWith('package:')) todo.push(to);
    }
  }
  return seen;
}

function packageOf(spec: string): string {
  const parts = spec.split('/');
  return spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

function resolve(from: string, spec: string, read: Read): string | null {
  const dir = from.split('/').slice(0, -1);
  for (const part of spec.split('/')) {
    if (part === '..') dir.pop();
    else if (part !== '.') dir.push(part);
  }
  const base = dir.join('/');
  // a stylesheet or an asset is no module of code
  if (/\.(css|svg|png|woff2?)$/.test(base)) return null;
  for (const p of [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`]) {
    if (/\.(tsx?|json)$/.test(p) && read(p) != null) return p;
  }
  return null;
}

/** the chain of imports from the entry to a module */
function chain(graph: Map<string, string | null>, to: string): string {
  const out = [to];
  for (let at = graph.get(to); at; at = graph.get(at)) out.unshift(at);
  return out.join(' -> ');
}

// what must never be in first paint, and the few globe modules the shell may import (types aside)
// (the roads and works, the rivers' courses and the opening film's script are fetched once the
// globe is up: scripts/check-dist.mjs refuses them in a build, and this says where an import crept in)
const REFUSED = [/^src\/rulers\//, /^src\/stage\//, /^src\/lib\/rulerIndex\.ts$/, /^src\/globe\/(?!support\.ts$|watchdog\.ts$)/, /^package:three$/, /^src\/data\/works\/(?!types\.ts$)/, /^src\/data\/terrain\/(?!types\.ts$)/, /^src\/lib\/preludeRun\.ts$/, /^src\/lib\/preludeScript\.ts$/];

function refused(graph: Map<string, string | null>): string[] {
  return [...graph.keys()].filter((f) => REFUSED.some((r) => r.test(f))).map((f) => chain(graph, f));
}

async function readSources(): Promise<Read> {
  const [fs, url] = ['node:fs', 'node:url'];
  const { readFileSync, existsSync, statSync } = (await import(/* @vite-ignore */ fs)) as {
    readFileSync: (p: string, enc: 'utf8') => string;
    existsSync: (p: string) => boolean;
    statSync: (p: string) => { isFile(): boolean };
  };
  const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
  const root = fileURLToPath(new URL('../..', import.meta.url));
  return (p) => {
    const full = `${root}${p}`;
    return existsSync(full) && statSync(full).isFile() ? readFileSync(full, 'utf8') : null;
  };
}

describe('first paint', () => {
  it('imports none of the rulers, the stage, the stories, the globe or three.js', async () => {
    const graph = firstPaintGraph('src/main.tsx', await readSources());
    expect(refused(graph)).toEqual([]);
  });

  it('is what the walk says it is: the shell and the ways into the rulers, and none of what they open', async () => {
    const graph = firstPaintGraph('src/main.tsx', await readSources());
    for (const f of ['src/App.tsx', 'src/components/AppShell.tsx', 'src/components/TopBar.tsx', 'src/components/EventPanel.tsx', 'src/lib/useAppState.ts', 'src/lib/address.ts', 'src/lib/rulers.ts', 'src/globe/support.ts']) {
      expect(graph.has(f), f).toBe(true);
    }
    // reached by import() alone, so not in the walk
    for (const f of ['src/rulers/view/RulersSheet.tsx', 'src/rulers/player/StoryPlayer.tsx', 'src/lib/rulerIndex.ts', 'src/globe/Globe.tsx', 'src/components/CommandPalette.tsx']) {
      expect(graph.has(f), f).toBe(false);
    }
  });

  it('catches a static import of the roster, the stage or three.js, however deep, and says how it came', () => {
    const files: Record<string, string> = {
      'src/main.tsx': "import App from './App';\nimport type { Ruler } from './rulers/types';\nconst Lazy = () => import('./rulers/view/RulersSheet');",
      'src/App.tsx': "import { a } from './lib/a';\nexport { b } from './lib/b';",
      'src/lib/a.ts': "import { ROSTER } from '../rulers/roster';\nimport {\n  type X,\n  y,\n} from '../stage/kit';",
      'src/lib/b.ts': "import * as T from 'three';\nimport '../styles/x.css';",
      'src/rulers/roster.ts': 'export const ROSTER = [];',
      'src/rulers/types.ts': 'export type Ruler = {};',
      'src/rulers/view/RulersSheet.tsx': 'export default 1;',
      'src/stage/kit/index.ts': 'export const y = 1;',
    };
    const graph = firstPaintGraph('src/main.tsx', (p) => files[p] ?? null);
    expect(refused(graph).sort()).toEqual([
      'src/main.tsx -> src/App.tsx -> src/lib/a.ts -> src/rulers/roster.ts',
      'src/main.tsx -> src/App.tsx -> src/lib/a.ts -> src/stage/kit/index.ts',
      'src/main.tsx -> src/App.tsx -> src/lib/b.ts -> package:three',
    ]);
    // the type import and the import() are not in it
    expect(graph.has('src/rulers/types.ts')).toBe(false);
    expect(graph.has('src/rulers/view/RulersSheet.tsx')).toBe(false);
  });
});
