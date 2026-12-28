import { dayMs, isoDate, stamp, ukDate } from './calendar';

export const firstYear = 5700;
export const lastYear = 5900;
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

const weekdayLongFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const dayMonthLongFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const weekdayDayMonthFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

const MONTH_HEBREW: Record<string, string> = {
  Tishri: 'תשרי',
  Tishrei: 'תשרי',
  Heshvan: 'חשוון',
  Cheshvan: 'חשוון',
  Kislev: 'כסלו',
  Tevet: 'טבת',
  Shevat: 'שבט',
  Adar: 'אדר',
  'Adar I': 'אדר א׳',
  'Adar II': 'אדר ב׳',
  Nisan: 'ניסן',
  Iyar: 'אייר',
  Iyyar: 'אייר',
  Sivan: 'סיוון',
  Tamuz: 'תמוז',
  Tammuz: 'תמוז',
  Av: 'אב',
  Elul: 'אלול',
};

const ONES = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
const TENS = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
const HUNDREDS = ['', 'ק', 'ר', 'ש', 'ת'];

// Standard Hebrew gematria with geresh (׳), gershayim (״), and 15/16 forms (ט״ו / ט״ז).
export function toGematria(num: number): string {
  let n = Math.floor(Math.abs(num));
  if (n >= 1000) n = n % 1000;
  let letters = '';
  while (n >= 400) {
    letters += HUNDREDS[4];
    n -= 400;
  }
  if (n >= 100) {
    letters += HUNDREDS[Math.floor(n / 100)];
    n %= 100;
  }
  if (n === 15) {
    letters += 'טו';
    n = 0;
  } else if (n === 16) {
    letters += 'טז';
    n = 0;
  } else if (n >= 10) {
    letters += TENS[Math.floor(n / 10)];
    n %= 10;
  }
  if (n > 0) letters += ONES[n];
  if (!letters) return '';
  if (letters.length === 1) return letters + '׳';
  return letters.slice(0, -1) + '״' + letters.slice(-1);
}

export function hebrewScriptDate(day: string, month: string, year: string): string {
  const m = MONTH_HEBREW[month];
  if (!m) return '';
  const d = toGematria(Number(day));
  const y = toGematria(Number(year));
  return `${d} ב${m} ${y}`;
}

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

const boundaries = new Map<number, number>();
function boundary(year: number) {
  const cached = boundaries.get(year);
  if (cached !== undefined) return cached;
  let lo = Date.UTC(year - 3761, 0, 1);
  let hi = Date.UTC(year - 3760, 0, 1);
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
  const startMs = boundary(year);
  const nextMs = boundary(year + 1);
  const lastMs = nextMs - dayMs;
  return {
    first: ukDate(isoDate(startMs)),
    last: ukDate(isoDate(lastMs)),
    firstLong: dayMonthLongFmt.format(startMs),
    lastLong: dayMonthLongFmt.format(lastMs),
    firstEvening: weekdayLongFmt.format(startMs - dayMs),
    totalDays: Math.round((nextMs - startMs) / dayMs),
  };
}

export function toHebrew(date: string, after = false) {
  const match = /^(\d{2})\/?(\d{2})\/?(\d{4})$/.exec(date.trim());
  if (!match) throw Error('Enter a date as DD/MM/YYYY.');
  const ms =
    stamp(match[3] + '-' + match[2] + '-' + match[1]) + (after ? dayMs : 0);
  if (ms < boundary(firstYear) || ms >= boundary(lastYear + 1))
    throw Error('Choose a daytime date from 14/09/1939 to 11/09/2140.');
  return parts(ms);
}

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

export function yearInfo(raw: string) {
  const r = yearRange(raw);
  const monthMap = months(raw);
  const monthRows = [...monthMap.entries()].map(([name, ms]) => ({
    name,
    firstUk: ukDate(isoDate(ms)),
    firstLong: dayMonthLongFmt.format(ms),
    hebrewName: MONTH_HEBREW[name] ?? '',
  }));
  const monthCount = monthRows.length;
  return {
    year: raw,
    ...r,
    isLeap: monthCount === 13,
    monthCount,
    monthRows,
  };
}

export function toGregorian(day: string, month: string, year: string) {
  const first = months(year).get(month);
  if (first === undefined) throw Error('Choose a month in this Hebrew year.');
  if (!/^\d{1,2}$/.test(day) || +day < 1 || +day > 30)
    throw Error('Enter a Hebrew day from 1 to 30.');
  const ms = first + (+day - 1) * dayMs;
  if (parts(ms).month !== month)
    throw Error('That day does not exist in this Hebrew month.');
  return {
    date: ukDate(isoDate(ms)),
    evening: ukDate(isoDate(ms - dayMs)),
    longDate: weekdayLongFmt.format(ms),
    eveningShort: weekdayDayMonthFmt.format(ms - dayMs),
    eveningLong: weekdayLongFmt.format(ms - dayMs),
  };
}

export const hebrewLabel = (p: ReturnType<typeof parts>) =>
  p.day + ' ' + p.month + ' ' + p.year;
