import { afterEach, describe, expect, it, vi } from 'vitest';
import { peekFindTarget, setFindTarget, takeFindTarget } from './findTarget';

describe('find target', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    // nothing from one test may linger into the next
    takeFindTarget('a');
    takeFindTarget('b');
  });

  it('peeks without clearing, takes once, then has nothing', () => {
    setFindTarget({ eventId: 'a', part: 'why', paragraph: 1 });
    expect(peekFindTarget('a')).toEqual({ eventId: 'a', part: 'why', paragraph: 1 });
    expect(peekFindTarget('a')).toEqual({ eventId: 'a', part: 'why', paragraph: 1 });
    expect(takeFindTarget('a')).toEqual({ eventId: 'a', part: 'why', paragraph: 1 });
    expect(takeFindTarget('a')).toBeNull();
    expect(peekFindTarget('a')).toBeNull();
  });

  it('another event gets nothing, and the target is kept for its own', () => {
    setFindTarget({ eventId: 'a', part: 'body', paragraph: 0 });
    expect(peekFindTarget('b')).toBeNull();
    expect(takeFindTarget('b')).toBeNull();
    expect(takeFindTarget('a')?.part).toBe('body');
  });

  it('is gone after 5 seconds', () => {
    let now = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    setFindTarget({ eventId: 'a', part: 'claim', paragraph: 0 });
    now += 4999;
    expect(peekFindTarget('a')).not.toBeNull();
    now += 2;
    expect(peekFindTarget('a')).toBeNull();
    expect(takeFindTarget('a')).toBeNull();
  });
});
