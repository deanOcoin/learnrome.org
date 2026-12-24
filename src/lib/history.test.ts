// every write to the browser's history goes through writeEntry (address.ts), which survives a
// browser that refuses or ignores the write and makes it again later. a direct call would throw
// in safari after a held key, or leave the address behind the screen in chrome, and nothing
// else would notice, so this reads the source

import { describe, expect, it } from 'vitest';

async function sources(): Promise<Map<string, string>> {
  // the names are held in variables because the app's types know nothing of node
  const [fs, url, path] = ['node:fs', 'node:url', 'node:path'];
  const { readFileSync, readdirSync } = (await import(/* @vite-ignore */ fs)) as {
    readFileSync: (p: string, enc: 'utf8') => string;
    readdirSync: (p: string, o: { recursive: true }) => string[];
  };
  const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
  const { join } = (await import(/* @vite-ignore */ path)) as { join: (...p: string[]) => string };
  const src = fileURLToPath(new URL('..', import.meta.url));
  const out = new Map<string, string>();
  for (const f of readdirSync(src, { recursive: true })) {
    if (/\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f)) out.set(f.split('\\').join('/'), readFileSync(join(src, f), 'utf8'));
  }
  return out;
}

const DIRECT = /\b(pushState|replaceState)\b/;
// stepping through history: the layers over the app close by going Back (planLayers, stepBack)
const STEPS = /\bhistory\.(go|back|forward)\s*\(/;

describe('history writes', () => {
  it('useAppState makes every one through writeEntry', async () => {
    const text = (await sources()).get('lib/useAppState.ts');
    expect(text).toBeDefined();
    expect(text).toContain('writeEntry(');
    expect(text!.split('\n').filter((l) => DIRECT.test(l))).toEqual([]);
  });

  it('nothing else in the app writes history directly either', async () => {
    const found: string[] = [];
    for (const [file, text] of await sources()) {
      if (file === 'lib/address.ts') continue;
      text.split('\n').forEach((l, i) => DIRECT.test(l) && found.push(`${file}:${i + 1}: ${l.trim()}`));
    }
    expect(found).toEqual([]);
  });

  it('only address.ts steps through history, for a layer closed by a button', async () => {
    const found: string[] = [];
    for (const [file, text] of await sources()) {
      if (file === 'lib/address.ts') continue;
      text.split('\n').forEach((l, i) => STEPS.test(l) && found.push(`${file}:${i + 1}: ${l.trim()}`));
    }
    expect(found).toEqual([]);
    expect((await sources()).get('lib/address.ts')).toMatch(STEPS);
  });

  it('the rulers and their stories open and close through the planner, which writes through writeEntry', async () => {
    const text = (await sources()).get('lib/useAppState.ts')!;
    // every change of layers goes through moveLayers, and moveLayers through planLayers
    expect(text).toContain('planLayers(');
    expect(text).toContain('stepBack(');
    // the hook's own declarations, each up to the next
    const decls = text.split('\n  const ');
    for (const name of ['openRulers', 'closeRulers', 'playStory', 'closeStory', 'moveLayers']) {
      const body = decls.find((d) => d.startsWith(`${name} = useCallback(`));
      expect(body, name).toBeDefined();
      expect(body, name).toContain(name === 'moveLayers' ? 'writeLayers(' : 'moveLayers(');
    }
    const write = decls.find((d) => d.startsWith('writeLayers = useCallback('));
    expect(write).toContain('planLayers(');
    expect(write).toContain('writeEntry(');
    expect(write).not.toMatch(DIRECT);
  });

  it('everything else that opens over the map is in one list, which the history follows', async () => {
    const files = await sources();
    const text = files.get('lib/useAppState.ts')!;
    // a sheet with a state of its own would be one that Back walks past: each is in the list, by a name it can be opened by
    const sheets = [...text.matchAll(/^ {2}const \[show\w+, setShow\w+\] = (.*)$/gm)].map((m) => m[1]);
    for (const s of sheets) expect(s).toMatch(/^useSheet\('[a-z]+', open, put\);$/);
    const names = sheets.map((s) => /'([a-z]+)'/.exec(s)![1]);
    const known = /const SHEETS = \[(.*?)\]/.exec(files.get('lib/address.ts')!)![1].match(/[a-z]+/g)!;
    expect([...names, 'lens'].sort()).toEqual([...known].sort());
    // and the shell keeps none of its own
    expect(files.get('components/AppShell.tsx')).not.toMatch(/\[(menu|list|stopsOpen|\w*[sS]heet(?:Open|Up)?|show\w+), set\w+\] = useState/);
    expect(text).toMatch(/useEffect\(\(\) => followOpen\(\), \[open, layers, index/);
    const follow = text.split('\n  const ').find((d) => d.startsWith('followOpen = useCallback('));
    expect(follow).toContain('writeLayers(');
  });
});
