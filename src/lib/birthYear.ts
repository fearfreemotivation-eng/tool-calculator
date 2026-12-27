import { today, stamp, isoDate, ukDate, dayMs } from './calendar';
import type { ToolForm } from './toolForm';
import {
  completed,
  ageText,
  yearText,
  yearOf,
  longDate,
  plural,
} from './civil';
export { completed };
function boundary(year: number, ref: string) {
  const date = yearText(year) + ref.slice(4);
  // 29 February in a non-leap birth year ends at the 28th.
  return ref.endsWith('-02-29') &&
    new Date(date + 'T00:00Z').getUTCMonth() !== 1
    ? yearText(year) + '-02-28'
    : date;
}
export function range(age: number, ref: string) {
  stamp(ref);
  const passed = Number(ref.slice(0, 4)) - age;
  if (!Number.isInteger(age) || age < 0 || passed < 1)
    throw Error('Enter a whole age from zero that gives a valid year.');
  const end = boundary(passed, ref);
  const start =
    passed === 1
      ? '0001-01-01'
      : isoDate(stamp(boundary(passed - 1, ref)) + dayMs);
  return {
    start,
    end,
    passed: yearText(passed),
    due: start.slice(0, 4) === end.slice(0, 4) ? '' : yearText(passed - 1),
  };
}
export function yearTable(ref: string, start = 10, turn = false) {
  const headers = turn
    ? ['Age turned', 'Birth year']
    : ['Age', 'Birthday passed', 'Still due'];
  const rows = Array.from({ length: start === 90 ? 11 : 10 }, (_, i) => {
    const age = start + i;
    const r = age < yearOf(ref) ? range(age, ref) : undefined;
    return [String(age), r?.passed ?? '—', ...(turn ? [] : [r?.due || 'None'])];
  });
  return { headers, rows };
}
// Odd-numbered fragments are emphasised in both static and live examples.
export function ageExample(ref: string) {
  const y = yearOf(ref),
    passed = y - 18,
    due = passed - 1;
  if (passed < 1)
    return [['Choose a later reference date to see the age-18 example.']];
  const both = !ref.endsWith('12-31') && due > 0;
  const rows: string[][] = [];
  const paragraph = (...parts: string[]) => rows.push(parts);
  if (both)
    paragraph(
      "If you're 18 in " + y + ', you were born in either ',
      String(due),
      ' or ',
      String(passed),
      ". It depends on whether you've had your birthday this year.",
    );
  else
    paragraph(
      "If you're 18 on " + longDate(ref) + ', you were born in ',
      String(passed),
      '.',
    );
  paragraph('', "If you've already had your birthday");
  paragraph(y + ' − 18 = ', String(passed));
  if (both) {
    paragraph('', 'If your birthday is still coming up');
    paragraph(y + ' − 18 − 1 = ', String(due));
  }

  return rows;
}
const current = today(Date.now());
export const birthYear: ToolForm = {
  rows: [
    [
      {
        id: 'mode',
        label: 'Calculate using',
        value: 'age',
        options: { age: 'Current age', turn: 'Turning this year' },
        when: { direction: 'forward' },
      },
      {
        id: 'had',
        label: 'Had your birthday this year?',
        value: 'maybe',
        options: { maybe: 'Not sure', yes: 'Yes', no: 'No' },
        when: { mode: 'age', direction: 'forward' },
      },
    ],
    [{ id: 'amount', label: 'Your age', kind: 'numeric', value: '18' }],
  ],
  helper: 'Count a birthday today as Yes. Dates use London time.',
  presets: Object.fromEntries(
    [16, 17, 18, 19, 21, 25].map((a) => [a, String(a)]),
  ),
  calculate({ amount, mode, had, direction, asOf }, now) {
    const ref = asOf || today(now);
    stamp(ref);
    const reference = 'As of ' + longDate(ref) + (asOf ? '' : ' · London time');
    if (direction === 'reverse') {
      const match = /^(\d\d)\/?(\d\d)\/?(\d{4})$/.exec(amount);
      if (!match) throw Error('Enter a birth date as DD/MM/YYYY.');
      const birth = match[3] + '-' + match[2] + '-' + match[1];
      const age = completed(birth, ref);
      return {
        main: plural(age, 'year') + ' old',
        detail: ageText(birth, ref),
        key: String(age),
        reference,
        born: birth.slice(0, 4),
        copy:
          plural(age, 'year') +
          ' old · ' +
          ageText(birth, ref) +
          ' · ' +
          reference,
        swap: {
          amount: String(age),
          mode: 'age',
          direction: 'forward',
          had: birth.slice(5) <= ref.slice(5) ? 'yes' : 'no',
        },
      };
    }
    if (!/^\d+$/.test(amount))
      throw Error('Enter a whole age of zero or more.');
    const r = range(Number(amount), ref);
    const turning = mode === 'turn';
    if (!turning && had === 'no' && !r.due)
      throw Error('No birthday is still due for this age. Choose Yes.');
    const both = !turning && had === 'maybe' && r.due;
    const year = turning || had === 'yes' || !r.due ? r.passed : r.due;
    const start = turning || had === 'yes' ? r.passed + '-01-01' : r.start;
    const end = turning
      ? r.passed + '-12-31'
      : had === 'no'
        ? r.due + '-12-31'
        : r.end;
    const main = both ? r.due + ' or ' + r.passed : year;
    const yes =
      r.passed +
      " — You've already had your birthday " +
      (asOf ? 'by ' + longDate(ref) : 'this year') +
      '.';
    const no =
      r.due +
      ' — Your birthday is still coming up' +
      (asOf ? ' in ' + yearOf(ref) : '') +
      '.';
    const detail = turning
      ? 'Turning ' + Number(amount) + ' in ' + yearOf(ref)
      : both
        ? yes + '\n' + no
        : had === 'no'
          ? no
          : yes;
    return {
      main,
      detail,
      reference,
      range: ukDate(start) + ' to ' + ukDate(end) + ' inclusive',
      key: String(Number(amount)),
      born: both ? '' : year,
      copy: main + ' · ' + reference + '\n' + detail,
      swap: { direction: 'reverse', amount: ukDate(start), mode, had },
    };
  },
  table: yearTable(current),
  guide: {
    formula: '',
    sections: [
      ["If I'm 18, what year was I born?", ''],
      [
        'Birth Year by Age',
        'As of ' +
          ukDate(current) +
          ' in London. A birthday today counts as passed.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'From a birth date to your age',
        paragraphs: [
          'Choose Swap and replace the example date with your own. The calculator counts completed years. For a 29 February birthday, it counts the next year of age on 1 March in a non-leap year.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Subtracting one year twice',
            'When you know the age you turn this year, the birthday date makes no difference.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How do I work out what year I was born?',
        'Subtract your age from this year. If you haven’t had your birthday yet this year, subtract one more. If your birthday is today, use the age you’ve just turned.',
      ],
      [
        'What year was I born if I’m 15, 17 or 21?',
        'If you’re 15, subtract 15 from this year. At 17, subtract 17, and at 21, subtract 21. If you haven’t had your birthday yet this year, subtract one more from the result.',
      ],
      [
        'What if I know the age I’ll turn this year?',
        'Subtract the age you’ll turn from this year. You can use that calculation before or after your birthday because you’re using the age you reach during the year.',
      ],
      [
        'Why does the calculator show two possible birth years?',
        'Two people of the same age can have birthdays on opposite sides of today. Choose whether you’ve already had your birthday this year to narrow the result down to one year.',
      ],
      [
        'What year will I turn 18?',
        'Add the age to your birth year. For example, add 18 to find the year of your eighteenth birthday. Use Swap with a full birth date to check your age on a specific day.',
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
    ],
  },
};
