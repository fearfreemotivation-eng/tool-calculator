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
        'Choose the date you’re counting down to. The calculator counts each midnight you cross in London, starting with the next one. The live timer shows the time left down to the second.',
      ],
      [
        'Does the countdown include today?',
        'No. Tomorrow counts as one day away even just before midnight. Choose Next midnight to see the time left today, or enter a date and leave Time blank for 00:00.',
      ],
      [
        'How many days until Halloween?',
        'Choose 31 October in the Date field for Halloween, or select the date you have in mind. If Halloween has passed, choose next year. The countdown uses London time.',
      ],
      [
        'Do the UK clock changes affect the countdown?',
        'The calendar advances by a day even when the elapsed time is 23 or 25 hours. In autumn, choose which occurrence of a repeated time you mean. A time skipped in spring needs a different selection.',
      ],
      [
        'How many days have passed since a date?',
        'Enter a past date to see how many calendar days have passed. Add the time of the event to see the elapsed time more precisely.',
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
