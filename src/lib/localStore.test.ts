// what the forget controls promise: when the page says done, nothing of the reading is left in
// storage, a closed tab doesn't lose a write or keep a forgotten one, and another open tab
// doesn't write it all back

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Listener = (e: Record<string, unknown>) => void;

// a window with storage, timers and events, holding what was stored before the page opened.
// the modules are loaded fresh against it, as a page load would
function browser(stored: Record<string, string> = {}) {
  const map = new Map(Object.entries(stored));
  const local = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
  const session = { ...local };
  const on = new Map<string, Set<Listener>>();
  const listen = (type: string, f: Listener) => {
    if (!on.has(type)) on.set(type, new Set());
    on.get(type)!.add(f);
  };
  const doc = { visibilityState: 'visible', addEventListener: listen };
  vi.stubGlobal('window', {
    localStorage: local,
    sessionStorage: session,
    setTimeout: (f: () => void, ms: number) => setTimeout(f, ms),
    clearTimeout: (t: number) => clearTimeout(t),
    addEventListener: listen,
  });
  vi.stubGlobal('document', doc);
  const fire = (type: string, e: Record<string, unknown> = {}) => on.get(type)?.forEach((f) => f(e));
  return {
    map,
    local,
    session,
    fire,
    hide() {
      doc.visibilityState = 'hidden';
      fire('visibilitychange');
    },
    // another tab's write: storage changes, then this tab hears of it
    otherTab(key: string | null, value: string | null) {
      if (key === null) map.clear();
      else if (value === null) map.delete(key);
      else map.set(key, value);
      fire('storage', { key, newValue: value, storageArea: local });
    },
  };
}

const READ = '["cannae-216bce","zama-202bce"]';
const SEEN = {
  'learnrome:read': READ,
  'learnrome:recent': '["zama-202bce","cannae-216bce"]',
  'learnrome:paths': '{"whole-thing":{"at":3,"of":12,"walked":false}}',
  'learnrome:last-event': 'zama-202bce',
  'learnrome:depth': 'full',
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetModules();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('forgetting what was read', () => {
  it('is done in storage before the page can say so', async () => {
    const b = browser(SEEN);
    const { forgetReading, isRead } = await import('./readLog');
    expect(isRead('cannae-216bce')).toBe(true);
    forgetReading();
    // no timer has run: a reload or a closed tab now finds nothing
    expect([...b.map.keys()]).toEqual(['learnrome:depth']);
    expect(isRead('cannae-216bce')).toBe(false);
    vi.advanceTimersByTime(5_000);
    expect([...b.map.keys()]).toEqual(['learnrome:depth']);
  });

  it('is not undone by a write that was still waiting', async () => {
    const b = browser(SEEN);
    const { forgetReading, markRead } = await import('./readLog');
    markRead('actium-31bce');
    forgetReading();
    vi.advanceTimersByTime(5_000);
    expect(b.map.has('learnrome:read')).toBe(false);
  });

  it('empties every tab, and none writes it back', async () => {
    // this module stands for the second tab: the first forgets, and this one hears of it
    const b = browser(SEEN);
    const { isRead, markRead } = await import('./readLog');
    const { pushRecent } = await import('./recent');
    const { noteTourStop, tourFurthest } = await import('./tourMemory');
    for (const key of ['learnrome:read', 'learnrome:recent', 'learnrome:paths', 'learnrome:last-event']) b.otherTab(key, null);
    expect(isRead('cannae-216bce')).toBe(false);
    expect(tourFurthest('whole-thing')).toBeUndefined();
    markRead('teutoburg-9ce');
    pushRecent('teutoburg-9ce');
    noteTourStop('whole-thing', 0, 12);
    vi.advanceTimersByTime(1_000);
    expect(b.map.get('learnrome:read')).toBe('["teutoburg-9ce"]');
    expect(b.map.get('learnrome:recent')).toBe('["teutoburg-9ce"]');
    expect(JSON.parse(b.map.get('learnrome:paths')!)).toEqual({ 'whole-thing': { at: 0, of: 12, walked: false } });
  });
});

describe('localStore', () => {
  const list = async (key: string) => {
    const { localStore, stringList } = await import('./localStore');
    return localStore<readonly string[]>(key, stringList, (l) => l.length === 0);
  };

  it('writes a change a moment later, once', async () => {
    const b = browser();
    const s = await list('k');
    s.set(['a']);
    s.set(['a', 'b']);
    expect(b.map.has('k')).toBe(false);
    vi.advanceTimersByTime(600);
    expect(b.map.get('k')).toBe('["a","b"]');
  });

  it('writes what is waiting as the tab goes', async () => {
    const b = browser();
    const s = await list('k');
    s.set(['a']);
    b.fire('pagehide');
    expect(b.map.get('k')).toBe('["a"]');
    s.set(['a', 'b']);
    b.hide();
    expect(b.map.get('k')).toBe('["a","b"]');
    // nothing is written twice, and nothing late overwrites a later change
    b.map.set('k', 'later');
    vi.advanceTimersByTime(5_000);
    expect(b.map.get('k')).toBe('later');
  });

  it('takes another tab’s change and tells whoever is listening', async () => {
    const b = browser({ k: '["a"]' });
    const s = await list('k');
    const told = vi.fn();
    s.subscribe(told);
    b.otherTab('k', '["a","z"]');
    expect(s.get()).toEqual(['a', 'z']);
    expect(told).toHaveBeenCalledTimes(1);
  });

  it('drops its own waiting write when another tab changes the key', async () => {
    const b = browser({ k: '["a"]' });
    const s = await list('k');
    s.set(['a', 'b']);
    b.otherTab('k', null);
    vi.advanceTimersByTime(5_000);
    expect(b.map.has('k')).toBe(false);
    expect(s.get()).toEqual([]);
  });

  it('starts again from storage after another tab clears everything', async () => {
    const b = browser({ k: '["a"]' });
    const s = await list('k');
    b.otherTab(null, null);
    expect(s.get()).toEqual([]);
  });

  it('ignores other keys and session storage', async () => {
    const b = browser({ k: '["a"]' });
    const s = await list('k');
    const told = vi.fn();
    s.subscribe(told);
    b.map.set('k', '["changed"]');
    b.fire('storage', { key: 'other', storageArea: b.local });
    b.fire('storage', { key: 'k', storageArea: b.session });
    expect(s.get()).toEqual(['a']);
    expect(told).not.toHaveBeenCalled();
  });

  it('looks again when the page comes back from the back-forward cache', async () => {
    const b = browser({ k: '["a"]' });
    const s = await list('k');
    b.map.delete('k');
    b.fire('pageshow', { persisted: false });
    expect(s.get()).toEqual(['a']);
    b.fire('pageshow', { persisted: true });
    expect(s.get()).toEqual([]);
  });
});
