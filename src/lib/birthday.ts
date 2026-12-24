import { stamp, days, today, isoDate, ukDate, dayMs } from './calendar';
import type { ToolForm } from './toolForm';
const pad = (n: number) => String(n).padStart(2, '0');
function anniversary(year: number, month: number, day: number) {
  const start = new Date(0);
  start.setUTCFullYear(year, month + 5, 1);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  start.setUTCDate(Math.min(day, end.getUTCDate()));
  return isoDate(+start);
}
export function half(date: string) {
  stamp(date);
  const [y, m, d] = date.split('-').map(Number);
  return anniversary(y, m, d);
}
export function calendarFile(date: string, now: number) {
  const compact = (s: string) => s.replace(/[-:]/g, '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ProperSums//Half birthday//EN',
    'BEGIN:VEVENT',
    'UID:' + crypto.randomUUID() + '@propersums.co.uk',
    'DTSTAMP:' + compact(new Date(now).toISOString().split('.')[0]) + 'Z',
    'DTSTART;VALUE=DATE:' + compact(date),
    'DTEND;VALUE=DATE:' + compact(isoDate(stamp(date) + dayMs)),
    'SUMMARY:Half birthday',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
const samples = [
  '2026-01-01',
  '2024-02-29',
  '2026-03-31',
  '2026-08-31',
  '2027-08-31',
  '2026-12-25',
];
export const birthday: ToolForm = {
  rows: [
    [
      { id: 'amount', label: 'Day (DD)', kind: 'numeric', value: '01' },
      { id: 'month', label: 'Month (MM)', kind: 'numeric', value: '01' },
      { id: 'year', label: 'Year (optional)', kind: 'numeric', value: '' },
    ],
  ],
  helper: 'Add your birth year to see your first half birthday.',
  calculate({ amount, month, year }, now) {
    const current = today(now);
    if (
      !/^\d{1,2}$/.test(amount) ||
      !/^\d{1,2}$/.test(month) ||
      (year && !/^\d{4}$/.test(year))
    )
      throw Error('Use DD/MM and, if given, a four-digit year.');
    const birth = (year || '2000') + '-' + pad(+month) + '-' + pad(+amount);
    stamp(birth);
    if (year && birth > current) throw Error('Enter a birth date up to today.');
    const first = year ? half(birth) : '';
    // Keep the original day even when the previous occurrence was clamped.
    let y = Number(current.slice(0, 4)) - 1;
    let next = anniversary(y, +month, +amount);
    while (next < current || next < first)
      next = anniversary(++y, +month, +amount);
    const remaining = days(current, next);
    const weekday = new Date(stamp(next)).toLocaleDateString('en-GB', {
      timeZone: 'UTC',
      weekday: 'long',
    });
    return {
      main: ukDate(next),
      detail:
        weekday +
        ' · ' +
        remaining +
        (remaining === 1 ? ' day' : ' days') +
        ' left' +
        (!remaining ? ' (today)' : '') +
        ' · London time' +
        (first ? ' · First half birthday ' + ukDate(first) : ''),
      event: next,
      key: year ? ukDate(birth) : undefined,
    };
  },
  table: {
    headers: ['Birthday', 'Half birthday'],
    rows: samples.map((date) => [ukDate(date), ukDate(half(date))]),
  },
  guide: {
    formula: 'Half birthday = birthday + 6 calendar months',
    sections: [
      [
        'Finding the right day',
        'Move ahead six months. Use the smaller of your birth day number and the last day of that month. A 29 February birthday always gives 29 August.',
      ],
      [
        'Birthdays across the year',
        'Dates use day/month/year. The countdown uses the date in London.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'At the end of March',
            'Six months after 31 March 2026 is ' +
              ukDate(half(samples[2])) +
              ' because September has only 30 days.',
          ],
          [
            'Across New Year',
            'For a Christmas Day birthday in 2026, count through to ' +
              ukDate(half(samples[5])) +
              '.',
          ],
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Adding a fixed number of days',
            'Half of 365 days is 182.5 days. Half of 366 is 183 days. The months you count through can be different lengths, so either shortcut can miss the date.',
          ],
        ],
      },
    ],
    faq: [
      [
        'When is my half birthday?',
        'Look six months ahead from your birthday. The calculator shows the next occurrence, including today.',
      ],
      [
        'How many days is half a year?',
        'Half a common year is 182 days and 12 hours. Half a leap year is 183 days.',
      ],
      [
        'What happens with 31 August?',
        'Your half birthday falls on 28 February, or 29 February in a leap year.',
      ],
      [
        'What if I was born on 29 February?',
        'You can celebrate on 29 August every year.',
      ],
      [
        'Is a half birthday always 182 days away?',
        'No. From 1 January to 1 July 2026 there are ' +
          days(samples[0], half(samples[0])) +
          ' days.',
      ],
      [
        'Do I need my birth year?',
        'Day and month are enough for the next date. Your birth year also lets you check the first one.',
      ],
    ],
    sources: [
      [
        'US Naval Observatory · Leap years',
        'https://aa.usno.navy.mil/faq/leap_years',
      ],
    ],
  },
};
