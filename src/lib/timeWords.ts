// how far apart two years are, in words. there is no year 0: 1 BCE is followed by 1 CE, so the
// distance across the change of era is one less than the arithmetic says

/** years from a to b, signed, counting 1 BCE to 1 CE as one year */
export function yearsBetween(a: number, b: number): number {
  const d = b - a;
  if (a < 0 && b > 0) return d - 1;
  if (a > 0 && b < 0) return d + 1;
  return d;
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/**
 * what a step covered, for the chip by the year: '+1 year', '+247 years', '84 years earlier'.
 * empty when the two fall in the same year
 */
export function timePassed(fromYear: number, toYear: number): string {
  const d = yearsBetween(fromYear, toYear);
  if (d === 0) return '';
  const n = Math.abs(d);
  const amount = `${n.toLocaleString('en-US')} ${plural(n, 'year', 'years')}`;
  return d > 0 ? `+${amount}` : `${amount} earlier`;
}

/** how long a span lasted, for the date line: '23 years'. '' under two years
 *  ('60–61 CE' is as often 'in 60 or 61' as a length of time) and for a single year */
export function lasted(from: number, to: number | undefined): string {
  if (to == null) return '';
  const n = yearsBetween(from, to);
  return n < 2 ? '' : `${n.toLocaleString('en-US')} years`;
}

/**
 * how long before or after the open event another one happened, for the lists of causes and
 * consequences: 'the same year', 'a year before', '84 years later', 'about a century before'.
 * exact under a century, then in round centuries the way a person would say it
 */
export function gapPhrase(eventYear: number, otherYear: number): string {
  const d = yearsBetween(eventYear, otherYear);
  if (d === 0) return 'the same year';
  const n = Math.abs(d);
  const side = d < 0 ? 'before' : 'later';
  if (n === 1) return `a year ${side}`;
  if (n < 100) return `${n} years ${side}`;
  const centuries = Math.round(n / 100);
  return centuries <= 1 ? `about a century ${side}` : `about ${centuries} centuries ${side}`;
}
