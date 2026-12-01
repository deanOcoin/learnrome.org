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
});
