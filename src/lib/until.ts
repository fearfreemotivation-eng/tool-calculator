import { stamp, days, today, isoDate, dayMs, london, ukDate } from './calendar';
import type { ToolForm } from './toolForm';
import { birthInput, nextAnnual, shortDate, plural, duration } from './civil';
const events: Record<string, [string, string]> = {
  newyear: ['New Year’s Day', '-01-01'],
  valentine: ['Valentine’s Day', '-02-14'],
  halloween: ['Halloween', '-10-31'],
  christmas: ['Christmas', '-12-25'],
};
export function targetDate(preset: string, now: number, day = '', month = '') {
  const current = today(now);
  if (preset === 'midnight') return isoDate(stamp(current) + dayMs);
  const suffix =
    preset === 'personal'
      ? birthInput({ amount: day, month, year: '' }, current).suffix
      : events[preset][1];
  return nextAnnual(current, suffix);
}
export function upcomingDates(now: number) {
  const current = today(now);
  return Object.entries(events)
    .map(([key, [name]]) => {
      const date = targetDate(key, now),
        left = days(current, date);
      return {
        key,
        date,
        cells: [name, shortDate(date), left ? plural(left, 'day') : 'Today'],
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}
function brief(seconds: number) {
  if (seconds < 60) return plural(seconds, 'second');
  const hours = Math.floor(seconds / 3600),
    mins = Math.floor(seconds / 60) % 60;
  return [hours && plural(hours, 'hour'), mins && plural(mins, 'minute')]
    .filter(Boolean)
    .join(' ');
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
  next = '2027-03-29';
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
    Halloween: 'halloween',
    'My birthday': 'personal',
  },
  calculate({ amount, time, fold, preset }, now) {
    const targets = instants(amount, time || '00:00');
    const instant = targets[fold === 'GMT' ? targets.length - 1 : 0];
    const count = days(today(now), amount),
      diff = instant - now;
    const seconds = Math.ceil(Math.abs(diff) / 1000);
    const timer = duration(seconds) + (diff < 0 ? ' elapsed' : ' left');
    const midnight = preset === 'midnight';
    const short = diff > 0 && (diff < dayMs || midnight);
    const main = short
      ? brief(seconds) + ' left'
      : !count
        ? '0 days · Today'
        : plural(Math.abs(count), 'day') + (count < 0 ? ' ago' : ' left');
    const weeks =
      count >= 7
        ? [
            plural(Math.floor(count / 7), 'week'),
            count % 7 ? plural(count % 7, 'day') : '',
          ]
            .filter(Boolean)
            .join(' and ')
        : '';
    const name = midnight
      ? 'Until midnight'
      : preset === 'personal'
        ? 'My birthday'
        : events[preset]?.[0];
    const target =
      ukDate(amount) +
      ' ' +
      (time || '00:00') +
      ' ' +
      (targets.length > 1 ? fold : 'London time');
    const label =
      midnight && count === 1
        ? 'Until midnight · Tomorrow, 00:00'
        : (name ? name + ' · ' : '') + target;
    return {
      main,
      detail: [weeks, label].filter(Boolean).join('\n'),
      timer: !diff
        ? 'Target reached'
        : diff > 0 && seconds < 60
          ? ''
          : 'Exact time · ' + timer,
      copy: [main, name, target, timer].filter(Boolean).join(' · '),
      repeated: targets.length > 1,
      key: amount,
    };
  },
  table: {
    headers: ['Event', 'Date', 'Days left'],
    rows: upcomingDates(Date.now()).map((e) => e.cells),
  },
  guide: {
    formula: '',
    sections: [
      [
        'How long till 12am?',
        'Select Next midnight to see exactly how much time is left today.',
      ],
      [
        'Upcoming dates in the UK',
        'Tomorrow is one calendar day away, even if it starts in 30 minutes. The live timer counts actual hours. Choose a past date to see how much time has elapsed.',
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
