// 'Start fresh' is the way out of a crash that a stored value keeps bringing back, so it has to
// clear every stored value the app reads as it starts, and nothing the reader would miss

import { afterEach, describe, expect, it, vi } from 'vitest';
import ErrorBoundary from './ErrorBoundary';

afterEach(() => vi.unstubAllGlobals());

function browser(stored: Record<string, string>) {
  const map = new Map(Object.entries(stored));
  const replace = vi.fn();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
      removeItem: (k: string) => void map.delete(k),
    },
    location: { replace, pathname: '//elsewhere.example/' },
  });
  return { map, replace };
}

const startClean = () => (new ErrorBoundary({ children: null }) as unknown as { startClean(): void }).startClean();

describe('the crash screen', () => {
  it('starts fresh without what the app parses at start, and keeps what was read', () => {
    const { map, replace } = browser({
      'learnrome:last-event': 'cannae-216bce',
      'learnrome:paths': '{"caesar":{"at":2,"of":9}}',
      'learnrome:recent': '["cannae-216bce"]',
      'learnrome:depth': 'brief',
      'learnrome:timeline': 'all',
      'learnrome:read': '["cannae-216bce"]',
      'learnrome:visited': '1',
      'learnrome:bookmarks': '["cannae-216bce"]',
      'learnrome:resume': 'e=cannae-216bce',
      'learnrome:layout': 'desktop',
      'something-else': 'kept',
    });
    startClean();
    expect([...map.keys()].sort()).toEqual(['learnrome:read', 'learnrome:visited', 'something-else']);
    expect(map.get('learnrome:read')).toBe('["cannae-216bce"]');
    // the root, never the path the page happened to be on
    expect(replace.mock.calls).toEqual([['/']]);
  });

  it('still leaves when storage is blocked', () => {
    const replace = vi.fn();
    const boom = () => {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    };
    vi.stubGlobal('window', { localStorage: { getItem: boom, setItem: boom, removeItem: boom }, location: { replace } });
    expect(startClean).not.toThrow();
    expect(replace.mock.calls).toEqual([['/']]);
  });
});

// kept by Start fresh on purpose: what was read and which stories were watched, and that this
// browser has been here before (the welcome's wording). what older builds left (legacyKeys.ts) is
// removed here too, so it is not kept
const KEPT = ['learnrome:read', 'learnrome:visited', 'learnrome:watched'];

// every 'learnrome:...' key named in the app's own source, tests aside
async function storedKeys(): Promise<string[]> {
  // the names are held in variables because the app's types know nothing of node
  const [fs, url, path] = ['node:fs', 'node:url', 'node:path'];
  const { readFileSync, readdirSync } = (await import(/* @vite-ignore */ fs)) as {
    readFileSync: (p: string, enc: 'utf8') => string;
    readdirSync: (p: string, o: { recursive: true }) => string[];
  };
  const { fileURLToPath } = (await import(/* @vite-ignore */ url)) as { fileURLToPath: (u: URL) => string };
  const { join } = (await import(/* @vite-ignore */ path)) as { join: (...p: string[]) => string };
  const src = fileURLToPath(new URL('..', import.meta.url));
  const keys = new Set<string>();
  for (const f of readdirSync(src, { recursive: true })) {
    if (!/\.tsx?$/.test(f) || /\.test\.tsx?$/.test(f)) continue;
    for (const m of readFileSync(join(src, f), 'utf8').matchAll(/['"`](learnrome:[^'"`]*)['"`]/g)) keys.add(m[1]);
  }
  return [...keys].sort();
}

describe('what Start fresh clears', () => {
  it('covers every key the app stores, or keeps it on purpose', async () => {
    const keys = await storedKeys();
    // the scan has to find something, or it is checking nothing
    expect(keys).toContain('learnrome:last-event');
    expect(keys).toContain('learnrome:read');
    const { map } = browser(Object.fromEntries(keys.map((k) => [k, 'x'])));
    startClean();
    // a key added without a thought for Start fresh stays behind and lands here
    expect([...map.keys()].filter((k) => !KEPT.includes(k))).toEqual([]);
  });
});

