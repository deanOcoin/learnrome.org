// what the browser keeps of the rulers' stories: finished ones, the place an unfinished one was
// left at, and the pace. what is stored can be anything (an older build's value, junk), so the
// parser trusts none of it

import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseStoryPlaces } from './watchLog';

function browser(start: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(start));
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
      removeItem: (k: string) => void map.delete(k),
    },
    setTimeout: (f: () => void) => {
      f();
      return 1;
    },
    clearTimeout: () => undefined,
  });
  return map;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('where a story was left', () => {
  it('is read from storage as whole seconds by story id, and nothing else is trusted', () => {
    expect([...parseStoryPlaces({ alexander: 484.7, numa: 30 })]).toEqual([
      ['alexander', 484],
      ['numa', 30],
    ]);
    for (const raw of [null, undefined, 0, 'x', [], [['numa', 30]], true]) expect(parseStoryPlaces(raw).size, String(raw)).toBe(0);
    const odd = parseStoryPlaces(JSON.parse('{"__proto__":40,"Numa":40,"numa":"40","a b":40,"sulla":-3,"nero":0,"titus":1e9,"trajan":null,"hadrian":12}'));
    expect([...odd]).toEqual([['hadrian', 12]]);
    expect(Object.hasOwn(Object.prototype, 'numa')).toBe(false);
  });

  it('is kept only between ten seconds in and ten seconds from the end', async () => {
    const map = browser();
    const log = await import('./watchLog');
    log.leaveStoryAt('romulus', 9.9, 205);
    expect(log.storyPlace('romulus')).toBeNull();
    log.leaveStoryAt('romulus', 16.4, 205);
    expect(log.storyPlace('romulus')).toBe(16);
    expect(JSON.parse(map.get('learnrome:story-places')!)).toEqual({ romulus: 16 });
    // closed in its last seconds: the end is the end, and the place goes
    log.leaveStoryAt('romulus', 199, 205);
    expect(log.storyPlace('romulus')).toBeNull();
    expect(map.has('learnrome:story-places')).toBe(false);
  });

  it('goes when the story is finished, and finishing is what "watched" means', async () => {
    browser();
    const log = await import('./watchLog');
    log.leaveStoryAt('alexander', 484, 683);
    expect(log.storyPlace('alexander')).toBe(484);
    log.markWatched('alexander');
    expect(log.storyPlace('alexander')).toBeNull();
    expect(log.useWatchLog).toBeTypeOf('function');
  });

  it('keeps the newest twelve', async () => {
    browser();
    const log = await import('./watchLog');
    for (let i = 0; i < 15; i++) log.leaveStoryAt(`story-${i}`, 20 + i, 300);
    expect(log.storyPlace('story-0')).toBeNull();
    expect(log.storyPlace('story-2')).toBeNull();
    expect(log.storyPlace('story-3')).toBe(23);
    expect(log.storyPlace('story-14')).toBe(34);
    // left again, an old one becomes the newest
    log.leaveStoryAt('story-3', 50, 300);
    log.leaveStoryAt('story-15', 20, 300);
    expect(log.storyPlace('story-3')).toBe(50);
    expect(log.storyPlace('story-4')).toBeNull();
  });

  it('is forgotten with what was watched; the pace is a setting and stays', async () => {
    const map = browser({ 'learnrome:watched': '["numa"]', 'learnrome:story-places': '{"alexander":484}', 'learnrome:story-pace': '0.75' });
    const log = await import('./watchLog');
    expect(log.storyPace()).toBe(0.75);
    log.forgetWatched();
    expect(log.storyPlace('alexander')).toBeNull();
    expect(map.has('learnrome:watched')).toBe(false);
    expect(map.has('learnrome:story-places')).toBe(false);
    expect(log.storyPace()).toBe(0.75);
  });
});

describe('the pace', () => {
  it('is one of three, as written unless the browser holds another', async () => {
    browser({ 'learnrome:story-pace': '2' });
    const log = await import('./watchLog');
    expect(log.PACES).toEqual([0.75, 1, 1.3]);
    expect(log.storyPace()).toBe(1);
  });

  it('is stored when it is not the usual one, and the key goes when it is', async () => {
    const map = browser();
    const log = await import('./watchLog');
    log.setStoryPace(1.3);
    expect(map.get('learnrome:story-pace')).toBe('1.3');
    log.setStoryPace(1);
    expect(map.has('learnrome:story-pace')).toBe(false);
  });
});
