import { stamp, days, today, isoDate, dayMs, london, ukDate } from './calendar';
import type { ToolForm } from './toolForm';
export function targetDate(preset: string, now: number) {
  const current = today(now);
  if (preset === 'midnight') return isoDate(stamp(current) + dayMs);
  const suffix = preset === 'christmas' ? '-12-25' : '-01-01';
  const year = +current.slice(0, 4);
  return (current > year + suffix ? year + 1 : year) + suffix;
}
export function instants(date: string, time = '00:00') {
  // The next-day sample must still have a four-digit year.
  if (date === '9999-12-31' || /^\d{5,}-/.test(date))
    throw Error('Choose an earlier date.');
  stamp(date);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
    throw Error('Use a time from 00:00 to 23:59.');
  const wall = date + 'T' + time + ':00',
    nominal = Date.parse(wall + 'Z');
  // Sample both sides of a transition and round-trip each candidate through London.
  const offsets = new Set(
    [-dayMs, dayMs].map(
      (delta) => Date.parse(london(nominal + delta) + 'Z') - (nominal + delta),
    ),
  );
  const matches = [...offsets]
    .map((o) => nominal - o)
    .filter((t) => london(t) === wall)
    .sort((a, b) => a - b);
  if (!matches.length)
    throw Error(
      'That time does not exist in London when the clocks go forward.',
    );
  return matches;
}
const march = '2027-03-28',
  next = '2027-03-29',
  start = '2027-01-01';
export const until: ToolForm = {
  rows: [
    [
      { id: 'amount', label: 'Date', kind: 'date', value: '' },
      { id: 'time', label: 'Time (optional)', kind: 'time', value: '' },
    ],
    [
      {
        id: 'fold',
        label: 'This time occurs twice',
        value: 'BST',
        options: { BST: 'BST (first)', GMT: 'GMT (second)' },
        when: { repeated: 'yes' },
      },
    ],
  ],
  helper: 'Europe/London · Use 24-hour time or leave blank for 00:00.',
  presets: {
    'Next midnight': 'midnight',
    Christmas: 'christmas',
    'New Year’s Day': 'newyear',
  },
  calculate({ amount, time, fold }, now) {
    const targets = instants(amount, time || '00:00');
    const target = targets[fold === 'GMT' ? targets.length - 1 : 0];
    const count = days(today(now), amount),
      diff = target - now;
    const seconds = Math.ceil(Math.abs(diff) / 1000);
    const timer =
      Math.floor(seconds / 86400) +
      'd ' +
      (Math.floor(seconds / 3600) % 24) +
      'h ' +
      (Math.floor(seconds / 60) % 60) +
      'm ' +
      (seconds % 60) +
      's';
    return {
      main:
        Math.abs(count) +
        (count === 0
          ? ' days · Today'
          : (Math.abs(count) === 1 ? ' day' : ' days') +
            (count < 0 ? ' ago' : ' left')),
      detail:
        timer +
        (diff < 0 ? ' elapsed' : ' left') +
        ' · ' +
        ukDate(amount) +
        ' ' +
        (time || '00:00') +
        ' ' +
        (targets.length > 1 ? fold : 'London time'),
      repeated: targets.length > 1,
      key: today(now) === start ? ukDate(amount) : undefined,
    };
  },
  table: {
    headers: ['Target date', 'Calendar days'],
    rows: [
      '2027-01-02',
      '2027-02-14',
      '2027-05-01',
      '2027-12-25',
      '2027-12-31',
      '2028-01-01',
    ].map((d) => [ukDate(d), String(days(start, d))]),
  },
  guide: {
    formula: 'Calendar days = target date − start date',
    sections: [
      [
        'Counting dates in London',
        'Count each midnight you cross. The live timer measures the actual time between now and the target, with each full day worth 24 hours.',
      ],
      [
        'Days from 1 January 2027',
        'The count excludes 1 January and includes the target date.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'When the clocks go forward',
            'From midnight on 28 March to midnight on 29 March 2027 is ' +
              days(march, next) +
              ' calendar day. Only ' +
              (instants(next)[0] - instants(march)[0]) / 3600000 +
              ' hours pass because the clocks skip an hour.',
          ],
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Choosing the wrong midnight',
            '00:00 marks the start of the date you choose. For the end of that day, choose 00:00 on the following date.',
          ],
          [
            'Missing the repeated hour',
            'When the clocks go back, choose BST for the first occurrence or GMT for the second.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How do I count the days until a date?',
        'Choose the date and count the midnights from today in London.',
      ],
      [
        'How long is it until 12am?',
        'Select Next midnight to see the hours, minutes and seconds until 00:00 in London.',
      ],
      [
        'How is the Christmas countdown calculated?',
        'Christmas selects 25 December at 00:00. After Christmas Day it picks next year’s date.',
      ],
      [
        'Does the count include today?',
        'No. The count starts with the next calendar date.',
      ],
      [
        'Why can a day last 23 or 25 hours?',
        'Britain puts the clocks forward an hour in spring and back an hour in autumn.',
      ],
      [
        'What does a past date show?',
        'You’ll see the calendar days since that date and the elapsed time since the selected hour.',
      ],
    ],
    sources: [
      [
        'GOV.UK · When do the clocks change?',
        'https://www.gov.uk/when-do-the-clocks-change',
      ],
    ],
  },
};
