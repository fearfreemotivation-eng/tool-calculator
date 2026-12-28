import { today, ukDate } from './calendar';
import {
  hebrewLabel,
  hebrewScriptDate,
  months,
  supported,
  toGregorian,
  toHebrew,
  unavailable,
  yearInfo,
  yearRange,
} from './hebrewDates';
import type { Answer, ToolForm } from './toolForm';

const date = ukDate(today(Date.now()));
const initial = supported ? toHebrew(date) : { year: '5787', month: 'Tishri', day: '1' };
const table5787 = supported ? yearInfo('5787').monthRows : [];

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
          range: 'Hebrew Year',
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
          ? Object.fromEntries([...months(initial.year).keys()].map((m) => [m, m]))
          : {},
        when: { mode: 'hebrew' },
      },
    ],
  ],
  helper: 'Choose ‘After sunset’ if the sun had already set when the event took place.',
  calculate(v): Answer {
    if (!supported) throw Error(unavailable);
    if (v.mode === 'range') {
      const info = yearInfo(v.year);
      return {
        main: 'Hebrew year ' + info.year,
        copy: `Hebrew year ${info.year}: ${info.firstLong} to ${info.lastLong} (${info.isLeap ? 'Leap year' : 'Ordinary year'}, ${info.monthCount} months, ${info.totalDays} days)`,
        detail: `Begins at sunset on ${info.firstEvening}.`,
      };
    }
    if (v.mode === 'hebrew') {
      const r = toGregorian(v.day, v.month, v.year);
      const label = hebrewLabel({ day: v.day, month: v.month, year: v.year });
      return {
        main: r.date,
        copy: r.date,
        detail: `${r.longDate}\n${label}\nBegins at sunset on ${r.eveningShort}.`,
        swap: { amount: r.date, mode: 'civil', sunset: 'before' },
      };
    }
    const after = v.sunset === 'after';
    const p = toHebrew(v.amount, after);
    const g = toGregorian(p.day, p.month, p.year);
    const script = hebrewScriptDate(p.day, p.month, p.year);
    return {
      main: hebrewLabel(p),
      copy: `${hebrewLabel(p)} (${script})`,
      detail: `${g.longDate}\nBegins at sunset on ${g.eveningShort}.`,
      key: `${p.year}|${p.month}`,
      swap: { ...p, mode: 'hebrew' },
    };
  },
  table: {
    headers: ['Hebrew month', 'First daytime date'],
    rows: table5787.map((m) => [m.name, m.firstLong]),
  },
  guide: {
    formula: 'Hebrew day begins at sunset the evening before.',
    sections: [
      ['How to convert dates to the Hebrew calendar', ''],
      [
        'Hebrew calendar for 5787',
        'Supports Hebrew years 5700 to 5900 (' +
          (supported ? yearRange('5700').first : '') +
          ' to ' +
          (supported ? yearRange('5900').last : '') +
          ' inclusive). Browsing the table does not overwrite your entered date.',
        0,
      ],
    ],
    furtherReading: [],
    faq: [
      [
        'How do I convert a date to the Hebrew calendar?',
        'Enter the day, month and year in UK order. Choose After sunset if the sun had already set where the event took place. The Hebrew day starts at sunset, and the converter relies on your choice.',
      ],
      [
        'How do I convert a Hebrew date to a Gregorian date?',
        'Choose Hebrew to Gregorian, or use Swap from a displayed result. Enter the Hebrew year first so you can choose a month that exists that year. The result also identifies the evening when the Hebrew day begins.',
      ],
      [
        'Why are there two months of Adar?',
        'Hebrew leap years add a month to keep the lunar months aligned with the seasons. In those years you’ll see Adar I and Adar II. Check which one the original record specifies.',
      ],
      [
        'When does the Hebrew new year begin?',
        'The Hebrew new year begins on 1 Tishri, usually in September or October. The exact Gregorian date changes each year, and celebrations begin at sunset the evening before.',
      ],
      [
        'How far back does the Hebrew calendar converter go?',
        'The converter covers Hebrew years 5700 to 5900. The corresponding daytime dates run from 14/09/1939 to 11/09/2140. A month may have fewer than 30 days, so check the day if the date is rejected.',
      ],
    ],
    sources: [
      [
        'Hebcal · Jewish calendar date converter',
        'https://www.hebcal.com/converter',
      ],
      [
        'Chabad · Jewish / Hebrew Date Converter',
        'https://www.chabad.org/calendar/converter_cdo/aid/6225/jewish/Jewish-Hebrew-Date-Converter.htm',
      ],
      [
        'Hebcal · Jewish calendar for 5787',
        'https://www.hebcal.com/holidays/2026-2027',
      ],
      [
        'Hebcal · Start of 5788',
        'https://www.hebcal.com/holidays/2027-2028',
      ],
    ],
  },
};
