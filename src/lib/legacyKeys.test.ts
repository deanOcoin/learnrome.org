import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEGACY_KEYS, dropLegacyKeys } from './legacyKeys';

// every key the September build (f4d6de0) wrote, read out of its bundle and confirmed by
// driving it; 'dialog-open' and 'load-error' are window events there, not keys
const SEPTEMBER_WROTE = ['bookmarks', 'depth', 'last-event', 'layout', 'reading-size', 'recent', 'resume', 'visited'];
// the ones this build still reads and writes under the same name
const STILL_USED = ['depth', 'last-event', 'recent', 'visited'];

// a browser as a September reader left it, plus the dock an earlier globe build saved
function olderBrowser() {
  const map = new Map<string, string>([
    ['learnrome:visited', '1'],
    ['learnrome:last-event', 'justinian-527ce'],
    ['learnrome:resume', 'e=cannae-216bce&theme=military&region=magna-graecia&compare=actium-31bce'],
    ['learnrome:recent', '["justinian-527ce","pydna-168bce-checkpoint-168bce"]'],
    ['learnrome:bookmarks', '["tullus-alba-673bce","trajan-maximum-116ce","cannae-216bce"]'],
    ['learnrome:depth', 'brief'],
    ['learnrome:reading-size', 'large'],
    ['learnrome:layout', 'desktop'],
    ['learnrome:dock', 'bottom'],
  ]);
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
      removeItem: (k: string) => void map.delete(k),
    },
    location: { search: '' },
  });
  return map;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('what an older build left in the browser', () => {
  it('accounts for every key the September build wrote', () => {
    for (const k of SEPTEMBER_WROTE) {
      const dropped = (LEGACY_KEYS as readonly string[]).includes(`learnrome:${k}`);
      expect(dropped !== STILL_USED.includes(k), k).toBe(true);
    }
  });

  it('removes the keys nothing reads and leaves the ones in use', () => {
    const map = olderBrowser();
    dropLegacyKeys();
    expect([...map.keys()].sort()).toEqual(['learnrome:depth', 'learnrome:last-event', 'learnrome:recent', 'learnrome:visited']);
  });

  it('removes them once at start, before anything is shown, except the saved list', async () => {
    const map = olderBrowser();
    await import('./useViewport');
    for (const k of LEGACY_KEYS) expect(map.has(k), k).toBe(k === 'learnrome:bookmarks');
  });

  it('removes them with both forget controls and with Start fresh', async () => {
    // read from the source: the controls are components, and what matters is that they call it
    const [fs, url] = ['node:fs', 'node:url'];
    const { readFileSync } = (await import(/* @vite-ignore */ fs)) as { readFileSync: (p: string, enc: 'utf8') => string };
    const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
    for (const f of ['../components/Menu.tsx', '../components/AboutMap.tsx', '../components/ErrorBoundary.tsx']) {
      const code = readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8');
      const calls = /forgetReading\(\);\s*dropLegacyKeys\(\);|START_KEYS\) removeStored\(key\);\s*dropLegacyKeys\(\);/.test(code);
      expect(calls, f).toBe(true);
    }
  });

  it('does not throw when storage is blocked', () => {
    const boom = () => {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    };
    vi.stubGlobal('window', { localStorage: { getItem: boom, setItem: boom, removeItem: boom } });
    expect(() => dropLegacyKeys()).not.toThrow();
  });
});
