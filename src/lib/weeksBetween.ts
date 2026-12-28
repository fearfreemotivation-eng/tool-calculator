import { days, today, ukDate } from './calendar';
import { longDate, plural, shift, weekday } from './civil';
import { exact } from './exact';
import type { Answer, ToolForm, Values } from './toolForm';

export const weeksReferenceDays = [
  7, 10, 14, 17, 21, 28, 30, 31, 42, 56, 60, 70, 84, 90, 100, 180, 365, 366,
];

export const weeksShortcuts = [7, 14, 30, 90];
export const maxBreakdownRows = 26;

/** Strictly parse UK DD/MM/YYYY civil date into ISO YYYY-MM-DD without browser-dependent Date parsing. */
export function parseUkDate(raw: string): string {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw.trim());
  if (!m) throw Error('Use DD/MM/YYYY format (for example, 31/01/2026).');
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  const y = Number(m[3]);
  if (y < 1000 || y > 9999) throw Error('Enter a year between 1000 and 9999.');
  // days() validates real calendar date via stamp()
  days(iso, iso);
  return iso;
}

export function formatWeeksAndDays(totalDays: number): string {
  if (totalDays === 0) return '0 days';
  const w = Math.floor(totalDays / 7);
  const d = totalDays % 7;
  const parts: string[] = [];
  if (w > 0) parts.push(plural(w, 'week'));
  if (d > 0) parts.push(plural(d, 'day'));
  return parts.join(' ');
}

export function computeWeeksBetween(
  startRaw: string,
  endRaw: string,
  inclusive = false,
) {
  const startIso = parseUkDate(startRaw);
  const endIso = parseUkDate(endRaw);
  const signedElapsed = days(startIso, endIso);
  const reversed = signedElapsed < 0;
  const earlierIso = reversed ? endIso : startIso;
  const laterIso = reversed ? startIso : endIso;
  const elapsed = Math.abs(signedElapsed);
  const totalDays = inclusive ? elapsed + 1 : elapsed;
  const weeks = Math.floor(totalDays / 7);
  const remDays = totalDays % 7;
  const decimalWeeks = exact(totalDays).over(7).show(2);
  return {
    startIso,
    endIso,
    earlierIso,
    laterIso,
    reversed,
    inclusive,
    elapsed,
    totalDays,
    weeks,
    remDays,
    decimalWeeks,
    primary: formatWeeksAndDays(totalDays),
  };
}

export function weeksBreakdown(
  earlierIso: string,
  totalDays: number,
  page = 0,
  pageSize = maxBreakdownRows,
) {
  const totalWeeks = totalDays === 0 ? 0 : Math.ceil(totalDays / 7);
  const pageCount = Math.max(1, Math.ceil(totalWeeks / pageSize));
  const safePage = Math.min(Math.max(page, 0), pageCount - 1);
  const startIdx = safePage * pageSize;
  const endIdx = Math.min(startIdx + pageSize, totalWeeks);
  const rows: { num: number; start: string; end: string; days: number }[] = [];
  for (let i = startIdx; i < endIdx; i++) {
    const offsetStart = i * 7;
    const len = Math.min(7, totalDays - offsetStart);
    const wStart = shift(earlierIso, offsetStart);
    const wEnd = shift(earlierIso, offsetStart + len - 1);
    rows.push({
      num: i + 1,
      start: ukDate(wStart),
      end: ukDate(wEnd),
      days: len,
    });
  }
  return { rows, totalWeeks, page: safePage, pageCount };
}

export function weeksCalculationSteps(v: Values) {
  const r = computeWeeksBetween(v.amount, v.endDate, v.inclusive === 'yes');
  const startText = `${weekday(r.earlierIso)}, ${longDate(r.earlierIso)}`;
  const endText = `${weekday(r.laterIso)}, ${longDate(r.laterIso)}`;
  const step1 = r.inclusive
    ? `There are ${plural(r.elapsed, 'day')} between these dates. With “Include end date” selected, we add 1 day to give ${plural(r.totalDays, 'day')}.`
    : `There are ${plural(r.elapsed, 'day')} between these dates.`;
  const step2Eq =
    r.totalDays === 0
      ? '0 ÷ 7 = 0 weeks'
      : r.remDays === 0
        ? `${r.totalDays} ÷ 7 = ${plural(r.weeks, 'full week')}`
        : `${r.totalDays} ÷ 7 = ${plural(r.weeks, 'full week')} with ${plural(r.remDays, 'day')} left over`;
  return {
    rangeLabel: `${startText} to ${endText}`,
    step1,
    step2Eq,
    conclusion: r.inclusive
      ? `Including both dates covers ${r.primary} (${plural(r.totalDays, 'day')}).`
      : `The two dates are ${r.primary} apart.`,
    reversed: r.reversed,
  };
}

export function weeksReferenceRows() {
  return weeksReferenceDays.map((d) => [
    String(d),
    formatWeeksAndDays(d),
    exact(d).over(7).show(2),
  ]);
}

const defaultStart = ukDate(today(Date.now()));
const defaultEnd = ukDate(shift(today(Date.now()), 30));

export const weeksBetween: ToolForm = {
  rows: [
    [
      {
        id: 'amount',
        label: 'Start date (DD/MM/YYYY)',
        value: defaultStart,
        kind: 'numeric',
      },
      {
        id: 'endDate',
        label: 'End date (DD/MM/YYYY)',
        value: defaultEnd,
        kind: 'numeric',
      },
    ],
  ],
  helper: 'Use UK date order (DD/MM/YYYY). DST clock changes do not alter calendar day counts.',
  calculate(v): Answer {
    const r = computeWeeksBetween(v.amount, v.endDate, v.inclusive === 'yes');
    const note = r.reversed ? 'End date is earlier than start date — showing the absolute interval.' : '';
    const detail = `${plural(r.totalDays, 'day')} in total\n${r.decimalWeeks} ${r.totalDays === 7 ? 'week' : 'weeks'}${note ? `\n${note}` : ''}`;
    return {
      main: r.primary,
      copy: `${r.primary} (${plural(r.totalDays, 'day')}, ${r.decimalWeeks} weeks)`,
      detail,
      key: String(r.totalDays),
      swap: {
        amount: v.endDate,
        endDate: v.amount,
      },
    };
  },
  table: {
    headers: ['Days', 'Full weeks and days', 'Decimal weeks'],
    rows: weeksReferenceRows(),
  },
  guide: {
    formula: 'Weeks = Days between dates ÷ 7',
    sections: [
      ['How many weeks are between two dates?', ''],
      [
        'Days to weeks quick reference',
        'Use the calculator above for exact calendar ranges, or see the dedicated Days to Weeks Converter for numerical durations.',
        0,
      ],
    ],
    furtherReading: [],
    faq: [
      [
        'How many weeks are there in a year?',
        'A standard 365-day year contains 52 weeks and 1 day (about 52.14 weeks). A 366-day leap year contains 52 weeks and 2 days (about 52.29 weeks).',
      ],
      [
        'How many weeks are in a month?',
        'Calendar months do not all contain four weeks. February has 28 days (4 weeks) or 29 days in a leap year, while 30-day months have 4 weeks and 2 days and 31-day months have 4 weeks and 3 days.',
      ],
      [
        'How many weeks is 30 days?',
        '30 days equals 4 weeks and 2 days, or approximately 4.29 weeks.',
      ],
      [
        'Does a leap year change the number of weeks?',
        'Yes. A leap year adds 29 February, increasing the calendar year from 365 days (52 weeks 1 day) to 366 days (52 weeks 2 days).',
      ],
      [
        'Does the week calculator include weekends?',
        'Yes. Every calendar day — including Saturdays, Sundays and bank holidays — is counted when working out total weeks and days between two dates.',
      ],
      [
        'How do I calculate how many weeks ago a date was?',
        'Enter the past date as the start date and click Today for the end date. The calculator will show how many full weeks and extra days have passed since then.',
      ],
    ],
    sources: [
      [
        'NIST · SI Units – Time',
        'https://www.nist.gov/pml/owm/si-units-time',
      ],
      [
        'GOV.UK · When do the clocks change',
        'https://www.gov.uk/when-do-the-clocks-change',
      ],
    ],
  },
};
