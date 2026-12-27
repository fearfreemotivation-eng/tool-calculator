import type { ToolForm } from './toolForm';
import { days, stamp, today } from './calendar';
import {
  ageText,
  annual,
  birthInput,
  duration,
  fullDate,
  nextAnnual,
  plural,
  shift,
  shortDate,
  weekday,
  yearOf,
} from './civil';
import { instants } from './until';

const ordinal = (age: number) =>
  age +
  ([11, 12, 13].includes(age % 100)
    ? 'th'
    : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[age % 10] ||
      'th');
const milestoneAges = [18, 21, 30, 40, 50, 60, 70, 80, 90, 100];
export const birthDate: ToolForm = {
  rows: [
    [
      {
        id: 'amount',
        label: 'Day',
        value: '',
        kind: 'numeric',
        placeholder: 'DD',
      },
      {
        id: 'month',
        label: 'Month',
        value: '',
        kind: 'numeric',
        placeholder: 'MM',
      },
      {
        id: 'year',
        label: 'Year (optional)',
        value: '',
        kind: 'numeric',
        placeholder: 'YYYY',
      },
    ],
    [
      {
        id: 'rule',
        label: 'Celebrate in non-leap years',
        value: 'march',
        options: {
          feb: '28 February',
          march: '1 March',
          actual: 'Next actual 29 February',
        },
        when: { leap: 'yes' },
      },
    ],
  ],
  helper: 'Add your birth year to see your age and the day you were born.',
  calculate(values, now) {
    const current = today(now);
    const { birth, suffix } = birthInput(values, current);
    const rule = values.rule || 'march';
    const occurrence = (year: number) => annual(year, suffix, rule);
    const next = nextAnnual(current, suffix, rule);
    const thisYear = occurrence(yearOf(current));
    const left = days(current, next);
    const main = left ? plural(left, 'day') + ' left' : 'Happy Birthday! 🎉';
    const eventAge = (date: string) => yearOf(date) - yearOf(birth);
    const age = eventAge(next);
    const early = (date: string) =>
      suffix === '-02-29' && date.endsWith('-02-28');
    const turn = !birth
      ? ''
      : !age
        ? 'Born today'
        : early(next)
          ? 'Celebrating your ' + ordinal(age) + ' birthday'
          : left
            ? "You'll turn " + plural(age, 'year') + ' old.'
            : 'You turn ' + age + ' today';
    const detail = [fullDate(next), turn].filter(Boolean).join('\n');
    const facts = birth
      ? [
          'Current age — ' + ageText(birth, current),
          'You were born on a ' + weekday(birth) + '.',
        ]
      : [];
    if (!thisYear) facts.push('There is no 29 February this year.');
    else if (thisYear < current)
      facts.push('This year’s birthday was ' + fullDate(thisYear) + '.');
    const upcoming: string[][] = [];
    let weekend = '';
    for (
      let y = yearOf(next);
      y <= 9999 && (upcoming.length < 10 || !weekend);
      y++
    ) {
      const date = occurrence(y);
      if (!date) continue;
      if (!weekend && [0, 6].includes(new Date(stamp(date)).getUTCDay()))
        weekend = date;
      if (upcoming.length < 10)
        upcoming.push([
          shortDate(date),
          weekday(date),
          ...(birth ? [String(eventAge(date))] : []),
        ]);
    }
    if (!weekend || upcoming.length < 10)
      throw Error('No further dates in the supported range.');
    const milestones: string[][] = [],
      special: string[] = [];
    if (birth) {
      for (const n of milestoneAges) {
        const y = yearOf(birth) + n,
          date = occurrence(y);
        if ((date || annual(y, suffix)) < current) continue;
        milestones.push([
          String(n),
          date ? fullDate(date) : y + ' · No 29 February that year',
        ]);
      }
      const goldenYear = yearOf(birth) + Number(values.amount);
      const golden = occurrence(goldenYear);
      const describe = (name: string, date: string) =>
        name +
        (date === current ? ' is today, ' : date < current ? ' was ' : ' is ') +
        fullDate(date) +
        '.';
      special.push(
        golden
          ? describe(
              'Your golden birthday (age ' + Number(values.amount) + ')',
              golden,
            )
          : 'Your golden birthday year ' +
              (goldenYear < yearOf(current) ? 'was ' : 'is ') +
              goldenYear +
              ' (age 29). There is no 29 February that year.',
        describe('Your 10,000 day birthday', shift(birth, 10000)),
      );
    }
    return {
      main,
      detail,
      event: next,
      copy: [main, detail, ...facts.slice(0, birth ? 2 : 0)].join('\n'),
      note: facts.join('\n'),
      timer: left
        ? 'Exact time left · ' +
          duration(Math.ceil((instants(next)[0] - now) / 1000))
        : '',
      upcoming,
      milestones,
      special,
      reference:
        weekend === next
          ? 'Your next weekend birthday is ' +
            (left ? 'the one shown above.' : 'today.')
          : 'Your next weekend birthday is ' + fullDate(weekend) + '.',
    };
  },
  table: { headers: ['Birthday', 'Day'], rows: [] },
  guide: {
    formula: '',
    sections: [
      [
        'How to calculate your next birthday',
        'Tomorrow is one calendar day away, even at 11:30pm. The exact countdown measures the time until midnight in London.',
      ],
      [
        'How to find the day you were born',
        'The weekday depends on the year as well as the day and month. For example, 15 January 2000 was a Saturday, but 15 January 2027 is a Friday.',
      ],
      [
        'What happens if you were born on 29 February?',
        'In a leap year, your birthday falls on 29 February. In other years, choose 28 February or 1 March to celebrate, or count down to the next actual leap day. The age calculation uses 1 March in non-leap years.',
      ],
    ],
    furtherReading: [],
    faq: [
      [
        'When is my birthday this year?',
        'Enter your birth day and month to see which day of the week your birthday falls on. If it has already passed, the calculator will show your next birthday.',
      ],
      [
        'How many days until my birthday?',
        'Enter your birthday to see exactly how many days are left. The live countdown also shows the remaining hours, minutes and seconds.',
      ],
      [
        'How old am I based on my date of birth?',
        'Enter your full date of birth, including the year, to see your age in years, months and days. You’ll also see how old you’ll be on your next birthday.',
      ],
      [
        'When was my 18th birthday?',
        'Add 18 years to your date of birth. For example, if you were born on 15 June 2005, your 18th birthday was on 15 June 2023.',
      ],
      [
        'How do I calculate my birthday in a non-leap year?',
        'If you were born on 29 February, you can choose to celebrate on 28 February or 1 March in a non-leap year. You can also check when your next 29 February birthday falls.',
      ],
      [
        'When is my half birthday?',
        'Your half birthday is six months after your birthday. Use our Half Birthday Calculator to find the exact date.',
      ],
    ],
    sources: [
      [
        'US Naval Observatory · Leap years',
        'https://aa.usno.navy.mil/faq/leap_years',
      ],
      [
        'GOV.UK · UK clock changes',
        'https://www.gov.uk/when-do-the-clocks-change',
      ],
      [
        'Celebration · What is a golden birthday?',
        'https://www.celebration.com/inspiration/what-is-a-golden-birthday',
      ],
      ['RFC 5545 · iCalendar', 'https://www.rfc-editor.org/rfc/rfc5545'],
    ],
  },
};
