import { exact, type Exact } from './exact';
import type { ToolForm } from './toolForm';
const pad = (n: bigint) => String(n).padStart(2, '0');
function duration(seconds: Exact, clock = false) {
  const whole = seconds.floor();
  const fraction = seconds.minus(whole).full(false).slice(1);
  const hours = whole / 3600n;
  const days = whole / 86400n;
  const suffix =
    !clock || !days ? '' : days === 1n ? ' next day' : ' (+' + days + ' days)';
  return (
    pad(clock ? hours % 24n : hours) +
    ':' +
    pad((whole / 60n) % 60n) +
    ':' +
    pad(whole % 60n) +
    fraction +
    suffix
  );
}
export function timing(
  hours: string,
  minutes: string,
  rate: string,
  start = '',
) {
  if (!/^\d+$/.test(hours) || !/^\d+$/.test(minutes))
    throw Error('Enter whole hours and minutes of zero or more.');
  const paper = exact(hours).times(3600).plus(exact(minutes).times(60));
  if (!paper.n) throw Error('Enter a paper length above zero.');
  const extra = paper.times(exact(rate)).over(100);
  const total = paper.plus(extra);
  let finish = '';
  if (start) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(start))
      throw Error('Enter a start time from 00:00 to 23:59.');
    const [h, m] = start.split(':');
    finish = duration(
      total.plus(exact(h).times(3600)).plus(exact(m).times(60)),
      true,
    );
  }
  return {
    paper: duration(paper).slice(0, -3),
    extra: duration(extra),
    total: duration(total),
    finish,
    extraMinutes: extra.over(60).full(),
    totalMinutes: total.over(60).full(),
  };
}
const morning = timing('1', '30', '25', '09:00');
export const exam: ToolForm = {
  rows: [
    [
      { id: 'amount', label: 'Hours', value: '1', kind: 'numeric' },
      { id: 'minutes', label: 'Minutes', value: '30', kind: 'numeric' },
    ],
    [
      { id: 'rate', label: 'Approved %', value: '25' },
      { id: 'start', label: 'Start (optional)', kind: 'time', value: '09:00' },
    ],
  ],
  helper: 'Use the original paper length and your approved percentage.',
  presets: { '25%': '25' },
  calculate({ amount, minutes, rate, start }) {
    const t = timing(amount, minutes, rate, start);
    const detail =
      'Writing time · ' +
      t.total +
      '\nUK finish · ' +
      (t.finish || 'Enter a start time') +
      '\n' +
      t.extraMinutes +
      ' extra minutes · ' +
      t.totalMinutes +
      ' minutes total';
    return {
      main: t.extra,
      detail,
      copy: 'Extra time · ' + t.extra + '\n' + detail,
      key: exact(rate).full() === '25' ? t.paper : undefined,
    };
  },
  table: {
    headers: ['Paper (h:mm)', 'Extra (25%)', 'Writing time'],
    rows: [30, 45, 60, 75, 90, 120, 150].map((n) => {
      const t = timing('0', String(n), '25');
      return [t.paper, t.extra, t.total];
    }),
  },
  guide: {
    formula:
      'Extra seconds = (3,600 × hours + 60 × minutes) × approved percentage ÷ 100',
    sections: [
      [
        'Adding an approved allowance',
        'Add the extra seconds to the original paper time once. Add that total to your UK start time for the finish. Confirm any rounding with your exam centre.',
      ],
      [
        'Extra writing time at 25%',
        'The first column shows hours and minutes. The other columns include seconds.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'A 90-minute morning paper',
            'Starting at 09:00 with 25% extra gives ' +
              morning.totalMinutes +
              ' minutes of writing time. You finish at ' +
              morning.finish +
              '.',
          ],
          [
            'A two-hour afternoon paper',
            'From 13:30, an extra 25% on 120 minutes takes you to ' +
              timing('2', '0', '25', '13:30').finish +
              '.',
          ],
          [
            'A 45-minute paper',
            'Starting at 10:00 with 10% extra gives a finish of ' +
              timing('0', '45', '10', '10:00').finish +
              '.',
          ],
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Counting supervised rest breaks as writing time',
            'JCQ treats supervised rest breaks separately. This finish time excludes breaks. Ask your centre how it will record them.',
          ],
          [
            'Applying the percentage twice',
            'Use the standard paper length, even if your timetable already shows an adjusted finish.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How does an exam extra time calculator work?',
        'It takes the approved percentage of the paper length and adds that allowance to your writing time.',
      ],
      [
        'How much is 25% extra time on a 90-minute exam?',
        morning.extraMinutes + ' minutes, or 22 minutes and 30 seconds.',
      ],
      [
        'Can I use a different percentage?',
        'Yes. Enter the percentage approved by your centre. This tool cannot decide eligibility.',
      ],
      [
        'What time will my exam finish for 90 minutes plus 25% from 09:00?',
        'Your finish is ' + morning.finish + ' before any separate breaks.',
      ],
      [
        'Do supervised rest breaks count as extra time?',
        'No. A supervised pause does not give you extra writing time.',
      ],
      [
        'Should I round a half minute up?',
        'Keep the seconds until you’ve checked your centre’s rounding instructions.',
      ],
    ],
    sources: [
      [
        'JCQ · Access arrangements and reasonable adjustments',
        'https://www.jcq.org.uk/knowledge-hub/supplementary-guidance-aara/',
      ],
    ],
  },
};
