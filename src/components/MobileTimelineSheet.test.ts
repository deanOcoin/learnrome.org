import { describe, expect, it } from 'vitest';
import { rowDate } from './MobileTimelineSheet';

// the list's date column is narrow on a phone: a date may break only after a span's dash
describe('rowDate', () => {
  const nb = '\u00a0';
  it('puts c. in front of the year, joined to it', () => {
    expect(rowDate({ year: 30, dateNote: 'c.' })).toBe(`c.${nb}30${nb}CE`);
    expect(rowDate({ year: -1000, yearEnd: -800, dateNote: 'c.' })).toBe(`c.${nb}1000–800${nb}BCE`);
  });
  it('keeps each era with its year and leaves other notes to the line beneath', () => {
    expect(rowDate({ year: -27, yearEnd: 14 })).toBe(`27${nb}BCE – 14${nb}CE`);
    expect(rowDate({ year: 14, dateNote: 'August 19' })).toBe(`14${nb}CE`);
  });
});
