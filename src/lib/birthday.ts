import { stamp, days, today, isoDate, ukDate, dayMs } from './calendar';
import type { ToolForm } from './toolForm';
import {
  addMonths,
  annual,
  birthInput,
  longDate,
  weekday,
  plural,
  yearOf,
} from './civil';
const anniversary = (y: number, m: number, d: number) => addMonths(y, m, d, 6);
export function half(date: string) {
  stamp(date);
  const [y, m, d] = date.split('-').map(Number);
  return anniversary(y, m, d);
}
export function calendarFile(
  date: string,
  now: number,
  kind: 'Birthday' | 'Half birthday' = 'Half birthday',
) {
  const compact = (s: string) => s.replace(/[-:]/g, '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ProperSums//' + kind + '//EN',
    'BEGIN:VEVENT',
    'UID:' +
      kind.toLowerCase().replace(' ', '-') +
      '-' +
      compact(date) +
      '@propersums.co.uk',
    'DTSTAMP:' + compact(new Date(now).toISOString().split('.')[0]) + 'Z',
    'DTSTART;VALUE=DATE:' + compact(date),
    'DTEND;VALUE=DATE:' + compact(isoDate(stamp(date) + dayMs)),
    'SUMMARY:' + kind,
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
  calculate(values, now) {
    const current = today(now);
    const { birth, suffix } = birthInput(values, current);
    const first = birth ? half(birth) : '';
    const occurrence = (y: number) =>
      anniversary(y, +values.month, +values.amount);
    let cycle = yearOf(current);
    if (annual(cycle, suffix) > current) cycle--;
    const start = annual(cycle, suffix),
      middle = occurrence(cycle),
      end = annual(cycle + 1, suffix);
    const origin = middle < current ? cycle + 1 : cycle;
    const next = occurrence(origin),
      remaining = days(current, next);
    const age = origin - yearOf(birth);
    const ageLine = birth
      ? (remaining ? "You'll be " : "You're ") +
        (age ? age + '½ years' : '6 months') +
        ' old.'
      : '';
    const upcoming = [origin, origin + 1, origin + 2].map((y) => {
      const date = occurrence(y),
        whole = y - yearOf(birth);
      return [
        longDate(date),
        weekday(date),
        ...(birth ? [whole ? whole + '½' : '6 months'] : []),
      ];
    });
    const cycleRows = [
      ['Birthday', start],
      [middle < current ? 'Half birthday (past)' : 'Half birthday', middle],
      ['Next birthday', end],
    ];
    const same = cycleRows.find((row) => row[1] === current);
    if (same) same[0] += ' · Today';
    else cycleRows.push(['Today', current]);
    cycleRows.sort((a, b) => a[1].localeCompare(b[1]));
    return {
      main: longDate(next),
      detail: weekday(next),
      countdown: remaining
        ? plural(remaining, 'day') + ' to go'
        : '🎉 Happy Half Birthday!\nYour half birthday is today.',
      note: [
        'London time',
        ageLine,
        first && first !== next
          ? 'First half birthday · ' + longDate(first)
          : '',
      ]
        .filter(Boolean)
        .join('\n'),
      upcoming,
      cycle: cycleRows,
      event: next,
      key: birth ? ukDate(birth) : undefined,
      copy: weekday(next) + ', ' + longDate(next),
    };
  },
  table: {
    headers: ['Birthday', 'Half birthday'],
    rows: samples.map((date) => [ukDate(date), ukDate(half(date))]),
  },
  guide: {
    formula: '',
    sections: [
      ['When is my half birthday?', ''],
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
            'Count from the original birthday each year. For example, a 29 February birthday always gives 29 August.',
          ],
        ],
      },
    ],
    faq: [
      [
        'When is my half birthday?',
        'Your half birthday is six calendar months after your birthday. Enter the day and month to see the next one, including today if it falls due. Add your birth year to find your first half birthday.',
      ],
      [
        'What is a half birthday?',
        'It’s the date halfway between birthdays when you count in months. It usually falls on the same day number in another month. If that month is shorter, use its last day.',
      ],
      [
        'Is my half birthday always 182 days after my birthday?',
        'No. Calendar months vary in length. Half a 365-day year is 182 days and 12 hours, and half a leap year is 183 days. Counting six months can give a different interval.',
      ],
      [
        'When is my half birthday if I was born on 31 August?',
        'For a birthday on 31 August, use 28 February in an ordinary year and 29 February in a leap year. The same month-end rule applies whenever February lacks your day number.',
      ],
      [
        'When is my half birthday if I was born on 29 February?',
        'It’s 29 August every year. If you include your birth year, use the leap year you were born in.',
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
