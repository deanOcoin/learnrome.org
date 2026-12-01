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
