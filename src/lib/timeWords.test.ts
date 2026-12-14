import { describe, expect, it } from 'vitest';
import { gapPhrase, lasted, timePassed, whenWritten, yearsBetween } from './timeWords';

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

  it('says how far a writer stands from an event, in round numbers', () => {
    // Polybius, Livy and Plutarch on Cannae
    expect(whenWritten(-216, undefined, [-167, -118])).toBe('about 70 years later');
    expect(whenWritten(-216, undefined, [-27, 17])).toBe('about 200 years later');
    expect(whenWritten(-216, undefined, [96, 120])).toBe('about 300 years later');
    // Caesar on his own war in Gaul, and Josephus on the revolt he fought in
    expect(whenWritten(-58, -50, [-58, -44])).toBe('at the time');
    expect(whenWritten(66, 73, [75, 95])).toBe('about 10 years later');
    expect(whenWritten(66, 73, [75, 79])).toBe('within a decade');
    expect(whenWritten(14, undefined, [29, 30])).toBe('about 15 years later');
    // Livy on the villages of 1000 BCE
    expect(whenWritten(-1000, undefined, [-27, 17])).toBe('about 1,000 years later');
    // Seneca, dead in 65, cited in an entry dated 80
    expect(whenWritten(80, undefined, [41, 65])).toBe('');
    // to the nearest ten under two centuries, where fifty would say 150 for Livy on Carthage's fall
    expect(whenWritten(-146, undefined, [-27, 17])).toBe('about 140 years later');
    // an entry dated c. is a slow change under a round year: centuries from it, never tens of years
    expect(whenWritten(50, undefined, [97, 113], true)).toBe('');
    expect(whenWritten(-700, undefined, [98, 120], true)).toBe('about 800 years later');
    expect(whenWritten(-55, undefined, [-81, -43], true)).toBe('at the time');
  });
});
