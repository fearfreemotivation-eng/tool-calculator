import { dayMs, isoDate, stamp, ukDate } from './calendar';
export const firstYear = 5700,
  lastYear = 5900;
export const unavailable =
  'This browser does not support the Hebrew calendar. The daytime table is still available.';
export function hebrewFormatter() {
  try {
    const f = new Intl.DateTimeFormat('en-GB-u-ca-hebrew', {
      timeZone: 'UTC',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    if (
      f.resolvedOptions().calendar === 'hebrew' &&
      typeof f.formatToParts === 'function'
    )
      return f;
  } catch {
    /* No Hebrew calendar in this runtime. */
  }
}
const formatter = hebrewFormatter();
export const supported = !!formatter;
function parts(ms: number) {
  if (!formatter) throw Error(unavailable);
  const p = Object.fromEntries(
    formatter.formatToParts(ms + dayMs / 2).map((x) => [x.type, x.value]),
  );
  return { day: p.day, month: p.month, year: p.year };
}
function validYear(raw: string) {
  if (!/^\d{4}$/.test(raw) || +raw < firstYear || +raw > lastYear)
    throw Error('Enter a Hebrew year from 5700 to 5900.');
  return Number(raw);
}
// Find the first civil day of this Hebrew year by bisecting Gregorian days.
const boundaries = new Map<number, number>();
function boundary(year: number) {
  const cached = boundaries.get(year);
  if (cached !== undefined) return cached;
  let lo = Date.UTC(year - 3761, 0, 1),
    hi = Date.UTC(year - 3760, 0, 1);
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / dayMs / 2) * dayMs;
    if (+parts(mid).year < year) lo = mid + dayMs;
    else hi = mid;
  }
  boundaries.set(year, lo);
  return lo;
}
export function yearRange(raw: string) {
  const year = validYear(raw);
  return {
    first: ukDate(isoDate(boundary(year))),
    last: ukDate(isoDate(boundary(year + 1) - dayMs)),
  };
}
export function toHebrew(date: string, after = false) {
  const match = /^(\d{2})\/?(\d{2})\/?(\d{4})$/.exec(date);
  if (!match) throw Error('Enter a date as DD/MM/YYYY.');
  const ms =
    stamp(match[3] + '-' + match[2] + '-' + match[1]) + (after ? dayMs : 0);
  if (ms < boundary(firstYear) || ms >= boundary(lastYear + 1))
    throw Error('Choose a daytime date from 14/09/1939 to 11/09/2140.');
  return parts(ms);
}
// A Hebrew month has 29 or 30 days. Inspect each start instead of scanning every day.
const monthsByYear = new Map<number, Map<string, number>>();
export function months(raw: string) {
  const year = validYear(raw);
  const cached = monthsByYear.get(year);
  if (cached) return cached;
  const starts = new Map<string, number>();
  const end = boundary(year + 1);
  for (let ms = boundary(year); ms < end;) {
    starts.set(parts(ms).month, ms);
    ms += 29 * dayMs;
    if (ms < end && parts(ms).day !== '1') ms += dayMs;
  }
  monthsByYear.set(year, starts);
  return starts;
}
export function toGregorian(day: string, month: string, year: string) {
  const first = months(year).get(month);
  if (first === undefined) throw Error('Choose a month in this Hebrew year.');
  if (!/^\d{1,2}$/.test(day) || +day < 1 || +day > 30)
    throw Error('Enter a Hebrew day from 1 to 30.');
  const ms = first + (+day - 1) * dayMs;
  if (parts(ms).month !== month)
    throw Error('That day does not exist in this Hebrew month.');
  return { date: ukDate(isoDate(ms)), evening: ukDate(isoDate(ms - dayMs)) };
}
export const hebrewLabel = (p: ReturnType<typeof parts>) =>
  p.day + ' ' + p.month + ' ' + p.year;
