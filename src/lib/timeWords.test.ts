import { describe, expect, it } from 'vitest';
import { gapPhrase, lasted, timePassed, yearsBetween } from './timeWords';

describe('time in words', () => {
  it('counts across the change of era without a year 0', () => {
    expect(yearsBetween(-1, 1)).toBe(1);
    expect(yearsBetween(1, -1)).toBe(-1);
    expect(yearsBetween(-44, 14)).toBe(57);
    expect(yearsBetween(-216, -215)).toBe(1);
  });

  it('says what a step covered', () => {
    expect(timePassed(-216, -215)).toBe('+1 year');
    expect(timePassed(-1000, -753)).toBe('+247 years');
    expect(timePassed(-133, -216)).toBe('83 years earlier');
    expect(timePassed(527, 1453)).toBe('+926 years');
    expect(timePassed(-216, -216)).toBe('');
  });

  it('says how long a span lasted, from two years up', () => {
    expect(lasted(-264, -241)).toBe('23 years');
    expect(lasted(-27, 14)).toBe('40 years');
    expect(lasted(476, 1453)).toBe('977 years');
    expect(lasted(-1000, -800)).toBe('200 years');
    expect(lasted(60, 61)).toBe('');
    expect(lasted(216, undefined)).toBe('');
    expect(lasted(216, 216)).toBe('');
  });

  it('says a gap exactly under a century, then in round centuries', () => {
    expect(gapPhrase(-216, -216)).toBe('the same year');
    expect(gapPhrase(-216, -218)).toBe('2 years before');
    expect(gapPhrase(-216, -217)).toBe('a year before');
    expect(gapPhrase(-216, -202)).toBe('14 years later');
    expect(gapPhrase(-216, -264)).toBe('48 years before');
    expect(gapPhrase(-216, -300)).toBe('84 years before');
    expect(gapPhrase(-216, -338)).toBe('about a century before');
    expect(gapPhrase(-216, 14)).toBe('about 2 centuries later');
  });
});
