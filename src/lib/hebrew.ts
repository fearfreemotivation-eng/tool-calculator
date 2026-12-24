import { today, ukDate } from './calendar';
import {
  toHebrew,
  toGregorian,
  yearRange,
  hebrewLabel,
  months,
  supported,
  unavailable,
} from './hebrewDates';
import type { ToolForm, Answer } from './toolForm';
const dates = [
  '11/09/2026',
  '12/09/2026',
  '22/12/2026',
  '08/02/2027',
  '10/03/2027',
  '01/10/2027',
  '02/10/2027',
];
const date = ukDate(today(Date.now()));
const initial = supported ? toHebrew(date) : { year: '', month: '', day: '' };
const display = (date: string, after = false) =>
  supported ? hebrewLabel(toHebrew(date, after)) : '';
const range = supported ? yearRange('5787') : { first: '', last: '' };
const adar = supported
  ? toGregorian('1', 'Adar II', '5787')
  : { date: '', evening: '' };
export const hebrew: ToolForm = {
  rows: [
    [
      {
        id: 'mode',
        label: 'Conversion',
        kind: 'tabs',
        value: 'civil',
        options: {
          civil: 'Gregorian to Hebrew',
          hebrew: 'Hebrew to Gregorian',
          range: 'Year range',
        },
      },
    ],
    [
      {
        id: 'sunset',
        label: 'Time of day',
        value: 'before',
        options: { before: 'Before sunset', after: 'After sunset' },
        when: { mode: 'civil' },
      },
      {
        id: 'year',
        label: 'Hebrew year',
        kind: 'numeric',
        value: initial.year,
        when: { mode: 'hebrew range' },
      },
    ],
    [
      {
        id: 'amount',
        label: 'UK date (DD/MM/YYYY)',
        kind: 'numeric',
        value: date,
        when: { mode: 'civil' },
      },
      {
        id: 'day',
        label: 'Day',
        kind: 'numeric',
        value: initial.day,
        when: { mode: 'hebrew' },
      },
      {
        id: 'month',
        label: 'Month',
        value: initial.month,
        options: supported
          ? Object.fromEntries(
              [...months(initial.year).keys()].map((m) => [m, m]),
            )
          : {},
        when: { mode: 'hebrew' },
      },
    ],
  ],
  helper: 'Today uses London time. Choose after sunset manually.',
  calculate(v): Answer {
    if (!supported) throw Error(unavailable);
    if (v.mode === 'range') {
      const r = yearRange(v.year);
      return {
        main: r.first + ' to ' + r.last,
        detail: 'First and last daytime dates of Hebrew year ' + v.year,
      };
    }
    if (v.mode === 'hebrew') {
      const r = toGregorian(v.day, v.month, v.year);
      return {
        main: r.date,
        detail: 'Daytime date · Began the evening of ' + r.evening,
        swap: { amount: r.date, mode: 'civil', sunset: 'before' },
      };
    }
    const after = v.sunset === 'after',
      p = toHebrew(v.amount, after);
    return {
      main: hebrewLabel(p),
      detail: after
        ? 'After sunset · Following Hebrew day'
        : 'Before sunset · Daytime date',
      key: after ? undefined : toGregorian(p.day, p.month, p.year).date,
      swap: { ...p, mode: 'hebrew' },
    };
  },
  table: {
    headers: ['UK date (daytime)', 'Hebrew date'],
    rows: dates.map((d) => [d, display(d)]),
  },
  guide: {
    formula:
      'Daytime date for conversion = UK date + 1 day after sunset, or + 0 days before sunset.',
    sections: [
      [
        'Choosing the right day',
        'A Hebrew day starts the previous evening. Choose After sunset if the sun had set on the UK date you enter. The calculator uses your choice and does not estimate local sunset.',
      ],
      [
        'Daytime dates around Hebrew year 5787',
        'The converter supports Hebrew years 5700 to 5900, covering daytime dates from ' +
          (supported ? yearRange('5700').first : '') +
          ' to ' +
          (supported ? yearRange('5900').last : '') +
          ' inclusive.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'The evening before the new year',
            'After sunset on 11/09/2026 the Hebrew date is ' +
              display(dates[0], true) +
              '.',
          ],
          [
            'The second Adar',
            '1 Adar II 5787 falls on ' +
              adar.date +
              ' by day. It began on the evening of ' +
              adar.evening +
              '.',
          ],
          [
            'A full Hebrew year',
            'The daytime dates of 5787 run from ' +
              range.first +
              ' to ' +
              range.last +
              '.',
          ],
        ],
      },
      {
        heading: 'Finding the UK date',
        paragraphs: [
          'Choose Hebrew to Gregorian. Enter the year, select a month available in that year and enter the day. The answer gives both the civil date and the evening on which the Hebrew day began.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Using midnight as the boundary',
            'An evening event after sunset belongs to the next Hebrew date, even before the civil date changes.',
          ],
          [
            'Choosing the wrong Adar',
            'Check the year first. A leap year has Adar I and Adar II. An ordinary year has one Adar.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How do I convert a date to the Hebrew calendar?',
        'Enter the UK day, month and year, then choose whether the event took place before or after sunset.',
      ],
      [
        'Why does one Hebrew year span two civil years?',
        'The Hebrew year starts in the autumn, so January comes partway through it.',
      ],
      [
        'Does the date change at sunset?',
        'Yes. The Hebrew date changes at sunset while the civil date changes at midnight.',
      ],
      [
        'How do I convert a Hebrew date to a UK date?',
        'Select Hebrew to Gregorian or use Swap to start from the date shown.',
      ],
      [
        'Why are there two Adars?',
        'The extra month in a Hebrew leap year keeps the lunar months aligned with the seasons.',
      ],
      [
        'Which Gregorian dates fall in Hebrew year 5787?',
        'From ' + range.first + ' through ' + range.last + ' by day.',
      ],
    ],
    sources: [
      [
        'Hebcal · Jewish calendar for 5787',
        'https://www.hebcal.com/holidays/2026-2027',
      ],
      ['Hebcal · Start of 5788', 'https://www.hebcal.com/holidays/2027-2028'],
    ],
  },
};
