import { stamp, days, isoDate, dayMs } from './calendar';
import type { Values } from './toolForm';

const format = (options: Intl.DateTimeFormatOptions) => {
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options });
  return (date: string) => fmt.format(stamp(date));
};
export const longDate = format({
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
export const shortDate = format({
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
export const weekday = format({ weekday: 'long' });
export const fullDate = (date: string) => weekday(date) + ', ' + longDate(date);
export const yearOf = (date: string) => Number(date.slice(0, 4));
export const yearText = (year: number) => String(year).padStart(4, '0');
export const shift = (date: string, n: number) =>
  isoDate(stamp(date) + dayMs * n);
export const plural = (n: number, unit: string) =>
  n + ' ' + unit + (n === 1 ? '' : 's');
export const leap = (year: number) =>
  year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
export function birthInput({ amount, month, year }: Values, current: string) {
  if (
    !/^\d{1,2}$/.test(amount) ||
    !/^\d{1,2}$/.test(month) ||
    (year && !/^\d{4}$/.test(year))
  )
    throw Error('Use DD/MM and, if given, a four-digit year.');
  const suffix = '-' + month.padStart(2, '0') + '-' + amount.padStart(2, '0');
  // A leap year validates the month/day pair without supplying a personal birth year.
  stamp((year || '2000') + suffix);
  const birth = year ? year + suffix : '';
  if (birth > current) throw Error('Enter a birth date up to today.');
  return { birth, suffix };
}
export function annual(year: number, suffix: string, rule = 'march') {
  if (year < 1 || year > 9999)
    throw Error('Choose a date within the supported range.');
  if (suffix === '-02-29' && !leap(year)) {
    if (rule === 'actual') return '';
    return yearText(year) + (rule === 'feb' ? '-02-28' : '-03-01');
  }
  return yearText(year) + suffix;
}
export function nextAnnual(current: string, suffix: string, rule = 'actual') {
  for (let year = yearOf(current); year <= 9999; year++) {
    const date = annual(year, suffix, rule);
    if (date >= current) return date;
  }
  throw Error('No later birthday in the supported range.');
}
export function completed(birth: string, ref: string) {
  stamp(birth);
  stamp(ref);
  if (birth > ref)
    throw Error('Enter a birth date on or before the reference date.');
  return yearOf(ref) - yearOf(birth) - Number(birth.slice(5) > ref.slice(5));
}
export function addMonths(
  year: number,
  month: number,
  day: number,
  offset: number,
) {
  const start = new Date(0);
  start.setUTCFullYear(year, month - 1 + offset, 1);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  start.setUTCDate(Math.min(day, end.getUTCDate()));
  return isoDate(+start);
}
export function ageText(birth: string, ref: string) {
  const years = completed(birth, ref);
  const anchor = annual(yearOf(birth) + years, birth.slice(4));
  const [y, m, d] = anchor.split('-').map(Number);
  let months = 0,
    last = anchor;
  for (let i = 1; i <= 11; i++) {
    const date = addMonths(y, m, d, i);
    if (date > ref || date.startsWith('+')) break;
    months = i;
    last = date;
  }
  return (
    plural(years, 'year') +
    ', ' +
    plural(months, 'month') +
    ' and ' +
    plural(days(last, ref), 'day')
  );
}
export function duration(seconds: number) {
  return (
    Math.floor(seconds / 86400) +
    'd ' +
    (Math.floor(seconds / 3600) % 24) +
    'h ' +
    (Math.floor(seconds / 60) % 60) +
    'm ' +
    (seconds % 60) +
    's'
  );
}
