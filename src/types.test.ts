import { describe, expect, it } from 'vitest';
import { ERAS, formatSpan } from './types';

describe('formatSpan', () => {
  it('says the era mark once where both ends share it', () => {
    expect(formatSpan(-264, -133)).toBe('264 to 133 BCE');
    expect(formatSpan(284, 395)).toBe('284 to 395 CE');
  });

  it('marks both ends where the span crosses year 1', () => {
    expect(formatSpan(-27, 180)).toBe('27 BCE to 180 CE');
  });

  it('reads right for every era of the story', () => {
    // what the timeline's opened band and the reader's era band print
    for (const e of ERAS) expect(formatSpan(e.start, e.end)).toMatch(/^\d+( BCE)? to \d+ (BCE|CE)$/);
  });
});
