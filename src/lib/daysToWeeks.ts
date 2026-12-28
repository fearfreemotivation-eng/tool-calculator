import { exact, type Exact } from './exact';
import { parseDurationExact, showSmart } from './hoursToDays';
import { places, type Answer, type ToolForm, type Values } from './toolForm';

export const daysToWeeksPresets = [7, 14, 20, 25, 30, 100];
export const weeksToDaysPresets = [1, 2, 4, 6, 12, 52];

export const daysChartValues = [
  1, 2, 3, 5, 7, 10, 14, 15, 20, 21, 25, 28, 30, 31, 35, 42, 45, 50, 56, 60,
  70, 84, 90, 100, 120, 150, 180, 200, 300, 365, 366,
];
export const weeksChartValues = [
  1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 26, 30, 36, 40, 48, 52,
];

const pluralWord = (n: bigint, word: string) =>
  `${n.toLocaleString('en-GB')} ${word}${n === 1n ? '' : 's'}`;

/** Human-readable weeks/days/(hours/minutes) breakdown with exact rounding. */
export function formatDaysToWeeksBreakdown(totalDays: Exact): string {
  if (totalDays.n === 0n) return '0 days';
  const totalSec = totalDays.times(86400);
  if (totalSec.n * 2n < totalSec.d) {
    return `${totalSec.show(6)} seconds`;
  }
  const roundedSec = (2n * totalSec.n + totalSec.d) / (2n * totalSec.d);
  const w = roundedSec / 604800n;
  const d = (roundedSec % 604800n) / 86400n;
  const h = (roundedSec % 86400n) / 3600n;
  const m = (roundedSec % 3600n) / 60n;
  const s = roundedSec % 60n;
  const parts: string[] = [];
  if (w > 0n) parts.push(pluralWord(w, 'week'));
  if (d > 0n) parts.push(pluralWord(d, 'day'));
  if (h > 0n) parts.push(pluralWord(h, 'hour'));
  if (m > 0n) parts.push(pluralWord(m, 'minute'));
  if (s > 0n && w === 0n && d === 0n && parts.length < 2) {
    parts.push(pluralWord(s, 'second'));
  }
  return parts.length ? parts.join(' ') : `${totalSec.show(6)} seconds`;
}

export function readDaysToWeeks(v: Values) {
  const reverse = v.direction === 'reverse';
  const dp = Math.min(Math.max(Number(v.places ?? 2), 0), 10);
  if (!Number.isInteger(dp)) throw Error('Choose a valid decimal precision.');
  if (reverse) {
    const w = parseDurationExact(v.amount, 'number of weeks');
    const extraRaw = (v.extraDays ?? '').trim();
    const extraD = extraRaw ? parseDurationExact(extraRaw, 'number of days') : exact(0);
    const totalDays = w.times(7).plus(extraD);
    const totalWeeks = totalDays.over(7);
    return { reverse, dp, inputWeeks: w, extraDays: extraD, totalDays, totalWeeks };
  }
  const totalDays = parseDurationExact(v.amount, 'number of days');
  const totalWeeks = totalDays.over(7);
  return { reverse, dp, inputWeeks: totalWeeks, extraDays: exact(0), totalDays, totalWeeks };
}

export function daysMoreUnits(totalDays: Exact) {
  const hours = totalDays.times(24);
  const minutes = totalDays.times(1440);
  const seconds = totalDays.times(86400);
  return {
    hours: `${showSmart(hours, 2)} ${hours.n === hours.d ? 'hour' : 'hours'}`,
    minutes: `${showSmart(minutes, 2)} ${minutes.n === minutes.d ? 'minute' : 'minutes'}`,
    seconds: `${showSmart(seconds, 2)} ${seconds.n === seconds.d ? 'second' : 'seconds'}`,
  };
}

export function daysToWeeksSteps(v: Values) {
  const r = readDaysToWeeks(v);
  if (r.reverse) {
    const wStr = r.inputWeeks.full();
    const extraStr = r.extraDays.full();
    const fromWeeks = r.inputWeeks.times(7).full();
    const totalStr = r.totalDays.full();
    const carried = r.extraDays.n >= 7n * r.extraDays.d;
    return {
      heading: r.extraDays.n
        ? `How we converted ${wStr} ${r.inputWeeks.n === r.inputWeeks.d ? 'week' : 'weeks'} and ${extraStr} ${r.extraDays.n === r.extraDays.d ? 'day' : 'days'} into days`
        : `How we converted ${wStr} ${r.inputWeeks.n === r.inputWeeks.d ? 'week' : 'weeks'} into days`,
      steps: [
        {
          title: 'Step 1 — Multiply weeks by 7',
          note: 'Each week contains 7 days.',
          eq: `${wStr} × 7 = ${fromWeeks} days`,
        },
        ...(r.extraDays.n
          ? [
              {
                title: 'Step 2 — Add the extra days',
                note: carried
                  ? 'Values above 6 extra days are carried into complete weeks in the summary without changing your total.'
                  : 'Add the remaining days to get the total duration.',
                eq: `${fromWeeks} + ${extraStr} = ${totalStr} days`,
              },
            ]
          : []),
      ],
      conclusion: `So, the total duration is ${showSmart(r.totalDays, r.dp)} ${r.totalDays.n === r.totalDays.d ? 'day' : 'days'}.`,
    };
  }

  const dStr = r.totalDays.full();
  if (r.totalDays.n === 0n) {
    return {
      heading: 'How we converted 0 days into weeks',
      steps: [
        {
          title: 'Step 1 — Divide by 7',
          note: 'There are 7 days in a week.',
          eq: '0 ÷ 7 = 0 weeks',
        },
      ],
      conclusion: 'So, 0 days equals 0 weeks.',
    };
  }
  const fullWeeks = r.totalWeeks.floor();
  const usedDays = exact(fullWeeks).times(7);
  const remDays = r.totalDays.minus(usedDays);
  const decStr = showSmart(r.totalWeeks, r.dp);
  const breakdown = formatDaysToWeeksBreakdown(r.totalDays);
  return {
    heading: `How we converted ${dStr} ${r.totalDays.n === r.totalDays.d ? 'day' : 'days'} into weeks`,
    steps: [
      {
        title: fullWeeks > 0n ? 'Step 1 — Find the full weeks' : 'Step 1 — Divide days by 7',
        note: 'There are 7 days in a week.',
        eq:
          fullWeeks > 0n
            ? `${dStr} ÷ 7 = ${pluralWord(fullWeeks, 'full week')} (${decStr} weeks)`
            : `${dStr} ÷ 7 = ${decStr} weeks`,
      },
      ...(fullWeeks > 0n
        ? [
            {
              title: 'Step 2 — Find the remaining days',
              note: `${pluralWord(fullWeeks, 'week')} account for ${usedDays.full()} days.`,
              eq: `${dStr} − ${usedDays.full()} = ${remDays.full()} ${remDays.n === remDays.d ? 'day' : 'days'}`,
            },
          ]
        : []),
    ],
    conclusion:
      fullWeeks > 0n
        ? `${dStr} ${r.totalDays.n === r.totalDays.d ? 'day' : 'days'} is ${breakdown}.`
        : `${dStr} ${r.totalDays.n === r.totalDays.d ? 'day' : 'days'} is ${decStr} weeks (less than 1 full week).`,
  };
}

export function daysToWeeksChart(reverse = false, band: 'all' | 'short' | 'year' = 'all') {
  if (reverse) {
    return {
      title: 'Weeks to days conversion chart',
      linkLabel: 'Weeks to days conversion chart ↓',
      headers: ['Weeks', 'Days', 'Hours'],
      rows: weeksChartValues.map((w) => {
        const wEx = exact(w);
        return [
          `${w} ${w === 1 ? 'week' : 'weeks'}`,
          `${wEx.times(7).full()} days`,
          `${wEx.times(168).full()} h`,
        ];
      }),
    };
  }
  const filtered =
    band === 'short'
      ? daysChartValues.filter((n) => n <= 31)
      : band === 'year'
        ? daysChartValues.filter((n) => n >= 35)
        : daysChartValues;
  return {
    title: 'Days to weeks conversion chart',
    linkLabel: 'Days to weeks conversion chart ↓',
    headers: ['Days', 'Weeks and days', 'Decimal weeks'],
    rows: filtered.map((d) => {
      const dEx = exact(d);
      const wEx = dEx.over(7);
      return [
        String(d),
        formatDaysToWeeksBreakdown(dEx),
        d < 7 ? showSmart(wEx, 3) : showSmart(wEx, 2),
      ];
    }),
  };
}

export const daysToWeeks: ToolForm = {
  rows: [
    [
      {
        id: 'amount',
        label: 'Days',
        value: '25',
        kind: 'fraction',
      },
      {
        id: 'extraDays',
        label: 'Additional days (optional)',
        value: '',
        kind: 'fraction',
        when: { direction: 'reverse' },
      },
      places(6, 2),
    ],
  ],
  presets: Object.fromEntries(daysToWeeksPresets.map((n) => [`${n} d`, String(n)])),
  helper: 'Enter whole days, decimals (e.g. 10.5) or fractions (e.g. 1/2).',
  calculate(v): Answer {
    const r = readDaysToWeeks(v);
    if (r.reverse) {
      const dayNum = showSmart(r.totalDays, r.dp);
      const main = `${dayNum} ${r.totalDays.n === r.totalDays.d ? 'day' : 'days'}`;
      const carried = r.extraDays.n >= 7n * r.extraDays.d;
      const summary = formatDaysToWeeksBreakdown(r.totalDays);
      return {
        main,
        copy: `${r.totalDays.full(false)} days`,
        detail: carried ? `${summary} (extra days carried into full weeks)` : summary,
        key:
          r.extraDays.n === 0n
            ? `${r.inputWeeks.full()} ${r.inputWeeks.n === r.inputWeeks.d ? 'week' : 'weeks'}`
            : undefined,
        swap: {
          direction: 'forward',
          amount: r.totalDays.full(false),
          extraDays: '',
        },
      };
    }
    const lessThanWeek = r.totalDays.n > 0n && r.totalWeeks.n < r.totalWeeks.d;
    const decText = `${showSmart(r.totalWeeks, r.dp)} ${r.totalWeeks.n === r.totalWeeks.d ? 'week' : 'weeks'}`;
    const main = lessThanWeek ? decText : formatDaysToWeeksBreakdown(r.totalDays);
    const detail = lessThanWeek
      ? `${formatDaysToWeeksBreakdown(r.totalDays)} (less than one full week)`
      : decText;
    return {
      main,
      copy: lessThanWeek
        ? `${decText} (${formatDaysToWeeksBreakdown(r.totalDays)})`
        : `${main} (${decText})`,
      detail,
      key: r.totalDays.full(false),
      swap: {
        direction: 'reverse',
        amount: r.totalWeeks.full(false),
        extraDays: '',
      },
    };
  },
  table: {
    headers: ['Days', 'Weeks and days', 'Decimal weeks'],
    rows: daysToWeeksChart(false).rows,
  },
  guide: {
    formula: 'Weeks = Days ÷ 7',
    sections: [
      ['How to convert days to weeks', ''],
      [
        'Days to weeks conversion chart',
        'Select Swap above to view the Weeks to days chart.',
        0,
      ],
    ],
    furtherReading: [],
    faq: [
      [
        'How many days are in a week?',
        'There are exactly 7 days in a week, which equals 168 hours or 10,080 minutes.',
      ],
      [
        'How many weeks is 10 days?',
        '10 days equals 1 week and 3 days, or approximately 1.43 weeks.',
      ],
      [
        'How many weeks is 30 days?',
        '30 days equals 4 weeks and 2 days, or approximately 4.29 weeks.',
      ],
      [
        'How many weeks is 100 days?',
        '100 days equals 14 weeks and 2 days, or approximately 14.29 weeks.',
      ],
      [
        'Is 28 days always a month?',
        'No. Only February in a non-leap year has 28 days. February has 29 days in a leap year, while other months have 30 or 31 days.',
      ],
      [
        'How many days are in 52 weeks?',
        '52 weeks equals exactly 364 days because 52 × 7 = 364. That is 1 day short of a 365-day year and 2 days short of a leap year.',
      ],
    ],
    sources: [
      [
        'NIST · SI Units – Time',
        'https://www.nist.gov/pml/owm/si-units-time',
      ],
      [
        'NIST · Special Publication 811: Guide for the Use of the SI',
        'https://www.nist.gov/pml/special-publication-811',
      ],
    ],
  },
};
